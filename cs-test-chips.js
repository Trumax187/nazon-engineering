// Tests for the breadboard engine. Run: node cs-test-chips.js
const CHIPS=require('./cs-engine-chips.js'),LOGIC=require('./cs-engine-logic.js');let pass=0,fail=0;const ok=(n,c,x)=>{c?pass++:(fail++,console.log('✗',n,x??''))};
// data-sheet pinouts typed again here: [inputs..., output] for each gate
const DS={AND:'1,2,3 4,5,6 9,10,8 12,13,11',OR:'1,2,3 4,5,6 9,10,8 12,13,11',NAND:'1,2,3 4,5,6 9,10,8 12,13,11',XOR:'1,2,3 4,5,6 9,10,8 12,13,11',NOR:'2,3,1 5,6,4 8,9,10 11,12,13',XNOR:'1,2,3 5,6,4 8,9,10 12,13,11',NOT:'1,2 3,4 5,6 9,8 11,10 13,12'};
Object.entries(DS).forEach(([t,s])=>{ok('pinout '+CHIPS.PART[t].p,CHIPS.PART[t].g.map(g=>[...g.ins,g.out].join()).join(' ')===s);const all=CHIPS.PART[t].g.flatMap(g=>[...g.ins,g.out]).sort((a,b)=>a-b).join();ok('all 12 signal pins used once: '+t,all==='1,2,3,4,5,6,8,9,10,11,12,13')});
let seed=5;const rnd=n=>{seed=(seed*16807)%2147483647;return seed%n};let circuits=0;
for(let k=0;k<400;k++){const nodes=[],ni=1+rnd(4),ng=1+rnd(14);let id=1;for(let i=0;i<ni;i++)nodes.push({id:id++,type:'IN',label:'ABCD'[i],v:0,ins:[]});
  for(let i=0;i<ng;i++){const type=['AND','OR','NOT','NAND','NOR','XOR','XNOR'][rnd(7)],n=type==='NOT'?1:2;nodes.push({id:id++,type,ins:Array.from({length:n},()=>1+rnd(id-2))})}
  const no=1+rnd(3);for(let i=0;i<no;i++)nodes.push({id:id++,type:'OUT',label:'FGH'[i],ins:[1+rnd(ni+ng)]});
  const C={nodes},B=CHIPS.build(C);circuits++;const t=LOGIC.circuitTable(C);let same=true;t.rows.forEach(r=>{const o=CHIPS.trace(B,r.v);t.outs.forEach((l,i)=>{if(o[l]!==r.o[i])same=false})});ok('wiring gives the same truth table '+k,same);
  const dst=B.wires.map(w=>w.to.led!=null?'l'+w.to.led:w.to.chip+':'+w.to.pin);ok('no pin is fed twice '+k,new Set(dst).size===dst.length);ok('chips are filled before a new one is added '+k,B.chips.every((c,i)=>B.chips.slice(i+1).every(d=>d.type!==c.type||c.used.length===CHIPS.PART[c.type].g.length)))}
const half={nodes:[{id:1,type:'IN',label:'A',ins:[]},{id:2,type:'IN',label:'B',ins:[]},{id:3,type:'XOR',ins:[1,2]},{id:4,type:'AND',ins:[1,2]},{id:5,type:'OUT',label:'S',ins:[3]},{id:6,type:'OUT',label:'C',ins:[4]}]},H=CHIPS.build(half);
ok('half adder: one 74HC86 and one 74HC08',H.chips.map(c=>c.part).join()==='74HC86,74HC08');ok('half adder: 6 signal wires',H.wires.length===6,H.wires.length);ok('6 spare gates need 12 inputs tied to ground',H.spare.length===12);
half.nodes[2].ins=[1,null];ok('an open input is reported',CHIPS.build(half).open.length===1);
console.log(`${pass} passed, ${fail} failed (${circuits} random circuits traced pin by pin)`);process.exit(fail?1:0);
