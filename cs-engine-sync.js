// NAZON CS Lab: the work of a student on several devices - it is cut into small parts, only changed parts travel, and when two devices have changed the same part, both results are put together. No user interface and no network. The network is in cs-client-account.js, the other side is cs_sync in cs-account-schema.sql.
// The rule for everything here: progress is never lost. A lesson that is done on one device is done, the best result wins, and a text is taken from the device on which it was written last.
const SYNC=(()=>{const MAPS=['labs','ls','proj','ch'],CORE=['name','done','quiz','ex','tests','prac','certs','last','steps','started'];
  const O=v=>!!v&&typeof v==='object'&&!Array.isArray(v),cl=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v)),empty=v=>v==null||v===''||(typeof v==='object'&&Object.values(v).every(empty));
  const canon=v=>Array.isArray(v)?`[${v.map(x=>canon(x===undefined?null:x)).join()}]`:O(v)?`{${Object.keys(v).filter(k=>v[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join()}}`:JSON.stringify(v??null),same=(a,b)=>canon(a)===canon(b);
  // 53 bits, enough to see whether a part has changed since it was sent
  const hash=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36)},sig=v=>v===undefined?'-':hash(JSON.stringify(v));
  // the database refuses two kinds of signs: the zero sign and half a sign
  const tidyS=s=>s.replace(/\u0000/g,'').replace(/[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g,'\ufffd'),tidy=v=>typeof v==='string'?tidyS(v):Array.isArray(v)?v.map(tidy):O(v)?Object.fromEntries(Object.entries(v).filter(([,x])=>x!==undefined).map(([k,x])=>[tidyS(k),tidy(x)])):v;
  // ---------- parts ----------
  const KEY=/^(core|code|pf|(labs|ls|proj|ch|ph|x)\/[A-Za-z0-9_.:-]{1,60})$/;
  function split(d){const P={},core={};for(const k of Object.keys(d)){const v=d[k];if(v===undefined)continue;if(CORE.includes(k))core[k]=v;else if(MAPS.includes(k))for(const i in v)P[k+'/'+i]=v[i];else if(k==='pf'){P.pf={...v,pieces:(v.pieces||[]).map(p=>{if(!p.own)return p;const{photo,...own}=p.own;if(photo&&photo.length)P['ph/'+p.id]=photo;return{...p,own}})}}else P[k==='code'?k:'x/'+k]=v}P.core=core;for(const k in P)if(P[k]===undefined||!KEY.test(k))delete P[k];return P}
  // writes a part into the store, into the same objects as before: a page that is open goes on working with them
  function into(t,s){if(Array.isArray(t)&&Array.isArray(s)){s.forEach((v,i)=>{if(!into(t[i],v))t[i]=cl(v)});t.length=s.length;return true}if(O(t)&&O(s)){for(const k of Object.keys(t))if(!(k in s))delete t[k];for(const k of Object.keys(s))if(!into(t[k],s[k]))t[k]=cl(s[k]);return true}return false}
  function put(d,k,v){const i=k.indexOf('/'),a=i<0?k:k.slice(0,i),b=i<0?'':k.slice(i+1);if(['__proto__','constructor','prototype'].includes(b)||!KEY.test(k))return;
    if(a==='core'){for(const c of CORE){const x=O(v)?v[c]:undefined;if(x===undefined){if(O(d[c]))into(d[c],{});else if(c==='name')d.name='';else if(c==='last')d.last=null}else if(!into(d[c],x))d[c]=cl(x)}return}
    if(a==='pf'){const old=Object.fromEntries(((d.pf||{}).pieces||[]).filter(p=>p.own).map(p=>[p.id,p.own.photo||[]])),n=cl(v)||{};n.pieces=(Array.isArray(n.pieces)?n.pieces:[]).filter(O);n.pieces.forEach(p=>{if(p.own)p.own.photo=old[p.id]||[]});if(!into(d.pf,n))d.pf=n;return}
    if(a==='ph'){const p=((d.pf||{}).pieces||[]).find(p=>p.id===b);if(p&&p.own)p.own.photo=Array.isArray(v)?v.filter(x=>typeof x==='string'):[];return}
    const box=a==='code'?d:a==='x'?d:d[a]=O(d[a])?d[a]:{},key=a==='code'?'code':b;if(v==null){if(a==='code')into(d.code,{})||(d.code={});else delete box[key]}else if(!into(box[key],v))box[key]=cl(v)}
  // ---------- putting two versions of one part together. R1: the version b was written later ----------
  const max=(a,b)=>a==null?b:b==null?a:Math.max(a,b),min=(a,b)=>a==null?b:b==null?a:Math.min(a,b),keys=(a,b)=>[...new Set([...Object.keys(O(a)?a:{}),...Object.keys(O(b)?b:{})])],late=(a,b,r)=>{const x=r?b:a,y=r?a:b;return empty(x)&&x!==0&&x!==false?y??x:x},each=(a,b,f)=>Object.fromEntries(keys(a,b).map(k=>[k,f((a||{})[k],(b||{})[k],k)]).filter(([,v])=>v!==undefined));
  // values without a rule of their own: what is done stays done, tables are joined, and otherwise the later one counts
  const any=(a,b,r)=>a===undefined?b:b===undefined?a:O(a)&&O(b)?each(a,b,(x,y)=>any(x,y,r)):a===true||b===true?true:late(a,b,r);
  // the state of one task. What was handed in with the best result stays together, and what is being written now comes from the later device
  const DRAFT=['code','a','sd','se','ra','rb','one'],SUM=['tries','hints','n','h','peeks'],YES=['ok','pass','full','skip','on'];
  const task=(a,b,r)=>{if(!O(a)||!O(b))return any(a,b,r);const s=x=>x.best??-1,w=s(a)!==s(b)?s(b)>s(a):!!a.full!==!!b.full?!!b.full:!!(a.ok||a.pass)!==!!(b.ok||b.pass)?!!(b.ok||b.pass):(a.at||0)!==(b.at||0)?(b.at||0)>(a.at||0):r,W=w?b:a,Z=w?a:b,o={...W};for(const k of Object.keys(Z))if(!(k in o))o[k]=Z[k];const D=(r?DRAFT.some(k=>!empty(b[k])):!DRAFT.some(k=>!empty(a[k])))?b:a;DRAFT.forEach(k=>{delete o[k];if(D[k]!==undefined)o[k]=D[k]});SUM.forEach(k=>{const v=max(a[k],b[k]);if(v!=null)o[k]=v});YES.forEach(k=>{if(k==='on'){const v=min(a.on,b.on);if(v!=null)o.on=v}else if(a[k]||b[k])o[k]=a[k]||b[k]});return o};
  const tasks=(a,b,r)=>{const o=task(a||{},b||{},r);if(a&&a.t||b&&b.t)o.t=each((a||{}).t,(b||{}).t,(x,y)=>x===undefined?y:y===undefined?x:task(x,y,r));return o};
  const RULE={
    core:(a,b,r)=>each(a,b,(x,y,k)=>k==='quiz'?each(x,y,max):k==='tests'?each(x,y,(p,q)=>!p?q:!q?p:{...((q.date||0)>(p.date||0)?q:p),best:max(p.best,q.best)}):k==='certs'?each(x,y,(p,q)=>!p?q:!q?p:(q.date||0)<(p.date||0)?q:p):k==='ex'?each(x,y,(p,q)=>typeof p==='number'&&typeof q==='number'?max(p,q):any(p,q,r)):k==='started'?min(x,y):any(x,y,r)),
    ls:(a,b,r)=>each(a,b,(x,y,k)=>k==='as'?tasks(x,y,r):k==='kc'?each(x,y,(p,q,j)=>j==='best'||j==='n'?max(p,q):any(p,q,r)):k==='at'?min(x,y):any(x,y,r)),
    proj:(a,b,r)=>each(a,b,(x,y,k)=>k==='s'?each(x,y,(p,q)=>p===undefined?q:q===undefined?p:tasks(p,q,r)):any(x,y,r)),
    ch:task,
    pf:(a,b,r)=>{const L=r?b:a,M=r?a:b,A=x=>Array.isArray(x)?x:[],has=A(L.pieces).map(p=>p.id),o=any(a,b,r);o.pieces=[...A(L.pieces),...A(M.pieces).filter(p=>!has.includes(p.id))];const F=new Map([...A(a.fb),...A(b.fb)].map(f=>[canon(f),f]));if(F.size)o.fb=[...F.values()];return o},
    code:any,labs:any,x:any,ph:(a,b,r)=>late(a,b,r)};
  const merge=(k,a,b,r)=>a==null?cl(b):b==null?cl(a):cl(RULE[k.split('/')[0]](a,b,r));
  // ---------- one device. d: the store. m: what the device knows about the account {since, p:{part:[number, sign]}, sum, mod} ----------
  function device(d,m){m.since=m.since||0;m.p=m.p||{};
    function out(){const P=split(d),L=[];for(const k of keys(P,m.p)){const h=sig(P[k]),was=m.p[k];if(was?was[1]===h:h==='-'||empty(P[k]))continue;L.push({k,v:P[k]===undefined?null:tidy(P[k]),rev:was?was[0]:0,h})}return L}
    // the answer of the server. Returns true if something in the store has changed
    function take(res,sent){let news=false;const S=new Map(sent.map(s=>[s.k,s.h]));(res.saved||[]).forEach(k=>m.p[k]=[res.rev,S.get(k)]);m.big=(res.big||[]).concat((m.big||[]).filter(k=>!(res.saved||[]).includes(k)&&!(res.big||[]).includes(k)&&split(d)[k]!==undefined));
      const ord=k=>k==='pf'?0:k.startsWith('ph/')?2:1,L=(res.parts||[]).filter(p=>KEY.test(p.k)).sort((a,b)=>ord(a.k)-ord(b.k));let P=L.length?split(d):{};
      for(const p of L){const c=P[p.k],h=sig(c),w=m.p[p.k];if(same(c,p.v)){m.p[p.k]=[p.rev,h];continue}const mine=w?w[1]!==h:!empty(c);
        if(mine){const v=merge(p.k,c,p.v,(p.at||0)>(m.mod||0));put(d,p.k,v);const n=split(d)[p.k];m.p[p.k]=[p.rev,same(n,p.v)?sig(n):'?']}else{put(d,p.k,p.v);const n=split(d)[p.k];m.p[p.k]=[p.rev,same(n,p.v)||p.k==='core'?sig(n):'?']}news=true;P=split(d)}
      m.since=res.rev;return news}
    // sends and gets until both sides are the same. send(since, parts, summary) asks the server
    async function run(send,summary=()=>null){let news=false,n=0;for(;n<8;n++){let L=out().filter(x=>!(m.big||[]).includes(x.k)||m.p[x.k]&&x.v===null||x.h!==(m.bigh||{})[x.k]),size=0;const part=[];for(const x of L){const s=JSON.stringify(x.v).length;if(part.length&&(size+s>1.2e6||part.length>=250))break;size+=s;part.push(x)}const s=summary(),sh=s?hash(JSON.stringify(s)):null,res=await send(m.since,part.map(({k,v,rev})=>({k,v,rev})),s&&sh!==m.sum?s:null);if(s)m.sum=sh;if(take(res,part))news=true;m.bigh={};(m.big||[]).forEach(k=>{const x=part.find(p=>p.k===k);if(x)m.bigh[k]=x.h});if(part.length===L.length&&!(res.parts||[]).length)break}return{news,big:(m.big||[]).slice(),rounds:n+1}}
    return{out,take,run,dirty:()=>out().some(x=>!(m.big||[]).includes(x.k)||x.h!==(m.bigh||{})[x.k])}}
  // the work of one store joined into another one: the work of a guest into the account
  function adopt(d,g,later=true){const A=split(d),B=split(g);for(const k of Object.keys(B).sort((a,b)=>a.startsWith('ph/')-b.startsWith('ph/')||(b==='pf')-(a==='pf')))if(!empty(B[k]))put(d,k,merge(k,empty(A[k])?null:A[k],B[k],later));return d}
  return{split,put,into,merge,adopt,device,hash,canon,same,empty,tidy,KEY}})();
if(typeof module!=='undefined')module.exports={SYNC};
