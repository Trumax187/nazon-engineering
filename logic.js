// NAZON CS Lab: logic engine - gate circuits, Boolean expression parser, truth tables, Quine-McCluskey simplification
const LOGIC=(()=>{
const GATES={AND:{n:2,f:a=>a[0]&a[1]},OR:{n:2,f:a=>a[0]|a[1]},NOT:{n:1,f:a=>1-a[0]},NAND:{n:2,f:a=>1-(a[0]&a[1])},NOR:{n:2,f:a=>1-(a[0]|a[1])},XOR:{n:2,f:a=>a[0]^a[1]},XNOR:{n:2,f:a=>1-(a[0]^a[1])},IN:{n:0},OUT:{n:1,f:a=>a[0]}};
// circuit: {nodes:[{id,type,label,ins:[srcId|null]}]}; inputs map label->0/1
function evaluate(c,vals){const by={},memo={},st={};c.nodes.forEach(n=>by[n.id]=n);
  const ev=id=>{if(id==null)return null;if(id in memo)return memo[id];if(st[id])throw new Error('The circuit has a loop: an output feeds back into its own input. Loops make memory circuits (latches), which this simulator does not model.');st[id]=1;const n=by[id];if(!n)return null;let v;
    if(n.type==='IN')v=vals[n.label]?1:0;else{const ins=n.ins.slice(0,GATES[n.type].n).map(ev);v=ins.some(x=>x==null)?null:GATES[n.type].f(ins)}st[id]=0;return memo[id]=v};
  const out={};c.nodes.forEach(n=>{out[n.id]=ev(n.id)});return out}
function circuitTable(c){const ins=c.nodes.filter(n=>n.type==='IN').map(n=>n.label).sort(),outs=c.nodes.filter(n=>n.type==='OUT');if(ins.length>6)throw new Error('Use at most 6 inputs for a truth table.');
  const rows=[];for(let m=0;m<1<<ins.length;m++){const v={};ins.forEach((l,i)=>v[l]=(m>>(ins.length-1-i))&1);const r=evaluate(c,v);rows.push({v,o:outs.map(o=>r[o.id])})}return{ins,outs:outs.map(o=>o.label),rows}}
// ---- expression parser: NOT (! ~ ' NOT), AND (& . * · AND, or juxtaposition), OR (+ | OR), XOR (^ ⊕ XOR), constants 0 1
function tokenize(s){const t=[];let i=0;s=s.replace(/\bAND\b/gi,'&').replace(/\bOR\b/gi,'+').replace(/\bXOR\b/gi,'^').replace(/\bNOT\b/gi,'!');
  while(i<s.length){const c=s[i];if(/\s/.test(c)){i++;continue}if(/[A-Za-z]/.test(c)){t.push({k:'v',v:c.toUpperCase()});i++;continue}if(c==='0'||c==='1'){t.push({k:'c',v:+c});i++;continue}
    if('&.*·'.includes(c)){t.push({k:'and'});i++;continue}if('+|'.includes(c)){t.push({k:'or'});i++;continue}if('^⊕'.includes(c)){t.push({k:'xor'});i++;continue}if('!~¬'.includes(c)){t.push({k:'not'});i++;continue}
    if(c==="'"){t.push({k:'post'});i++;continue}if(c==='('||c===')'){t.push({k:c});i++;continue}throw new Error(`I don't understand "${c}" at position ${i+1}. Use letters for inputs, + for OR, · or & for AND, ' or ! for NOT, ^ for XOR.`)}return t}
function parse(src){const t=tokenize(src);let p=0;const peek=()=>t[p],eat=k=>{if(!t[p]||t[p].k!==k)throw new Error(k===')'?'A bracket is not closed.':`Expected ${k}.`);return t[p++]};
  const prim=()=>{const x=peek();if(!x)throw new Error('The expression ends too early.');let n;if(x.k==='not'){p++;n={op:'NOT',a:prim()}}else if(x.k==='v'){p++;n={op:'VAR',v:x.v}}else if(x.k==='c'){p++;n={op:'C',v:x.v}}else if(x.k==='('){p++;n=orE();eat(')')}else throw new Error('Something is missing before an operator.');
    while(peek()&&peek().k==='post'){p++;n={op:'NOT',a:n}}return n};
  const andE=()=>{let n=prim();while(peek()&&(peek().k==='and'||peek().k==='v'||peek().k==='c'||peek().k==='('||peek().k==='not')){if(peek().k==='and')p++;n={op:'AND',a:n,b:prim()}}return n};
  const xorE=()=>{let n=andE();while(peek()&&peek().k==='xor'){p++;n={op:'XOR',a:n,b:andE()}}return n};
  const orE=()=>{let n=xorE();while(peek()&&peek().k==='or'){p++;n={op:'OR',a:n,b:xorE()}}return n};
  if(!t.length)throw new Error('Type an expression, for example A·B + C\'.');const r=orE();if(p<t.length)throw new Error(t[p].k===')'?'There is an extra closing bracket.':'Something is missing between two parts.');return r}
const vars=(n,s=new Set())=>{if(n.op==='VAR')s.add(n.v);if(n.a)vars(n.a,s);if(n.b)vars(n.b,s);return[...s].sort()};
const ev=(n,v)=>n.op==='VAR'?v[n.v]:n.op==='C'?n.v:n.op==='NOT'?1-ev(n.a,v):n.op==='AND'?ev(n.a,v)&ev(n.b,v):n.op==='OR'?ev(n.a,v)|ev(n.b,v):ev(n.a,v)^ev(n.b,v);
function exprTable(src){const ast=parse(src),vs=vars(ast);if(vs.length>6)throw new Error('Use at most 6 variables.');const rows=[],mins=[];
  for(let m=0;m<1<<vs.length;m++){const v={};vs.forEach((x,i)=>v[x]=(m>>(vs.length-1-i))&1);const o=ev(ast,v);rows.push({m,v,o});if(o)mins.push(m)}return{ast,vars:vs,rows,mins}}
const lit=(vs,m)=>vs.map((x,i)=>(m>>(vs.length-1-i))&1?x:x+"'").join('·');
const sop=(vs,mins)=>mins.length?mins.map(m=>lit(vs,m)).join(' + '):'0';
// Quine-McCluskey: prime implicants, essential ones, then greedy cover
function simplify(vs,mins){const n=vs.length;if(!mins.length)return{expr:'0',primes:[]};if(mins.length===1<<n)return{expr:'1',primes:[]};
  let groups=mins.map(m=>({b:m.toString(2).padStart(n,'0'),ms:[m]}));const primes=[];
  while(groups.length){const used=new Set(),next=[],seen=new Set();
    for(let i=0;i<groups.length;i++)for(let j=i+1;j<groups.length;j++){const a=groups[i].b,b=groups[j].b;let d=0,k=-1;for(let x=0;x<n;x++)if(a[x]!==b[x]){d++;k=x}
      if(d===1&&a[k]!=='-'&&b[k]!=='-'){const nb=a.slice(0,k)+'-'+a.slice(k+1);used.add(i);used.add(j);if(!seen.has(nb)){seen.add(nb);next.push({b:nb,ms:[...new Set([...groups[i].ms,...groups[j].ms])].sort((x,y)=>x-y)})}}}
    groups.forEach((g,i)=>{if(!used.has(i)&&!primes.some(p=>p.b===g.b))primes.push(g)});groups=next}
  const chosen=[],left=new Set(mins);
  mins.forEach(m=>{const cov=primes.filter(p=>p.ms.includes(m));if(cov.length===1&&!chosen.includes(cov[0]))chosen.push(cov[0])});
  chosen.forEach(p=>p.ms.forEach(m=>left.delete(m)));
  while(left.size){let best=null,bc=-1;primes.forEach(p=>{if(chosen.includes(p))return;const c=p.ms.filter(m=>left.has(m)).length,lits=p.b.replace(/-/g,'').length;if(c>bc||(c===bc&&best&&lits<best.b.replace(/-/g,'').length)){best=p;bc=c}});chosen.push(best);best.ms.forEach(m=>left.delete(m))}
  const term=b=>{const t=b.split('').map((c,i)=>c==='-'?'':c==='1'?vs[i]:vs[i]+"'").filter(Boolean);return t.length?t.join('·'):'1'};
  return{expr:chosen.map(p=>term(p.b)).join(' + '),primes:primes.map(p=>({term:term(p.b),ms:p.ms,essential:chosen.includes(p)}))}}
function equivalent(a,b){const A=parse(a),B=parse(b),vs=[...new Set([...vars(A),...vars(B)])].sort();for(let m=0;m<1<<vs.length;m++){const v={};vs.forEach((x,i)=>v[x]=(m>>(vs.length-1-i))&1);if(ev(A,v)!==ev(B,v))return{same:false,v}}return{same:true}}
return{GATES,evaluate,circuitTable,parse,exprTable,simplify,sop,equivalent,vars};
})();
if(typeof module!=='undefined')module.exports=LOGIC;
