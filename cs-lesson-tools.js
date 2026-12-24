// NAZON CS Lab: small tools for writing lessons with the full academic standard: question types, tables, SQL listings and sample data.
const LTOOL=(()=>{const mc=(q,o,a,why,x={})=>({k:'mcq',q,o,a,why,...x}),num=(q,n,why,hint,x={})=>({k:'num',q,num:n,why,hint,...x}),word=(q,ans,why,hint,x={})=>({k:'text',q,ans,why,hint,...x});
  const h=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;'),sql=s=>`<pre class="code sq1 hl">${h(s)}</pre>`,run=s=>sql(s)+'<button class="tryq" onclick="trySQL(this)">Run this in the lab ›</button>';
  const cell=v=>v==null?'<td class="nu">NULL</td>':`<td>${typeof v==='string'?h(v):v}</td>`,TAB=(cols,rows)=>`<div class="tw"><table class="rg"><tr>${cols.map(c=>`<th>${c}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(cell).join('')}</tr>`).join('')}</table></div>`;
  const lit=v=>v==null?'NULL':typeof v==='number'?String(v):"'"+String(v).replace(/'/g,"''")+"'",ins=(t,rows)=>rows.length?`INSERT INTO ${t} VALUES\n${rows.map(r=>'('+r.map(lit).join(', ')+')').join(',\n')};\n`:'';
  const pick=(rnd,a)=>a[rnd(a.length)],some=(rnd,a,n)=>{const b=a.slice(),o=[];while(o.length<n)o.push(b.splice(rnd(b.length),1)[0]);return o},T=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,','),r2=n=>Math.round(n*100)/100;
  // a knowledge check: some questions with new numbers, the others from a pool
  const check=(G,POOL,n=10,pass=70)=>({n,pass,make(rnd){const q=G.map(g=>g(rnd)),p=some(rnd,POOL,n-G.length);return some(rnd,[...q,...p],n)}});
  // step of an experiment: the last table that came back must have these rows
  const rowsAre=(want,say)=>r=>({ok:JSON.stringify(r.last.rows)===JSON.stringify(want),v:say(r.last.rows,r)}),refused=re=>r=>({ok:re.test(r.err||''),v:r.err?'refused: '+r.err:'accepted'});
  return{mc,num,word,sql,run,TAB,lit,ins,pick,some,T,r2,check,rowsAre,refused}})();
if(typeof module!=='undefined')module.exports={LTOOL};
