// NAZON CS Lab: threads and processes in the step language, run in every possible order. No user interface here.
// THREAD blocks share the names after SHARED. LOCK, UNLOCK, WAIT and SIGNAL keep order between them. A program without THREAD is one process, and FORK() copies it.
// Like a real machine, a line that reads a shared name and writes a shared name takes two steps: read and calculate, then write. Another thread can come between them.
const THR=(()=>{const S=typeof STEPS!=='undefined'?STEPS:require('./cs-engine-steps.js').STEPS;
class Bad extends Error{constructor(line,plain){super(plain);this.line=line;this.plain=plain}}
const LIMIT=60000,NAME='[A-Za-z_]\\w*',AR='(?:←|<-|:=|=)';
const val=(s,ln)=>{const v=S.read(s.trim());if(/^true$/i.test(s.trim()))return true;if(/^false$/i.test(s.trim()))return false;if(typeof v==='string'){if(/^".*"$/.test(v))return v.slice(1,-1);throw new Bad(ln,`The first value must be a number, a text in "…", TRUE, FALSE or a list.`)}return v};
const expr=(s,ln)=>{try{return S.parse('x ← '+s)[0].e}catch(e){throw new Bad(ln,e.plain||e.message)}};
function parse(src){const L=src.split('\n'),P={shared:{},locks:[],sems:{},inv:[],threads:[],fork:false},free=[];let cur=null;
  L.forEach((raw,i)=>{const ln=i+1,s=raw.replace(/\/\/.*$/,'').trim();let m;const put=t=>{(cur?cur.body:free)[i]=t};
    if(!s)return;
    if(m=new RegExp(`^SHARED\\s+(${NAME})\\s*${AR}\\s*(.+)$`,'i').exec(s)){if(cur)throw new Bad(ln,'SHARED stands above the threads, not inside one.');P.shared[m[1]]=val(m[2],ln);return}
    if(m=new RegExp(`^SEMAPHORE\\s+(${NAME})\\s*${AR}\\s*(\\d+)$`,'i').exec(s)){if(cur)throw new Bad(ln,'SEMAPHORE stands above the threads, not inside one.');P.sems[m[1]]=+m[2];return}
    if(m=new RegExp(`^MUTEX\\s+(${NAME}(?:\\s*,\\s*${NAME})*)$`,'i').exec(s)){if(cur)throw new Bad(ln,'MUTEX stands above the threads, not inside one.');P.locks.push(...m[1].split(/\s*,\s*/));return}
    if(/^(SHARED|SEMAPHORE|MUTEX)\b/i.test(s))throw new Bad(ln,`This line is not complete. Examples: SHARED count ← 0, SEMAPHORE free ← 3, MUTEX m.`);
    if(m=/^ALWAYS\s+(.+)$/i.exec(s)){P.inv.push({t:m[1],e:expr(m[1],ln),ln});return}
    if(m=new RegExp(`^THREAD\\s+(${NAME})(?:\\s+TIMES\\s+(\\d+))?$`,'i').exec(s)){if(cur)throw new Bad(ln,`The thread ${cur.n} has no END THREAD yet.`);cur={n:m[1],times:+(m[2]||1),body:[],ln};return}
    if(/^THREAD\b/i.test(s))throw new Bad(ln,'After THREAD comes its name, for example THREAD A or THREAD Seller TIMES 3.');
    if(/^END\s*THREAD$/i.test(s)){if(!cur)throw new Bad(ln,'This END THREAD closes nothing.');P.threads.push(cur);cur=null;return}
    if(/^WAIT\s+CHILD$/i.test(s))return put('__join ← ""');
    if(m=new RegExp(`^(LOCK|UNLOCK|WAIT|SIGNAL)\\s+(${NAME})$`,'i').exec(s))return put(`__${m[1].toLowerCase()} ← "${m[2]}"`);
    if(/^(LOCK|UNLOCK|WAIT|SIGNAL)\b/i.test(s)&&!/^\w+\s*(\[.*\])?\s*(←|<-|:=|=)/.test(s))throw new Bad(ln,'After this word comes one name, for example LOCK m.');
    if(m=new RegExp(`^(${NAME})\\s*${AR}\\s*FORK\\s*(\\(\\s*\\))?$`,'i').exec(s)){P.fork=true;return put(`__fork ← "${m[1]}"`)}
    if(/^FORK\s*(\(\s*\))?$/i.test(s)){P.fork=true;return put('__fork ← "_"')}
    if(/^EXIT$/i.test(s))return put('STOP');put(s)});
  if(cur)throw new Bad(cur.ln,`The thread ${cur.n} has no END THREAD.`);
  const rest=free.findIndex(Boolean);if(P.threads.length&&rest>=0)throw new Bad(rest+1,'This line belongs to no thread. Put it between THREAD and END THREAD.');
  if(!P.threads.length){if(rest<0)throw new Bad(0,'There is no step yet.');P.threads=[{n:'',times:1,body:free}];P.proc=true}
  const names=new Set([...Object.keys(P.shared),...Object.keys(P.sems),...P.locks]);if(names.size!==Object.keys(P.shared).length+Object.keys(P.sems).length+P.locks.length)throw new Bad(0,'Two things have the same name.');
  P.units=P.threads.flatMap(t=>{let tree;try{tree=S.parse(Array.from({length:t.body.length},(_,i)=>t.body[i]||'').join('\n'))}catch(e){if(/no step yet/.test(e.plain||''))tree=[];else throw new Bad(e.line||t.ln,e.plain||e.message)}const code=comp(tree,P);return Array.from({length:t.times},(_,k)=>({n:P.proc?'Process 100':t.times>1?t.n+(k+1):t.n,code}))});
  if(P.units.length>8)throw new Bad(0,'More than 8 threads are too many here.');return P}
const uses=(n,f)=>{if(!n||typeof n!=='object')return false;if(Array.isArray(n))return n.some(x=>uses(x,f));if(n.op==='v')return f(n.v);return['a','b','i','A','v'].some(k=>n[k]&&typeof n[k]==='object'&&uses(n[k],f))};
function comp(tree,P){const C=[],emit=o=>C.push(o)-1,is=v=>v in P.shared,sh=e=>uses(e,is);
  const need=(n,L,w)=>{if(!L.includes(n.e.v))throw new Bad(n.ln,`There is no ${w} with the name ${n.e.v}. Write ${w==='lock'?'MUTEX '+n.e.v:'SEMAPHORE '+n.e.v+' ← 1'} above the threads.`)};
  const go=B=>B.forEach(n=>{const ln=n.ln;switch(n.s){
    case'set':if(n.v==='__lock'||n.v==='__unlock'){need(n,P.locks,'lock');emit({o:n.v.slice(2),ln,m:n.e.v,vis:1});break}if(n.v==='__wait'||n.v==='__signal'){need(n,Object.keys(P.sems),'semaphore');emit({o:n.v.slice(2),ln,m:n.e.v,vis:1});break}
      if(n.v==='__fork'){emit({o:'fork',ln,v:n.e.v,vis:1});break}if(n.v==='__join'){emit({o:'join',ln,vis:1});break}
      if(P.locks.includes(n.v)||n.v in P.sems)throw new Bad(ln,`${n.v} is no number. Use LOCK, UNLOCK, WAIT or SIGNAL.`);
      if(is(n.v)&&(sh(n.e)||sh(n.i))){emit({o:'rd',ln,v:n.v,e:n.e,i:n.i,vis:1});emit({o:'wr',ln,v:n.v,i:!!n.i,vis:1})}else emit({o:'set',ln,v:n.v,e:n.e,i:n.i,vis:is(n.v)||sh(n.e)||sh(n.i)});break;
    case'add':if(is(n.v)){emit({o:'rd',ln,v:n.v,e:n.e,add:1,vis:1});emit({o:'wr',ln,v:n.v,i:true,vis:1})}else emit({o:'add',ln,v:n.v,e:n.e,vis:sh(n.e)});break;
    case'out':emit({o:'out',ln,E:n.E,vis:1});break;
    case'if':{const b=emit({o:'br',ln,c:n.c,vis:sh(n.c)});go(n.A);if(n.B){const j=emit({o:'jmp'});C[b].to=C.length;go(n.B);C[j].to=C.length}else C[b].to=C.length;break}
    case'while':{const b=emit({o:'br',ln,c:n.c,vis:sh(n.c)});go(n.B);emit({o:'jmp',to:b});C[b].to=C.length;break}
    case'repeat':{const a=C.length;go(n.B);emit({o:'br',ln:n.un,c:n.c,vis:sh(n.c),to:a});break}
    case'for':{if(is(n.v))throw new Bad(ln,`The counter ${n.v} is shared. Take a name of its own for each thread.`);emit({o:'set',ln,v:n.v,e:n.a,vis:sh(n.a),q:1});const st=n.st||{op:'n',v:1},down=st.op==='neg',b=emit({o:'br',ln,c:{op:down?'>=':'<=',a:{op:'v',v:n.v},b:n.b},vis:sh(n.b)});go(n.B);emit({o:'set',ln,v:n.v,e:{op:'+',a:{op:'v',v:n.v},b:st},q:1});emit({o:'jmp',to:b});C[b].to=C.length;break}
    case'stop':emit({o:'end',ln});break;
    case'in':throw new Bad(ln,'INPUT is not possible here. Give the names their values above.')}});
  go(tree);emit({o:'end'});return C}
const kind=v=>Array.isArray(v)?'a list':typeof v==='string'?'a text':typeof v==='boolean'?'TRUE or FALSE':'a number';
function ev(n,g,ln){const need=(v,w)=>{if(typeof v!=='number')throw new Bad(ln,`${w} needs a number, but there is ${kind(v)}.`);return v},yes=v=>{if(typeof v!=='boolean')throw new Bad(ln,`A condition that is TRUE or FALSE is needed, but there is ${kind(v)}.`);return v},at=(a,i)=>{if(!Array.isArray(a)&&typeof a!=='string')throw new Bad(ln,'Only a list or a text has positions.');if(i%1||i<1||i>a.length)throw new Bad(ln,`Position ${S.show(i)} does not exist. The list has ${a.length} item${a.length===1?'':'s'}.`);return a[i-1]};
  const go=n=>{switch(n.op){case'n':case't':case'b':return n.v;case'l':return n.v.map(go);case'v':return g(n.v,ln);case'i':return at(go(n.a),go(n.i));case'neg':return-need(go(n.a),'The minus sign');case'NOT':return!yes(go(n.a));case'AND':return yes(go(n.a))&&yes(go(n.b));case'OR':return yes(go(n.a))||yes(go(n.b));case'&':return S.show(go(n.a))+S.show(go(n.b));
    case'f':{const A=n.A.map(go),x=A[0];if(n.v==='LENGTH')return x.length;const f={INT:Math.floor,ABS:Math.abs,SQRT:Math.sqrt,ROUND:v=>Math.round(v*10**(A[1]||0))/10**(A[1]||0)}[n.v];if(!f)throw new Bad(ln,`${n.v} is not possible in threads.`);return f(need(x,n.v))}}
    const a=go(n.a),b=go(n.b);if(n.op==='=')return JSON.stringify(a)===JSON.stringify(b);if(n.op==='<>')return JSON.stringify(a)!==JSON.stringify(b);need(a,'The sign '+n.op);need(b,'The sign '+n.op);if(['/','DIV','MOD'].includes(n.op)&&!b)throw new Bad(ln,'Nothing can be divided by 0.');
    switch(n.op){case'<':return a<b;case'>':return a>b;case'<=':return a<=b;case'>=':return a>=b;case'+':return a+b;case'-':return a-b;case'*':return a*b;case'/':return a/b;case'^':return a**b;case'DIV':return Math.floor(a/b);case'MOD':return((a%b)+b)%b}};return go(n)}
// ---------- one state: shared values v, owners of the locks m, semaphores s, threads T, everything given out o ----------
const init=P=>({v:structuredCloneX(P.shared),m:Object.fromEntries(P.locks.map(l=>[l,-1])),s:{...P.sems},T:P.units.map(u=>({n:u.n,pc:0,l:{},r:null,d:0,p:-1,k:0})),o:[]});
function structuredCloneX(o){return JSON.parse(JSON.stringify(o))}
const copy=(s,i)=>({v:{...s.v},m:{...s.m},s:{...s.s},T:s.T.map((t,k)=>k===i?{...t,l:{...t.l}}:t),o:s.o});
const key=s=>JSON.stringify([s.v,s.m,s.s,s.T.map(t=>[t.n,t.pc,t.l,t.r,t.d,t.k,t.p,t.got||0]),s.o]),codeOf=(P,s,i)=>P.units[P.proc?0:i].code;
const sho=v=>typeof v==='string'?`"${v}"`:S.show(v);
// can thread i take its next step? what does it wait for?
function block(P,s,i){const t=s.T[i];if(t.d)return'done';const c=codeOf(P,s,i)[t.pc];if(c.o==='lock'&&s.m[c.m]>=0)return s.m[c.m]===i?`${c.m}, which it holds itself`:`${c.m}, held by ${s.T[s.m[c.m]].n}`;if(c.o==='wait'&&s.s[c.m]<=0)return`a signal on ${c.m}`;if(c.o==='join'){const K=s.T.map((x,k)=>k).filter(k=>s.T[k].p===i&&!s.T[k].got);return K.length&&!K.some(k=>s.T[k].d)?'a child':''}return''}
// one step of thread i, then all steps that nobody else can notice. log: the texts for the table
function step(P,s0,i,log){const s=copy(s0,i),t=s.T[i],C=codeOf(P,s,i);let n=0;const say=(ln,x)=>log&&log.push({i,ln,x,v:structuredCloneX(s.v),hold:Object.entries(s.m).filter(([,o])=>o===i).length});
  const g=(v,ln)=>{if(v in s.v)return s.v[v];if(v in t.l)return t.l[v];if(v in s.s||v in s.m)throw new Bad(ln,`${v} has no value that can be read. Use WAIT and SIGNAL, or LOCK and UNLOCK.`);throw new Bad(ln,`${v} has no value yet.`)};
  const store=(v,x,idx,ln)=>{const W=v in s.v?s.v:t.l;if(idx!=null){const a=W[v];if(!Array.isArray(a))throw new Bad(ln,`${v} is no list.`);if(idx%1||idx<1||idx>a.length+1)throw new Bad(ln,`Position ${idx} does not exist in ${v}.`);const b=a.slice();b[idx-1]=x;W[v]=b}else W[v]=x};
  const one=()=>{const c=C[t.pc],ln=c.ln;switch(c.o){
    case'jmp':t.pc=c.to;return;
    case'end':t.d=1;t.r=null;if(P.proc&&log)say(ln||0,'ends');return;
    case'br':{const y=ev(c.c,g,ln);if(typeof y!=='boolean')throw new Bad(ln,'A condition that is TRUE or FALSE is needed here.');say(ln,`${S.text(c.c)}: ${y?'yes':'no'}`);t.pc=y?t.pc+1:c.to;return}
    case'set':{const x=ev(c.e,g,ln),idx=c.i?ev(c.i,g,ln):null;store(c.v,x,idx,ln);if(!c.q)say(ln,`${c.v}${idx!=null?`[${idx}]`:''} = ${sho(x)}`);t.pc++;return}
    case'add':{const a=t.l[c.v];if(!Array.isArray(a))throw new Bad(ln,`There is no list ${c.v} yet.`);t.l[c.v]=[...a,ev(c.e,g,ln)];say(ln,`adds to ${c.v}`);t.pc++;return}
    case'rd':{if(c.add){if(!Array.isArray(s.v[c.v]))throw new Bad(ln,`${c.v} is no list.`);t.r=[ev(c.e,g,ln),s.v[c.v].length+1];say(ln,`finds place ${t.r[1]} in ${c.v}`)}else{t.r=[ev(c.e,g,ln),c.i?ev(c.i,g,ln):null];say(ln,`reads, works out ${sho(t.r[0])}`)}t.pc++;return}
    case'wr':store(c.v,t.r[0],c.i?t.r[1]:null,ln);say(ln,`writes ${c.v}${c.i?`[${t.r[1]}]`:''} = ${sho(t.r[0])}`);t.r=null;t.pc++;return;
    case'out':{const x=c.E.map(e=>S.show(ev(e,g,ln))).join(' ');s.o=[...s.o,x];say(ln,`gives out ${x}`);t.pc++;return}
    case'lock':s.m[c.m]=i;t.pc++;say(ln,`gets the lock ${c.m}`);return;
    case'unlock':if(s.m[c.m]!==i)throw new Bad(ln,`${t.n} opens the lock ${c.m}, but it does not hold it.`);s.m[c.m]=-1;t.pc++;say(ln,`opens the lock ${c.m}`);return;
    case'wait':s.s[c.m]--;t.pc++;say(ln,`${c.m} was ${s.s[c.m]+1}, now ${s.s[c.m]}`);return;
    case'signal':s.s[c.m]++;t.pc++;say(ln,`${c.m} is now ${s.s[c.m]}`);return;
    case'fork':{if(s.T.length>=9)throw new Bad(ln,'There are 9 processes now. The page stops here. A real computer would become slower and slower.');t.pc++;const id=100+s.T.length,ch={...t,l:{...t.l,[c.v]:0},n:'Process '+id,p:i,k:0,d:0};t.l[c.v]=id;s.T=[...s.T,ch];say(ln,`makes a copy, process ${id}`);return}
    case'join':{const k=s.T.findIndex(x=>x.p===i&&x.d&&!x.got);if(k>=0){s.T=s.T.map((x,j)=>j===k?{...x,got:1}:x);t.k++;say(ln,`${s.T[k].n} has ended`)}else say(ln,'there is no child to wait for');t.pc++}}};
  const quiet=j=>{const c=codeOf(P,s,j)[s.T[j].pc];return!s.T[j].d&&!c.vis};one();
  while(quiet(i)){one();if(++n>4000)throw new Bad(C[t.pc].ln||0,`${t.n} goes round in a circle and never comes to an end.`)}
  if(P.proc&&s.T.length>s0.T.length){let j=s.T.length-1,u=s;const r=settle(P,u,j,log);return r}return s}
function settle(P,s,i,log){let c=codeOf(P,s,i)[s.T[i].pc],n=0;if(s.T[i].d||c.vis)return s;return step(P,s,i,log)}
const begin=(P,log)=>{let s=init(P);s.T.forEach((_,i)=>{s=settle(P,s,i,log)});return s};
const ends=s=>s.T.every(t=>t.d),show=(P,s)=>[...Object.entries(s.v).map(([k,v])=>`${k} = ${S.show(v)}`),...(s.o.length?[`given out: ${s.o.join(', ')}`]:[])].join(', ')||'nothing given out';
const wrong=(P,s,inv)=>inv.find(x=>{const y=ev(x.e,(v,ln)=>{if(v in s.v)return s.v[v];if(v in s.s)return s.s[v];throw new Bad(x.ln,`${v} is not shared, so it cannot stand after ALWAYS.`)},x.ln);return y!==true});
// ---------- every possible order ----------
function explore(src,{always=[],limit=LIMIT}={}){const R={ends:[],stuck:null,broken:null,spin:null,err:null,states:0,orders:null};let P;
  try{P=typeof src==='string'?parse(src):src}catch(e){if(!(e instanceof Bad))throw e;R.err={line:e.line,plain:e.plain};return R}R.P=P;
  const inv=[...P.inv,...always.map(t=>({t,e:expr(t,0),ln:0}))],N=[],at=new Map(),E=new Map();let exact=true;
  const add=(s,from,i,dep)=>{const k=key(s);let j=at.get(k);if(j==null){j=N.length;at.set(k,j);N.push({s,from,i,dep,w:0n,out:[]});if(!R.broken){const b=wrong(P,s,inv);if(b)R.broken={at:j,inv:b.t,val:show(P,s)}}}return j};
  try{add(begin(P),-1,-1,0);N[0].w=1n;
    for(let q=0;q<N.length;q++){if(N.length>limit){R.err={line:0,plain:'There are too many orders to try all of them. Take fewer threads or shorter loops.'};R.states=N.length;return R}const x=N[q];if(ends(x.s)){const t=show(P,x.s),e=E.get(t);if(e)e.at.push(q);else E.set(t,{t,at:[q],s:x.s});continue}
      let any=false;for(let i=0;i<x.s.T.length;i++){if(block(P,x.s,i))continue;any=true;let n;try{n=step(P,x.s,i)}catch(e){if(!(e instanceof Bad))throw e;R.err={line:e.line,plain:e.plain,order:[...path(q),i]};R.states=N.length;return R}const j=add(n,q,i,x.dep+1);if(N[j].dep!==x.dep+1||j<=q)exact=false;else N[j].w+=x.w;x.out.push(j)}
      if(!any){x.dead=true;if(!R.stuck)R.stuck={at:q}}}}
  catch(e){if(!(e instanceof Bad))throw e;R.err={line:e.line,plain:e.plain};return R}
  function path(q){const o=[];while(N[q].from>=0){o.unshift(N[q].i);q=N[q].from}return o}
  R.states=N.length;if(exact){let tot=0n;N.forEach(x=>{if(x.dead||ends(x.s))tot+=x.w});R.orders=tot}
  R.ends=[...E.values()].map(e=>({t:e.t,v:e.s.v,o:e.s.o,order:path(e.at[0]),n:exact?e.at.reduce((a,q)=>a+N[q].w,0n):null})).sort((a,b)=>a.t<b.t?-1:1);
  const who=s=>s.T.map((t,i)=>({n:t.n,w:block(P,s,i)})).filter(x=>x.w&&x.w!=='done');
  if(R.stuck)R.stuck={order:path(R.stuck.at),who:who(N[R.stuck.at].s),n:exact?N.reduce((a,x)=>x.dead?a+x.w:a,0n):null,val:show(P,N[R.stuck.at].s)};if(R.broken)R.broken={...R.broken,order:path(R.broken.at)};
  // a circle from which nothing leads out: the threads run for ever
  const back=N.map(()=>[]);N.forEach((x,q)=>x.out.forEach(j=>back[j].push(q)));const ok=new Set(),Q=N.map((x,q)=>q).filter(q=>N[q].dead||ends(N[q].s));Q.forEach(q=>ok.add(q));while(Q.length)back[Q.pop()].forEach(q=>{if(!ok.has(q)){ok.add(q);Q.push(q)}});const sp=N.findIndex((_,q)=>!ok.has(q));if(sp>=0)R.spin={order:path(sp)};return R}
// ---------- one order, step by step. order: list of thread numbers; afterwards the first thread that can go on ----------
function replay(src,order=[],{go=0,max=300}={}){const P=typeof src==='string'?parse(src):src,log=[];let s=begin(P,log),err=null;const run=i=>{try{s=step(P,s,i,log)}catch(e){if(!(e instanceof Bad))throw e;err={line:e.line,plain:e.plain};return false}return true};
  for(const i of order){if(block(P,s,i))break;if(!run(i))break}
  if(go&&!err)for(let k=0;k<max;k++){const c=go(s,s.T.map((_,i)=>i).filter(i=>!block(P,s,i)));if(c==null||!run(c))break}
  return{names:s.T.map(t=>t.n),log,s,err,end:ends(s),who:s.T.map((t,i)=>({n:t.n,w:block(P,s,i)})).filter(x=>x.w&&x.w!=='done'),val:show(P,s)}}
// the longest time that a lock is held, in steps, if the threads run one after the other
function held(src){const P=typeof src==='string'?parse(src):src,one=Object.keys(P.sems).filter(k=>P.sems[k]===1);const r=replay(P,[],{go:(s,A)=>A[0]});let best=0;const cur={};r.log.forEach(l=>{if(/^gets the lock/.test(l.x)||one.some(k=>l.x===`${k} was 1, now 0`)){cur[l.i]=cur[l.i]||{d:0,n:0};cur[l.i].d++;return}if(/^opens the lock/.test(l.x)||one.some(k=>l.x===`${k} is now 1`)){if(cur[l.i]&&--cur[l.i].d<=0){best=Math.max(best,cur[l.i].n);delete cur[l.i]}return}if(cur[l.i])cur[l.i].n++});return best}
// other first values, other numbers of threads
function change(src,{set={},times={}}={}){let s=src,miss=null;Object.entries(set).forEach(([k,v])=>{const re=new RegExp(`^(\\s*(?:SHARED|SEMAPHORE)\\s+${k}\\s*${AR}\\s*)(.+?)(\\s*//.*)?$`,'im');if(!re.test(s))miss=k;s=s.replace(re,(_,a)=>a+(typeof v==='string'?`"${v}"`:S.show(v)))});Object.entries(times).forEach(([k,n])=>{const re=new RegExp(`^(\\s*THREAD\\s+${k})(\\s+TIMES\\s+\\d+)?\\s*$`,'im');if(!re.test(s))miss=k;s=s.replace(re,(_,a)=>`${a} TIMES ${n}`)});return{s,miss}}
const lines=r=>[...r.ends.map(e=>e.t),...(r.stuck?[`stuck: ${r.stuck.who.map(w=>`${w.n} waits for ${w.w}`).join('; ')}`]:[]),...(r.spin?['some orders never come to an end']:[]),...(r.broken?[`broken: ${r.broken.inv}`]:[])];
return{parse,explore,replay,held,change,lines,LIMIT}})();
if(typeof module!=='undefined')module.exports={THR};
