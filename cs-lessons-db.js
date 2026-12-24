// NAZON CS Lab: the course Databases. Every lesson has a file of its own, with the full academic standard: cs-lesson-db1.js to cs-lesson-db7.js, and lesson 5 in cs-lessons-normal.js.
const DBSQL=(sql,go=true)=>{const e=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');return`<pre class="code sq1 hl">${e(sql)}</pre>${go?'<button class="tryq" onclick="trySQL(this)">Run this in the lab ›</button>':''}`};
const trySQL=b=>{sessionStorage.setItem('nz-preset',JSON.stringify({sql:b.previousElementSibling.textContent,db:'shop'}));location.hash='#/lab/sql'};
const DBC=(N=>['DB1','DB2','DB3','DB4','DB5','DB6','DB7'].map((k,i)=>N?require(k==='DB5'?'./cs-lessons-normal.js':`./cs-lesson-db${i+1}.js`)[k]:[DB1,DB2,DB3,DB4,DB5,DB6,DB7][i]))(typeof DB1==='undefined');
// study time of the short versions that these lessons had before. A certificate counts it for whoever finished only the short version
const DBOLD={db1:35,db2:45,db3:40,db4:50,db5:55,db6:45,db7:50};DBC.forEach(l=>l.mins0=DBOLD[l.id]);
// spread the right answers over the four places
DBC.forEach((l,n)=>l.quiz.forEach((q,i)=>{const k=(n*3+i*5+1)%4,s=a=>{[a[q.a],a[k]]=[a[k],a[q.a]]};s(q.o);s(q.why);q.a=k}));
if(typeof module!=='undefined')module.exports={DBC};
