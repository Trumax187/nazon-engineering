// ---------- rooms of any shape ----------
// A room is a box: x, y, w, h. When its walls make another shape, r.p holds its corners in metres, and x, y, w, h are the box around them.
// The corners go round with the room on the right hand side. r.isl marks a room that stands free inside another one.
// S.wl holds walls that close no room: [x1, y1, x2, y2].
const c2=v=>Math.round(v*100)/100;
function rBox(r){return r.b||r}
function rPts(r){if(r.p)return r.p;const q=rBox(r);return[[q.x,q.y],[q.x+q.w,q.y],[q.x+q.w,q.y+q.h],[q.x,q.y+q.h]]}
function pArea(P){let s=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];s+=a[0]*b[1]-b[0]*a[1]}return s/2}
function ptSeg(x,y,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/l)):0;return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy)}
function pIn(P,x,y){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if(ptSeg(x,y,a,b)<1e-4)return true;if(a[1]>y!==b[1]>y&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
function rIn(r,x,y){const q=r.b||r;return x>=q.x&&x<=q.x+q.w&&y>=q.y&&y<=q.y+q.h&&(!r.p||pIn(r.p,x,y))}
function roomObj(x,y){let f;for(const r of S.house)if(rIn(r,x,y)){if(r.isl)return r;f=f||r}return f}
function roomAt(x,y){const r=roomObj(x,y);return r?r.n:'Outside'}
// the free-standing rooms inside a room, and the floor area without them
const islM=new WeakMap();function rIsl(r){return S.house.some(q=>q.isl)?S.house.filter(q=>{if(!q.isl||q===r)return false;const P=rPts(q);if(!(pArea(P)<pArea(rPts(r))-.01&&P.every(c=>rIn(r,c[0],c[1]))))return false;if(!r.p)return true;const s=String(P);let m=islM.get(q);if(!m||m.s!==s)islM.set(q,m={s,c:pMid(P)});return rIn(r,m.c.x,m.c.y)}):[]}
function rA(r){const a=r.p?pArea(r.p):rBox(r).w*rBox(r).h;return S.house.some(q=>q.isl)?a-rIsl(r).reduce((s,q)=>s+pArea(rPts(q)),0):a}
// the walls of a room. s: on which side of the room the wall stands. o: h across, v up and down, d slanting. t: how far inside the box around the room
function rEdges(r){const q=rBox(r);if(!r.p)return[{s:'N',o:'h',at:q.y,a:q.x,b:q.x+q.w,t:0},{s:'S',o:'h',at:q.y+q.h,a:q.x,b:q.x+q.w,t:0},{s:'W',o:'v',at:q.x,a:q.y,b:q.y+q.h,t:0},{s:'E',o:'v',at:q.x+q.w,a:q.y,b:q.y+q.h,t:0}];
  return r.p.map((a,i)=>{const b=r.p[(i+1)%r.p.length];return rEdge(q,a,b)})}
function rEdge(q,a,b){const dx=b[0]-a[0],dy=b[1]-a[1];if(Math.abs(dy)<.006)return dx>0?{s:'N',o:'h',at:a[1],a:a[0],b:b[0],t:c2(a[1]-q.y)}:{s:'S',o:'h',at:a[1],a:b[0],b:a[0],t:c2(q.y+q.h-a[1])};if(Math.abs(dx)<.006)return dy>0?{s:'E',o:'v',at:a[0],a:a[1],b:b[1],t:c2(q.x+q.w-a[0])}:{s:'W',o:'v',at:a[0],a:b[1],b:a[1],t:c2(a[0]-q.x)};return{o:'d',s:'',p:a,q:b}}
const SOP={N:'S',S:'N',W:'E',E:'W'};
// all walls that are felt inside a room: its own, those of rooms that stand inside it, and walls that end in it (from both sides)
function rWalls(r){const q=rBox(r),T0=e=>({N:e.at-q.y,S:q.y+q.h-e.at,W:e.at-q.x,E:q.x+q.w-e.at}[e.s]),L=rEdges(r);rIsl(r).forEach(i=>rEdges(i).forEach(e=>{if(e.o==='d')return L.push(e);const f={...e,s:SOP[e.s],isl:1};f.t=c2(T0(f));L.push(f)}));
  wlIn(r).forEach(w=>{const e=wlEdge(w);if(e.o==='d')return L.push(e);(e.o==='h'?['N','S']:['W','E']).forEach(s=>{const f={...e,s,free:1};f.t=c2(T0(f));L.push(f)})});return L}
function wlEdge(w){return Math.abs(w[1]-w[3])<.006?{o:'h',at:w[1],a:Math.min(w[0],w[2]),b:Math.max(w[0],w[2])}:Math.abs(w[0]-w[2])<.006?{o:'v',at:w[0],a:Math.min(w[1],w[3]),b:Math.max(w[1],w[3])}:{o:'d',s:'',p:[w[0],w[1]],q:[w[2],w[3]]}}
function wlIn(r){return(S.wl||[]).filter(w=>{const x=(w[0]+w[2])/2,y=(w[1]+w[3])/2;return rIn(r,x,y)&&roomObj(x,y)===r})}
// is it more than a plain box?
function rCx(r){return!!r&&(!!r.p||rIsl(r).length>0||wlIn(r).length>0)}
function eDist(p,e){return e.o==='d'?ptSeg(p.x,p.y,e.p,e.q):segDist(p,e)}
function rPath(r,F){return'M'+rPts(r).map(c=>F(c[0])+' '+F(c[1])).join('L')+'Z'}
// the largest boxes that fit into a shape, the largest first
function pParts(P,holes=[],min=1,key){const u=a=>[...new Set(a.map(c2))].sort((p,q)=>p-q),all=P.concat(...holes),X=u(all.map(c=>c[0])),Y=u(all.map(c=>c[1])),n=X.length-1,m=Y.length-1,sl=P.some((c,i)=>{const d=P[(i+1)%P.length];return Math.abs(c[0]-d[0])>.006&&Math.abs(c[1]-d[1])>.006}),g=[];if(sl)[X,Y].forEach(L=>{for(let i=L.length-1;i>0;i--){const w=L[i]-L[i-1],k0=Math.min(6,Math.floor(w/.5));for(let j=k0-1;j>0;j--)L.splice(i,0,c2(L[i-1]+w*j/k0))}});const N=X.length-1,M=Y.length-1;
  for(let j=0;j<M;j++){g.push([]);for(let i=0;i<N;i++){const cx=(X[i]+X[i+1])/2,cy=(Y[j]+Y[j+1])/2,e=.004,C=sl?[[cx,cy],[X[i]+e,Y[j]+e],[X[i+1]-e,Y[j]+e],[X[i]+e,Y[j+1]-e],[X[i+1]-e,Y[j+1]-e]]:[[cx,cy]];g[j].push(C.every(c=>pIn(P,c[0],c[1]))&&!holes.some(h=>pIn(h,cx,cy)))}}
  const out=[];for(let z=0;z<(key?1:9);z++){let b=null;for(let j=0;j<M;j++)for(let i=0;i<N;i++){if(!g[j][i])continue;let w=N;for(let q=j;q<M&&g[q][i];q++){let e=i;while(e<w&&g[q][e])e++;w=e;const W=X[w]-X[i],H=Y[q+1]-Y[j],a=key?key(W,H):W*H*(Math.min(W,H)<.8?.3:1);if(!b||a>b.k)b={k:a,x:X[i],y:Y[j],w:c2(W),h:c2(H),i,j,e:w,q}}}if(!b||b.w*b.h<min)break;out.push({x:b.x,y:b.y,w:b.w,h:b.h});for(let q=b.j;q<=b.q;q++)for(let e=b.i;e<b.e;e++)g[q][e]=false}return out}
function rParts(r){const h=rIsl(r);if(!r.p&&!h.length){const q=rBox(r);return[{x:q.x,y:q.y,w:q.w,h:q.h}]}let L=pParts(rPts(r),h.map(rPts));if(!L.length)L=pParts(rPts(r),h.map(rPts),.001);if(L.length)return L;const q=pBall(rPts(r),h.map(rPts)),d=q.d*.7;return[{x:q.x-d,y:q.y-d,w:2*d,h:2*d}]}
// the point of a shape that lies farthest from its walls, for corners so sharp that no box fits
function pBall(P,holes=[]){const X=P.map(c=>c[0]),Y=P.map(c=>c[1]);let x=Math.min(...X),y=Math.min(...Y),w=Math.max(...X)-x,h=Math.max(...Y)-y,b=null;for(let z=0;z<6;z++){for(let i=0;i<=16;i++)for(let j=0;j<=16;j++){const p=x+w*i/16,q=y+h*j/16;if(!pIn(P,p,q)||holes.some(o=>pIn(o,p,q)))continue;let d=1e9;[P,...holes].forEach(o=>o.forEach((c,n)=>{d=Math.min(d,ptSeg(p,q,c,o[(n+1)%o.length]))}));if(!b||d>b.d)b={x:p,y:q,d}}if(!b){w*=.97;h*=.97;continue}w/=4;h/=4;x=b.x-w/2;y=b.y-h/2}return b||{x:(P[0][0]+P[1][0])/2,y:(P[0][1]+P[1][1])/2,d:.01}}
function rMain(r){return rParts(r)[0]}
function rMid(r){const m=r.b?r:rMain(r);return{x:m.x+m.w/2,y:m.y+m.h/2}}
function pMid(P,H=[]){const m=pParts(P,H,.01)[0];return m?{x:m.x+m.w/2,y:m.y+m.h/2}:pBall(P,H)}
// while Auto-design works, a room of another shape is its largest box
function withMain(fn){const L=S.house.filter(r=>!r.b&&(r.p||rIsl(r).length)).map(r=>[r,rMain(r)]);L.forEach(([r,m])=>{r.b={x:r.x,y:r.y,w:r.w,h:r.h};Object.assign(r,m)});try{return fn()}finally{L.forEach(([r])=>{Object.assign(r,r.b);delete r.b})}}
// afterwards: what hangs in the air goes to the nearest wall, and the other parts of the room get a light
const WALLP=['switch','sw2','swi','socket','socket1','sockx','spur','shaver','bell','data','tv','db','inv','cos','nvr','ac','alarm','ws1','ws3','wdb','wmsb','wls','wcp','wso','wfp','wes','wat','wcap','wpv'];
function rFix(L,lt){L.forEach(i=>{const r=roomObj(i.x,i.y);if(!r||!rCx(r)||!WALLP.includes(i.t)||rWalls(r).some(e=>eDist(i,e)<=.2))return;const p=gdWalls(r).filter(p=>!inOpening(p)&&!(isSock(i.t)&&nearDoor(p))&&!S.items.some(o=>o!==i&&o.t!=='pv'&&o.t!=='light'&&Math.hypot(o.x-p.x,o.y-p.y)<.35)).sort((a,b)=>Math.hypot(a.x-i.x,a.y-i.y)-Math.hypot(b.x-i.x,b.y-i.y))[0];if(p){i.x=snap(p.x);i.y=snap(p.y)}});
  if(lt)S.house.filter(r=>r.p||rIsl(r).length).forEach(r=>rParts(r).slice(1).filter(q=>q.w*q.h>=3&&Math.min(q.w,q.h)>=1).forEach(q=>{if(!S.items.some(i=>['light','wlp','whb'].includes(i.t)&&i.x>=q.x&&i.x<=q.x+q.w&&i.y>=q.y&&i.y<=q.y+q.h))lt(q.x+q.w/2,q.y+q.h/2)}))}
// the nearest wall of a point in such a room, with the way into the room
function wallNear(it,o){const r=roomObj(it.x,it.y);if(!rCx(r))return null;const L=rWalls(r).filter(e=>e.o!=='d').map(e=>({e,d:eDist(it,e)})).sort((a,b)=>a.d-b.d);if(!L[0])return null;let{e,d}=L[0];const n={N:[0,1],S:[0,-1],W:[1,0],E:[-1,0]};
  // at a wall that ends in the room, the side on which the part stands
  const f=L.find(q=>q.d<d+.001&&(q.e.o==='h'?Math.sign(it.y-q.e.at||1)===n[q.e.s][1]:Math.sign(it.x-q.e.at||1)===n[q.e.s][0]));if(f)e=f.e;const[nx,nz]=n[e.s];return e.o==='h'?{x:it.x,z:e.at+nz*o,ry:0,nx,nz,tx:1,tz:0}:{x:e.at+nx*o,z:it.y,ry:Math.PI/2,nx,nz,tx:Math.cos(Math.PI/2),tz:-1}}
// a room goes to another place, with its corners
function rTo(r,x,y){const dx=x-r.x,dy=y-r.y;r.x=x;r.y=y;if(r.p)r.p=r.p.map(c=>[c2(c[0]+dx),c2(c[1]+dy)])}
// does a door stand in a wall of this room?
function rHas(r,g){return rEdges(r).some(e=>e.o===g.o&&Math.abs(e.at-g.at)<.12&&Math.min(g.b,e.b)-Math.max(g.a,e.a)>.3)}
// ---------- one door: which way it opens ----------
// d.f: 1 when the hinges are at the other end. d.out: it opens away from its room. d.k: open (no door leaf), slide, two (two leaves)
const drIn=(d)=>{const v={N:[0,1],S:[0,-1],W:[1,0],E:[-1,0]}[d.s];return d.out?[-v[0],-v[1]]:v};
// the leaves of a door: hinge, end of the opening, end of the leaf
function drLeaf(d,g){if(d.k==='open'||d.k==='slide')return[];const v=drIn(d),P=t=>g.o==='h'?[t,g.at]:[g.at,t],one=(h,e)=>{const w=Math.abs(e-h),p=P(h);return{h:p,e:P(e),l:[p[0]+v[0]*w,p[1]+v[1]*w],w}},m=(g.a+g.b)/2;return d.k==='two'?[one(g.a,m),one(g.b,m)]:d.f?[one(g.b,g.a)]:[one(g.a,g.b)]}
function drSVG(d,g,F,sw,q={}){const c=q.c||'var(--mute)',P=(x,y)=>F(x)+' '+F(y),h=g.o==='h';let s=q.gap===0?'':`<path d="${h?`M${P(g.a,g.at)}H${F(g.b)}`:`M${P(g.at,g.a)}V${F(g.b)}`}" stroke="var(--paper)" stroke-width="${sw*1.6}"/>`;
  if(d.k==='slide'){const v=drIn(d),o=.09,w=(g.b-g.a)*.95;s+=`<path d="${h?`M${P(g.a+w*.5,g.at+v[1]*o)}h${F(w)}`:`M${P(g.at+v[0]*o,g.a+w*.5)}v${F(w)}`}" stroke="${c}" stroke-width="${sw*.7}"/>`}
  if(d.k==='open')s+=`<path d="${h?`M${P(g.a,g.at)}H${F(g.b)}`:`M${P(g.at,g.a)}V${F(g.b)}`}" stroke="${c}" stroke-width="${sw*.3}" stroke-dasharray="${sw*1.2}"/>`;
  if(d.w<1.5||d.k==='two')drLeaf(d,g).forEach(l=>{const cr=(l.l[0]-l.h[0])*(l.e[1]-l.h[1])-(l.l[1]-l.h[1])*(l.e[0]-l.h[0]);s+=`<path d="M${P(...l.h)}L${P(...l.l)}A${F(l.w)} ${F(l.w)} 0 0 ${cr>0?1:0} ${P(...l.e)}" fill="none" stroke="${c}" stroke-width="${sw*.3}"/>`});return s}
// do two rooms lie over each other? A room that stands inside another one does not
function rLap(a,b,e=.05){if(!rmOv(rBox(a),rBox(b),e))return false;if(!a.p&&!b.p&&!a.isl&&!b.isl)return true;if(a.isl&&rIsl(b).includes(a)||b.isl&&rIsl(a).includes(b))return false;const A=pParts(rPts(a),[],.01),B=pParts(rPts(b),[],.01);return A.some(p=>B.some(q=>rmOv(p,q,e)))}
// the size of a name so that it fits in its room, and whether it stands upright (narrow rooms such as a toilet)
function nmFit(w,h,n,b){const l=n*.6,f=Math.min(b,w*.94/l);if(f>=b*.62||h<=w)return{f:Math.max(f,b*.5),v:0};const u=Math.min(b,h*.92/l,w*.8);return u>f*1.1?{f:Math.max(u,b*.5),v:1}:{f:Math.max(f,b*.5),v:0}}
// the box of a room in which its name stands best, in the units of the drawing
function rNm(r,b,u){const n=r.n.length,m=rMain(r),q=nmFit(m.w*u,m.h*u,n,b);if(!q.v&&q.f>b*.95||!r.p&&!rIsl(r).length)return{m,q};const o=pParts(rPts(r),rIsl(r).map(rPts),.01,(w,h)=>{const f=nmFit(w*u,h*u,n,b);return(f.v?.7:1)*f.f/b*1000*(h*u<f.f*1.6&&!f.v?.3:1)+w*h/1000})[0]||m;return{m:o,q:nmFit(o.w*u,o.h*u,n,b)}}
const nmTx=(x,y,q,d=0)=>q.v?`x="${x}" y="${y}" dy="${(q.f*.35).toFixed(1)}" transform="rotate(-90 ${x} ${y})"`:`x="${x}" y="${y+d}"`;
