// NAZON CS Lab: the Challenge Centre - all challenges in one list, the filters, what a student has solved, and what fits next. No user interface. Pages: cs-screen-chal.js
// The problems stand in cs-challenge-*.js. They are marked by the same engines as the assignments: 5 marks for what the student can check, 3 for hidden and unusual cases, 2 for quality. A database design has 20 points.
const CHAL=(()=>{const G=(n,f,get)=>{try{const v=get();if(v)return v}catch(e){}return require(f)[n]};
  const SETS=[['intro',G('CHINTRO','./cs-challenge-intro.js',()=>CHINTRO)],['python',G('CHPY','./cs-challenge-python.js',()=>CHPY)],['arch',G('CHARCH','./cs-challenge-arch.js',()=>CHARCH)],['net',G('CHNET','./cs-challenge-net.js',()=>CHNET)],['os',G('CHOS','./cs-challenge-os.js',()=>CHOS)],['sec',G('CHSEC','./cs-challenge-sec.js',()=>CHSEC)],['db',G('CHDB','./cs-challenge-db.js',()=>CHDB)]];
  const LV=['','Beginner','Intermediate','Advanced'],KIND={debug:'Find the mistake',write:'Write a solution',net:'Repair a network',plan:'Design something',tables:'Design a database',calc:'Calculate',system:'Examine a system',case:'Solve a case'};
  const ENV={algo:'Step language',asm:'NZ-8 processor',logic:'Logic circuit',fill:'Sheet with your own numbers',circ:'Circuit simulator',ctrl:'Control table',rv:'RISC-V processor',net:'Network simulator',sync:'Threads in every order',sh:'Linux terminal',role:'Rights and roles',fw:'Firewall',py:'Python',sql:'SQL database',design:'SQL database'};
  const TIME=[[15,'Up to 15 minutes'],[30,'16 to 30 minutes'],[999,'More than 30 minutes']];
  const ALL=SETS.flatMap(([c,L])=>L.map(x=>({...x,c,env:ENV[x.kind==='mix'?x.task.type:x.kind],max:x.kind==='design'?20:10})).sort((a,b)=>a.lv-b.lv)),of=id=>ALL.find(x=>x.id===id),setOf=x=>({...(x.set||{}),tasks:[x.task]});
  // ---------- the state of a student: one entry for each challenge, in the same form as for an assignment ----------
  const box=()=>STORE.d.ch=STORE.d.ch||{},st=id=>{const B=box();return B[id]=B[id]||{}},peek=id=>(STORE.d.ch||{})[id]||{};
  // solved: right in everything that can be checked, the hidden cases included. clean: full marks for quality too
  const solved=id=>!!(peek(id).ok||peek(id).pass),clean=id=>{const x=of(id),s=peek(id);return solved(id)&&s.best===x.max},work=id=>{const s=peek(id),t=of(id).task;return s.code!=null&&s.code.trim()&&s.code!==t.start||typeof s.a==='string'&&s.a.trim()&&s.a!==t.start||s.a&&typeof s.a==='object'&&[].concat(s.a.a||[]).some(Boolean)},state=id=>solved(id)?'done':peek(id).tries?'tried':work(id)?'begun':'new';
  const SAY={done:'Solved',tried:'Tried',begun:'Begun',new:'Not begun'},STATES=[['open','Not solved'],['tried','Begun, not solved'],['done','Solved'],['better','Solved, but not with full marks']];
  // ---------- filters. F: {q, c, top, lv, k, env, min, g, st} ----------
  const text=x=>[x.t,x.top,LV[x.lv],KIND[x.k],x.env,...x.sk,...x.g,x.task.q.replace(/<[^>]+>/g,' ')].join(' ').toLowerCase();
  const TIMEOF=x=>TIME.findIndex(([m])=>x.min<=m),STOK=(id,s)=>s==='open'?!solved(id):s==='tried'?['tried','begun'].includes(state(id)):s==='done'?solved(id):s==='better'?solved(id)&&!clean(id):true;
  const match=(x,F)=>(!F.c||x.c===F.c)&&(!F.top||x.top===F.top)&&(!F.lv||x.lv===+F.lv)&&(!F.k||x.k===F.k)&&(!F.env||x.env===F.env)&&(F.min==null||F.min===''||TIMEOF(x)===+F.min)&&(!F.g||x.g.includes(F.g))&&(!F.st||STOK(x.id,F.st))&&(!F.q||F.q.toLowerCase().split(/\s+/).filter(Boolean).every(w=>text(x).includes(w))),find=F=>ALL.filter(x=>match(x,F));
  // the values that a filter can still take, with their numbers, while the other filters stay
  const count=(F,key,get)=>{const m=new Map();find({...F,[key]:''}).forEach(x=>[].concat(get(x)).forEach(v=>m.set(v,(m.get(v)||0)+1)));return m};
  const uniq=get=>[...new Set(ALL.flatMap(x=>[].concat(get(x))))];
  // ---------- how far somebody is ----------
  const tally=(L=ALL)=>({n:L.length,done:L.filter(x=>solved(x.id)).length,clean:L.filter(x=>clean(x.id)).length,tried:L.filter(x=>['tried','begun'].includes(state(x.id))).length,hintless:L.filter(x=>solved(x.id)&&!peek(x.id).hints).length});
  // the next challenge, with the reason. done(lesson) says whether a lesson is finished
  function next(done=()=>false){const open=ALL.filter(x=>!solved(x.id));if(!open.length)return null;const last=open.filter(x=>['tried','begun'].includes(state(x.id))).sort((a,b)=>(peek(b.id).at||0)-(peek(a.id).at||0))[0];if(last)return{x:last,why:'You have begun it already.'};
    // the level of a course grows with what has been solved there
    const lv=c=>{const L=ALL.filter(x=>x.c===c);return L.filter(x=>x.lv===1).filter(x=>solved(x.id)).length<2?1:L.filter(x=>x.lv===2).filter(x=>solved(x.id)).length<2?2:3},fit=open.filter(x=>done(x.les)&&x.lv<=lv(x.c)).sort((a,b)=>b.lv-a.lv)[0];if(fit)return{x:fit,les:fit.les,why:''};
    const easy=open.filter(x=>x.lv<=lv(x.c)).sort((a,b)=>a.lv-b.lv||a.min-b.min)[0]||open[0];return{x:easy,why:easy.lv===1?'A good one to begin with.':'It has the level that you have reached in this course.'}}
  // the neighbour in the same course, for the button under a solved challenge
  const after=id=>{const x=of(id),L=ALL.filter(y=>y.c===x.c),i=L.findIndex(y=>y.id===id),rest=[...L.slice(i+1),...L.slice(0,i)].filter(y=>!solved(y.id));return rest[0]||ALL.find(y=>!solved(y.id)&&y.id!==id)||null};
  return{ALL,SETS,LV,KIND,ENV,TIME,SAY,STATES,of,setOf,st,peek,solved,clean,state,match,find,count,uniq,tally,next,after,TIMEOF}})();
if(typeof module!=='undefined')module.exports={CHAL};
