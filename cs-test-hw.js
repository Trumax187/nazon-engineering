// Tests for the computer hardware engine. Run: node cs-test-hw.js
const HW=require('./cs-engine-hw.js');let pass=0,fail=0;const ok=(n,c,x)=>{c?pass++:(fail++,console.log('✗',n,x??''))};
const {P,ORDER}=HW;let off=[];
ok('11 parts',ORDER.length===11&&ORDER.every(k=>P[k]));
for(const k of ORDER){const r=HW.remove(off,k);ok('remove in order: '+k,r.ok,r.msg);off.push(k)}
for(const k of ['board','psu','hdd','cpu','ram','ssd','cooler','gpu','cables','panel','cord']){const r=HW.fit(off,k);ok('fit in order: '+k,r.ok,r.msg);off=off.filter(x=>x!==k)}
ok('complete again',off.length===0);
ok('cannot open while plugged in',!HW.remove([],'panel').ok);ok('CPU needs the cooler off',!HW.remove(['cord','panel','cables'],'cpu').ok);ok('SSD is under the graphics card',!HW.remove(['cord','panel','cables'],'ssd').ok);
ok('cannot take a part out twice',!HW.remove(['cord'],'cord').ok);ok('cannot fit a fitted part',!HW.fit([],'cord').ok);
ok('mains goes in last',ORDER.filter(k=>k!=='cord').every(k=>!HW.fit(['cord',k],'cord').ok||!(['panel'].includes(k))));
// every state reachable by legal moves can always be finished: no dead ends in either direction
const seen=new Set(),q=[[]];let dead=0;while(q.length){const s=q.pop(),key=s.slice().sort().join();if(seen.has(key))continue;seen.add(key);const out=ORDER.filter(k=>HW.remove(s,k).ok),inn=ORDER.filter(k=>HW.fit(s,k).ok);if(s.length<11&&!out.length)dead++;if(s.length&&!inn.length)dead++;
  ORDER.forEach(k=>{const r=s.includes(k)?HW.fit(s,k):HW.remove(s,k);ok('refusals explain themselves',r.ok||r.msg.length>12)});
  out.forEach(k=>q.push([...s,k]));inn.forEach(k=>q.push(s.filter(x=>x!==k)))}
ok('no dead ends',dead===0,dead);ok('many states explored',seen.size>40,seen.size);
const pw=(...a)=>HW.power(a).k;ok('complete computer starts',pw()==='ok');ok('no lead: dead',pw('cord')==='dead');ok('no power supply: dead',pw('psu')==='dead');ok('no memory: beeps',pw('ram')==='noram'&&HW.power(['ram']).beep===3);ok('no graphics: no picture',pw('gpu')==='nogpu'&&!HW.power(['gpu']).screen);
ok('no SSD: no operating system',pw('ssd')==='noos');ok('no hard disk: still starts',pw('hdd')==='ok');ok('no processor: no beep',pw('cpu')==='nocpu'&&!HW.power(['cpu']).beep);ok('no cooler: shuts down',pw('cooler')==='hot');ok('the first missing link decides',pw('ram','cord')==='dead'&&pw('ssd','ram')==='noram');
ok('dead computers have no fans or lights',ORDER.every(k=>{const r=HW.power([k]);return r.k!=='dead'||(!r.fans&&!r.lights&&!r.beep)}));
ok('8 faults, each with a real part, a fix and a reason',HW.FAULTS.length===8&&HW.FAULTS.every(f=>P[f.part]&&f.fix&&f.why&&f.signs.length===3&&Object.keys(f.wrong).every(k=>P[k]&&k!==f.part)));ok('each fault has a different part',new Set(HW.FAULTS.map(f=>f.part)).size===8);
console.log(`${pass} passed, ${fail} failed (${seen.size} states of the computer checked)`);process.exit(fail?1:0);
