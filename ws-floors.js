// ---------- a second floor ----------
// The floor that is open lives in S.house, S.items and S.furni, as before. The other one waits in S.fl.st. S.fl is null for a house with one floor.
const FLN=['Ground floor','Upstairs'],FLH=2.95,isUp=()=>!!S.fl&&S.fl.cur===1;
// does something on the other floor and comes back
function withFloor(n,fn){const f=S.fl;if(!f||f.cur===n)return fn();const o=f.st[n],c=f.cur,a={house:S.house,items:S.items,furni:S.furni};S.house=o.house;S.items=o.items;S.furni=o.furni;f.st[c]=a;f.st[n]=null;f.cur=n;try{return fn()}finally{f.st[n]={house:S.house,items:S.items,furni:S.furni};S.house=a.house;S.items=a.items;S.furni=a.furni;f.cur=c;f.st[c]=null}}
const floors=()=>S.fl?[0,1]:[0],eachFloor=fn=>floors().map(n=>withFloor(n,()=>fn(n))),allItems=()=>eachFloor(()=>S.items).flat(),allCirc=()=>eachFloor(()=>circuits()).flat();
// the board upstairs is a point on the ground floor plan: it gets its cable from the main board
Object.assign(T,{up:{n:'Board upstairs (feeder)',w:0,c:'U',h:2.6,col:'#0F6E7C'}});CT.U={n:'Board upstairs',per:1,mcb:32,cab:'6 mm²',col:'#0F6E7C',div:1};
const upW=()=>S.fl?withFloor(1,()=>Math.round(demand(circuits()).md)):0,UPS={32:'6 mm²',40:'10 mm²',50:'10 mm²',63:'16 mm²'},upMcb=w=>[32,40,50,63].find(r=>r>=w/230*1.15)||63;
function syncUp(){if(!S.fl)return;const d=withFloor(1,()=>S.items.find(i=>i.t==='db'));withFloor(0,()=>{const u=S.items.find(i=>i.t==='up');if(!d){if(u)S.items=S.items.filter(i=>i!==u);return}if(u){u.x=d.x;u.y=d.y}else S.items.push({id:uid++,t:'up',x:d.x,y:d.y})})}
// what the cable from the main board adds to the circuits upstairs: volts lost, and ohms in the loop
function upFeed(){return withFloor(0,()=>{const c=circuits().find(c=>c.c==='U');if(!c)return{vd:0,r:0,c:null};const r=sizeCalc(c,parseFloat(c.cab));return{vd:r.vd+r.vdT,r:r.r12,c,L:r.L}})}
const upBacked=()=>withFloor(0,()=>{const c=circuits().find(c=>c.c==='U');return!!c&&essential(c.id)});
// first idea for the rooms upstairs: a corridor in the middle, bedrooms and a bathroom along it
function upHouse(){const b=bbox(),hz=b.w>=b.h,L=hz?b.w:b.h,W=hz?b.h:b.w,c=1.4,d1=Math.round((W-c)/2*20)/20,d2=W-c-d1,out=[],nb=S.house.filter(r=>has(r,'bed')).length,R=(n,a,u,l,w,s)=>out.push(hz?{n,x:b.x+a,y:b.y+u,w:l,h:w,d:s.map(q=>({s:q[0],o:q[1],w:q[2]}))}:{n,x:b.x+u,y:b.y+a,w,h:l,d:s.map(q=>({s:{S:'E',N:'W'}[q[0]],o:q[1],w:q[2]}))});let k0=nb+1;
  if(W<6.5){R('Room upstairs',0,0,L,W,[]);return out}const row=(u,w,side,names)=>{let a=0;const tot=names.reduce((s,n)=>s+n[1],0);names.forEach(([n,p],i)=>{const l=i===names.length-1?L-a:Math.round(L*p/tot*20)/20;R(n,a,u,l,w,[[side,.4,.9]]);a+=l})},n=Math.max(1,Math.floor((L-2.6)/4));
  row(0,d1,'S',[...Array(n)].flatMap((_,i)=>i===0?[['Bedroom '+k0++,4],['Bathroom upstairs',2.3]]:[['Bedroom '+k0++,4]]));R('Corridor',0,d1,L,c,[]);row(d1+c,d2,'N',[['Family lounge',5],...[...Array(Math.max(1,n-1))].map(()=>['Bedroom '+k0++,4])]);return out}
function floorTo(n){const f=S.fl;if(!f||f.cur===n)return;f.st[f.cur]={house:S.house,items:S.items,furni:S.furni};const o=f.st[n];S.house=o.house;S.items=o.items;S.furni=o.furni;f.st[n]=null;f.cur=n;S.sel=null;S.selR=-1;S.walk=null;hist.length=0;syncUp()}
function drawFl(){const on=!!S.fl;$('#flBar').innerHTML=on?FLN.map((n,i)=>`<button data-fl="${i}" aria-pressed="${S.fl.cur===i}">${n}</button>`).join(''):'';const t=$$('nav button').find(b=>b.getAttribute('aria-pressed')==='true');$('#flBar').hidden=!on||!t||!['plan','v3d','calc','sheet','eng'].includes(t.dataset.tab);$('#bUp').textContent=on?'Remove the upstairs floor':'Add an upstairs floor'}
$('#flBar').onclick=e=>{const b=e.target.closest('[data-fl]');if(!b)return;floorTo(+b.dataset.fl);resetSim();drawPal();fit();draw();if(!$('#eng').hidden)drawEng()};
$('#bUp').onclick=()=>{if(S.fl){if(!$('#bUp').dataset.ok){$('#bUp').dataset.ok='1';$('#bUp').textContent='Tap again to remove it';setTimeout(()=>{delete $('#bUp').dataset.ok;drawFl()},4000);return}delete $('#bUp').dataset.ok;floorTo(0);S.fl=null;S.items=S.items.filter(i=>i.t!=='up');Object.keys(S.cabOv).forEach(k0=>{if(/^U/.test(k0))delete S.cabOv[k0]});hist.length=0;draw();toast('The house has one floor again');return}
  if(!S.house.length)return toast('Draw the ground floor first');S.fl={cur:0,st:[null,{house:upHouse(),items:[],furni:[]}]};floorTo(1);autoDesign();syncUp();resetSim();fit();draw();toast('Upstairs added with a first idea for the rooms. Change them with Edit rooms, then tap Auto-design again')};
// thin lines of the other floor under the plan
function ghostSVG(F){if(!S.fl)return'';return withFloor(S.fl.cur?0:1,()=>S.house.map(r=>`<rect x="${F(r.x)}" y="${F(r.y)}" width="${F(r.w)}" height="${F(r.h)}" fill="none" stroke="#00A5B2" stroke-width="2" stroke-dasharray="3 7" opacity=".55"/>`).join(''))}
