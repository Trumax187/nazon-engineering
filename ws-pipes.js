// ---------- pipes, one by one: every pipe goes from one point to the next. They can be chosen, deleted, moved and laid again ----------
// S.gd.ord: points that have their pipe, in the order of laying. S.gd.pf: point -> where its pipe comes from (0 = the board).
// S.gd.ps: point -> the way of its pipe: ['H'] or ['V'], or ['v' or 'h', metres] when it was moved: the upright or level middle part stands that far from the start.
// A pipe down to a switch has the key 'w' and the number of the switch.
// A job from before has only ord. Then each pipe comes from the point that was laid before it, as it always was.
function legs(items,from){const G=S.gd||{},n=new Map((G.ord||[]).map((id,i)=>[id,i])),pf=G.pf||{},by=new Map(items.map(i=>[i.id,i])),R=items.includes(from)?{x:from.x,y:from.y}:from,par=new Map(),kid=new Map([[R,[]]]),on=new Set([R]),out=[],md=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
  const link=(a,p)=>{par.set(p,a);if(!kid.has(a))kid.set(a,[]);kid.get(a).push(p)},reach=p=>{const st=[p];while(st.length){const q=st.pop();if(on.has(q))continue;on.add(q);(kid.get(q)||[]).forEach(o=>st.push(o))}};
  // a point in between that is gone, or that belongs to another circuit now: the pipe comes from the one before it
  const up=p=>{let id=pf[p.id];const seen=new Set([p.id]);while(id&&!by.has(id)&&!seen.has(id)){seen.add(id);id=pf[id]}return id&&by.has(id)&&id!==p.id?by.get(id):R};
  const laid=items.filter(p=>n.has(p.id)).sort((a,b)=>n.get(a.id)-n.get(b.id));let cur=R;laid.forEach(p=>{link(p.id in pf?up(p):cur,p);cur=p});(kid.get(R)||[]).slice().forEach(reach);
  cur=R;laid.forEach(p=>{if(on.has(p))cur=p});
  let rest=items.filter(p=>!n.has(p.id));
  if(rest.length&&!isW()&&items.every(p=>T[p.t].c==='L')){
    // lights: the pipe may branch at a light, so each one hangs on the nearest one that has its pipe already. At most three pipes and the one to the switch meet in a box
    while(rest.length){let b=null,bd=1e9,ba=null;const A=[...on].filter(q=>q!==R&&(kid.get(q)||[]).length<(q.t==='light'?2:1));(A.length?A:[on.size>1?cur:R]).forEach(a=>rest.forEach(p=>{const d=md(a,p);if(d<bd-1e-9){bd=d;b=p;ba=a}}));rest=rest.filter(p=>p!==b);link(ba,b);reach(b);cur=b}}
  else if(rest.length){
    // sockets and the rest: one line from point to point, the nearest first, and then turned round wherever that makes it shorter
    const Q=[];let c=cur;while(rest.length){let b=null,bd=1e9;rest.forEach(p=>{const d=md(p,c);if(d<bd){bd=d;b=p}});rest=rest.filter(p=>p!==b);Q.push(b);c=b}
    if(!isW()&&Q.length>2)for(let go=1,z=0;go&&z<30;z++){go=0;for(let i=0;i<Q.length-1;i++)for(let j=i+1;j<Q.length;j++){const a=i?Q[i-1]:cur,e=Q[j+1],was=md(a,Q[i])+(e?md(Q[j],e):0),now=md(a,Q[j])+(e?md(Q[i],e):0);if(now<was-.01){Q.splice(i,j-i+1,...Q.slice(i,j+1).reverse());go=1}}}
    Q.forEach(p=>{link(cur,p);reach(p);cur=p})}
  laid.forEach(p=>{if(!on.has(p)){const a=par.get(p);kid.set(a,kid.get(a).filter(q=>q!==p));link(cur,p);reach(p)}});
  // the way of each pipe: its own, or the corner that does not run back over a pipe and turns as little as possible
  const st=kid.get(R).slice().reverse(),seen=new Set(),seg=[],dir=new Map();while(st.length){const p=st.pop();if(seen.has(p))continue;seen.add(p);const a=par.get(p),s=legSh(p)||legBest(a,p,seg,dir.get(a)),P=legPts(a,p,s),e=P.length-1;if(e>0){for(let i=1;i<=e;i++)seg.push([P[i-1],P[i]]);dir.set(p,[Math.sign(P[e][0]-P[e-1][0]),Math.sign(P[e][1]-P[e-1][1])])}out.push([a===R?from:a,p,s]);(kid.get(p)||[]).slice().reverse().forEach(q=>st.push(q))}return out}
const legSh=b=>b.id!=null&&S.gd&&S.gd.ps&&S.gd.ps[b.id];
// how far two pieces lie on each other
const segOn=(a,b,c,d)=>{const v=Math.abs(a[0]-b[0])<.001;if(v!==Math.abs(c[0]-d[0])<.001)return 0;const t=v?1:0,u=1-t;if(Math.abs(a[u]-c[u])>.12)return 0;return Math.max(0,Math.min(Math.max(a[t],b[t]),Math.max(c[t],d[t]))-Math.max(Math.min(a[t],b[t]),Math.min(c[t],d[t])))};
// ['H']: first level, then upright on the plan. ['V']: the other way round
function legBest(a,p,seg,d,pre){if(Math.abs(a.x-p.x)<.02||Math.abs(a.y-p.y)<.02)return['H'];const cost=s=>{const P=legPts(a,p,s),f=[Math.sign(P[1][0]-P[0][0]),Math.sign(P[1][1]-P[0][1])];let c=pre===s[0]?-.4:0;for(let i=1;i<P.length;i++)seg.forEach(([u,v])=>c+=2*segOn(P[i-1],P[i],u,v));if(d)c+=f[0]===-d[0]&&f[1]===-d[1]?1:f[0]===d[0]&&f[1]===d[1]?0:.3;if(roomObj(a.x,a.y)&&roomObj(p.x,p.y)&&!roomObj(P[1][0],P[1][1]))c+=2;return c};return cost(['V'])<cost(['H'])-1e-6?['V']:['H']}
// the corners of a pipe. Every corner has 90 degrees
function legPts(a,b,s=legSh(b)){const m=s&&s[0],P=m==='v'?[[a.x,a.y],[a.x+s[1],a.y],[a.x+s[1],b.y],[b.x,b.y]]:m==='h'?[[a.x,a.y],[a.x,a.y+s[1]],[b.x,a.y+s[1]],[b.x,b.y]]:m==='V'?[[a.x,a.y],[a.x,b.y],[b.x,b.y]]:[[a.x,a.y],[b.x,a.y],[b.x,b.y]];return P.filter((q,i)=>!i||Math.abs(q[0]-P[i-1][0])>.001||Math.abs(q[1]-P[i-1][1])>.001)}
const ptsLen=P=>P.reduce((s,q,i)=>i?s+Math.abs(q[0]-P[i-1][0])+Math.abs(q[1]-P[i-1][1]):0,0),legLen=(a,b)=>legOwn(legSh(b))?ptsLen(legPts(a,b)):Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
function legsD(L,F){let d='',e=null;L.forEach(([a,p,s])=>{const P=legPts(a,p,s);P.forEach((q,i)=>{if(i||a!==e)d+=`${i?'L':'M'}${F(q[0])} ${F(q[1])}`});e=p});return d}
// the pipes from a light down to the switches of its room
function swLegs(L,all=S.items,seg=[]){const near=(w,Q)=>Q.reduce((m,l)=>Math.hypot(l.x-w.x,l.y-w.y)<Math.hypot(m.x-w.x,m.y-w.y)?l:m),o=[];[...new Set(L.map(i=>roomAt(i.x,i.y)))].forEach(rn=>{const Q=all.filter(i=>i.t==='light'&&roomAt(i.x,i.y)===rn);all.filter(i=>isSw(i.t)&&roomAt(i.x,i.y)===rn).forEach(w=>{const l=near(w,Q);if(L.includes(l)){const W0={x:w.x,y:w.y,id:'w'+w.id},s=legSh(W0)||legBest(l,W0,seg,null,swWall(w));o.push([l,w,legPts(l,W0,s),s])}})});return o}
// the pipe comes to the wall of a switch straight, not along the wall
function swWall(w){const r=roomObj(w.x,w.y);if(!r)return'H';const e=rWalls(r).filter(e=>e.o!=='d').map(e=>[eDist(w,e),e.o]).sort((a,b)=>a[0]-b[0])[0];return e&&e[1]==='v'?'V':'H'}
const legSeg=L=>L.flatMap(([a,p,s])=>{const P=legPts(a,p,s);return P.slice(1).map((q,i)=>[P[i],q])});
// ---- what is chosen, dragged and taken back ----
// PI: the pipe that is chosen {id, sw, p: where it was tapped}. PD: the pipe in hand. PV2: the pipe under the mouse
let PI=null,PD=null,piH=[],piHv=null,piTouch=false;
const piK=()=>gdOn()&&!gdAway&&!S.sim&&['pipes','cables'].includes(gdK())?gdK():'',piAllT=()=>!gdOn()&&!isW()&&S.gd&&S.job&&JOBS[S.job]&&S.wires&&!S.sim&&!S.edit&&!S.tool&&!$('#plan').hidden;
const piDb=()=>S.items.find(i=>i.t==='db'),piPx=v=>{const z=scale();return isFinite(z)&&z>0?v*z/k:.2},wkKey=c=>(c.k==='I'?'I':c.k==='B'?'B':'')+c.Q[0].i.id;
// all pipes of this floor that can be seen
function piLegs(){const o=[],G=S.gd;if(!G)return o;if(isW()){const fl=S.fl?S.fl.cur:0;wkCalc().cab.forEach(c=>{if(!wkDone(c))return;const P=wkWay(c,fl);if(P)o.push({id:wkKey(c),key:wkKey(c),c,P,cur:(c.b?c.b.id:'IN')===G.cur})});return o}
  const db=piDb(),all=!gdOn();if(!db)return o;gdCirc().forEach(c=>{const L=legs(c.items,db).filter(l=>all||G.ord.includes(l[1].id));L.forEach(([a,p,s])=>o.push({id:p.id,key:p.id,c,a,p,s,P:legPts(a,p,s),cur:c.id===G.cur}));if(c.c==='L')swLegs(L.map(l=>l[1]).filter(i=>i.t==='light'),S.items,legSeg(L)).forEach(([a,p,P,s])=>o.push({id:p.id,key:'w'+p.id,sw:1,c,a,p,s,P,cur:c.id===G.cur}))});return o}
const piDist=(p,P)=>P.reduce((m,q,i)=>i?Math.min(m,ptSeg(p.x,p.y,P[i-1],q)):m,1e9);
// the pipes under the finger, the nearest first. Those of the circuit in hand come before the others
const piFind=(p,T)=>piLegs().map(l=>({...l,d:piDist(p,l.P)})).filter(l=>l.d<T).sort((a,b)=>a.d-(a.cur?T*.4:0)+(a.sw?T*.15:0)-b.d+(b.cur?T*.4:0)-(b.sw?T*.15:0));
const piSel=()=>PI&&(piK()||piAllT())?piLegs().find(l=>l.id===PI.id&&!!l.sw===!!PI.sw)||null:null;
const piSet=(l,p)=>{PI={id:l.id,sw:l.sw,p:p||PI&&PI.p};if(!isW()&&S.gd.fr!=null)delete S.gd.fr};
function piKeep(){const G=S.gd;if(!G)return;piH.push(JSON.stringify([S.job,{ord:G.ord,pf:G.pf||{},ps:G.ps||{},cab:G.cab,con:G.con,cur:G.cur??null,la:G.la??null}]));if(piH.length>60)piH.shift()}
function piUndo(){let q=null;while(piH.length&&!q){const[j,v]=JSON.parse(piH.pop());if(j===S.job)q=v}if(!q){toast('There is nothing to take back');return}Object.assign(S.gd,q);delete S.gd.fr;PI=null;draw()}
// ---- laying ----
// writes down where each pipe of a circuit comes from
function piFix(c){const G=S.gd,db=piDb();G.pf=G.pf||{};G.ps=G.ps||{};if(!db)return;legs(c.items,db).forEach(([a,p,s])=>{if(G.ord.includes(p.id)){G.pf[p.id]=a===db?0:a.id;if(!G.ps[p.id])G.ps[p.id]=s}else{delete G.pf[p.id];delete G.ps[p.id]}})}
const piRoot=id=>{const f=S.gd.pf||{};let n=0;while(id&&f[id]!=null&&n++<999)id=f[id];return id||0};
// where the next pipe starts: the point that was tapped for it, or the last one that was laid
function piStart(c){const G=S.gd,db=piDb(),ok=id=>id&&G.ord.includes(id)&&c.items.find(i=>i.id===id);if(G.fr===0)return db;const f=ok(G.fr);if(f)return f;const L=legs(c.items,db).map(l=>l[1]).filter(p=>G.ord.includes(p.id)),on=p=>{let q=p,n=0;const M=new Map(legs(c.items,db).map(([a,b])=>[b,a]));while(q&&q!==db&&n++<999){if(!G.ord.includes(q.id))return false;q=M.get(q)}return true},l=ok(G.la);if(l&&on(l))return l;return L.filter(on).sort((a,b)=>G.ord.indexOf(b.id)-G.ord.indexOf(a.id))[0]||db}
// one pipe from A to B. A part that hangs in the air is turned round, so that it starts where it is joined
function piJoin(c,A,B){piFix(c);const G=S.gd,f=G.pf,s=G.ps,I=q=>q.t==='db'?0:q.id,at=id=>c.items.find(i=>i.id===id),add=id=>{if(!G.ord.includes(id))G.ord.push(id)};let a=I(A),b=I(B);const ra=piRoot(a),rb=piRoot(b);if(ra===rb)return false;if(rb===0)[a,b]=[b,a];
  const w=[b];while(f[w[w.length-1]]!=null)w.push(f[w[w.length-1]]);for(let i=w.length-1;i>0;i--){const hi=w[i],lo=w[i-1],H=at(hi),L=at(lo),q=s[lo];f[hi]=lo;s[hi]=!q||q[0]==='H'?['V']:q[0]==='V'?['H']:[q[0],c2(q[0]==='v'?H.x+q[1]-L.x:H.y+q[1]-L.y)];add(hi)}
  f[b]=a;delete s[b];add(b);piFix(c);return true}
function gdJoin(it){const G=S.gd,db=piDb();if(!db)return toast('Place the board first, in the step Points');if(it.t==='db'){const c=gdCirc().find(c=>c.id===G.cur);if(!c)return toast('Choose a circuit first');G.fr=0;PI=null;draw();toast(`The next pipe of ${c.id} starts at the board. ${MOUSE()?'Click':'Tap'} the point where it goes`);return}
  const c=gdCirc().find(c=>c.items.some(i=>i.id===it.id));if(!c){toast(isSw(it.t)?'The pipe down to a switch comes with the light of its room':'This one is joined later, in the step Solar and water');return}
  if(G.cur!==c.id&&!gdDone(c)){G.cur=c.id;delete G.fr}
  const other=G.fr!=null&&G.ord.includes(it.id)&&(piFix(c),piRoot(G.fr)!==piRoot(it.id));
  if(G.ord.includes(it.id)&&!other){PI=null;if(gdDone(c)){const l=piLegs().find(l=>l.id===it.id&&!l.sw);if(l)piSet(l,{x:it.x,y:it.y});draw();return}G.fr=it.id;draw();toast(`The next pipe starts at ${piNm(it)}. ${MOUSE()?'Click':'Tap'} the point where it goes`);return}
  piKeep();let y=piJoin(c,piStart(c),it);if(!y&&G.fr!=null){delete G.fr;y=piJoin(c,piStart(c),it)}if(!y){piH.pop();toast('These two are joined already');return}PI=null;delete G.fr;G.la=it.id;if(gdDone(c)){toast(`${c.id} is ready: ${Math.round(runs(c,db).pipe)} m of pipe`);const n=gdCirc().find(q=>!gdDone(q));G.cur=n?n.id:null}draw()}
const gdLay=cs=>{const db=piDb(),G=S.gd;cs.forEach(c=>{const L=legs(c.items,db||c.items[0]);if(db)piFix(c);L.forEach(([a,i,s])=>{if(!G.ord.includes(i.id)){G.ord.push(i.id);if(db){G.pf[i.id]=a===db?0:a.id;G.ps[i.id]=s}}})})},gdLayAll=()=>eachFloor(()=>gdLay(gdCirc()));
// ---- deleting ----
const piBelow=l=>{const f=S.gd.pf||{};return l.c.items.filter(i=>{if(i.id===l.id||!S.gd.ord.includes(i.id))return false;let q=f[i.id],n=0;while(q&&n++<999){if(q===l.id)return true;q=f[q]}return false})};
// cable that is in the pipes of this circuit comes out first
const piOut=its=>{const G=S.gd,y=its.some(i=>G.cab[i.id]);if(y)its.forEach(i=>{delete G.cab[i.id];delete G.con[i.id]});return y};
function piDel(l,all){const G=S.gd;if(!l||!G)return;const no=nuPi(l.key);piKeep();if(isW()){const ids=l.c.Q.map(q=>q.i.id);G.ord=G.ord.filter(i=>!ids.includes(i));ids.forEach(i=>{delete G.cab[i];if(G.ps){delete G.ps[i];delete G.ps[l.id]}});if(l.c.k!=='B'&&l.c.k!=='I')ids.forEach(i=>delete G.con[i]);G.cur=l.c.b?l.c.b.id:'MSB';PI=null;draw();toast(`The way of ${wkCn(l.c)} is deleted. ${MOUSE()?'Click':'Tap'} its ringed point to lay it again`);return}
  piFix(l.c);const from=G.pf[l.id],ids=[l.id,...(all?piBelow(l).map(i=>i.id):[])],out=piOut(l.c.items);G.ord=G.ord.filter(i=>!ids.includes(i));ids.forEach(i=>{delete G.pf[i];delete G.ps[i]});l.c.items.forEach(i=>{if(ids.includes(i.id)&&i.t==='light')S.items.filter(w=>isSw(w.t)).forEach(w=>{if(roomAt(w.x,w.y)===roomAt(i.x,i.y))delete G.ps['w'+w.id]})});G.cur=l.c.id;G.fr=from||0;if(from&&!G.ord.includes(from))delete G.fr;PI=null;draw();
  toast(`${ids.length>1?ids.length+' pipes deleted':`Pipe ${no} deleted`}${out?`. The cable of ${l.c.id} came out too`:''}. ${MOUSE()?'Click':'Tap'} a ringed point to lay a new pipe`)}
// ---- the way of one pipe ----
// a pipe that may be moved: from which place to which
const piEnds=l=>isW()?l.c.Q.length===1&&l.c.k!=='I'&&l.c.b?[l.c.b.it,{x:l.c.Q[0].i.x,y:l.c.Q[0].i.y,id:l.id}]:null:[l.a,{x:l.p.x,y:l.p.y,id:l.key}];
function piShape(l,s){const G=S.gd,E=piEnds(l);if(!E)return;if(!isW())piFix(l.c);G.ps=G.ps||{};const J=t=>JSON.stringify(legPts(E[0],E[1],t));if(!s)delete G.ps[l.key];else G.ps[l.key]=J(s)===J(['H'])?['H']:J(s)===J(['V'])?['V']:s}
const legOwn=s=>!!s&&(s[0]==='v'||s[0]==='h');
function piTurn(l){const E=piEnds(l);if(!E)return;piKeep();const s=isW()?legSh(E[1]):l.s;if(!isW()&&!l.sw)piFix(l.c);piShape(l,legOwn(s)?null:s&&s[0]==='V'?['H']:['V']);draw()}
function piGrab(p,e){piTouch=e.pointerType==='touch';if(piK()!=='pipes'||!PI)return false;const l=piSel(),E=l&&piEnds(l);if(!E||piOnChip(p))return false;const T=piPx(piTouch?15:9);if(E.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<piPx(14)))return false;let b=null,bd=T;l.P.forEach((q,i)=>{if(!i)return;const a=l.P[i-1],d=ptSeg(p.x,p.y,a,q);if(d<bd){bd=d;b={o:Math.abs(q[0]-a[0])<.001?'v':'h',at:Math.abs(q[0]-a[0])<.001?q[0]:q[1]}}});if(!b)return false;PD={...b,p,x:e.clientX,y:e.clientY,a:E[0],b:E[1]};return true}
function piMove(p,e){if(!PD)return;if(!PD.go){if(Math.hypot(e.clientX-PD.x,e.clientY-PD.y)<(piTouch?7:4))return;PD.go=1;piKeep()}const l=piSel();if(!l)return;const v=PD.o==='v',x=v?'x':'y',T=piPx(9),st=isW()?.25:.05,q=PD.at+p[x]-PD.p[x],c=[PD.a[x],PD.b[x],...rAll().filter(w=>w.o===PD.o).map(w=>w.at)].filter(a=>Math.abs(a-q)<T).sort((a,b)=>Math.abs(a-q)-Math.abs(b-q))[0],b=bbox(),lo=(v?b.x:b.y)-4,hi=(v?b.x+b.w:b.y+b.h)+4,at=Math.max(lo,Math.min(hi,c??Math.round(q/st)*st));piShape(l,[PD.o,c2(at-PD.a[x])]);const m=PD.o==='v'?{x:at,y:(PD.a.y+PD.b.y)/2}:{x:(PD.a.x+PD.b.x)/2,y:at};PI.p=m;draw()}
function piUp(e){const q=PD;PD=null;if(!q)return;if(!q.go){if(e.type==='pointerup')gdTap(q.p);return}if(e.type!=='pointerup'){piUndo();return}draw()}
function piAbort(){if(!PD)return;const q=PD;PD=null;if(q.go){const s=PI;piUndo();PI=s;draw()}}
// ---- a tap ----
// true: the tap was for a pipe, or for nothing
function piTap(p){const k0=piK();if(!k0)return false;const l=piSel();if(l&&k0==='pipes'&&!l.sw&&piOnChip(p)){piDel(l);return true}
  const pt1=hit(p),d1=pt1?Math.hypot(pt1.x-p.x,pt1.y-p.y):1e9,F=piFind(p,piPx(piTouch?14:9)),G=S.gd;
  if(pt1&&d1<piPx(isW()?11:piTouch?15:13))return PI=null,false;
  if(F.length){let q=F[0];
    // a second tap at the same place takes the next one of the pipes that lie on each other
    if(PI&&PI.p&&F.length>1&&Math.hypot(PI.p.x-p.x,PI.p.y-p.y)<piPx(14)){const j=F.findIndex(f=>f.id===PI.id&&!!f.sw===!!PI.sw);if(j>=0)q=F[(j+1)%F.length]}piSet(q,p);draw();return true}
  if(PI){PI=null;draw();if(!pt1)return true}return!pt1}
// with all tools open: a tap on a cable shows it, and leads to the step where it can be changed
function piAll(p){if(!piAllT())return false;if(PI&&piSel()&&piOnChip(p)){piGoto();return true}const F=rmLab(p)>=0?[]:piFind(p,piPx(piTouch?11:7));if(!F.length){if(PI){PI=null;draw()}return false}piSet(F[0],p);S.selR=-1;S.sel=null;draw();return true}
function piGoto(){const l=piSel(),G=S.gd;if(!l)return;const q=PI;if(G.ord.length)gdLay([l.c]);else gdLayAll();G.all=0;gdGo(GS.findIndex(s=>s.k==='pipes'));G.cur=l.c.id;PI=q;draw()}
// ---- on the plan ----
const piMid=l=>{const T=ptsLen(l.P)/2;let s=0;for(let i=1;i<l.P.length;i++){const a=l.P[i-1],b=l.P[i],d=Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);if(s+d>=T&&d){const t=(T-s)/d;return{x:a[0]+(b[0]-a[0])*t,y:a[1]+(b[1]-a[1])*t}}s+=d}return{x:l.P[0][0],y:l.P[0][1]}};
function piBox(l){const z=scale(),w=(piAllT()?128:100)*z,h=38*z,m=PI.p||piMid(l);let y=m.y*k-46*z;if(y-h/2<vb.y+4*z)y=m.y*k+46*z;return{x:Math.max(vb.x+w/2+4*z,Math.min(vb.x+vb.w-w/2-4*z,m.x*k)),y:Math.max(vb.y+h/2+4*z,Math.min(vb.y+vb.h-h/2-4*z,y)),w,h,z}}
const piOnChip=p=>{const l=piSel();if(!l||l.sw)return false;const b=piBox(l);return Math.abs(p.x*k-b.x)<b.w/2+3*b.z&&Math.abs(p.y*k-b.y)<b.h/2+4*b.z};
const piGlow=(d,w)=>`<g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="${d}" stroke="#0B132B" stroke-width="${w+6}"/><path d="${d}" stroke="#00F2FE" stroke-width="${w}"/></g>`;
// under the symbols: the chosen pipe
function piUnder(F){const l=piSel();if(!l)return'';const z=scale();if(!isFinite(z)||!(z>0))return'';return piGlow('M'+l.P.map(q=>F(q[0])+' '+F(q[1])).join('L'),isW()?6*z:Math.max(9,5*z))}
// over the symbols: the start of the next pipe, the pipe under the mouse, and the button
function piOver(F){const z=scale(),k0=piK();if(!isFinite(z)||!(z>0)||!k0&&!piAllT())return'';let s='';const l=piSel();
  if(piHv&&!PD&&!(l&&l.id===piHv.id))s+=`<path d="M${piHv.P.map(q=>F(q[0])+' '+F(q[1])).join('L')}" fill="none" stroke="#00A5B2" stroke-width="${4*z}" stroke-linejoin="round" pointer-events="none"/>`;
  if(k0==='pipes'&&!isW()&&!l){const c=gdCirc().find(c=>c.id===S.gd.cur),db=piDb();if(c&&db&&!gdDone(c)&&(S.gd.fr!=null||c.items.some(i=>S.gd.ord.includes(i.id)))){const a=piStart(c),x=F(a.x),y=F(a.y),w=46*z;s+=`<g pointer-events="none"><circle cx="${x}" cy="${y}" r="${Math.max(17*z,20)}" fill="none" stroke="#0B132B" stroke-width="${2.6*z}"/><rect x="${x-w/2}" y="${y-Math.max(17*z,20)-19*z}" width="${w}" height="${17*z}" rx="${5*z}" fill="#0B132B"/><text x="${x}" y="${y-Math.max(17*z,20)-6.500*z}" font-size="${11.5*z}" font-weight="700" fill="#fff" text-anchor="middle">Start</text></g>`}}
  if(l&&PD&&PD.go){const m=PI.p,t=`${(isW()?l.c.L:legLen(l.a,l.p)).toFixed(1)} m`,w=(t.length*7+16)*z;s+=`<g pointer-events="none"><rect x="${F(m.x)-w/2}" y="${F(m.y)-40*z}" width="${w}" height="${23*z}" rx="${6*z}" fill="#0B132B"/><text x="${F(m.x)}" y="${F(m.y)-24*z}" font-size="${13*z}" font-weight="700" fill="#fff" text-anchor="middle">${t}</text></g>`}
  else if(l&&!l.sw&&(k0==='pipes'||!k0)){const b=piBox(l),W=b.w/z;s+=`<g transform="translate(${b.x} ${b.y}) scale(${z})" style="cursor:pointer"><rect x="${-W/2}" y="-19" width="${W}" height="38" rx="9" fill="#0B132B" stroke="#fff" stroke-width="2"/>${k0?`<path d="M-36 -6h14M-32 -6v-3h6v3M-34.500 -6l1 13h9l1 -13M-31 -2.500v6M-27 -2.500v6" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><text x="12" y="5.500" font-size="15.500" text-anchor="middle" fill="#fff" font-weight="700">Delete</text>`:'<text y="5.500" font-size="14.500" text-anchor="middle" fill="#fff" font-weight="700">Edit this pipe</text>'}</g>`}
  return s}
function piPaint(){const o=$('#piOv');if(o)o.innerHTML=piOver(v=>v*k)}
function piHover(p){piTouch=false;const k0=piK();if(!k0){return}const pt1=hit(p),n=pt1&&Math.hypot(pt1.x-p.x,pt1.y-p.y)<piPx(13),l=piSel(),h=n?null:piFind(p,piPx(9))[0]||null,ch=l&&piOnChip(p);svg.style.cursor=ch||n?'pointer':h?l&&l.id===h.id&&k0==='pipes'&&!h.sw?'move':'pointer':'';const was=piHv&&piHv.id;piHv=ch?null:h;if((piHv&&piHv.id)!==was)piPaint()}
svg.addEventListener('pointerleave',()=>{if(piHv){piHv=null;svg.style.cursor='';piPaint()}});
// ---- in words ----
const piNm=i=>{const n=nuNm(i);return/^[A-Z]{2}/.test(n)?n:n[0].toLowerCase()+n.slice(1)},piAt=i=>{if(i.t==='db')return'the board';const r=roomAt(i.x,i.y);return`${/\d$/.test(nuNm(i))?'':'the '}${piNm(i)} ${r==='Outside'?'outside':'in '+r}`};
const piLab=l=>isW()?wkCn(l.c):`Pipe ${nuPi(l.key)}, ${l.c.id}: to ${piAt(l.p)}`;
function piPanel(){const k0=piK();if(!k0)return'';const G=S.gd,l=piSel(),un=piH.length&&JSON.parse(piH[piH.length-1])[0]===S.job,U=un?gdB('piundo','Undo'):'';
  if(!l)return k0==='pipes'&&un?`<div class="bar">${U}</div>`:'';const F=PI.p?piFind(PI.p,piPx(piTouch?14:9)).filter(f=>f.id!==l.id||!!f.sw!==!!l.sw):[],more=F.length?`<p class="note" style="margin:10px 0 4px">${F.length>1?'Other pipes':'Another pipe'} at the same place:</p><div class="bar">${F.slice(0,6).map(f=>gdB(`pi:${f.sw?'s':''}${f.id}`,esc(piLab(f)))).join('')}</div>`:'',H=t=>`<div class="pip"><p>${t}</p>`;
  if(l.sw)return H(`<b>Pipe ${nuPi(l.key)}</b> of ${l.c.id}, from ${esc(piAt(l.a))} down to ${esc(piNm(l.p))}: ${ptsLen(l.P).toFixed(1)} m in the roof and ${l.p.t==='pull'?'0.3':'1.5'} m down. It belongs to that light: it goes when the pipe of the light goes. To take the switch away, use the step Points.`)+`<div class="bar">${k0==='pipes'?gdB('piturn',legOwn(l.s)?'Short way again':'Take the other corner')+gdB('pilight','Delete the pipe of this light'):''}${gdB('pino','Done')}${U}</div>${more}</div>`;
  if(k0==='cables')return H(`<b>${esc(piLab(l))}</b>. ${(isW()?wkPulled(l.c):gdPull(l.c))?'Its cable is pulled.':'Its cable is not pulled yet.'}`)+`<div class="bar">${(isW()?wkPulled(l.c):gdPull(l.c))?gdB('picab',`Take the cable of ${esc(isW()?wkCn(l.c):l.c.id)} out`):''}${gdB('pigo','Change the pipe')}${gdB('pino','Done')}${U}</div>${more}</div>`;
  if(isW())return H(`<b>Way of ${esc(wkCn(l.c))}</b>${l.c.b?` from ${l.c.b.id}`:''}: ${Math.round(l.c.L)} m of cable, ${wkCb(l.c)}.`)+`<div class="bar">${gdB('pidel','Delete this way',{p:1})}${piEnds(l)?gdB('piturn',legOwn(legSh(piEnds(l)[1]))?'Short way again':'Take the other corner'):''}${gdB('pino','Done')}${U}</div>${piEnds(l)?'<p class="note">Drag the way on the plan to move it.</p>':''}${more}</div>`;
  piFix(l.c);const n=piBelow(l).length,dr=DROP[l.p.t]||.5,turn=legOwn(l.s)||Math.abs(l.a.x-l.p.x)>.02&&Math.abs(l.a.y-l.p.y)>.02;
  return H(`<b>Pipe ${nuPi(l.key)}</b> of ${l.c.id}, from ${esc(piAt(l.a))} to ${esc(piAt(l.p))}: ${legLen(l.a,l.p).toFixed(1)} m in the roof${dr>=1?` and ${dr.toFixed(1)} m down the wall`:''}.`)+`<div class="bar">${gdB('pidel','Delete this pipe',{p:1})}${n?gdB('pidela',`Delete it and the ${n>1?n+' pipes':'pipe'} after it`):''}${turn?gdB('piturn',legOwn(l.s)?'Short way again':'Take the other corner'):''}${gdB('pino','Done')}${U}</div><p class="note">Drag the pipe on the plan to move it.</p>${more}</div>`}
function piAct(a){if(a==='piundo'){piUndo();return true}if(a==='pino'){PI=null;draw();return true}if(!/^pi(:|del|dela|turn|light|cab|go$)/.test(a))return false;if(a.startsWith('pi:')){const s=a[3]==='s',id=a.slice(s?4:3),l=piLegs().find(l=>String(l.id)===id&&!!l.sw===s);if(l){PI={id:l.id,sw:l.sw,p:PI&&PI.p};draw()}return true}
  const l=piSel();if(!l)return true;if(a==='pidel')piDel(l);if(a==='pidela')piDel(l,1);if(a==='piturn')piTurn(l);if(a==='pilight')piDel(piLegs().find(q=>q.id===l.a.id&&!q.sw));if(a==='picab'){piKeep();piOut(isW()?l.c.Q.map(q=>q.i):l.c.items);S.gd.cur=isW()?l.c.b?l.c.b.id:'MSB':l.c.id;PI=null;draw();toast('The cable is out. Pull it again when the pipes are right')}
  if(a==='pigo'){const q=PI;gdGo(GS.findIndex(s=>s.k==='pipes'));if(!isW())S.gd.cur=l.c.id;PI=q;draw()}return true}
addEventListener('keydown',e=>{const t=e.target,K=e.key;if(!piK()||$('#plan').hidden||!$('#pop').hidden||t&&/INPUT|SELECT|TEXTAREA/.test(t.tagName)||document.querySelector('dialog[open]'))return;const done=()=>{e.preventDefault();e.stopImmediatePropagation()};
  if((e.ctrlKey||e.metaKey)&&K.toLowerCase()==='z'){piUndo();return done()}if(e.ctrlKey||e.metaKey||e.altKey)return;const l=piSel();if((K==='Delete'||K==='Backspace')&&l&&!l.sw&&piK()==='pipes'){piDel(l);return done()}if(K==='Escape'&&(l||S.gd.fr!=null)){PI=null;delete S.gd.fr;draw();return done()}},true);
