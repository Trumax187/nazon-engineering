// NAZON CS Lab engine: functional dependencies and normal forms. A dependency is [left, right], both lists of column names. No UI.
const FD=(()=>{const D=typeof DBE!=='undefined'?DBE:require('./cs-engine-db.js').DBE,sub=(a,b)=>a.every(x=>b.includes(x)),same=(a,b)=>a.length===b.length&&sub(a,b);
  // closure with every step, so that a student can follow it
  function trace(X,F){const S=X.slice(),steps=[];let go=true;while(go){go=false;F.forEach(([l,r],i)=>{const n=r.filter(a=>!S.includes(a));if(n.length&&sub(l,S)){S.push(...n);steps.push({i,l,r,add:n,now:S.slice()});go=true}})}return{set:S,steps}}
  const keys=(A,F)=>D.keys(A,F),superkey=(X,A,F)=>sub(A,trace(X,F).set),prime=(A,F)=>{const p=new Set(keys(A,F).flat());return A.filter(a=>p.has(a))};
  // does X -> Y follow from F?
  const implies=(F,[l,r])=>sub(r,trace(l,F).set);
  // highest normal form (1, 2, 3 or 3.5 for Boyce-Codd) and the dependency that stops it from being higher
  function normal(A,F){const K=keys(A,F),P=new Set(K.flat()),part=l=>K.some(k=>l.length<k.length&&sub(l,k)),V=[];D.project(A,F).forEach(([l,r])=>{if(sub(A,trace(l,F).set))return;r.forEach(a=>V.push({l,a,nf:P.has(a)?3:part(l)?1:2}))});V.sort((x,y)=>x.nf-y.nf||x.l.length-y.l.length);return V.length?{nf:V[0].nf,why:V[0],all:V,K}:{nf:3.5,why:null,all:[],K}}
  const NAME={1:'1NF',2:'2NF',3:'3NF',3.5:'BCNF'};
  // a smallest equivalent list: one column on every right side, nothing unnecessary
  function minimal(F){let G=F.flatMap(([l,r])=>r.filter(a=>!l.includes(a)).map(a=>[l.slice(),[a]]));G=G.map(([l,r])=>{let L=l.slice();l.forEach(x=>{const t=L.filter(y=>y!==x);if(t.length&&sub(r,trace(t,G).set))L=t});return[L,r]});for(let i=0;i<G.length;){const rest=G.filter((_,j)=>j!==i);if(implies(rest,G[i]))G=rest;else i++}return G}
  // third normal form by synthesis: one table for each left side, and one that holds a key
  function synth(A,F){const m=new Map();minimal(F).forEach(([l,r])=>{const k=l.slice().sort().join('|');if(!m.has(k))m.set(k,l.slice());m.get(k).push(...r.filter(a=>!m.get(k).includes(a)))});let T=[...m.values()];const K=keys(A,F);if(!T.some(t=>K.some(k=>sub(k,t))))T.push(K[0].slice());T=T.filter((t,i)=>!T.some((u,j)=>i!==j&&sub(t,u)&&(t.length<u.length||i>j)));return T.map(t=>A.filter(a=>t.includes(a)))}
  // does the split into tables keep every dependency checkable inside one table?
  function preserved(T,F){return F.filter(([l,r])=>{let S=l.slice(),go=true;while(go){go=false;T.forEach(t=>{const n=trace(S.filter(a=>t.includes(a)),F).set.filter(a=>t.includes(a)&&!S.includes(a));if(n.length){S.push(...n);go=true}})}return!sub(r,S)})}
  // ---------- on real rows ----------
  const cut=(cols,rows,t)=>{const s=new Map();rows.forEach(r=>{const v=t.map(a=>r[cols.indexOf(a)]);s.set(JSON.stringify(v),v)});return[...s.values()]};
  function njoin(a,ra,b,rb){const c=a.filter(x=>b.includes(x)),ex=b.filter(x=>!a.includes(x)),out=[];ra.forEach(p=>rb.forEach(q=>{if(c.every(x=>p[a.indexOf(x)]===q[b.indexOf(x)]))out.push([...p,...ex.map(x=>q[b.indexOf(x)])])}));return{cols:[...a,...ex],rows:out}}
  // two rows that disagree with X -> Y, or null
  function refute(cols,rows,[l,r]){const m=new Map();for(let i=0;i<rows.length;i++){const k=JSON.stringify(l.map(a=>rows[i][cols.indexOf(a)])),v=JSON.stringify(r.map(a=>rows[i][cols.indexOf(a)]));if(!m.has(k))m.set(k,[i,v]);else if(m.get(k)[1]!==v)return[m.get(k)[0],i]}return null}
  function split(cols,rows,t1,t2){const a=cut(cols,rows,t1),b=cut(cols,rows,t2),j=njoin(t1,a,t2,b),real=new Set(cut(cols,rows,j.cols).map(r=>JSON.stringify(r)));return{a,b,cols:j.cols,rows:j.rows,extra:j.rows.map((r,i)=>real.has(JSON.stringify(r))?-1:i).filter(i=>i>=0),real:real.size}}
  // ---------- random questions ----------
  function random(rnd,n=5,m=4){const A='ABCDEFG'.slice(0,n).split(''),pick=(k,not=[])=>{const p=A.filter(a=>!not.includes(a)),o=[];while(o.length<k)o.push(p.splice(rnd(p.length),1)[0]);return o.sort()},F=[];while(F.length<m){const l=pick(1+(rnd(3)===0?1:0)),r=pick(1,l);if(!F.some(f=>same(f[0],l)&&same(f[1],r)))F.push([l,r])}return{A,F}}
  const show=(F)=>F.map(([l,r])=>`${l.join('')} → ${r.join('')}`).join(', '),tell=t=>t.steps.map(s=>`${s.l.join('')} → ${s.r.join('')} adds ${s.add.join('')}`).join('; ');
  return{trace,keys,superkey,prime,implies,normal,NAME,minimal,synth,preserved,cut,njoin,refute,split,random,show,tell,sub,same}})();
if(typeof module!=='undefined')module.exports={FD};
