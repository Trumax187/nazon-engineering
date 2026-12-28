// Writes random designs and the app's answers to a file; ws-test-crosscheck.py works them out again on its own.
const W=require('./ws-test-harness.js')(),fs=require('fs'),{S}=W;let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,pick=a=>a[Math.floor(rnd()*a.length)],out=[];
for(let k=0;k<1500;k++){S.items=[];S.house=[];S.cabOv={};S.phOv={};S.supply=pick(['1ph','3ph']);S.cs={amb:pick([30,35,40,45,50]),grp:pick([1,2,3,4,6,9]),meth:pick(['A','B']),ze:pick([.2,.35,.8,1.2]),join:pick(['loop','jb']),ra:0,per:pick([3,4,5,6,7,8])};
  let id=1;const put=t=>S.items.push({id:id++,t,x:Math.round(rnd()*400)/20,y:Math.round(rnd()*300)/20});put('db');put('meter');
  [['light',14],['socket',18],['geyser',2],['ac',3],['stove',1],['bore',1]].forEach(([t,n])=>{for(let i=Math.floor(rnd()*(n+1));i>0;i--)put(t)});
  const cs=W.circuits(),d=W.demand(cs),f=W.feed(d);
  out.push({items:S.items,supply:S.supply,cs:S.cs,md:d.md,a:d.a,main:d.main,feed:f.sz,rows:W.cableCheck().map(({c,r,rec})=>({id:c.id,c:c.c,ids:c.items.map(i=>i.id),tree:W.legs(c.items,S.items[0]).map(([a,p])=>[a===S.items[0]?0:a.id,p.id]),mcb:c.mcb,size:r.size,L:r.L,ib:r.ib,iz:r.iz,pct:r.pct,ipsc:r.ipsc,pass:r.pass,rec}))})}
fs.writeFileSync(process.argv[2]||'/tmp/ws-cases.json',JSON.stringify(out));console.log(out.length+' designs written');
