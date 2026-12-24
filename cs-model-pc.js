// NAZON CS Lab: the 3D desktop computer. Builds every part from code (no downloaded models), in centimetres.
// The case stands with its side open towards the viewer: rear of the case on the left, front on the right.
// PCMODEL(THREE) returns {root, parts:{id: group}, spin:[fans], leds:[materials]}
const PCMODEL=THREE=>{
  const C=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t};
  let seed=11;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const lin=c=>new THREE.Color(c).convertSRGBToLinear();
  const M=(color,rough=.6,metal=0,x={})=>new THREE.MeshStandardMaterial({color:lin(color),roughness:rough,metalness:metal,...x});
  const brushed=C(256,256,(g,w,h)=>{g.fillStyle='#b9bdc2';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=`rgba(${R()>.5?255:40},${R()>.5?255:40},${R()>.5?255:50},.05)`;g.fillRect(0,R()*h,w,1)}});brushed.wrapS=brushed.wrapT=THREE.RepeatWrapping;
  const mat={steel:M(0x2b3037,.5,.6),steelIn:M(0x3a4048,.55,.55),black:M(0x1b1e22,.5,.1),soft:M(0x1a1d21,.85,0),alu:M(0xc4c8cd,.32,.95,{map:brushed}),aluDark:M(0x3a3f46,.38,.85),copper:M(0xc77b4a,.25,1),gold:M(0xe0b04a,.3,1),
    slot:M(0x15171a,.5,0),white:M(0xe9ebee,.5,0),ic:M(0x17191c,.45,.1),grey:M(0x6c737c,.5,.4),fan:M(0x22262c,.4,.05),orange:M(0xff6b00,.5,0),psu:M(0x1d2024,.5,.5),cable:M(0x191b1e,.7,0),pcb:M(0x10161a,.55,.15),green:M(0x0d3a2a,.5,.15)};
  const mesh=(geo,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o};
  // box with small bevelled edges: catches light the way moulded and pressed parts do
  const rb=(w,h,d,r=.12)=>{r=Math.min(r,w/2.01,h/2.01,d/2.01);const s=new THREE.Shape(),a=w/2-r,b=h/2-r;s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);s.closePath();
    const g=new THREE.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:2,curveSegments:2});g.translate(0,0,-(d-2*r)/2);return g};
  const box=(w,h,d,m,x,y,z,r)=>mesh(r===0?new THREE.BoxGeometry(w,h,d):rb(w,h,d,r),m,x,y,z);
  const cyl=(r,h,m,x,y,z,ax='y',seg=24)=>{const o=mesh(new THREE.CylinderGeometry(r,r,h,seg),m,x,y,z);if(ax==='z')o.rotation.x=Math.PI/2;if(ax==='x')o.rotation.z=Math.PI/2;return o};
  const inst=(geo,m,list)=>{const o=new THREE.InstancedMesh(geo,m,list.length),mx=new THREE.Matrix4();list.forEach((p,i)=>{mx.makeTranslation(p[0],p[1],p[2]);o.setMatrixAt(i,mx)});o.castShadow=o.receiveShadow=true;return o};
  const G=(...k)=>{const g=new THREE.Group();k.forEach(o=>o&&g.add(o));return g};
  // flat printed label
  const label=(w,h,draw,x,y,z,ry=0,rx=0,px=64)=>{const t=C(Math.round(w*px),Math.round(h*px),(g,W,H)=>{g.scale(px,px);draw(g,w,h)}),o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:.6,transparent:true}));o.position.set(x,y,z);o.rotation.set(rx,ry,0);o.receiveShadow=true;return o};
  const txt=(g,s,x,y,size,col='#e8ecf0',align='left',w=700)=>{g.fillStyle=col;g.textAlign=align;g.font=`${w} ${size}px Archivo,Arial,sans-serif`;g.fillText(s,x,y)};
  const mesht=(n,col='#0c0d0f')=>{const t=C(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-out';const s=w/8;for(let j=0;j<9;j++)for(let i=0;i<9;i++){g.beginPath();g.arc(i*s+(j%2?s/2:0),j*s,s*.33,0,7);g.fill()}});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
  const grille=(rx,ry)=>{const t=mesht();t.repeat.set(rx,ry);return new THREE.MeshStandardMaterial({color:lin(0x2a2f36),roughness:.6,metalness:.6,map:t,alphaTest:.5,side:THREE.DoubleSide})};
  const parts={},spin=[],leds=[];
  // ---- fans ----
  function fan(size,hub='#ff6b00',blades=9){const g=G(),t=size*.21,r=size/2;
    const fr=new THREE.Shape();const a=r-.35;fr.moveTo(-r,-a);fr.quadraticCurveTo(-r,-r,-a,-r);fr.lineTo(a,-r);fr.quadraticCurveTo(r,-r,r,-a);fr.lineTo(r,a);fr.quadraticCurveTo(r,r,a,r);fr.lineTo(-a,r);fr.quadraticCurveTo(-r,r,-r,a);fr.closePath();
    const hole=new THREE.Path();hole.absarc(0,0,r*.95,0,Math.PI*2,true);fr.holes.push(hole);[[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([p,q])=>{const h=new THREE.Path();h.absarc(p*r*.88,q*r*.88,r*.045,0,Math.PI*2,true);fr.holes.push(h)});
    const f=mesh(new THREE.ExtrudeGeometry(fr,{depth:t,bevelEnabled:false,curveSegments:40}),mat.fan);f.position.z=-t/2;g.add(f);
    const rot=G(cyl(r*.29,t*.8,mat.black,0,0,0,'z',36));
    rot.add(label(r*.5,r*.5,(c,w)=>{c.fillStyle='#15181c';c.beginPath();c.arc(w/2,w/2,w/2,0,7);c.fill();c.strokeStyle=hub;c.lineWidth=w*.05;c.beginPath();c.arc(w/2,w/2,w*.4,0,7);c.stroke();txt(c,'NZ',w/2,w*.62,w*.34,'#fff','center',800)},0,0,t*.41));
    const bs=new THREE.Shape();bs.moveTo(r*.26,-r*.10);bs.quadraticCurveTo(r*.62,-r*.34,r*.92,-r*.12);bs.quadraticCurveTo(r*.94,r*.12,r*.86,r*.27);bs.quadraticCurveTo(r*.58,r*.03,r*.26,r*.12);bs.closePath();
    const bg=new THREE.ExtrudeGeometry(bs,{depth:.09,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:1,curveSegments:10}),bm=M(0x2b3138,.35,.05,{side:THREE.DoubleSide});
    for(let i=0;i<blades;i++){const h=G(),b=mesh(bg,bm);b.rotation.x=.55;h.add(b);h.rotation.z=i*Math.PI*2/blades;rot.add(h)}
    g.add(rot);[0,1,2].forEach(i=>{const s=box(r*.95,.32,.22,mat.fan,0,0,0,.05),h=G();s.position.x=r*.5;h.add(s);h.rotation.z=i*2.09+.4;h.position.z=-t*.42;g.add(h)});spin.push(rot);g.userData.rot=rot;return g}
  // ---- case ----
  const W=45,H=46,D=21.5,x0=-W/2,x1=W/2,y0=-H/2,y1=H/2,zb=-D/2,zf=D/2,cs=G();
  cs.add(box(W,H,.3,mat.steelIn,0,0,zb+.15,.05));                         // tray behind the motherboard
  cs.add(box(W,.35,D,mat.steel,0,y0+.18,0,.08));                          // floor
  const top=new THREE.Mesh(new THREE.PlaneGeometry(W-6,D-5),grille(14,7));top.rotation.x=-Math.PI/2;top.position.set(0,y1-.02,0);cs.add(top);
  [[0,y1-.15,zf-1.2,W,.4,2.4],[0,y1-.15,zb+1.2,W,.4,2.4],[x0+1.5,y1-.15,0,3,.4,D],[x1-1.5,y1-.15,0,3,.4,D]].forEach(b=>cs.add(box(b[3],b[4],b[5],mat.steel,b[0],b[1],b[2],.08)));
  // rear wall: frame around fan, I/O and power supply openings
  [[x0+.15,y1-1.2,0,.3,2.2,D],[x0+.15,y0+1,0,.3,1.8,D],[x0+.15,0,zf-1.6,.3,H-3,3.2],[x0+.15,-11.6,0,.3,1.4,D]].forEach(b=>cs.add(box(b[3],b[4],b[5],mat.steel,b[0],b[1],b[2],.06)));
  for(let i=0;i<7;i++)cs.add(box(.2,1.5,9.5,mat.steelIn,x0+.15,1.6-i*2.03-1,-1.3,.05));
  const rg=new THREE.Mesh(new THREE.PlaneGeometry(12,12),grille(5,5));rg.rotation.y=Math.PI/2;rg.position.set(x0+.1,15,2.4);cs.add(rg);
  // front: mesh panel, edge, power button
  const fp=new THREE.Mesh(new THREE.PlaneGeometry(D-3,H-5),grille(6,14));fp.rotation.y=Math.PI/2;fp.position.set(x1+1.2,0,0);cs.add(fp);
  [[x1+.8,y1-1.2,0,1.6,2.4,D],[x1+.8,y0+1.2,0,1.6,2.4,D],[x1+.8,0,zf-.8,1.6,H,1.6],[x1+.8,0,zb+.8,1.6,H,1.6]].forEach(b=>cs.add(box(b[3],b[4],b[5],mat.black,b[0],b[1],b[2],.3)));
  const btnM=M(0x20252b,.4,.5,{emissive:lin(0x00f2fe),emissiveIntensity:0});leds.push(btnM);cs.add(cyl(.75,.3,btnM,x1-4,y1+.12,zf-3.2,'y',32),cyl(.2,.12,mat.black,x1-7,y1+.08,zf-3.2),box(1.3,.12,.55,M(0x1467c8,.5),x1-9.2,y1+.08,zf-3.2,.04),box(1.3,.12,.55,M(0x1467c8,.5),x1-11.4,y1+.08,zf-3.2,.04));
  [[-17,zf-2.5],[17,zf-2.5],[-17,zb+2.5],[17,zb+2.5]].forEach(([x,z])=>cs.add(cyl(1.5,1.4,mat.soft,x,y0-.7,z)));
  const f1=fan(14),f2=fan(14);[f1,f2].forEach((f,i)=>{f.rotation.y=-Math.PI/2;f.position.set(x1-1.7,12.5-i*14.6,1);cs.add(f)});
  const rf=fan(12);rf.rotation.y=-Math.PI/2;rf.position.set(x0+1.8,15,2.4);cs.add(rf);
  for(let i=0;i<3;i++)cs.add(box(.9,5.4,.5,mat.soft,5.4,15-i*9,zb+.35,.2));    // rubber cable grommets
  cs.add(box(12,.25,14,mat.steel,14,-13.2,-1,.05),box(.25,8.6,14,mat.steel,8,-17.6,-1,.05));   // drive cage
  parts.case=cs;
  // ---- motherboard ----
  const bw=24.4,bh=30.5,bx=x0+1.2+bw/2,by=y1-1.6-bh/2,bz=zb+1,bd=G();
  const pcbT=C(1220,1525,(g,w,h)=>{const s=50;g.fillStyle='#12181d';g.fillRect(0,0,w,h);
    for(let i=0;i<420;i++){g.strokeStyle=R()>.5?'rgba(80,110,130,.20)':'rgba(0,0,0,.35)';g.lineWidth=2;let x=R()*w,y=R()*h;g.beginPath();g.moveTo(x,y);for(let k=0;k<4;k++){const L=30+R()*150,a=Math.floor(R()*8)*Math.PI/4;x+=Math.cos(a)*L;y+=Math.sin(a)*L;g.lineTo(x,y)}g.stroke()}
    for(let i=0;i<900;i++){g.fillStyle='rgba(205,170,90,.5)';g.beginPath();g.arc(R()*w,R()*h,1.8,0,7);g.fill()}
    for(let i=0;i<360;i++){const x=R()*w,y=R()*h,v=R()>.5;g.fillStyle=R()>.4?'#b9a37a':'#22282e';g.fillRect(x,y,v?11:6,v?6:11);g.fillStyle='#cfd4d9';g.fillRect(x,y,v?2.5:6,v?6:2.5);g.fillRect(x+(v?8.5:0),y+(v?0:8.5),v?2.5:6,v?6:2.5)}
    g.strokeStyle='rgba(230,236,240,.75)';g.lineWidth=2;const sk=(t,x,y,z=17,a='left')=>txt(g,t,x*s,y*s,z,'rgba(232,238,242,.85)',a,600);
    g.strokeRect(6*s,5.1*s,7.6*s,7.6*s);sk('CPU SOCKET',6*s/s+.1,4.95);['DIMM_A1','DIMM_A2','DIMM_B1','DIMM_B2'].forEach((t,i)=>{g.save();g.translate((16.65+i*1.05)*s,20.9*s);g.rotate(-Math.PI/2);txt(g,t,0,0,14,'rgba(232,238,242,.8)');g.restore()});
    sk('PCIEX16_1',2.2,18.55);sk('PCIEX1_1',2.2,21.6);sk('PCIEX16_2',2.2,24.3);sk('M.2_1',13.4,16.35,16,'right');sk('ATX_PWR',20.9,8.4,15);sk('SATA',21.6,20.6);sk('CLR_CMOS',9.2,27.2,14);txt(g,'NAZON',12.6*s,28.9*s,46,'rgba(240,244,247,.92)','left',800);txt(g,'NZ-B450 LAB  REV 1.0',12.6*s,29.6*s,18,'rgba(200,210,218,.8)')});
  const X=u=>bx-bw/2+u,Y=v=>by+bh/2-v,z=bz+.1;                              // board millimetre-style coordinates: u from the left, v from the top (cm)
  const board=box(bw,bh,.16,mat.pcb,bx,by,bz,.02),face=new THREE.Mesh(new THREE.PlaneGeometry(bw,bh),new THREE.MeshStandardMaterial({map:pcbT,roughness:.5,metalness:.15}));face.position.set(bx,by,bz+.09);face.receiveShadow=true;bd.add(board,face);
  [[1,.8],[1,16.2],[1,29.4],[13.6,.8],[13.6,29.4],[23.4,.8],[23.4,16.2],[23.4,29.4]].forEach(([u,v])=>bd.add(cyl(.36,.12,mat.gold,X(u),Y(v),z,'z'),cyl(.22,.2,mat.alu,X(u),Y(v),z+.05,'z',12)));
  // socket
  bd.add(box(5.4,5.4,.32,mat.slot,X(9.8),Y(8.9),z+.12,.08),box(4.4,4.4,.1,mat.white,X(9.8),Y(8.9),z+.26,.02));
  const pins=[];for(let i=0;i<20;i++)for(let j=0;j<20;j++)if(!(i>6&&i<13&&j>6&&j<13))pins.push([X(9.8)-1.9+i*.2,Y(8.9)-1.9+j*.2,z+.33]);bd.add(inst(new THREE.BoxGeometry(.09,.09,.06),mat.gold,pins));
  const lev=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[12.75,6.4],[12.75,11.6],[12.4,11.9]].map(([u,v])=>new THREE.Vector3(X(u),Y(v),z+.3))),20,.07,8),mat.alu);lev.castShadow=true;bd.add(lev);
  // voltage regulator heatsinks, chokes, capacitors
  const fins=(w,h,n,x,y,vert)=>{const l=[];for(let i=0;i<n;i++)l.push(vert?[x,y-h/2+(i+.5)*h/n,z+1.1]:[x-w/2+(i+.5)*w/n,y,z+1.1]);return G(box(w,h,.9,mat.aluDark,x,y,z+.45,.1),inst(vert?new THREE.BoxGeometry(w*.96,h/n*.5,.9):new THREE.BoxGeometry(w/n*.5,h*.96,.9),mat.aluDark,l))};
  bd.add(fins(2.2,9.2,16,X(4.6),Y(8.6),true),fins(8,2.1,14,X(10),Y(2.7),false));
  for(let i=0;i<8;i++)bd.add(box(.95,.95,.75,mat.grey,X(6.35),Y(4.9+i*1.05),z+.38,.08));for(let i=0;i<7;i++)bd.add(box(.95,.95,.75,mat.grey,X(6.9+i*1.05),Y(4.3),z+.38,.08));
  const cap=(u,v,r=.31,h=1)=>G(cyl(r,h,mat.black,X(u),Y(v),z+h/2,'z',20),cyl(r*.93,.03,mat.alu,X(u),Y(v),z+h+.01,'z',20));
  for(let i=0;i<6;i++)bd.add(cap(13.7,6+i*.85));for(let i=0;i<5;i++)bd.add(cap(7.2+i*.85,12.9,.28,.8));for(let i=0;i<5;i++)bd.add(cap(3+i*1.1,29.2,.32,1));bd.add(cap(16.2,22),cap(17,22),cap(20.4,12.4));
  // rear I/O shroud and ports
  bd.add(box(3.4,15,3.6,mat.black,X(1.5),Y(8.6),z+1.8,.25));bd.add(label(1.2,7,(g,w,h)=>{g.save();g.translate(w*.72,h*.94);g.rotate(-Math.PI/2);txt(g,'NAZON LAB',0,0,.72,'#dfe5ea','left',800);g.restore()},X(1.7),Y(8.6),z+3.62));
  [[2.4,0x1467c8],[4.1,0x1467c8],[6.2,0x111111],[8.6,0x9aa1a8],[11,0x111111],[13.2,0x2bb673]].forEach(([v,c])=>bd.add(box(.5,1.3,1.4,M(c,.5,.2),X(-.35),Y(v+.4),z+1.4,.05)));
  // memory slots
  [16.4,17.45,18.5,19.55].forEach((u,i)=>{bd.add(box(.62,13.6,.85,i%2?M(0x2c3239,.5):mat.slot,X(u),Y(8.9),z+.42,.06),box(.75,.7,1.35,mat.white,X(u),Y(1.95),z+.65,.08),box(.75,.7,1.35,mat.white,X(u),Y(15.85),z+.65,.08))});
  // 24-pin and 8-pin power sockets
  const plug=(u,v,w,h,nx,ny)=>{const g=G(box(w,h,1.1,mat.black,X(u),Y(v),z+.55,.06)),l=[];for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)l.push([X(u)-w/2+(i+.5)*w/nx,Y(v)+h/2-(j+.5)*h/ny,z+1.1]);g.add(inst(new THREE.BoxGeometry(.24,.24,.06),mat.grey,l));return g};
  bd.add(plug(23.2,11,1.1,5.4,2,12),plug(4,1.05,1.9,1,4,2));
  // expansion slots
  const pcie=(v,L,c)=>bd.add(box(L,.75,1.05,c||mat.slot,X(2.4+L/2),Y(v),z+.52,.06),box(L*.96,.18,.08,mat.grey,X(2.4+L/2),Y(v),z+1.06,.02));pcie(19.2,8.9,M(0x50565d,.35,.8));pcie(22.2,2.5);pcie(24.9,8.9);pcie(27.6,2.5);
  bd.add(box(.7,1,.9,mat.white,X(11.7),Y(19.2),z+.5,.1));
  // M.2 socket, chipset heatsink, SATA, battery, chips
  bd.add(box(.6,2.3,.42,mat.slot,X(5.2),Y(16.6),z+.21,.05),cyl(.3,.35,mat.gold,X(13.6),Y(16.6),z+.15,'z'));
  bd.add(box(5,5,.8,mat.aluDark,X(17.6),Y(24.6),z+.5,.25),label(4.2,4.2,(g,w,h)=>{txt(g,'NAZON',w/2,h*.5,.85,'#eef2f5','center',800);txt(g,'CHIPSET',w/2,h*.68,.42,'#ff8a3c','center',700)},X(17.6),Y(24.6),z+.92));
  for(let i=0;i<4;i++)bd.add(box(1.3,.62,1.2,mat.slot,X(23.5),Y(21.4+i*.95),z+.6,.05));
  const cr=G(cyl(1.15,.28,mat.slot,X(10.6),Y(25.4+1.6),z+.14,'z',36),cyl(1,.3,mat.alu,X(10.6),Y(27),z+.28,'z',40),label(1.7,1.7,(g,w)=>{txt(g,'CR2032',w/2,w*.48,.34,'#555','center',700);txt(g,'+ 3V',w/2,w*.75,.3,'#555','center',700)},X(10.6),Y(27),z+.45));bd.add(cr);
  [[14.4,21.4,1.4,1.4],[4.6,26.3,1.2,1.2],[20.5,29,1.1,.8],[7.4,14.6,.9,.9]].forEach(([u,v,w,h])=>bd.add(box(w,h,.16,mat.ic,X(u),Y(v),z+.08,.03)));
  const pd=M(0x2bd67b,.4,0,{emissive:lin(0x2bd67b),emissiveIntensity:0});leds.push(pd);bd.add(box(.24,.14,.1,pd,X(22),Y(26.6),z+.06,.02));
  parts.board=bd;
  // ---- processor ----
  const cpu=G(box(4,4,.12,mat.green,0,0,0,.02),box(3.7,3.7,.32,mat.alu,0,0,.2,.14));cpu.add(label(3.3,3.3,(g,w,h)=>{const c='rgba(60,64,70,.95)';txt(g,'NAZON',.25,.75,.62,c,'left',800);txt(g,'Lab processor',.25,1.18,.3,c);txt(g,'6 cores / 12 threads',.25,1.62,.27,c,'left',500);txt(g,'3.6 GHz base',.25,1.98,.27,c,'left',500);txt(g,'65 W',.25,2.34,.27,c,'left',500);txt(g,'MADE FOR LEARNING',.25,2.95,.2,c,'left',500);g.fillStyle='#d9a53a';g.beginPath();g.moveTo(.05,h-.05);g.lineTo(.35,h-.05);g.lineTo(.05,h-.35);g.fill()},0,0,.372,0,0,110));
  cpu.position.set(X(9.8),Y(8.9),z+.42);parts.cpu=cpu;
  // ---- cooler: tower of fins, heat pipes, 12 cm fan ----
  const co=G(),cx=X(9.8),cy=Y(8.9);co.add(box(4.6,4.6,1.1,mat.alu,0,0,.55,.12),box(6.4,1.1,.35,mat.alu,0,0,1.25,.05));
  [-1.6,-.55,.55,1.6].forEach(y=>[-1.9,1.9].forEach(x=>{const p=new THREE.CatmullRomCurve3([new THREE.Vector3(x*.55,y,.7),new THREE.Vector3(x*.9,y*1.3,1.8),new THREE.Vector3(x,y*2.4,3.4),new THREE.Vector3(x,y*2.4,14.3)]);const t=new THREE.Mesh(new THREE.TubeGeometry(p,30,.3,12),mat.copper);t.castShadow=true;co.add(t,cyl(.3,.12,mat.copper,x,y*2.4,14.35,'z',16))}));
  const fl=[];for(let i=0;i<44;i++)fl.push([0,0,3.4+i*.245]);co.add(inst(rb(5.6,12,.07,.03),mat.alu,fl));
  co.add(box(5.7,12.1,.18,mat.aluDark,0,0,14.25,.08),label(4.2,2,(g,w,h)=>{txt(g,'NAZON',w/2,1.15,1,'#f2f5f7','center',800);txt(g,'TOWER 120',w/2,1.68,.42,'#ff8a3c','center',700)},0,0,14.36));
  const cf=fan(12);cf.rotation.y=Math.PI/2;cf.position.set(4.15,0,8.6);co.add(cf);[-1,1].forEach(s=>{const w=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[5.4,5.6*s,3.2],[2.6,6.1*s,4],[2.6,6.1*s,13.2],[5.4,5.6*s,14]].map(a=>new THREE.Vector3(...a))),24,.06,6),mat.alu);co.add(w)});
  co.scale.set(1,1,.93);co.position.set(cx,cy,z+.78);parts.cooler=co;
  // ---- memory ----
  const dimm=()=>{const g=G(box(.14,13.2,3,mat.green,0,0,1.5,.02)),l=[];for(let i=0;i<60;i++)l.push([.08,-6.3+i*.213,.1],[-.08,-6.3+i*.213,.1]);g.add(inst(new THREE.BoxGeometry(.03,.13,.36),mat.gold,l));
    [-.24,.24].forEach(x=>g.add(box(.2,13.3,2.75,mat.aluDark,x,0,2,.06)));for(let i=0;i<9;i++)g.add(box(.62,.55,.28,mat.aluDark,0,-5.6+i*1.4,3.45,.06));
    const lab=(g,w,h)=>{g.fillStyle='#ff6b00';g.fillRect(0,0,.3,h);txt(g,'NAZON',.65,.95,.8,'#fff','left',800);txt(g,'8 GB DDR4-3200',.65,1.5,.42,'#cfd6dc','left',600)};[-1,1].forEach(s=>{const o=label(6,1.8,lab,s*.345,0,2.05);o.rotation.set(0,s*Math.PI/2,0);o.rotation.order='YXZ';o.rotation.z=s*Math.PI/2;g.add(o)});return g};
  const ram=G(),r1=dimm(),r2=dimm();r1.position.set(X(17.45),Y(8.9),z+.55);r2.position.set(X(19.55),Y(8.9),z+.55);ram.add(r1,r2);parts.ram=ram;
  // ---- M.2 solid-state drive ----
  const ssd=G(box(8,2.2,.1,mat.pcb,0,0,0,.02));[[-1.9,1.5],[.2,1.3],[2.2,1.3]].forEach(([x,w])=>ssd.add(box(w,1.5,.14,mat.ic,x,0,.12,.03)));const sg=[];for(let i=0;i<30;i++)sg.push([-3.9,-1+i*.068,.06]);ssd.add(inst(new THREE.BoxGeometry(.4,.045,.02),mat.gold,sg));
  ssd.add(label(5.6,1.7,(g,w,h)=>{g.fillStyle='#f4f6f8';g.fillRect(0,0,w,h);g.fillStyle='#ff6b00';g.fillRect(0,0,w,.18);txt(g,'NAZON SSD',.2,.72,.5,'#14181c','left',800);txt(g,'500 GB  NVMe  PCIe 3.0 x4',.2,1.12,.29,'#333','left',600);for(let i=0;i<34;i++){g.fillStyle='#111';g.fillRect(3.9+i*.045,.45,R()>.5?.03:.012,.6)}},.2,0,.2));ssd.position.set(X(9.4),Y(16.6),z+.42);parts.ssd=ssd;
  // ---- graphics card ----
  const gpu=G(),gl=27,gd=11.6;gpu.add(box(gl-1,.16,gd-1.4,mat.pcb,0,1.3,gd/2-.2,.02),box(gl,.3,gd,mat.aluDark,0,1.62,gd/2+.2,.08));
  gpu.add(box(gl,2.6,gd,mat.black,0,-.35,gd/2+.2,.35));const gf=[];for(let i=0;i<70;i++)gf.push([-gl/2+1+i*.36,-.4,gd/2+.2]);gpu.add(inst(new THREE.BoxGeometry(.08,2.2,gd-.35),mat.alu,gf));
  [-6.4,6.4].forEach(x=>{const f=fan(9.6,'#00f2fe',11);f.rotation.x=Math.PI/2;f.scale.set(1,1,.6);f.position.set(x,-1.6,gd/2+.2);gpu.add(f)});
  gpu.add(box(gl,.5,.5,mat.orange,0,.62,gd+.14,.12));gpu.add(label(16,1.5,(g,w,h)=>{txt(g,'NAZON GRAPHICS',.2,1.1,1.15,'#f2f5f7','left',800);txt(g,'8 GB',15.6,1.1,.95,'#00d9e4','right',700)},-3,-.35,gd+.215));
  gpu.add(box(1.9,1,1,mat.slot,gl/2-3.4,1.1,gd+.2,.06));const ed=[];for(let i=0;i<40;i++)ed.push([-gl/2+3.4+i*.21,1.3,-.35]);gpu.add(inst(new THREE.BoxGeometry(.13,.2,.8),mat.gold,ed),box(8.7,.14,.9,mat.pcb,-gl/2+7.5,1.3,-.3,.01));
  gpu.add(box(.2,3.9,12.2,mat.alu,-gl/2-.35,.1,gd/2+.3,.04));gpu.position.set(X(1.1)+gl/2,Y(19.2)-1.3,z+1.15);parts.gpu=gpu;
  // ---- hard disk ----
  const hd=G(box(14.7,2.6,10.2,mat.alu,0,0,0,.25),box(14.2,.12,9.7,mat.aluDark,0,1.33,0,.05));hd.add(label(13.4,8.6,(g,w,h)=>{g.fillStyle='#f3f5f7';g.fillRect(0,0,w,h);g.fillStyle='#0b132b';g.fillRect(0,0,w,2.2);txt(g,'NAZON',.5,1.55,1.5,'#fff','left',800);txt(g,'2 TB hard disk',.5,3.4,.9,'#111','left',700);txt(g,'SATA 6 Gb/s   7200 rpm',.5,4.4,.6,'#333','left',500);for(let i=0;i<70;i++){g.fillStyle='#111';g.fillRect(.5+i*.11,5.6,R()>.5?.07:.03,1.8)}txt(g,'Handle with care: moving parts inside',.5,8.1,.42,'#555','left',500)},0,1.4,0,0,-Math.PI/2));
  hd.add(box(.4,.7,4,mat.slot,-7.3,-.5,2,.05));const hs=[];[-5,0,5].forEach(x=>hs.push([x,-.2,5.12]));hd.add(inst(new THREE.CylinderGeometry(.3,.3,.08,12),mat.steel,hs));
  hd.add(label(9,1.5,(g,w,h)=>{txt(g,'NAZON  2 TB',.2,1.1,1,'#2a2e33','left',800)},1.2,.05,5.13));hd.rotation.x=.0;hd.position.set(15.3,-19.6,1.2);hd.scale.set(.82,1,1);parts.hdd=hd;
  // ---- power supply ----
  const ps=G(box(15,8.6,15,mat.psu,0,0,0,.2));ps.add(label(13,6.6,(g,w,h)=>{g.fillStyle='#0f1216';g.fillRect(0,0,w,h);txt(g,'NAZON',.4,1.35,1.3,'#fff','left',800);txt(g,'550 W power supply',.4,2.15,.62,'#ff8a3c','left',700);g.strokeStyle='#59616a';g.lineWidth=.03;const c=['','+3.3 V','+5 V','+12 V','−12 V','+5 VSB'],r=[c,['Max','20 A','20 A','45 A','0.3 A','2.5 A']];r.forEach((q,j)=>q.forEach((t,i)=>{g.strokeRect(.4+i*2.03,2.7+j*.8,2.03,.8);txt(g,t,1.4+i*2.03,3.25+j*.8,.42,'#dbe1e6','center',600)}));txt(g,'INPUT 220–240 V~  50 Hz  5 A',.4,5.1,.45,'#dbe1e6','left',600);txt(g,'DANGER: never open. Capacitors stay charged.',.4,5.95,.45,'#ffc046','left',700)},0,0,7.53));
  const pf=fan(12);pf.rotation.x=-Math.PI/2;pf.position.set(0,4.35,0);pf.scale.setScalar(.98);ps.add(pf);const pg=new THREE.Mesh(new THREE.PlaneGeometry(14,7.8),grille(9,5));pg.rotation.y=-Math.PI/2;pg.position.set(-7.53,0,0);ps.add(pg,box(.4,2.4,3,mat.slot,-7.5,-1.6,4,.1),box(.3,1.6,1,mat.soft,-7.6,2,4.6,.1));ps.position.set(x0+8,y0+4.75,-1.2);parts.psu=ps;
  // ---- cables: bundles of sleeved wires ----
  const wire=(pts,r=.17,m=mat.cable)=>{const t=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)),false,'catmullrom',.4),48,r,8),m);t.castShadow=t.receiveShadow=true;return t};
  const bundle=(pts,nx,ny,off,m)=>{const g=G();for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const a=(i-(nx-1)/2)*.4,b=(j-(ny-1)/2)*.4;g.add(wire(pts.map(p=>[p[0]+off[0]*a,p[1]+off[1]*b,p[2]+off[2]*a]),.165,m&&(i+j)%4===0?m:mat.cable))}return g};
  const cb=G(),py=-14.4,oc=M(0xff6b00,.7);
  cb.add(bundle([[-8,py-3,2],[-4,py+.5,4.4],[4.6,-9,5.4],[6,1,1.4],[5,7.5,-2.4],[X(23.2)+.4,Y(11),z+2.3]],2,7,[1,1,0],oc),box(1.25,5.6,1.9,mat.black,X(23.2),Y(11),z+1.8,.08));
  cb.add(bundle([[-9,py-3,0],[-7,py+.8,6.4],[1,-8.4,9.4],[8,-3.4,9.2],[8.4,1.4,7.6],[gpu.position.x+gl/2-3.4+.3,gpu.position.y+2.6,gpu.position.z+gd+.3]],4,2,[1,1,0],oc),box(1.9,1.8,1,mat.black,gpu.position.x+gl/2-3.4,gpu.position.y+1.9,gpu.position.z+gd+.2,.08));
  cb.add(bundle([[X(4),Y(1.05)+.3,z+1.5],[X(4)+.4,Y(.2),z+3],[X(8),y1-1.1,z+2.6],[X(13),y1-.9,zb+1]],4,2,[1,1,0]),box(1.9,1,1.5,mat.black,X(4),Y(1.05),z+1.6,.08));
  cb.add(wire([[-8,py-4,3],[-1,-21,5.4],[5,-20.6,5.6],[8.6,-20.1,3.4]],.22),wire([[X(23.7),Y(22.4),z+1.4],[X(24.4),Y(24),z+3],[6.6,-13,1.4],[7.4,-19,2],[8.8,-20,2.4]],.2,M(0xb3261e,.6)),box(.9,.7,2.4,mat.black,9,-20.1,3,.05));parts.cables=cb;
  // ---- mains lead ----
  const co2=G(box(2.4,2,2.6,mat.black,x0-.9,ps.position.y-1.6,ps.position.z+4,.2),wire([[x0-2,ps.position.y-1.6,ps.position.z+4],[x0-6,ps.position.y-1.9,ps.position.z+4.4],[x0-10,y0-1,6],[x0-15,y0-1.1,14],[x0-24,y0-1.1,17]],.42));parts.cord=co2;
  // ---- side panel: tempered glass ----
  const pn=G(new THREE.Mesh(new THREE.BoxGeometry(W,H,.4),new THREE.MeshPhysicalMaterial({color:lin(0x0b1118),roughness:.06,metalness:0,transparent:true,opacity:.34,clearcoat:1,envMapIntensity:1.6})));[[0,H/2-.8,W,1.6],[0,-H/2+.8,W,1.6]].forEach(([x,y,w,h])=>pn.add(box(w,h,.44,mat.black,x,y,0,.05)));[[-1,-1],[-1,1],[1,-1],[1,1]].forEach(([a,b])=>pn.add(cyl(.7,.5,mat.alu,a*(W/2-1.8),b*(H/2-1.8),.35,'z',24)));pn.position.set(0,0,zf+.3);parts.panel=pn;
  const root=G();Object.entries(parts).forEach(([k,g])=>{g.name=k;g.userData.home=g.position.clone();root.add(g)});
  return{root,parts,spin,leds,size:{W,H,D}}};
