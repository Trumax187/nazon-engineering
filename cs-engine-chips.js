// NAZON CS Lab engine: turns a gate circuit into real 14-pin 74HC chips, with pin numbers and a wiring list. No UI.
const CHIPS=(()=>{
  // out = output pin, ins = input pins, for each gate inside the chip (from the 74HC data sheets). Pin 14 is +5 V, pin 7 is ground.
  const std=[{ins:[1,2],out:3},{ins:[4,5],out:6},{ins:[9,10],out:8},{ins:[12,13],out:11}];
  const PART={AND:{p:'74HC08',n:'quad 2-input AND',g:std},OR:{p:'74HC32',n:'quad 2-input OR',g:std},NAND:{p:'74HC00',n:'quad 2-input NAND',g:std},XOR:{p:'74HC86',n:'quad 2-input XOR',g:std},
    NOR:{p:'74HC02',n:'quad 2-input NOR',g:[{ins:[2,3],out:1},{ins:[5,6],out:4},{ins:[8,9],out:10},{ins:[11,12],out:13}]},
    XNOR:{p:'74HC7266',n:'quad 2-input XNOR',g:[{ins:[1,2],out:3},{ins:[5,6],out:4},{ins:[8,9],out:10},{ins:[12,13],out:11}]},
    NOT:{p:'74HC04',n:'hex inverter (NOT)',g:[{ins:[1],out:2},{ins:[3],out:4},{ins:[5],out:6},{ins:[9],out:8},{ins:[11],out:10},{ins:[13],out:12}]}};
  // C = {nodes:[{id,type,label,ins}]}. Returns chips, one wire per connection, and pins left open.
  function build(C){const chips=[],at={},by=id=>C.nodes.find(n=>n.id===id);
    C.nodes.forEach(n=>{const P=PART[n.type];if(!P)return;let c=chips.find(c=>c.type===n.type&&c.used.length<P.g.length);if(!c){c={type:n.type,part:P.p,name:P.n,no:chips.length+1,used:[]};chips.push(c)}at[n.id]={chip:c.no,gate:P.g[c.used.length]};c.used.push(n.id)});
    const wires=[],open=[],src=id=>{const n=by(id);return!n?null:n.type==='IN'?{sw:n.label,net:id}:at[id]?{chip:at[id].chip,pin:at[id].gate.out,net:id}:null},ends={};
    C.nodes.forEach(n=>{if(n.type==='IN')return;const pins=n.type==='OUT'?[{led:n.label}]:at[n.id].gate.ins.map(p=>({chip:at[n.id].chip,pin:p}));pins.forEach((to,k)=>{const s=n.ins[k]==null?null:src(n.ins[k]);if(!s){open.push(to);return}(ends[s.net]=ends[s.net]||[]).push(to)})});
    // each output feeds its first pin; the next wire goes on from that pin, as you would do on a breadboard (LEDs last: nothing plugs on after them)
    Object.entries(ends).forEach(([net,to])=>{let from=src(+net);to.sort((a,b)=>(a.led?1:0)-(b.led?1:0));to.forEach(t=>{wires.push({net:+net,from,to:t});if(!t.led)from=t})});
    const spare=[];chips.forEach(c=>PART[c.type].g.slice(c.used.length).forEach(g=>g.ins.forEach(p=>spare.push({chip:c.no,pin:p}))));
    return{chips,wires,open,spare}}
  const F={AND:a=>a[0]&a[1],OR:a=>a[0]|a[1],NAND:a=>1-(a[0]&a[1]),NOR:a=>1-(a[0]|a[1]),XOR:a=>a[0]^a[1],XNOR:a=>1-(a[0]^a[1]),NOT:a=>1-a[0]};
  // works out the LEDs from the wiring list and the chip data alone: used by the tests to prove the wiring is right
  function trace(B,sw){const key=e=>e.sw!=null?'s'+e.sw:e.led!=null?'l'+e.led:e.chip+':'+e.pin,val={};Object.entries(sw).forEach(([k,v])=>val['s'+k]=v);
    for(let i=0;i<60;i++){B.wires.forEach(w=>{if(val[key(w.from)]!=null)val[key(w.to)]=val[key(w.from)]});B.chips.forEach(c=>PART[c.type].g.forEach(g=>{const a=g.ins.map(p=>val[c.no+':'+p]);if(a.every(x=>x!=null))val[c.no+':'+g.out]=F[c.type](a)}))}
    const o={};Object.keys(val).filter(k=>k[0]==='l').forEach(k=>o[k.slice(1)]=val[k]);return o}
  const name=(e,B)=>e.sw!=null?`Switch ${e.sw}`:e.led!=null?`LED ${e.led}`:`Chip ${e.chip} (${B.chips[e.chip-1].part}) pin ${e.pin}`;
  return{PART,build,trace,name}})();
if(typeof module!=='undefined')module.exports=CHIPS;
