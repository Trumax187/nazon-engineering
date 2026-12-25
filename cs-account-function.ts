// NAZON CS Lab: the edge function "account" on Supabase. It does what a page may not do by itself: make an account without an email address,
// let somebody back in with a recovery code, change a password, and delete an account. The secret key stays here and never reaches a page.
// Everything else (signing in, saving work, classes) goes directly to Supabase. The rules for the data stand in cs-account-schema.sql.
const env = (k: string) => Deno.env.get(k) ?? '';
const URL_ = env('SUPABASE_URL');
const KEY = (() => { try { return JSON.parse(env('SUPABASE_SECRET_KEYS')).default as string } catch { return env('SUPABASE_SERVICE_ROLE_KEY') } })() || env('SUPABASE_SERVICE_ROLE_KEY');
// a new secret key goes into "apikey" alone. The older service key is a token and is wanted in both places
const HEAD: Record<string, string> = { apikey: KEY, 'content-type': 'application/json', ...(KEY.startsWith('sb_') ? {} : { authorization: `Bearer ${KEY}` }) };
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, apikey, content-type, x-client-info', 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-max-age': '86400' };
// nobody can own an address that ends in .invalid, so no message can ever reach a stranger
export const MAIL = (u: string) => `${u}@cs-lab.invalid`;

class Say extends Error { constructor(public status: number, message: string) { super(message) } }
const answer = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...CORS, 'content-type': 'application/json', 'cache-control': 'no-store' } });

async function rpc(fn: string, args: Record<string, unknown>) {
  const r = await fetch(`${URL_}/rest/v1/rpc/${fn}`, { method: 'POST', headers: HEAD, body: JSON.stringify(args) }), t = await r.text();
  if (!r.ok) { console.error('rpc', fn, r.status, t.slice(0, 300)); throw new Error(fn) }
  return t ? JSON.parse(t) : null;
}
async function admin(method: string, path: string, body?: unknown) {
  const r = await fetch(`${URL_}/auth/v1/admin/users${path}`, { method, headers: HEAD, body: body ? JSON.stringify(body) : undefined }), t = await r.text();
  let j: any = null; try { j = t ? JSON.parse(t) : null } catch { /* no JSON */ }
  return { ok: r.ok, status: r.status, j };
}
const hash = async (s: string) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, '0')).join('');
// a recovery code: twelve signs out of thirty, without 0, 1, I, L, O and U. Bytes from 240 are thrown away, so every sign is equally likely
const ABC = '23456789ABCDEFGHJKMNPQRSTVWXYZ';
function newCode() { let s = ''; while (s.length < 12) for (const b of crypto.getRandomValues(new Uint8Array(24))) if (b < 240 && s.length < 12) s += ABC[b % 30]; return s.replace(/(.{4})(?=.)/g, '$1-') }
const bare = (s: unknown) => String(s ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');

const NAMES = /^[a-z][a-z0-9._-]{2,19}$/, EASY = ['password', '12345678', '123456789', '1234567890', 'qwertyui', 'qwerty123', 'iloveyou', 'computer', 'football', 'zambia', 'lusaka', 'student', 'nazon', '11111111', '00000000', 'abcdefgh', 'abcd1234'];
function password(p: unknown, u: string) {
  const s = String(p ?? ''), low = s.toLowerCase();
  if (s.length < 8) throw new Say(400, 'The password needs at least 8 signs. Three words that do not belong together are easy to remember and hard to guess.');
  if (new TextEncoder().encode(s).length > 72) throw new Say(400, 'This password is too long. 72 signs are the most.');
  if (low.includes(u.toLowerCase())) throw new Say(400, 'The password must not contain your username.');
  if (EASY.some((e) => low === e || low.replace(/[\d!.?@#]+$/, '') === e) || /^(.)\1+$/.test(s)) throw new Say(400, 'This password is one of the first that somebody would try. Choose another one.');
  return s;
}
const ip = (q: Request) => (q.headers.get('cf-connecting-ip') || (q.headers.get('x-forwarded-for') || '').split(',')[0] || 'unknown').trim();

// who is calling? With fresh = true the password must have been typed in the last ten minutes, so that a page left open is not enough
async function caller(q: Request, fresh = false) {
  const h = q.headers.get('authorization') || '';
  const r = await fetch(`${URL_}/auth/v1/user`, { headers: { apikey: KEY, authorization: h } });
  if (!r.ok) { await r.body?.cancel(); throw new Say(401, 'Please sign in again.') }
  const id = (await r.json()).id as string;
  if (fresh) {
    let t = 0; try { const p = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(h.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)))); t = Math.max(0, ...(p.amr || []).filter((a: any) => a.method === 'password').map((a: any) => a.timestamp)) } catch { /* no time in the token */ }
    if (Date.now() / 1000 - t > 600) throw new Say(401, 'Type your password once more.');
  }
  const u = await rpc('cs_srv_uname', { id });
  if (!u) throw new Say(401, 'Please sign in again.');
  return { id, u: u as string };
}

const ACT: Record<string, (b: any, q: Request) => Promise<unknown>> = {
  async door() { return { open: (await rpc('cs_srv_door', { word: '' })) === 'open' } },
  async free(b, q) {
    if (!(await rpc('cs_srv_gate', { key: 'free:' + await hash(ip(q)), most: 600, secs: 3600 }))) throw new Say(429, 'Too many questions from this connection. Try again in an hour.');
    const u = String(b.u ?? '').trim().toLowerCase(); return { free: NAMES.test(u) && await rpc('cs_srv_free', { username: u }) };
  },
  async signup(b, q) {
    const u = String(b.u ?? '').trim().toLowerCase(), n = String(b.n ?? '').replace(/\s+/g, ' ').trim().slice(0, 60);
    if (!NAMES.test(u)) throw new Say(400, 'A username has 3 to 20 signs: small letters, digits, point, dash or underscore. It begins with a letter.');
    if (!n) throw new Say(400, 'Write the name that your instructor knows.');
    const p = password(b.p, u);
    // Zambia's Data Protection Act asks for the consent of a parent before the data of a child are stored. The Lab cannot check that, so accounts are for adults
    if (b.adult !== true) throw new Say(400, 'Accounts are for people of 18 years and older who agree to the storage of their data. Without an account everything in the Lab works too.');
    if (!(await rpc('cs_srv_gate', { key: 'word:' + await hash(ip(q)), most: 300, secs: 3600 }))) throw new Say(429, 'Too many tries from this connection. Try again in an hour.');
    if ((await rpc('cs_srv_door', { word: String(b.w ?? '').slice(0, 60) })) === 'no') throw new Say(403, 'New accounts need an invitation word at the moment. Compare it with the one that you were given.');
    if (!(await rpc('cs_srv_free', { username: u }))) throw new Say(409, 'This username is taken. Try another one.');
    // a whole class may sit behind one connection, so the limit for one connection is wide. The second one protects the space of the project
    if (!(await rpc('cs_srv_gate', { key: 'new:' + await hash(ip(q)), most: 120, secs: 3600 }))) throw new Say(429, 'Too many new accounts from this connection. Try again in an hour.');
    if (!(await rpc('cs_srv_gate', { key: 'new', most: 1500, secs: 86400 }))) throw new Say(429, 'Too many new accounts today. Try again tomorrow.');
    const make = () => admin('POST', '', { email: MAIL(u), password: p, email_confirm: true, app_metadata: { app: 'cs-lab' } });
    let r = await make();
    if (!r.ok && [400, 409, 422].includes(r.status)) { const s = await rpc('cs_srv_stray', { email: MAIL(u) }); if (s) { await admin('DELETE', '/' + s); r = await make() } }
    if (!r.ok) { console.error('create', r.status, r.j?.error_code || r.j?.msg); throw new Say(r.j?.error_code === 'weak_password' ? 400 : 502, r.j?.error_code === 'weak_password' ? 'This password is too easy. Choose another one.' : 'The account could not be made. Try again in a minute.') }
    const code = newCode();
    try { await rpc('cs_srv_person', { id: r.j.id, username: u, name: n, hash: await hash(bare(code)) }) } catch (_) { await admin('DELETE', '/' + r.j.id); throw new Say(409, 'This username is taken. Try another one.') }
    return { code };
  },
  async recover(b, q) {
    const u = String(b.u ?? '').trim().toLowerCase(), wrong = new Say(400, 'The username and the recovery code do not fit together.');
    const p = password(b.p, u || '\u0000');
    if (!NAMES.test(u) || bare(b.code).length !== 12) throw wrong;
    if (!(await rpc('cs_srv_gate', { key: 'back:' + await hash(ip(q)), most: 60, secs: 3600 }))) throw new Say(429, 'Too many tries from this connection. Try again in an hour.');
    const id = await rpc('cs_srv_key', { username: u, hash: await hash(bare(b.code)) });
    if (id === 'wait') throw new Say(429, 'Too many wrong codes. Wait 15 minutes, then try again.');
    if (id === 'no') throw wrong;
    const r = await admin('PUT', '/' + id, { password: p });
    if (!r.ok) throw new Say(r.j?.error_code === 'weak_password' ? 400 : 502, r.j?.error_code === 'weak_password' ? 'This password is too easy. Choose another one.' : 'The password could not be changed. Try again in a minute.');
    const code = newCode(); await rpc('cs_srv_key_new', { id, hash: await hash(bare(code)) }); return { code };
  },
  async newcode(_b, q) { const me = await caller(q, true), code = newCode(); await rpc('cs_srv_key_new', { id: me.id, hash: await hash(bare(code)) }); return { code } },
  async password(b, q) {
    const me = await caller(q, true), p = password(b.p, me.u), r = await admin('PUT', '/' + me.id, { password: p });
    if (!r.ok) throw new Say(r.j?.error_code === 'weak_password' ? 400 : 502, r.j?.error_code === 'weak_password' ? 'This password is too easy. Choose another one.' : 'The password could not be changed. Try again in a minute.');
    return { ok: true };
  },
  async helpcode(b, q) {
    const me = await caller(q), code = newCode();
    if (!/^[0-9a-f-]{36}$/.test(String(b.class)) || !/^[0-9a-f-]{36}$/.test(String(b.student))) throw new Say(400, 'Choose a student.');
    if (!(await rpc('cs_srv_help', { teacher: me.id, class: b.class, student: b.student, hash: await hash(bare(code)) }))) throw new Say(403, 'This student has not allowed you to do this.');
    return { code };
  },
  async delete(_b, q) { const me = await caller(q, true), r = await admin('DELETE', '/' + me.id); if (!r.ok) throw new Say(502, 'The account could not be deleted. Try again in a minute.'); return { ok: true } },
};

async function handle(q: Request) {
  if (q.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (q.method !== 'POST') return answer(405, { error: 'Not known.' });
  try {
    const t = await q.text(); if (t.length > 4000) throw new Say(413, 'Too much text.');
    let b: any; try { b = JSON.parse(t) } catch { throw new Say(400, 'Not known.') }
    const f = b && Object.hasOwn(ACT, b.act) && ACT[b.act]; if (!f) throw new Say(400, 'Not known.');
    return answer(200, await f(b, q));
  } catch (e) {
    if (e instanceof Say) return answer(e.status, { error: e.message });
    console.error(e); return answer(500, { error: 'The account server has a problem. Try again in a minute.' });
  }
}
// at Supabase the runtime chooses the port. PORT is only set by cs-dev-server.js
if (env('PORT')) Deno.serve({ port: +env('PORT') }, handle); else Deno.serve(handle);
