// Tests of the path of a job (ws-path.js): node ws-test-path.js
// The rooms are drawn without doors, then the page does each step, and the result is checked.
const W=require('./ws-test-harness.js')(),{S}=W;let ok=0,bad=0;const t=(n,v,x)=>{if(v)ok++;else{bad++;if(bad<25)console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,300))}};
const RM=(n,x,y,w,h)=>({n,x,y,w,h,d:[]});
const H={katema:[RM('Lounge',0,0,5,4),RM('Kitchen',5,0,3.5,4),RM('Corridor',0,4,8.5,1.2),RM('Master bedroom',0,5.2,3.6,3.5),RM('Bathroom',3.6,5.2,1.9,3.5),RM('Bedroom 2',5.5,5.2,3,3.5)],
  oneRoom:[RM('Lounge',0,0,4,4)],noCorridor:[RM('Lounge',0,0,5,4),RM('Kitchen',5,0,3,4),RM('Bedroom 1',0,4,4,3.5),RM('Toilet',4,4,1.5,2),RM('Bedroom 2',5.5,4,3,3.5)]};
for(const[n,p]of Object.entries(W.PRESETS))if(p.length)H[n]=W.clone(p).map(r=>({...r,d:[]}));
// doors join rooms: the middle of each opening, 20 cm to both sides
const reach=h=>{const at=(x,y)=>h.findIndex(r=>x>r.x&&x<r.x+r.w&&y>r.y&&y<r.y+r.h),E=[];h.forEach(r=>r.d.forEach(d=>{const m=d.o+d.w/2,[x,y,u,v]=d.s==='N'?[r.x+m,r.y,0,.2]:d.s==='S'?[r.x+m,r.y+r.h,0,.2]:d.s==='W'?[r.x,r.y+m,.2,0]:[r.x+r.w,r.y+m,.2,0];E.push([at(x-u,y-v),at(x+u,y+v)])}));const seen=new Set([-1]);let c=1;while(c){c=0;E.forEach(([a,b])=>{if(seen.has(a)!==seen.has(b)){seen.add(a).add(b);c=1}})}return seen.size===h.length+1};
const start=h=>{W.gdStart('Mr Test','Lusaka');S.house=W.clone(h)};
for(const[n,h]of Object.entries(H)){
  start(h);t(n+': a new job is empty and stands at the house plan',S.gd&&S.gd.st===1&&!S.items.length&&W.gdOn());
  t(n+': rooms without a door are named',W.gdOpen('house').m.some(m=>/No door yet/.test(m)));W.gdDoors();t(n+': every room has a door',S.house.every(r=>/corridor|passage|hall/i.test(r.n)||W.gdDoorOf(r)),S.house.filter(r=>!W.gdDoorOf(r)).map(r=>r.n));t(n+': there is a front door',W.extDoors().length>0);t(n+': every room can be reached from it',reach(S.house),S.house.map(r=>[r.n,r.d]));
  t(n+': without a board the path does not go on',W.gdOpen('points').hard===true);
  // group after group, as a person does it
  for(const c of W.GC.slice(0,6))W.gdSuggest(c.ty);t(n+': nothing is missing after the suggestions',W.gdOpen('points').m.length===0,W.gdOpen('points').m);
  t(n+': no solar, pump or cameras that nobody asked for',!S.items.some(i=>W.GX.some(g=>g[2].includes(i.t))));const ch=W.checks();t(n+': no error in the placement',!ch.some(q=>q.lv==='bad'),ch.filter(q=>q.lv==='bad').map(q=>q.m));t(n+': nothing stands on top of another point',!ch.some(q=>/on top of/.test(q.m)),ch.map(q=>q.m));
  const k=S.items.length;for(const c of W.GC.slice(0,6))W.gdSuggest(c.ty);t(n+': asking twice changes nothing',S.items.length===k,[k,S.items.length]);
  // too few sockets are filled up, the others stay
  const so=S.items.filter(i=>i.t==='socket'),room=W.roomObj(so[0].x,so[0].y);S.items=S.items.filter(i=>i.t!=='socket'||i===so[0]);const need=W.gdNeed(room).join();W.gdSuggest(['socket']);t(n+': a room with too few sockets gets the rest',!/socket/.test(W.gdNeed(room).join())&&S.items.includes(so[0]),[need,W.gdNeed(room)]);
  for(const g of W.GX)W.gdSuggest(g[2]);t(n+': solar, water and security come on request',W.GX.every(g=>g[2].some(ty=>S.items.some(i=>i.t===ty))));
  // pipes
  W.gdGo(4);t(n+': no pipe at the start',W.gdOpen('pipes').m.length>0&&!W.gdCirc().some(W.gdDone));const auto=W.gdCirc().map(c=>W.route(c.items,S.items.find(i=>i.t==='db')).map(i=>i.id).join());
  W.gdLayAll();t(n+': all pipes laid',W.gdCirc().every(W.gdDone));t(n+': the shortest way, as before',W.gdCirc().map(c=>W.route(c.items,S.items.find(i=>i.t==='db')).map(i=>i.id).join()).join('|')===auto.join('|'));
  // the other way round: the pipe follows the hand, and the cable gets longer
  const db=S.items.find(i=>i.t==='db'),c=W.gdCirc().filter(c=>c.items.length>2)[0];if(c){const L0=W.runs(c,db),b0=W.boq().reduce((s,x)=>s+(+x.q||0),0),ids=W.route(c.items,db).map(i=>i.id),rev=[...ids].reverse();S.gd.pf={};S.gd.ps={};S.gd.ord=S.gd.ord.filter(i=>!ids.includes(i)).concat(rev);const c2=W.gdCirc().find(q=>q.id===c.id),L1=W.runs(c2,db);t(n+': the pipe follows the order of the hand',W.route(c2.items,db).map(i=>i.id).join()===rev.join());t(n+': length changes with it',Math.abs(L1.pipe-L0.pipe)>.01&&L1.pipe>0,[L0.pipe,L1.pipe])}
  const thin=W.gdOpen('cables');if(thin.fix){thin.fix[1]();t(n+': after the correction every cable is pulled and thick enough',W.gdOpen('cables').m.length===0,W.gdOpen('cables').m)}
  // the plan shows only what is built
  S.gd.cab={};S.gd.st=4;const a=W.planSVG(false).length;S.gd.st=5;W.gdOpen('cables').fix[1]();t(n+': cables are drawn when they are pulled',W.planSVG(false).length>a);
  t(n+': all kinds of points stand in the list of connections',W.GK().reduce((s,e)=>s+e.L.length,0)>=W.gdCirc().reduce((s,c)=>s+c.items.length,0)&&W.GK().at(-1).t==='db');W.gdOpen('connect').fix[1]();t(n+': connected',W.gdOpen('connect').m.length===0);
  t(n+': the power is still off',W.gdOpen('zesco').m.length===1);Object.assign(S.gd.ex,{er:1,mt:1,on:1});t(n+': power on',W.gdOpen('zesco').m.length===0);t(n+': solar, water and generator wait',W.gdOpen('extras').m.length===1);
  // saved and opened again
  const d=JSON.parse(JSON.stringify(W.snapD()));W.load(d);t(n+': the job keeps its step and its pipes',S.gd.st===5&&S.gd.ord.length===d.gd.ord.length&&W.gdCirc().every(W.gdPull));const od=W.clone(d);delete od.gd;W.load(od);t(n+': a job from before has no step yet',S.gd===null);t(n+': and its plan is drawn',W.planSVG(false).length>1000)}
// drawn houses of all shapes: two rows of rooms with a corridor between them, sizes by chance (always the same ones)
let sd=7;const rnd=(a,b)=>{sd=sd*16807%2147483647;return Math.round((a+(b-a)*sd/2147483647)*20)/20};
for(let z=0;z<60;z++){const h=[],Wd=rnd(7,15),row=(y,hh,L)=>{let x=0;const c=Math.min(L.length,Math.max(1,Math.floor(Wd/2.6)));for(let i=0;i<c;i++){const w=i===c-1?+(Wd-x).toFixed(2):Math.round(Wd/c*rnd(.8,1.15)*20)/20;h.push(RM(L[i],+x.toFixed(2),y,w,hh));x+=w}},h1=rnd(3,4.5),cw=rnd(1.1,1.6);
  row(0,h1,['Lounge','Kitchen','Dining','Store','Toilet'].slice(0,2+z%4));h.push(RM('Corridor',0,h1,Wd,cw));row(+(h1+cw).toFixed(2),rnd(3,4.2),['Master bedroom','Bathroom','Bedroom 2','Bedroom 3','Bedroom 4'].slice(0,2+z%4));
  start(h);W.gdDoors();const n='drawn house '+z;t(n+': reachable',reach(S.house));for(const c of W.GC.slice(0,6))W.gdSuggest(c.ty);t(n+': complete',W.gdOpen('points').m.length===0,W.gdOpen('points').m);const q=W.checks().filter(q=>q.lv==='bad');t(n+': no error',!q.length,[q.map(q=>q.m),h.map(r=>[r.n,r.w,r.h])]);
  W.gdGo(4);W.gdLayAll();const f=W.gdOpen('cables');f.fix[1]();t(n+': cables right',!W.gdOpen('cables').m.length,W.gdOpen('cables').m)}
// a room beside another one lies wall to wall, and the free tools are as they were
S.gd=null;S.job=null;S.house=W.clone(W.PRESETS['4-bedroom']);W.autoDesign();const c0=W.circuits()[0],b=S.items.find(i=>i.t==='db');t('without a path the shortest way is taken',W.route(c0.items,b).length===c0.items.length);
// ---- tests that are still open are said before the power comes on, while it is on, and at the handover ----
{W.gdStart('T','L');S.house=W.clone(W.PRESETS['3-bedroom']);S.items=[];S.fl=null;W.autoDesign();S.items=S.items.filter(i=>!['inv','pv','gen','cos'].includes(i.t));S.tst={};S.cs.ra=0;S.cs.zl=0;S.cs.pf=0;S.site={rows:{}};const q=W.tsSum();t('missing readings are split',q.off+q.on===q.miss&&q.off>0&&q.on>0,q);
  t('before the power: the tests with the power off',/are missing/.test(W.gdTests(1))&&/do not switch on/.test(W.gdTests(1)));t('at the handover as well',/before the handover/.test(W.gdTests(3)));
  S.tst.c=Object.fromEntries(W.circuits().map(c=>[c.id,{r12:String(W.tsExp().find(e=>e.c.id===c.id).r12.toFixed(2)),ln:'500',le:'500',pol:'1'}]));S.cs.ra=40;S.tst.insp=Object.fromEntries(W.TI.map((_,i)=>[i,'y']));const a=W.tsSum();t('all tests with the power off are done',a.off===0&&a.on===a.miss&&a.on>0,a);t('then the power may come on',W.gdTests(1)==='');t('and the step Tests lets go on',W.gdOpen('tests').m.length===0,W.gdOpen('tests').m);t('loop and RCD are still asked for',/loop and the RCD/.test(W.gdTests(2)));
  Object.values(S.tst.c).forEach(c=>c.zs='45');S.site.ze='0.4';S.cs.ze=.4;S.cs.zl=45;S.tst.rcd=Object.fromEntries(W.tsBoards().map(([k])=>[k,'28']));const b=W.tsSum();t('everything measured',b.miss===0&&b.bad===0,b);t('no message left',W.gdTests(2)===''&&W.gdTests(3)==='');
  S.tst.c[W.circuits()[0].id].le='0.2';t('one bad reading: do not switch on',/1 reading failed/.test(W.gdTests(1))&&/Do not switch on/.test(W.gdTests(1)));t('nor hand over',/failed/.test(W.gdTests(3)))}
console.log(`${ok} passed, ${bad} failed`);process.exit(bad?1:0);
