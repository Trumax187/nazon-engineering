// Tests of the moving diagrams (tab Connections). Run: node ws-test-connections.js
// The dots follow the current that every wire reports. So the test adds up all currents at every part and every joint:
// what flows in must flow out again (Kirchhoff). It does this for many states of every diagram.
const W=require('./ws-test-harness.js')();const{CX,CXS,S}=W;let ok=0,bad=0;const say={};
const t=(c,m)=>{if(c)ok++;else{bad++;m=m.replace(/\d+\.\d+|\d{3,}/g,'#');if(!say[m]&&Object.keys(say).length<40){say[m]=1;console.log('  FAILED:',m)}}};
let seed=7;const R=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff},pick=a=>a[Math.floor(R()*a.length)];
const inside=(d,p)=>p[0]>=d[0]-1.2&&p[0]<=d[0]+d[2]+1.2&&p[1]>=d[1]-1.2&&p[1]<=d[1]+d[3]+1.2;
function check(z,tag){
  const dev=Object.entries(z.dev),net={},pole={},joint={},E=['el','E','ctl','in'];
  for(const w of z.wi){const a=w.i();t(Number.isFinite(a),`${tag}: current of ${w.id} is a number`);t(w.g.d&&!/NaN|undefined/.test(w.g.d),`${tag}: path of ${w.id}`);t(w.st>=0&&w.st<=z.steps.length,`${tag}: ${w.id} belongs to a step`);
    if(!E.includes(w.k))continue;
    [[w.p[0],-a],[w.p[w.p.length-1],a]].forEach(([p,v],end)=>{const h=dev.filter(d=>inside(d[1],p)).sort((x,y)=>x[1][2]*x[1][3]-y[1][2]*y[1][3])[0];
      if(h){net[h[0]]=(net[h[0]]||0)+v;if(/^(dc\d|bb|sup|[bz]?main|[bz]?rcd|sd\d|spd|met)$/.test(h[0])){const q=h[0]+' '+w.c;pole[q]=(pole[q]||0)+v}}
      else{const q=Object.keys(joint).find(k=>{const[x,y]=k.split(',').map(Number);return Math.hypot(x-p[0],y-p[1])<.6})||p.join(',');(joint[q]=joint[q]||{v:0,n:0,w:[]}).v+=v;joint[q].n++;joint[q].w.push(w.id)}})}
  // a leak goes back to the supply through the ground. With three phases the currents are turned against each other, so sizes do not simply add up at the neutral
  if(CX.sc==='db'){net.src=(net.src||0)+(net.rod||0);net.rod=0;if(S.supply==='3ph'){delete net.src;delete net.nb}}
  // three phases: at the motor, in the star point and where the line divides, the sizes do not simply add up
  if(CX.sc==='dol'||CX.sc==='sd'){delete net.mot;delete net.K3;[['b2','n1'],['b3','n2']].forEach(([a,b])=>{const f=q=>(z.wi.find(w=>w.id===q)||{i:()=>0}).i();t(f(a)===f(b)||CX.sc==='dol',`${tag}: coil current of ${a} comes back`)});['t1','t2','l1','l2','A2','A3'].forEach(q=>delete net[q]);Object.values(joint).forEach(j=>{if(j.w.some(w=>/^[qpd]\d/.test(w)))j.v=0})}
  for(const[k,v]of Object.entries(net))t(Math.abs(v)<1e-6,`${tag}: current into and out of "${k}" (${v.toFixed(4)} A left over)`);
  // switches, breakers and the meter: also every pole for itself
  for(const[k,v]of Object.entries(pole))t(Math.abs(v)<1e-6,`${tag}: pole "${k}" (${v.toFixed(4)} A left over)`);
  // an end that is on no part must lie on another wire, or it hangs in the air
  for(const[k,j]of Object.entries(joint)){let on=j.n>1;const[x,y]=k.split(',').map(Number);if(!on)on=z.wi.some(w=>!j.w.includes(w.id)&&w.p.some((b,i)=>{if(!i)return false;const a=w.p[i-1],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,q=((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/L/L;return q>=-.01&&q<=1.01&&Math.hypot(a[0]+q*(b[0]-a[0])-x,a[1]+q*(b[1]-a[1])-y)<.8}));
    const allE=j.w.every(id=>z.wi.find(w=>w.id===id).c==='E');t(on||z.open&&z.open.includes(j.w[0]),`${tag}: the end of ${j.w} at ${k} is on nothing`);if(j.n>1&&!allE)t(Math.abs(j.v)<1e-6,`${tag}: joint of ${j.w} (${j.v.toFixed(4)} A left over)`)}
  // the drawing itself
  const g=z.lo+z.up+z.ri+z.la+z.pi;t(!/NaN|undefined|\[object/.test(g.replace(/undefined-/g,'')),`${tag}: drawing without holes`);z.dyn.forEach(d=>t(!/NaN|undefined/.test(String(d.f())),`${tag}: live text`));
  for(const[k,i]of Object.entries(z.inf)){const h=typeof i.h==='function'?i.h():i.h;t(h&&!/NaN|undefined/.test(h),`${tag}: text of ${k}`);if(/—|–\s|crucial|seamless|leverage|robust|delve|comprehensive|ensure/i.test(h+i.t))t(false,`${tag}: wording of ${k}`)}
  for(const k of Object.keys(z.tap))t(z.inf[k],`${tag}: ${k} can be tapped and has a text`);
  t(!/—/.test(g+z.title+z.lead+JSON.stringify(z.steps)+JSON.stringify(z.chk)),`${tag}: no long dash`);
  const seen=[...new Set(z.wi.map(w=>w.st))];for(let i=1;i<z.steps.length;i++)t(seen.includes(i)||(CX.sc==='solar'&&i===7)||(z.quiet||[]).includes(i),`${tag}: step ${i} adds something`);
  return net}
const flow=(z,id)=>{const w=z.wi.find(q=>q.id===id);return w?w.i():0};
function run(sc,states,after){for(let n=0;n<states;n++){CX.sc=sc;const f=after(n)||{};let z=CXS[sc][1]();for(let i=0;i<(f.ticks||0);i++)if(z.tick&&z.tick(.05))z=CXS[sc][1]();check(z,sc);f.more&&f.more(z)}}
W.autoDesign();
// ---- solar: energy must balance too ----
for(const[pv,bat,inv]of[['NZ-PV-550','NZ-BAT-5K',''],['NZ-PV-450','NZ-BAT-G200','NZ-INV-5K'],['NZ-PV-550','NZ-BAT-2K',''],['NZ-PV-550','NZ-BAT-5K','NZ-INV-8K'],['NZ-PV-100','NZ-BAT-5K','NZ-INV-3K']])for(const all of[false,true]){
  S.sol.pv=pv;S.sol.bat=bat;S.sol.inv=inv;W.solRows().forEach(r=>{r.on=all||!/geyser|stove|air|pump/i.test(r.n)});
  run('solar',60,n=>{const L=W.solLoads(),ld={};L.bk.forEach(q=>ld['b'+q.c]=R()>.25);L.zo.forEach(q=>ld['z'+q.c]=R()>.4);
    CX.st.solar={h:pick([0,7,9,11,12,15,17,20]),day:n%7===0,cloud:R()>.7,grid:R()>.4,sup:R()>.15,bmain:R()>.1,zmain:R()>.1,bat:R()>.15,soc:pick([.1,.21,.5,.65,.99,1]),dc:[R()>.15,R()>.2,true,true],ld,n:n%3?1+Math.floor(R()*24):0,s:n%4?0:1+Math.floor(R()*4),m:pick([0,1,2])};
    return{ticks:n%7===0?40:0,more:z=>{const st=CX.st.solar,f=st.f,D=st.D;
      const into=f.used+(f.ib>0?f.ib*D.iv.Vbat:0)+f.ig*230,out=f.ld+(f.ib<0?-f.ib*D.iv.Vbat:0);t(Math.abs(into-out)<1,`solar: power in ${into.toFixed(1)} W and out ${out.toFixed(1)} W`);
      t(f.ld<=D.iv.P*1.0501,'solar: load within the inverter');if(!st.grid||!st.sup)t(Math.abs(f.ig)<1e-9,'solar: nothing from or to a dead line');if(!st.grid)t(f.iz===0,'solar: ZESCO-only loads are dead in a power cut');if(!st.bat)t(Math.abs(f.ib)<1e-9,'solar: no battery current with its breaker off');
      t(f.ig>=0,'solar: no current back into the ZESCO line');if(cxNight(st.h))t(f.pv===0,'solar: no sun at night');
      D.per.forEach((k,i)=>{if(k*D.vocC>D.iv.Voc)t(D.chk.some(c=>c[0]==='bad'),'solar: a string that is too long is marked');if(k*D.vmpH<D.vmin)t(D.chk.some(c=>c[0]==='bad'),'solar: a string that is too short is marked')});
      t(D.per.reduce((a,b)=>a+b,0)===D.n,'solar: every panel is in a string');if(f.ib>.1)t(flow(z,'iBp')>0,'solar: a battery that gives sends its current out of +')}}})}
function cxNight(h){return h<6.5||h>17.5}
// hand-worked: 9 panels NZ-PV-550 on a 500 V inverter are right, 10 are too many (49.9 V x 1.0675 = 53.27 V each at 0 degrees)
S.sol.pv='NZ-PV-550';S.sol.bat='NZ-BAT-5K';S.sol.inv='NZ-INV-5K';CX.st.solar={n:9,s:1};let D=W.solWire(1);t(D.nmax===9&&D.nmin===4,'solar: 4 to 9 panels in a string');t(Math.abs(D.vocC-53.27)<.01,'solar: cold voltage of one panel 53.27 V');t(D.chk.every(c=>c[0]!=='bad'),'solar: 9 in a string is allowed');
CX.st.solar={n:10,s:1};D=W.solWire(1);t(D.chk.some(c=>c[0]==='bad'&&/too long/.test(c[1])),'solar: 10 in a string is refused');CX.st.solar={n:3,s:1};D=W.solWire(1);t(D.chk.some(c=>c[0]==='bad'&&/too short/.test(c[1])),'solar: 3 in a string is refused');
t(D.bb===125&&D.bc===35,'solar: 5 kW on 48 V needs a 125 A breaker and 35 mm2');t(D.sup[0]===32&&D.sup[1]===6,'solar: 5 kW inverter on a 32 A breaker');S.sol.inv='';
// ---- distribution board, one and three phases, small and large houses ----
for(const house of Object.keys(W.PRESETS))for(const ph of['1ph','3ph']){if(house==='Blank')continue;S.house=W.clone(W.PRESETS[house]);S.supply=ph;W.autoDesign();
  for(const inv of[true,false]){const keep=S.items;if(!inv)S.items=S.items.filter(i=>i.t!=='inv');
    run('db',14,n=>{const cs=W.circuits(),cb={},ld={};cs.forEach(c=>{cb[c.id]=R()>.15;ld[c.id]=R()>.2});const c=pick(cs),k=[null,'over','short','leak'][n%4];CX.st.db={cb,ld,main:R()>.1,rcd:R()>.1,bd:pick(['bk','z']),flt:k?{k,id:c.id,t:0,A:160}:null,pick:c.id};return{}});
    // each fault trips the right thing
    for(const[k,what]of[['over','cb'],['short','cb'],['leak','rcd']]){CX.st.db={cb:{},ld:{},main:true,rcd:true,bd:inv?'bk':'',flt:null,pick:null};CX.sc='db';let z=CXS.db[1]();z.act[k]();z=CXS.db[1]();const id=CX.st.db.flt.id;if(k==='leak'){const e=flow(z,'E'+id);t(Math.abs(e)>.02,'db: a leak flows in the earth wire');t(Math.abs(flow(z,'L'+id)-flow(z,'N'+id))>.02,'db: a leak makes live and neutral different')}
      for(let i=0;i<120;i++)if(z.tick(.05))z=CXS.db[1]();t(what==='rcd'?CX.st.db.rcd===false&&CX.st.db.cb[id]!==false:CX.st.db.cb[id]===false&&CX.st.db.rcd,`db: ${k} trips ${what}`);t(CX.st.db.msg,'db: the trip is explained')}
    S.items=keep}}
S.supply='1ph';S.house=W.clone(W.PRESETS['4-bedroom']);W.autoDesign();
// ---- the others ----
for(let a=0;a<8;a++)run('sock',1,()=>{CX.st.sock={on:a!==5,a:[!!(a&1),!!(a&2),!!(a&4)]};return{more:z=>t(Math.abs(flow(z,'L0')-(a===5?0:[2400,2200,2000].reduce((s,w,k)=>s+(a>>k&1?w/230:0),0)))<1e-9,'sockets: first cable carries the sum')}});
CX.st.sock={on:true,a:[true,true,true]};CX.sc='sock';{let z=CXS.sock[1]();for(let i=0;i<200;i++)if(z.tick(.05))z=CXS.sock[1]();t(CX.st.sock.on===false,'sockets: 29 A trips a 20 A breaker')}
for(const m of[1,2,3])for(let a=0;a<8;a++)for(const on of[true,false])run('light',1,()=>{const p=[a&1,a>>1&1,a>>2&1];CX.st.light={on,m,p};const via=p[0]^(m===3?p[2]:0),lit=on&&(m===1?p[0]===1:via===p[1]);return{more:z=>t((flow(z,'lS')>0)===lit,`lights: ${m} switches, position ${p}`)}});
for(const m of[2,3])for(let a=0;a<8;a++)for(let k=0;k<m;k++){const at=p=>{CX.st.light={on:true,m,p:p.slice()};CX.sc='light';return flow(CXS.light[1](),'lS')>0},p=[a&1,a>>1&1,a>>2&1],q=p.slice();q[k]^=1;t(at(p)!==at(q),`lights: every press changes the light (${m} switches)`)}
for(const T of[20,59,61])for(const th of[true,false])for(const iso of[true,false])for(const tap of[true,false])run('gey',1,()=>{CX.st.gey={on:true,iso,T,th,tap};return{ticks:30}});
{CX.st.gey={on:true,iso:true,T:20,th:true,tap:false};CX.sc='gey';let z=CXS.gey[1](),s=0;while(CX.st.gey.th&&s<9000){z.tick(.05);s++}const min=s*.05*3;t(min>138&&min<150,`geyser: 20 to 60 degrees in ${min.toFixed(0)} minutes (by hand 140, without losses)`)}
for(let a=0;a<32;a++)run('stove',1,()=>{CX.st.stove={on:a!==9,iso:a!==17,p:[0,1,2,3,4].map(k=>!!(a>>k&1))};return{}});
for(const T of[22,24,27,33])for(const o of[[true,true,true],[false,true,true],[true,false,true],[true,true,false]])run('ac',1,()=>{CX.st.ac={on:o[0],iso:o[1],run:o[2],T,set:24};return{ticks:60}});
{CX.st.ac={on:true,iso:true,run:true,T:33,set:24};CX.sc='ac';const z=CXS.ac[1]();for(let i=0;i<4000;i++)z.tick(.05);t(CX.st.ac.T<25.6&&CX.st.ac.T>23.5,`aircon: the room settles near the set temperature (${CX.st.ac.T.toFixed(1)})`)}
for(const lv of[.1,.29,.5,.96])for(const o of[[true,true],[false,true],[true,false]])for(const r of[true,false])for(const tt of[.2,5])run('pump',1,()=>{CX.st.pump={on:o[0],auto:o[1],lv,run:r,t:tt,tap:R()>.5};return{ticks:tt<1?2:30}});
{CX.st.pump={on:true,auto:true,lv:.2,run:false,t:9,tap:false};CX.sc='pump';let z=CXS.pump[1]();for(let i=0;i<900;i++)if(z.tick(.05))z=CXS.pump[1]();t(CX.st.pump.lv>=.95&&!CX.st.pump.run,'pump: fills the tank and stops')}
for(const pos of[0,1,2])for(let a=0;a<32;a++)run('gen',1,()=>{CX.st.gen={pos,grid:!!(a&1),gen:!!(a&2),w:[!!(a&4),!!(a&8),!!(a&16)],main:a!==21};return{more:z=>{t(!(flow(z,'zL')&&flow(z,'bL')),'generator: never both sources');if(pos!==0)t(flow(z,'zL')===0,'generator: nothing to or from ZESCO unless on I')}}});
{CX.st.gen={pos:2,grid:false,gen:true,w:[true,true,true],main:true};CX.sc='gen';let z=CXS.gen[1]();for(let i=0;i<90;i++)if(z.tick(.05))z=CXS.gen[1]();t(CX.st.gen.gen===false,'generator: more than 4 kW stops it')}
// motor starters: hold themselves, stop, trip, and never start by themselves
for(const k of['dol','sd']){const Z=()=>{CX.sc=k;return CXS[k][1]()},go=(z,s)=>{for(let i=0;i<s/.05;i++)if(z.tick(.05))z=Z();return z},st=()=>CX.st[k];CX.st={};let z=Z();t(flow(z,'s0')===0,k+': no current before the start');z.act.go();z=Z();check(z,k);const i0=flow(z,'s0');z=go(z,1);check(z,k);t(st().run&&flow(z,'s0')>0,k+': holds itself');
  let both=0,star=0,delta=0;for(let i=0;i<300;i++){if(z.tick(.05))z=Z();const a=flow(z,'y0')!==0,b=flow(z,'d0')>0;if(a&&b)both=1;star=star||a;delta=delta||b;if(i%25===0)check(z,k)}if(k==='sd')t(star&&delta&&!both,'sd: first star, then delta, never both');const I=flow(z,'s0');t(st().sp>.95&&!st().trip,k+': reaches full speed without a trip');t(i0/I>(k==='sd'?1.8:6)&&i0/I<(k==='sd'?2.8:8),`${k}: starts with ${(i0/I).toFixed(1)} times the running current`);
  z.act.cut();z=Z();t(flow(z,'s0')===0,k+': dead in a power cut');z.act.cut();z=go(Z(),2);t(!st().run&&flow(z,'s0')===0,k+': does not start by itself after a power cut');z.act.go();z=go(Z(),15);z.tap.S2();z=Z();t(flow(z,'s0')===0&&!st().run,k+': emergency stop');z.act.go();t(!st().run,k+': does not start while the emergency stop is pressed');z.tap.S2();z=Z();t(!st().run,k+': turning it back does not start it');
  z.act.go();z=go(Z(),15);z.act.blk();z=Z();let s=0;while(!st().trip&&s<60){if(z.tick(.05))z=Z();s+=.05}t(st().trip&&s>2&&s<30,`${k}: a blocked motor trips the relay after ${s.toFixed(0)} s`);t(flow(Z(),'s0')===0,k+': tripped means no current');check(Z(),k);z=go(Z(),20);z.tap.F1();t(!st().trip&&!st().run,k+': reset does not start it')}
// without a plan the diagrams must still open
S.items=[];CX.st={};for(const k of Object.keys(CXS)){CX.sc=k;try{check(CXS[k][1](),k+' without a plan')}catch(e){t(false,k+' without a plan: '+e.message)}}
console.log(`${ok} passed, ${bad} failed`);process.exit(bad?1:0);
