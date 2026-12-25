-- NAZON CS Lab: accounts, progress on every device, classes, homework and feedback.
-- Everything lives in a schema of its own, "cslab", which the web interface of Supabase does not show. Nobody can read or write a table from outside.
-- The only doors are the functions public.cs_*. Each one asks first who is calling (auth.uid()) and gives back only what this person may see.
-- The functions cs_srv_* are for the edge function "account" alone (role service_role).
-- To take everything out again: drop schema cslab cascade; and drop the functions public.cs_*.

create schema if not exists cslab;
revoke all on schema cslab from public, anon, authenticated;

create table cslab.people(
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z][a-z0-9._-]{2,19}$'),
  name text not null check (char_length(name) between 1 and 60),
  made timestamptz not null default now(),
  seen timestamptz not null default now(),
  rev bigint not null default 0,
  bytes int not null default 0,
  summary jsonb not null default '{}');

-- the recovery code, kept only as a hash
create table cslab.keys(
  id uuid primary key references cslab.people(id) on delete cascade,
  hash text not null, wrong int not null default 0, since timestamptz not null default now(), made timestamptz not null default now());

-- the work of a student in small parts, so that a device sends and gets only what has changed. v is null when a part was deleted
create table cslab.parts(
  id uuid not null references cslab.people(id) on delete cascade,
  k text not null check (k ~ '^(core|code|pf|(labs|ls|proj|ch|ph|x)/[A-Za-z0-9_.:-]{1,60})$'),
  v jsonb, rev bigint not null, bytes int not null default 0, at timestamptz not null default now(), primary key (id, k));
create index parts_rev on cslab.parts(id, rev);

create table cslab.classes(
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references cslab.people(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  code text not null unique check (code ~ '^[2-9A-HJ-NP-Z]{8}$'),
  open boolean not null default true, made timestamptz not null default now());
create index classes_owner on cslab.classes(owner);

-- help: the student allows this instructor to hand out a new recovery code
create table cslab.members(
  class uuid not null references cslab.classes(id) on delete cascade,
  student uuid not null references cslab.people(id) on delete cascade,
  help boolean not null default false, at timestamptz not null default now(), primary key (class, student));
create index members_student on cslab.members(student);

create table cslab.homework(
  id uuid primary key default gen_random_uuid(),
  class uuid not null references cslab.classes(id) on delete cascade,
  ref text not null check (ref ~ '^(le|ch|pj|ts|pr):[A-Za-z0-9_-]{1,40}$'),
  note text not null default '' check (char_length(note) <= 500),
  due date, made timestamptz not null default now());
create index homework_class on cslab.homework(class);

-- feedback stays with the student, also when the class is gone
create table cslab.notes(
  id uuid primary key default gen_random_uuid(),
  class uuid references cslab.classes(id) on delete set null,
  student uuid not null references cslab.people(id) on delete cascade,
  author uuid references cslab.people(id) on delete set null,
  by_name text not null, ref text not null default '' check (ref = '' or ref ~ '^(as|rp|ch|pj):[A-Za-z0-9_-]{1,40}$'),
  body text not null check (char_length(body) between 1 and 2000),
  at timestamptz not null default now(), seen timestamptz);
create index notes_student on cslab.notes(student, at desc);
create index notes_class on cslab.notes(class);
create index notes_author on cslab.notes(author);

-- counters against guessing and against floods of new accounts
create table cslab.gate(k text primary key, n int not null, since timestamptz not null default now());

-- the door for new accounts. signup = 'invite': only with the invitation word or with a class code. signup = 'open': for everybody
-- To open it:            update cslab.setting set v = 'open' where k = 'signup';
-- To see or change it:   select * from cslab.setting;   update cslab.setting set v = 'mango tree' where k = 'word';
create table cslab.setting(k text primary key, v text not null);

alter table cslab.setting enable row level security;
alter table cslab.people enable row level security;
alter table cslab.keys enable row level security;
alter table cslab.parts enable row level security;
alter table cslab.classes enable row level security;
alter table cslab.members enable row level security;
alter table cslab.homework enable row level security;
alter table cslab.notes enable row level security;
alter table cslab.gate enable row level security;

-- ---------- helpers inside the room ----------
create function cslab.stop(code text, says text) returns void language plpgsql set search_path = '' as $$
begin raise exception using errcode = code, message = says; end $$;

create function cslab.me() returns uuid language plpgsql stable set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null or not exists(select 1 from cslab.people p where p.id = u) then perform cslab.stop('PT401', 'Please sign in again.'); end if;
  return u;
end $$;

create function cslab.owns(c uuid) returns uuid language plpgsql stable set search_path = '' as $$
declare u uuid := cslab.me();
begin
  if not exists(select 1 from cslab.classes x where x.id = c and x.owner = u) then perform cslab.stop('PT404', 'This class was not found.'); end if;
  return u;
end $$;

create function cslab.teaches(c uuid, s uuid) returns uuid language plpgsql stable set search_path = '' as $$
declare u uuid := cslab.owns(c);
begin
  if not exists(select 1 from cslab.members m where m.class = c and m.student = s) then perform cslab.stop('PT404', 'This student is not in the class.'); end if;
  return u;
end $$;

-- counts one try. true: go on. false: too many in this time
create function cslab.pass(key text, most int, secs int) returns boolean language plpgsql set search_path = '' as $$
declare x int;
begin
  insert into cslab.gate as g(k, n) values (key, 1) on conflict (k) do update
    set n = case when g.since < now() - make_interval(secs => secs) then 1 else g.n + 1 end,
        since = case when g.since < now() - make_interval(secs => secs) then now() else g.since end
    returning n into x;
  return x <= most;
end $$;

create function cslab.tidy(t text, most int) returns text language sql immutable set search_path = '' as $$
  select left(btrim(regexp_replace(coalesce(t, ''), '[\u0001-\u0008\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]', '', 'g')), most) $$;

create function cslab.newcode() returns text language plpgsql set search_path = '' as $$
declare a constant text := '23456789ABCDEFGHJKMNPQRSTVWXYZ'; r text; i int; b bytea;
begin
  loop
    r := ''; b := decode(replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''), 'hex');
    -- the six bytes in which a uuid holds fixed bits are left out
    foreach i in array array[0, 1, 2, 3, 4, 5, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19] loop
      if get_byte(b, i) < 240 and length(r) < 8 then r := r || substr(a, 1 + get_byte(b, i) % 30, 1); end if;
    end loop;
    if length(r) = 8 and not exists(select 1 from cslab.classes c where c.code = r) then return r; end if;
  end loop;
end $$;

-- ---------- the work of a student ----------
-- since: the number up to which this device knows everything. parts: [{k, v, rev}], where rev is the number that the device knows of this part.
-- A part that another device has changed in the meantime is not written. It comes back, the device puts both together and sends it again.
create function public.cs_sync(since bigint, parts jsonb, summary jsonb default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := cslab.me(); r bigint; total int; p jsonb; kk text; vv jsonb; len int; have bigint; was int; nr bigint; saved text[] := '{}'; clash text[] := '{}'; toobig text[] := '{}'; out jsonb;
begin
  if parts is null or jsonb_typeof(parts) <> 'array' or jsonb_array_length(parts) > 400 then perform cslab.stop('PT400', 'This is not progress of the Lab.'); end if;
  select x.rev, x.bytes into r, total from cslab.people x where x.id = u for update;
  nr := r;
  for p in select * from jsonb_array_elements(parts) loop
    kk := p->>'k'; vv := nullif(p->'v', 'null'::jsonb);
    if kk is null or kk !~ '^(core|code|pf|(labs|ls|proj|ch|ph|x)/[A-Za-z0-9_.:-]{1,60})$' then perform cslab.stop('PT400', 'This is not progress of the Lab.'); end if;
    len := coalesce(octet_length(vv::text), 0); have := null; was := 0;
    select x.rev, x.bytes into have, was from cslab.parts x where x.id = u and x.k = kk;
    was := coalesce(was, 0);
    if have is not null and have > coalesce((p->>'rev')::bigint, 0) then clash := clash || kk; continue; end if;
    if len > 900000 or (total - was + len > 6000000 and len > was) then toobig := toobig || kk; continue; end if;
    if have is null and (select count(*) from cslab.parts x where x.id = u) >= 600 then toobig := toobig || kk; continue; end if;
    if nr = r then nr := r + 1; end if;
    insert into cslab.parts(id, k, v, rev, bytes, at) values (u, kk, vv, nr, len, now())
      on conflict (id, k) do update set v = excluded.v, rev = excluded.rev, bytes = excluded.bytes, at = excluded.at;
    total := total - was + len; saved := saved || kk;
  end loop;
  if summary is not null and (jsonb_typeof(summary) <> 'object' or octet_length(summary::text) > 20000) then perform cslab.stop('PT400', 'This is not progress of the Lab.'); end if;
  update cslab.people x set rev = nr, bytes = total, seen = now(), summary = coalesce(cs_sync.summary, x.summary) where x.id = u;
  select coalesce(jsonb_agg(jsonb_build_object('k', x.k, 'v', x.v, 'rev', x.rev, 'at', extract(epoch from x.at) * 1000) order by x.rev, x.k), '[]') into out
    from cslab.parts x where x.id = u and (x.rev > since or x.k = any(clash)) and not x.k = any(saved);
  return jsonb_build_object('rev', nr, 'saved', to_jsonb(saved), 'big', to_jsonb(toobig), 'parts', out);
end $$;

-- everything that the account page and the dashboard need, in one call
create function public.cs_home() returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := cslab.me();
begin
  update cslab.people set seen = now() where id = u;
  return jsonb_build_object(
    'me', (select jsonb_build_object('u', p.username, 'n', p.name, 'made', p.made, 'code', (select k.made from cslab.keys k where k.id = u)) from cslab.people p where p.id = u),
    'own', (select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'n', c.name, 'code', c.code, 'open', c.open, 'made', c.made,
        'who', (select count(*) from cslab.members m where m.class = c.id), 'hw', (select count(*) from cslab.homework h where h.class = c.id)) order by c.made), '[]') from cslab.classes c where c.owner = u),
    'in', (select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'n', c.name, 'by', o.name, 'help', m.help, 'at', m.at,
        'hw', (select coalesce(jsonb_agg(jsonb_build_object('id', h.id, 'ref', h.ref, 'note', h.note, 'due', h.due, 'made', h.made) order by h.due nulls last, h.made), '[]') from cslab.homework h where h.class = c.id)) order by m.at), '[]')
        from cslab.members m join cslab.classes c on c.id = m.class join cslab.people o on o.id = c.owner where m.student = u),
    'notes', (select coalesce(jsonb_agg(to_jsonb(q) order by q.at desc), '[]') from (select n.id, n.by_name as "by", c.name as "class", n.ref, n.body, n.at, n.seen from cslab.notes n left join cslab.classes c on c.id = n.class where n.student = u order by n.at desc limit 200) q));
end $$;

create function public.cs_name(name text) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := cslab.me(); t text := cslab.tidy(cs_name.name, 60);
begin
  if t = '' then perform cslab.stop('PT400', 'Write a name.'); end if;
  update cslab.people p set name = t where p.id = u;
end $$;

create function public.cs_seen(ids uuid[]) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := cslab.me();
begin update cslab.notes n set seen = now() where n.student = u and n.seen is null and n.id = any(ids); end $$;

-- ---------- classes, from the side of the student ----------
create function public.cs_look(code text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := cslab.me(); c record;
begin
  -- the counter stays only if the call ends without an exception, so a wrong code is an answer and not an error
  if not cslab.pass('join:' || u, 30, 3600) then return jsonb_build_object('error', 'Too many tries. Wait an hour, and ask your instructor for the code.'); end if;
  select x.id, x.name, x.open, x.owner, p.name as teacher into c from cslab.classes x join cslab.people p on p.id = x.owner where x.code = upper(regexp_replace(coalesce(cs_look.code, ''), '[^A-Za-z0-9]', '', 'g'));
  if c.id is null then return jsonb_build_object('error', 'No class has this code. Compare it with the one from your instructor.'); end if;
  if c.owner = u then return jsonb_build_object('error', 'This is your own class.'); end if;
  if exists(select 1 from cslab.members m where m.class = c.id and m.student = u) then return jsonb_build_object('error', 'You are in this class already.'); end if;
  if not c.open then return jsonb_build_object('error', 'This class takes no new students at the moment. Ask your instructor to open it.'); end if;
  return jsonb_build_object('id', c.id, 'n', c.name, 'by', c.teacher);
end $$;

create function public.cs_join(code text, help boolean default false) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := cslab.me(); x jsonb := public.cs_look(cs_join.code); c uuid;
begin
  if x ? 'error' then return x; end if;
  c := (x->>'id')::uuid;
  perform 1 from cslab.classes k where k.id = c for update;
  if (select count(*) from cslab.members m where m.class = c) >= 200 then return jsonb_build_object('error', 'This class is full. It holds 200 students.'); end if;
  if (select count(*) from cslab.members m where m.student = u) >= 20 then return jsonb_build_object('error', 'You are in 20 classes. Leave one first.'); end if;
  insert into cslab.members(class, student, help) values (c, u, coalesce(cs_join.help, false));
  return x;
end $$;

create function public.cs_leave("class" uuid) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := cslab.me();
begin delete from cslab.members m where m.class = cs_leave.class and m.student = u; end $$;

create function public.cs_help("class" uuid, help boolean) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := cslab.me();
begin update cslab.members m set help = coalesce(cs_help.help, false) where m.class = cs_help.class and m.student = u; end $$;

-- ---------- classes, from the side of the instructor ----------
create function public.cs_class_new(name text) returns uuid language plpgsql security definer set search_path = '' as $$
declare u uuid := cslab.me(); t text := cslab.tidy(cs_class_new.name, 60); r uuid;
begin
  if t = '' then perform cslab.stop('PT400', 'Give the class a name.'); end if;
  perform 1 from cslab.people p where p.id = u for update;
  if (select count(*) from cslab.classes c where c.owner = u) >= 20 then perform cslab.stop('PT409', 'You have 20 classes. Delete one first.'); end if;
  insert into cslab.classes(owner, name, code) values (u, t, cslab.newcode()) returning id into r;
  return r;
end $$;

create function public.cs_class_set("class" uuid, name text default null, open boolean default null, fresh boolean default false) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := cslab.owns(cs_class_set.class); t text := nullif(cslab.tidy(cs_class_set.name, 60), '');
begin
  update cslab.classes c set name = coalesce(t, c.name), open = coalesce(cs_class_set.open, c.open), code = case when fresh then cslab.newcode() else c.code end where c.id = cs_class_set.class;
end $$;

create function public.cs_class_drop("class" uuid) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := cslab.owns(cs_class_drop.class);
begin delete from cslab.classes c where c.id = cs_class_drop.class; end $$;

create function public.cs_class("class" uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := cslab.owns(cs_class.class);
begin
  return (select jsonb_build_object('id', c.id, 'n', c.name, 'code', c.code, 'open', c.open, 'made', c.made,
    'hw', (select coalesce(jsonb_agg(jsonb_build_object('id', h.id, 'ref', h.ref, 'note', h.note, 'due', h.due, 'made', h.made) order by h.due nulls last, h.made), '[]') from cslab.homework h where h.class = c.id),
    'who', (select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'u', p.username, 'n', p.name, 'at', m.at, 'help', m.help, 'seen', p.seen, 'sum', p.summary,
        'fb', (select count(*) from cslab.notes n where n.class = c.id and n.student = p.id)) order by lower(p.name), p.username), '[]') from cslab.members m join cslab.people p on p.id = m.student where m.class = c.id))
    from cslab.classes c where c.id = cs_class.class);
end $$;

create function public.cs_out("class" uuid, student uuid) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := cslab.teaches(cs_out.class, cs_out.student);
begin delete from cslab.members m where m.class = cs_out.class and m.student = cs_out.student; end $$;

create function public.cs_homework_add("class" uuid, ref text, note text default '', due date default null) returns uuid language plpgsql security definer set search_path = '' as $$
declare u uuid := cslab.owns(cs_homework_add.class); r uuid;
begin
  if cs_homework_add.ref is null or cs_homework_add.ref !~ '^(le|ch|pj|ts|pr):[A-Za-z0-9_-]{1,40}$' then perform cslab.stop('PT400', 'Choose a piece of work.'); end if;
  perform 1 from cslab.classes c where c.id = cs_homework_add.class for update;
  if (select count(*) from cslab.homework h where h.class = cs_homework_add.class) >= 60 then perform cslab.stop('PT409', 'A class holds 60 pieces of homework. Remove old ones first.'); end if;
  if exists(select 1 from cslab.homework h where h.class = cs_homework_add.class and h.ref = cs_homework_add.ref) then perform cslab.stop('PT409', 'This is homework of the class already.'); end if;
  insert into cslab.homework(class, ref, note, due) values (cs_homework_add.class, cs_homework_add.ref, cslab.tidy(cs_homework_add.note, 500), cs_homework_add.due) returning id into r;
  return r;
end $$;

create function public.cs_homework_drop(id uuid) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := cslab.me();
begin delete from cslab.homework h using cslab.classes c where h.id = cs_homework_drop.id and c.id = h.class and c.owner = u; end $$;

-- one student of a class: the summary, and the feedback that was given in this class
create function public.cs_student("class" uuid, student uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := cslab.teaches(cs_student.class, cs_student.student);
begin
  return (select jsonb_build_object('id', p.id, 'u', p.username, 'n', p.name, 'at', m.at, 'help', m.help, 'seen', p.seen, 'sum', p.summary, 'c', c.id, 'cn', c.name,
    'notes', (select coalesce(jsonb_agg(jsonb_build_object('id', n.id, 'ref', n.ref, 'body', n.body, 'at', n.at, 'seen', n.seen) order by n.at desc), '[]') from cslab.notes n where n.class = c.id and n.student = p.id))
    from cslab.members m join cslab.people p on p.id = m.student join cslab.classes c on c.id = m.class where m.class = cs_student.class and m.student = cs_student.student);
end $$;

-- one piece of work. An instructor can open assignments, reports, challenges and projects, and nothing else: no portfolio, no photos, no laboratory
create function public.cs_work("class" uuid, student uuid, ref text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := cslab.teaches(cs_work.class, cs_work.student); m text[] := regexp_match(coalesce(cs_work.ref, ''), '^(as|rp|ch|pj):([A-Za-z0-9_-]{1,40})$');
begin
  if m is null then perform cslab.stop('PT400', 'Choose a piece of work.'); end if;
  return (select jsonb_build_object('v', x.v, 'at', x.at) from cslab.parts x where x.id = cs_work.student and x.k = (case m[1] when 'ch' then 'ch/' when 'pj' then 'proj/' else 'ls/' end) || m[2]);
end $$;

create function public.cs_note_add("class" uuid, student uuid, ref text, body text) returns uuid language plpgsql security definer set search_path = '' as $$
declare u uuid := cslab.teaches(cs_note_add.class, cs_note_add.student); t text := cslab.tidy(cs_note_add.body, 2000); r uuid;
begin
  if t = '' then perform cslab.stop('PT400', 'Write your feedback first.'); end if;
  if coalesce(cs_note_add.ref, '') <> '' and cs_note_add.ref !~ '^(as|rp|ch|pj):[A-Za-z0-9_-]{1,40}$' then perform cslab.stop('PT400', 'Choose a piece of work.'); end if;
  if (select count(*) from cslab.notes n where n.author = u and n.at > now() - interval '1 day') >= 500 then perform cslab.stop('PT429', 'That is a lot of feedback for one day. Go on tomorrow.'); end if;
  insert into cslab.notes(class, student, author, by_name, ref, body) select cs_note_add.class, cs_note_add.student, u, p.name, coalesce(cs_note_add.ref, ''), t from cslab.people p where p.id = u returning id into r;
  return r;
end $$;

create function public.cs_note_drop(id uuid) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := cslab.me();
begin delete from cslab.notes n where n.id = cs_note_drop.id and n.author = u; end $$;

-- ---------- only for the edge function "account" ----------
insert into cslab.setting(k, v) values ('signup', 'invite'), ('word', cslab.newcode());

-- 'open': everybody may come in. 'yes': this is the invitation word, or the code of a class that takes new students. 'no': it is not
create function public.cs_srv_door(word text default '') returns text language sql security definer set search_path = '' as $$
  select case when exists(select 1 from cslab.setting s where s.k = 'signup' and s.v = 'open') then 'open'
    when exists(select 1 from cslab.setting s where s.k = 'word' and s.v <> '' and regexp_replace(lower(s.v), '[^a-z0-9]', '', 'g') = regexp_replace(lower(coalesce(cs_srv_door.word, '')), '[^a-z0-9]', '', 'g')) then 'yes'
    when exists(select 1 from cslab.classes c where c.open and c.code = regexp_replace(upper(coalesce(cs_srv_door.word, '')), '[^A-Z0-9]', '', 'g')) then 'yes' else 'no' end $$;

create function public.cs_srv_gate(key text, most int, secs int) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  delete from cslab.gate g where g.since < now() - interval '2 days';
  return cslab.pass(cs_srv_gate.key, most, secs);
end $$;

create function public.cs_srv_free(username text) returns boolean language sql security definer set search_path = '' as $$
  select not exists(select 1 from cslab.people p where p.username = lower(cs_srv_free.username)) $$;

-- a sign-in with this address that belongs to nobody in the Lab: somebody has tried to block a name
create function public.cs_srv_stray(email text) returns uuid language sql security definer set search_path = '' as $$
  select a.id from auth.users a where a.email = lower(cs_srv_stray.email) and not exists(select 1 from cslab.people p where p.id = a.id) $$;

create function public.cs_srv_person(id uuid, username text, name text, hash text) returns void language plpgsql security definer set search_path = '' as $$
begin
  insert into cslab.people(id, username, name) values (cs_srv_person.id, lower(cs_srv_person.username), cslab.tidy(cs_srv_person.name, 60));
  insert into cslab.keys(id, hash) values (cs_srv_person.id, cs_srv_person.hash);
end $$;

-- 'no': wrong. 'wait': too many wrong tries, locked for 15 minutes. Otherwise the id of the person
create function public.cs_srv_key(username text, hash text) returns text language plpgsql security definer set search_path = '' as $$
declare k record;
begin
  select x.* into k from cslab.keys x join cslab.people p on p.id = x.id where p.username = lower(cs_srv_key.username) for update of x;
  if k.id is null then return 'no'; end if;
  if k.wrong >= 5 and k.since > now() - interval '15 minutes' then return 'wait'; end if;
  if k.hash = cs_srv_key.hash then update cslab.keys x set wrong = 0 where x.id = k.id; return k.id::text; end if;
  update cslab.keys x set wrong = case when k.since < now() - interval '15 minutes' then 1 else k.wrong + 1 end, since = now() where x.id = k.id;
  return 'no';
end $$;

create function public.cs_srv_key_new(id uuid, hash text) returns void language sql security definer set search_path = '' as $$
  insert into cslab.keys(id, hash) values (cs_srv_key_new.id, cs_srv_key_new.hash) on conflict (id) do update set hash = excluded.hash, wrong = 0, since = now(), made = now() $$;

-- may this instructor help this student back in? Only with the permission of the student. The student finds a note about it
create function public.cs_srv_help(teacher uuid, "class" uuid, student uuid, hash text) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not exists(select 1 from cslab.members m join cslab.classes c on c.id = m.class where m.class = cs_srv_help.class and m.student = cs_srv_help.student and m.help and c.owner = cs_srv_help.teacher) then return false; end if;
  perform public.cs_srv_key_new(cs_srv_help.student, cs_srv_help.hash);
  insert into cslab.notes(class, student, author, by_name, body) select cs_srv_help.class, cs_srv_help.student, p.id, p.name, 'I have made a new recovery code for your account, so that you can choose a new password. Did you not ask for it? Then talk to me, and make a new code on your account page.' from cslab.people p where p.id = cs_srv_help.teacher;
  return true;
end $$;

create function public.cs_srv_uname(id uuid) returns text language sql security definer set search_path = '' as $$ select p.username from cslab.people p where p.id = cs_srv_uname.id $$;

-- ---------- who may open which door. Supabase opens every new function to everybody, so all of them are closed first ----------
do $$ declare f record; begin
  for f in select p.oid::regprocedure as sig, p.proname, n.nspname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'cslab' or (n.nspname = 'public' and p.proname like 'cs\_%') loop
    execute format('revoke all on function %s from public, anon, authenticated, service_role', f.sig);
    if f.nspname = 'public' and f.proname like 'cs\_srv\_%' then execute format('grant execute on function %s to service_role', f.sig);
    elsif f.nspname = 'public' then execute format('grant execute on function %s to authenticated', f.sig); end if;
  end loop;
end $$;
