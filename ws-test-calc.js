// Wiring Studio calculation tests. Run: node ws-test-calc.js
// Expected values are typed here from the published tables or worked out by hand, not copied from the app.
const load=require('./ws-test-harness.js');let W=load(),pass=0,fail=0;const {S}=W;
const ok=(n,c,x)=>{c?pass++:(fail++,console.log('✗',n,x===undefined?'':x))},near=(n,a,b,t=.01)=>ok(n,Math.abs(a-b)<=t,`got ${a}, expected ${b}`);
const reset=o=>{S.items=[];S.house=[];S.cabOv={};S.mcbOv={};S.supply='1ph';S.phOv={};S.site={rows:{}};S.cs=Object.assign({amb:30,grp:1,meth:'B',ze:.8,join:'loop',ra:0,per:8},o||{})};
let id=1;const put=(t,x,y)=>{const i={id:id++,t,x,y};S.items.push(i);return i};
const chk=c=>W.cableCheck().find(x=>x.c.id===c);

// 1. Published tables, BS 7671:2018 (4D1A methods A and B two cables, 4D4A method C two-core, 4D1B / 4D4B volt drop, 4B1, 4C1)
const TAB={1.5:[14.5,17.5,21,29],2.5:[20,24,28,18],4:[26,32,38,11],6:[34,41,49,7.3],10:[46,57,67,4.4],16:[61,76,89,2.8],25:[80,101,118,1.8]};
for(const z in TAB){const t=W.CABT[z],[a,b,c,mv]=TAB[z];ok(`table A ${z}`,t.A===a,t.A);ok(`table B ${z}`,t.B===b,t.B);ok(`table SWA ${z}`,t.S===c,t.S);ok(`table mV ${z}`,t.mv===mv,t.mv)}
const OHM={1.5:12.1,2.5:7.41,4:4.61,6:3.08,10:1.83,16:1.15,25:.727};for(const z in OHM)ok(`BS EN 60228 ${z}`,W.CABT[z].r===OHM[z]);
const CAT={25:1.03,30:1,35:.94,40:.87,45:.79,50:.71};for(const t in CAT)ok(`Ca ${t}`,W.CA[t]===CAT[t]);
[1,.8,.7,.65,.6,.57,.54,.52,.5].forEach((v,i)=>ok(`Cg ${i+1}`,W.CG[i+1]===v));

// 2. One geyser worked by hand: board (0,0), geyser (10,5), 3 kW, 2.5 mm², 30 °C
reset();put('db',0,0);put('geyser',10,5);let r=chk('G1').r;
near('geyser run: (1.1 up + 15 along + 0.5 down) × 1.05 + 1',r.L,18.43);near('geyser Ib = 3000/230',r.ib,13.043);near('geyser Iz',r.iz,24,1e-9);
near('geyser cable drop = 18 × 13.043 × 18.43 / 1000',r.vd,4.327,.005);near('geyser fault = 0.95×230 / (0.8 + 2×7.41×1.2×18.43/1000)',r.ipsc,193.74,.1);ok('type B 20 A needs 100 A',r.mag===100);
S.cs.amb=40;near('geyser Iz at 40 °C',chk('G1').r.iz,20.88,1e-9);S.cs.grp=2;ok('2 circuits at 40 °C: 2.5 mm² is too small',!chk('G1').r.ok.iz);ok('and 4 mm² is offered',chk('G1').rec===4,chk('G1').rec);

// 3. Sockets: loops go down and back up; volt drop follows the falling current
reset();put('db',0,0);const s1=put('socket',5,0),s2=put('socket',10,0),s3=put('socket',15,0),db=S.items[0];let c=W.circuits()[0],q=W.runs(c,db);
near('wire: 1.1 + 15 + 2.4×5',q.wire,28.1,1e-9);near('conduit: 1.1 + 15 + 2.4×3',q.pipe,23.3,1e-9);near('to the last socket',q.far,28.1,1e-9);near('to the first socket',W.lenTo(s1,c,db),8.5,1e-9);near('to the second socket',W.lenTo(s2,c,db),18.3,1e-9);
near('same drop as full current over (8.5×3 + 9.8×2 + 9.8×1)/3 m',q.eff,(8.5*3+9.8*2+9.8)/3,1e-9);
S.cs.join='jb';q=W.runs(c,db);near('junction boxes: one drop each',q.wire,1.1+15+7.2,1e-9);near('junction boxes: to the last',q.far,18.5,1e-9);near('junction boxes: conduit is the same',q.pipe,23.3,1e-9);
ok('sockets are designed at the breaker rating',chk('S1').r.ib===20);
reset();put('db',0,0);put('socket',20,0);r=chk('S1').r;near('one socket carries the full current all the way',r.le,r.L,1e-9);

// 4. Lights share the load, stove diversity, pump current
reset();put('db',0,0);for(let i=1;i<=10;i++)put('light',i*3,0);r=chk('L1').r;near('10 lights × 60 W',r.ib,2.609);ok('lighting limit is 3%',r.lim===3);ok('light run counts less than its length',r.le<r.L&&r.le>r.L/2);
reset();put('db',0,0);put('stove',4,3);r=chk('K1').r;near('stove: 10 + 0.3 × (26.09 − 10) + 5 for the socket of the cooker unit',r.ib,19.826);S.cs.ksk=false;near('without that socket',chk('K1').r.ib,14.826);S.cs.ksk=true;near('stove on 6 mm²',r.it,41,0);
reset();put('db',0,0);put('bore',10,0);r=chk('P1').r;ok('pump uses 7.5 A from its plate, not 4.8 A',r.ib===7.5,r.ib);ok('pump cable rated 28 A',r.it===28,r.it);ok('type C 16 A needs 160 A',r.mag===160);

// 5. Demand, main switch, supply cable, RCD
reset();put('db',0,0);put('geyser',1,1);put('stove',2,2);let d=W.demand(W.circuits());near('list of loads: 3000 + 6000 × 50%',d.list.md,6000,1e-9);near('26.1 A',d.list.a,26.087);near('guide method: 13.04 + 19.83 A',d.a,32.870);ok('40 A main',d.main===40);
const F=(m,a=0)=>W.feed({main:m,a});S.cs.amb=35;ok('63 A main: 16 mm²',F(63).sz===16);ok('80 A main: 25 mm²',F(80).sz===25,F(80).sz);ok('100 A main: 35 mm²',F(100).sz===35,F(100).sz);ok('RCD never below the main switch',[40,63,80,100,125].every(m=>F(m).rcd>=m));ok('supply cable always carries its main switch',[40,63,80,100,125].every(m=>F(m).iz>=m));ok('too much demand is reported',!F(125,140).ok);
S.supply='3ph';ok('three-phase 63 A in soil of 25 °C: 64 × 0.95 = 61 A is too little, so 25 mm²',F(63).sz===25&&F(63).mv===1.5);ok('three-phase 40 A: 16 mm², 2.4 mV',F(40).sz===16&&F(40).mv===2.4);S.supply='1ph';

// 6. Three-phase balance
reset();S.supply='3ph';put('db',0,0);['geyser','geyser','geyser'].forEach((t,i)=>put(t,i+1,0));d=W.demand(W.circuits());near('equal phases give no neutral current',d.ph.N,0,.05);near('each phase 13.04 A',d.a,13.043);

// 7. Switch wires
reset();S.house=[{n:'Bedroom',x:0,y:0,w:4,h:4,d:[]}];put('light',2,2);put('switch',2,.2);let sw=W.switchRuns();near('1-way: live down and switched live back = 2 × (1.8 + 1.5)',sw.wire,6.6,1e-9);near('its conduit',sw.pipe,3.3,1e-9);
reset();S.house=[{n:'Corridor',x:0,y:0,w:8,h:2,d:[]}];put('light',2,1);put('light',6,1);put('sw2',.2,1);put('sw2',7.8,1);sw=W.switchRuns();near('2-way: one wire at each end, one wire between the lights',sw.wire,3.3+3.3+4,1e-9);

// 8. Every standard house, every setting: rules that must always hold
let designs=0;
for(const p of Object.keys(W.PRESETS))for(const join of['loop','jb'])for(const amb of[30,35,40])for(const sup of['1ph','3ph']){if(p==='Blank')continue;
  reset({join,amb});S.supply=sup;S.house=W.clone(W.PRESETS[p]);W.autoDesign();designs++;const cs=W.circuits(),rows=W.cableCheck(),b=W.boq(),B=S.items.find(i=>i.t==='db'),t=`${p} ${join} ${amb}° ${sup}`,get=re=>b.filter(x=>re.test(x.n));
  ok(t+': automatic socket circuits pass',rows.filter(x=>x.c.c==='S').every(x=>x.r.pass),rows.filter(x=>!x.r.pass).map(x=>x.c.id));
  ok(t+': every failing circuit has a fix',rows.every(x=>x.r.pass||x.rec),rows.filter(x=>!x.r.pass).map(x=>x.c.id));
  ok(t+': Ib ≤ In ≤ Iz wherever it says pass',rows.every(({c,r})=>!r.pass||(r.ib<=c.mcb&&c.mcb<=r.iz)));
  ok(t+': breakers listed = circuits',get(/^MCB/).reduce((s,x)=>s+x.q,0)===cs.length);
  ok(t+': sockets listed = sockets drawn',get(/^13 A double/)[0].q===S.items.filter(i=>i.t==='socket').length);
  ok(t+': enough board ways',get(/^Distribution board/).reduce((q,x)=>q+ +x.n.match(/(\d+)-way/)[1]-6,0)>=cs.length,get(/^Distribution board/).map(x=>x.n));ok(t+': an inverter house has two boards, each with an RCD',!S.items.some(i=>i.t==='inv')||get(/^Distribution board/).length===2&&get(/^RCD .*30 mA/).length===2&&get(/^RCD 100 mA, delayed/).length===1);ok(t+': battery cable, battery breaker and bonding are in the list',get(/battery cable/).length===2&&get(/^Battery breaker/).length===1&&get(/bonding cable/).length===1);
  ok(t+': RCD ≥ main switch',+get(/^RCD/)[0].n.match(/(\d+) A 30/)[1]>=W.demand(cs).main);
  ok(t+': live and neutral lengths match',['1.5','2.5'].every(z=>get(new RegExp('^'+z.replace('.','\\.')+' mm² single-core, red'))[0].q===get(new RegExp('^'+z.replace('.','\\.')+' mm² single-core, black'))[0].q));
  ok(t+': no quantity is zero, negative or missing',b.every(x=>x.q>0&&isFinite(x.q)));
  ok(t+': a longer run never lifts the fault current',rows.every(x=>rows.every(y=>x.r.size!==y.r.size||x.r.L<=y.r.L||x.r.ipsc<=y.r.ipsc+1e-9)))}

// 9. Solar: hand-worked energy sum
reset();S.house=W.clone(W.PRESETS['4-bedroom']);W.autoDesign();S.sol=W.clone(S.sol);S.sol.pv='NZ-PV-550';S.sol.bat='NZ-BAT-5K';S.sol.inv='';S.sol.sun=5.5;S.sol.bk=10;S.sol.rows=[{on:true,n:'Fridge',w:150,q:1,h:10},{on:true,n:'Lights',w:10,q:20,h:5},{on:false,n:'Geyser',w:3000,q:1,h:2}];let so=W.solCalc();
near('energy 1.5 + 1.0 kWh',so.kwh,2.5,1e-9);near('peak 350 W, geyser left off',so.peak,350,1e-9);ok('panels for the energy: 2.5 / (5.5 × 0.75) = 0.61 kWp → 2 × 550 W',so.panE===2,so.panE);ok('the 5 kW inverter needs 120 V when hot: 41.96 × (1 − 0.0035 × 45) = 35.35 V each → 4 panels',so.panM===4&&so.panels===4,so.panels);ok('one number of panels everywhere: what is on the plan',so.use===S.items.filter(i=>i.t==='pv').length&&Math.abs(so.kwp-so.use*.55)<1e-9,so.use);ok('inverter ≥ 1.25 × peak',so.kva*1000>=437.5);ok('battery ≥ what is needed',so.cap>=so.batt);

// 9b. Pump in the demand: 1.1 kW at 7.5 A is 1725 VA, so 1329 var. Same current in the schedule and in the cable check
reset();put('db',0,0);put('bore',10,0);put('geyser',1,1);d=W.demand(W.circuits());near('pump and geyser: √(4100² + 1328.8²) ÷ 230',d.a,Math.hypot(4100,Math.sqrt(1725*1725-1100*1100))/230,1e-6);W.circuits().forEach(c=>near('one design current: '+c.id,c.a,W.sizeCalc(c,parseFloat(c.cab)).ib,1e-9));
reset();put('db',0,0);put('stove',4,3);near('stove in the schedule: with diversity',W.circuits()[0].a,19.826);
// 9c. Aircon size from the room: 5 × 4 m × 650 = 13,000 BTU → 18,000
reset();S.house=[{n:'Lounge',x:0,y:0,w:5,h:4,d:[]}];put('ac',2,.15);let ar=W.acRuns()[0];ok('room needs 18,000 BTU',ar.btu===18000&&ar.small&&ar.size===12000);S.items[0].btu=18000;ar=W.acRuns()[0];ok('chosen size counts',!ar.small&&W.circuits()[0].w===1900&&W.boq().some(x=>x.n==='Split aircon 18k BTU (indoor + outdoor)'&&x.q===1));S.items[0].btu=24000;ok('24,000 BTU gets a 20 A breaker',W.circuits()[0].mcb===20);
reset();S.house=W.clone(W.PRESETS['4-bedroom']);W.autoDesign();ok('auto design picks aircons that fit the rooms',W.acRuns().every(a=>!a.small),W.acRuns().map(a=>[a.room,a.btu,a.size]));ok('auto design has a smoke alarm and extractor fans',S.items.some(i=>i.t==='smoke')&&S.items.some(i=>i.t==='xfan'));ok('auto design has no placement errors',!W.checks().some(q=>q.lv==='bad'),W.checks());
// 9d. Second building
reset();put('db',0,0);put('sub',20,5);r=chk('B1').r;ok('sub-board: 32 A on 6 mm² armoured',W.circuits()[0].mcb===32&&r.it===49,r.it);ok('its cable is in the list',W.boq().some(x=>/armoured cable \(sub-board\)/.test(x.n)));

// 10. Site check sums, and jobs keep their own numbers
reset();S.house=W.clone(W.PRESETS['3-bedroom']);W.autoDesign();const red=W.siteRows().find(x=>/^2.5 mm² single-core, red/.test(x.n));S.site.rows[red.n]={b:String(red.q+50),l:'20'};let sr=W.siteRows().find(x=>x.n===red.n);
ok('used = bought − left over',sr.used===red.q+30);near('difference %',sr.pct,30/red.q*100,1e-9);ok('one item filled in',W.siteSum().done===1);near('cable total uses only filled items',W.siteSum().cable.pct,30/red.q*100,1e-9);
S.site.rows[red.n]={b:'',l:''};ok('an empty box is not counted as zero',W.siteSum().done===0);S.site.rows[red.n]={b:'0',l:''};ok('a typed zero is counted',W.siteSum().done===1);
S.site.rows[red.n]={b:'100',l:'0'};S.cs.ra=80;S.cs.join='jb';const saved=W.clone(W.snapD());W.load({house:S.house,items:S.items});ok('another job starts with an empty site check',W.siteSum().done===0&&S.cs.ra===0&&S.cs.join==='loop');W.load(saved);ok('a saved job brings its site check back',W.siteSum().done===1&&S.cs.ra===80&&S.cs.join==='jb');

console.log(`${pass} passed, ${fail} failed (${designs} complete house designs checked)`);process.exit(fail?1:0);
