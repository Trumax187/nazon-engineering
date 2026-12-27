// Tests of changing one room (ws-room.js): node ws-test-room.js
const W=require('./ws-test-harness.js')(),{S}=W;let ok=0,bad=0;const t=(n,v,x)=>{if(v)ok++;else{bad++;if(bad<25)console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,300))}};
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,pick=a=>a[Math.floor(rnd()*a.length)],r2=v=>+v.toFixed(2);
const J=o=>JSON.stringify(o),inR=(p,r,e=.001)=>p.x>=r.x-e&&p.x<=r.x+r.w+e&&p.y>=r.y-e&&p.y<=r.y+r.h+e,edge=(p,r)=>Math.min(Math.abs(p.x-r.x),Math.abs(r.x+r.w-p.x),Math.abs(p.y-r.y),Math.abs(r.y+r.h-p.y));
// ---- numbers and names ----
W.gdStart('Mr Test','Lusaka');
for(const[a,b]of[['3.6',3.6],['3,6',3.6],['3600',3.6],['4200',4.2],[' 12 ',12]])t(`${a} is read as ${b}`,Math.abs(W.rmNum(a)-b)<1e-9,W.rmNum(a));t('no number is not a number',isNaN(W.rmNum(''))&&isNaN(W.rmNum('abc')));
for(const[a,b]of[['Bedroom 2','Bedroom'],['Kids bedroom','Bedroom'],['Master bedroom','Master bedroom'],["Chanda's room",''],['En-suite bathroom','En-suite'],['Main kitchen','Kitchen'],['Lounge and kitchen',''],['Living and kitchen','']])t(`${a}: used as ${b||'nothing'}`,W.rmUse(a)===b,W.rmUse(a));
t('names given by the app are known',W.rmGiven('Room 5')&&W.rmGiven('Bedroom 2')&&W.rmGiven('Bathroom upstairs')&&!W.rmGiven("Chanda's room")&&!W.rmGiven('Kids bedroom'));
// ---- no example has two rooms with one name, because a switch finds its lights by the name of the room ----
const one=n=>W.eachFloor(()=>{const L=S.house.map(r=>r.n.toLowerCase());t(n+': every room has its own name',new Set(L).size===L.length,L)});
const HOUSES=Object.keys(W.PRESETS).filter(n=>W.PRESETS[n].length);
const house=(n,up)=>{W.gdStart('Mr Test','Lusaka');S.house=W.clone(W.PRESETS[n]);S.fl=null;if(up){S.fl={cur:0,st:[null,{house:W.upHouse(),items:[],furni:[]}]}}W.autoDesign();W.autoFurni();one(n+(up?' with upstairs':''))};
const big=n=>{W.gdStart('Mr Test','Lusaka',true);W.wkExample(n);W.eachFloor(()=>[0,2,3,4].forEach(W.wkSuggest));one(n)};
// ---- a new size, with every way for the rooms beside it ----
const edit=(n,z)=>{const i=Math.floor(rnd()*S.house.length),r=S.house[i],big=W.isW(),f=v=>Math.max(1.05,Math.round((v+(rnd()-.45)*(big?6:2))*20)/20),D={w:rnd()<.35?r.w:f(r.w),h:rnd()<.35?r.h:f(r.h),mx:pick([1,-1]),my:pick([1,-1]),nb:pick(['auto','auto','wall','only']),d:r.d},q=`${n}, ${r.n} ${r.w} × ${r.h} to ${D.w} × ${D.h}, ${D.nb}`,H0=W.clone(S.house),I0=W.clone(S.items),F0=W.clone(S.furni),before=J([S.house,S.items,S.furni]),P=W.rmPlan(i,D);
  t(q+': nothing is changed before it is saved',J([S.house,S.items,S.furni])===before);if(P.err){t(q+': the reason is said',/would be only/.test(P.err));return false}
  const H=P.house;t(q+': the room has its new size',Math.abs(H[i].w-D.w)<.011&&Math.abs(H[i].h-D.h)<.011,[H[i].w,H[i].h]);t(q+': only real numbers',!/null|NaN/.test(J([H,P.mv.map(m=>m.slice(1))])));
  // the wall that should stay stays
  if(D.nb==='only'){if(D.w!==r.w)t(q+': the other side wall stays',Math.abs(D.mx>0?H[i].x-r.x:H[i].x+H[i].w-r.x-r.w)<.011);t(q+': no other room changes',H.every((o,j)=>j===i||J(o)===J({...H0[j],d:o.d})&&o.d.length===H0[j].d.length))}
  else{let laps=0,torn=0;H0.forEach((a,x)=>H0.forEach((b,y)=>{if(y<=x)return;if(!W.rmOv(a,b)&&W.rmOv(H[x],H[y],.06))laps++;if(W.rmWall(a,b)&&!W.rmWall(H[x],H[y]))torn++}));t(q+': no room lies over another',!laps,laps);if(D.nb==='auto')t(q+': rooms that share a wall still share it',!torn,torn);
    if(D.nb==='wall'){const A=h=>h.reduce((s,o)=>s+o.w*o.h,0);if(P.beside[0]&&D.h===r.h&&D.w!==r.w&&Math.abs(Math.max(...H.map(o=>o.x+o.w))-Math.max(...H0.map(o=>o.x+o.w)))<.011&&Math.abs(Math.min(...H.map(o=>o.x))-Math.min(...H0.map(o=>o.x)))<.011)t(q+': the area of the house stays the same',Math.abs(A(H)-A(H0))<.3,[A(H),A(H0)])}}
  H.forEach((o,j)=>{o.d.forEach(d=>{const L=d.s==='N'||d.s==='S'?o.w:o.h;t(`${q}, ${o.n}: a door is inside its wall`,d.o>=-.001&&d.o+d.w<=L+.011,[d,L])});t(`${q}, ${o.n}: no door is lost`,o.d.length===H0[j].d.length)});
  // points and furniture stay in their room, and at their wall
  const at=new Map(P.mv.map(m=>[m[0],m])),chk=(L,what)=>L.forEach(it=>{const m=at.get(it),n=m?{x:m[1],y:m[2]}:it,j=H0.findIndex(o=>inR(it,o,0));if(j<0){if(D.nb!=='only')t(`${q}: ${what} ${it.t} outside stays outside`,!H.some(o=>n.x>o.x+.03&&n.x<o.x+o.w-.03&&n.y>o.y+.03&&n.y<o.y+o.h-.03),[it.x,it.y,n]);return}if(it.t==='pv')return;t(`${q}: ${what} ${it.t} stays in ${H0[j].n}`,inR(n,H[j],.03),[it.x,it.y,n,H[j].x,H[j].y,H[j].w,H[j].h]);if(what==='point'&&it.t!=='wmo'&&edge(it,H0[j])<=.05)t(`${q}: point ${it.t} stays at the wall`,edge(n,H[j])<=.11,[edge(it,H0[j]),edge(n,H[j])])});
  chk(S.items,'point');chk(S.furni,'furniture');const pv=S.items.filter(q=>q.t==='pv');if(pv.length>1){const a=at.get(pv[0]),b=at.get(pv[1]);t(q+': the panels stay side by side',!!a===!!b&&(!a||Math.abs((b[1]-a[1])-(pv[1].x-pv[0].x))<.02))}
  if(z){S.house=P.house;P.mv.forEach(([o,x,y])=>{o.x=x;o.y=y})}else{S.house=H0;S.items=I0;S.furni=F0}return true};
for(const n of HOUSES)for(const up of[false,true]){house(n,up);for(let z=0;z<45;z++)edit(n+(up?' with upstairs':''),false);const e0=W.checks().filter(q=>q.lv==='bad').length;t(n+': no error to begin with',!e0)}
for(const n of Object.keys(W.WPRE)){big(n);for(let z=0;z<25;z++)edit(n,false)}
// several changes one after the other: the design stays whole
for(const n of HOUSES){house(n);for(let z=0;z<6;z++){const i=Math.floor(rnd()*S.house.length),r=S.house[i],P=W.rmPlan(i,{w:r2(r.w+pick([-.3,.3,.5])),h:r.h,mx:1,my:1,nb:'auto',d:r.d});if(P.err)continue;S.house=P.house;P.mv.forEach(([o,x,y])=>{o.x=x;o.y=y})}t(n+': after six changes all circuits still work out',W.circuits().every(c=>{const db=S.items.find(i=>i.t==='db');return isFinite(W.runs(c,db).pipe)}));t(n+': every room still has a door',S.house.every(r=>W.has(r,'corridor','passage')||W.gdDoorOf(r)),S.house.filter(r=>!W.gdDoorOf(r)).map(r=>r.n))}
// there and back again gives the same plan
{house('3-bedroom');const a=J(S.house.map(r=>[r.x,r.y,r.w,r.h]));const i=S.house.findIndex(r=>r.n==='Bedroom 2'),r=S.house[i],w=r.w,go=v=>{const P=W.rmPlan(i,{w:v,h:S.house[i].h,mx:1,my:1,nb:'wall',d:S.house[i].d});S.house=P.house;P.mv.forEach(([o,x,y])=>{o.x=x;o.y=y})};go(w+.5);t('the plan is another one',J(S.house.map(r=>[r.x,r.y,r.w,r.h]))!==a);go(w);t('and back it is the same',J(S.house.map(r=>[r.x,r.y,r.w,r.h]))===a)}
// ---- a name of his own: the room still gets what its use needs ----
for(const n of HOUSES){const need=()=>S.house.map(r=>W.gdNeed(r).map(q=>q.t||q).join()),lx=()=>W.luxRows().map(q=>q.need),cnt=()=>{const o={};S.items.forEach(i=>o[i.t]=(o[i.t]||0)+1);return J(Object.entries(o).sort())};house(n);S.items=[];const a=need(),b=lx();W.autoDesign();const c=cnt();S.house.forEach((r,i)=>{r.u=W.rmUse(r.n)||r.n;r.n='Zulu '+(i+1)});S.items=[];t(n+': own names, the same needs',J(need())===J(a));t(n+': own names, the same light',J(lx())===J(b));W.autoDesign();t(n+': own names, the same points',cnt()===c,[cnt(),c]);const s=JSON.parse(J(W.snapD()));W.load(s);t(n+': names and uses are saved with the job',S.house.every((r,i)=>r.n==='Zulu '+(i+1)&&r.u))}
// free names
W.gdStart('Mr Test','Lusaka');S.house=W.clone(W.PRESETS['3-bedroom']);t('a free name is free',!S.house.some(r=>r.n===W.rmFree('Bedroom'))&&W.rmFree('Kitchen')==='Kitchen 2'&&W.rmFree('Store')==='Store',[W.rmFree('Bedroom'),W.rmFree('Kitchen'),W.rmFree('Store')]);
console.log(`${ok} passed, ${bad} failed`);process.exit(bad?1:0);
