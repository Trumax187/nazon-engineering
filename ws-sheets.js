// ---------- drawing sheets in millimetres ----------
// One list of lines, circles and texts becomes a picture on the screen, a PDF, a PNG and an AutoCAD file (DXF). Nothing is sent anywhere: the files are made on the phone.
const tW=(()=>{const a='278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584'.split(' ').map(Number),b='278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 333 556 611 556 611 556 333 611 611 278 278 556 278 889 611 611 611 611 389 556 333 611 556 778 556 556 500 389 280 389 584'.split(' ').map(Number);
  return(s,h,bold)=>{let w=0;for(const c of s){const n=c.charCodeAt(0)-32;w+=n>=0&&n<95?(bold?b:a)[n]:c==='·'||c==='’'?278:c==='²'||c==='³'?333:c==='—'?1000:c==='Ω'?2000:556}return w*h/1000}})();
// writes text in lines that fit a width (mm)
function shWrap(t,w,h,b){const out=[];String(t).split('\n').forEach(p=>{let l='';p.split(/\s+/).forEach(q=>{const n=l?l+' '+q:q;if(l&&tW(n,h,b)>w){out.push(l);l=q}else l=n});out.push(l)});return out}
function SH(w,h,o={}){const P=[],A=(k,q)=>{P.push({k,l:me.lay,...q});return me},me={w,h,P,lay:'0',scale:0,...o,
  on(l){me.lay=l;return me},
  line(pts,q={}){return A('p',{pts,c:'#0B132B',w:.18,...q})},
  poly(pts,q={}){return A('p',{pts,z:1,c:'#0B132B',w:.18,...q})},
  rect(x,y,a,b,q={}){return A('p',{pts:[[x,y],[x+a,y],[x+a,y+b],[x,y+b]],z:1,c:'#0B132B',w:.18,...q})},
  circ(x,y,r,q={}){return A('c',{x,y,r,c:'#0B132B',w:.18,...q})},
  arc(x,y,r,a0,a1,q={}){const n=Math.max(3,Math.ceil(Math.abs(a1-a0)/12)),t=i=>(a0+(a1-a0)*i/n)*Math.PI/180;return me.line([...Array(n+1)].map((_,i)=>[x+r*Math.cos(t(i)),y+r*Math.sin(t(i))]),q)},
  // a soft bow from one point to another, as wires are drawn on a layout
  bow(a,b,f=.16,q={}){const mx=(a[0]+b[0])/2-(b[1]-a[1])*f,my=(a[1]+b[1])/2+(b[0]-a[0])*f,pts=[];for(let i=0;i<=10;i++){const t=i/10,u=1-t;pts.push([u*u*a[0]+2*u*t*mx+t*t*b[0],u*u*a[1]+2*u*t*my+t*t*b[1]])}return me.line(pts,q)},
  text(x,y,s,q={}){return A('t',{x,y,s:String(s),h:2.5,a:'start',c:'#0B132B',...q})},
  para(x,y,s,wd,q={}){const hh=q.h||2.5,L=shWrap(s,wd,hh,q.b);L.forEach((l,i)=>me.text(x,y+i*hh*1.38,l,q));return y+L.length*hh*1.38},
  img(x,y,a,b,src){return A('i',{x,y,w:a,h:b,src})},
  // table: cols [{w,t,a}], rows of cells (text or {t,b,c,f}). Gives back the y under the table
  table(x,y,cols,rows,q={}){const hh=q.h||2.3,pd=q.p||1.1,X=[x];cols.forEach(c=>X.push(X[X.length-1]+c.w));const lh=hh*1.3,row=(cells,head,f)=>{const L=cells.map((c,i)=>{const t=c&&typeof c==='object'?c.t:c;return shWrap(t??'',cols[i].w-2*pd,hh,head||(c&&c.b))}),n=Math.max(...L.map(l=>l.length)),H=Math.max(q.rh||0,n*lh+pd*1.4);if(head||f)me.rect(x,y,X[X.length-1]-x,H,{c:null,f:head?'#0B132B':f});
      cells.forEach((c,i)=>{const o2=c&&typeof c==='object'?c:{},al=cols[i].a||'start',tx=al==='end'?X[i+1]-pd:al==='middle'?(X[i]+X[i+1])/2:X[i]+pd,y0=y+(H-L[i].length*lh)/2+hh*.98;L[i].forEach((l,j)=>me.text(tx,y0+j*lh,l,{h:hh,a:al,b:head||o2.b,c:head?'#FFFFFF':o2.c||'#0B132B'}))});
      y+=H;me.line([[x,y],[X[X.length-1],y]],{c:'#B8C3D2',w:.12})};
    const y0=y;if(cols.some(c=>c.t))row(cols.map(c=>c.t||''),1);rows.forEach((r,i)=>row(r,0,q.zebra&&i%2?'#F5F7FA':null));if(q.grid!==false){X.forEach(v=>me.line([[v,y0],[v,y]],{c:'#B8C3D2',w:.12}));me.rect(x,y0,X[X.length-1]-x,y-y0,{w:.2})}return y}};
  return me}
const n2=v=>+v.toFixed(3);
function shSVG(o,cls=''){const e=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  return`<svg class="${cls}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${o.w} ${o.h}" font-family="Helvetica,Arial,Liberation Sans,sans-serif"><rect width="${o.w}" height="${o.h}" fill="#fff"/>`+o.P.map(p=>{const st=p.c?` stroke="${p.c}" stroke-width="${p.w}"${p.d?` stroke-dasharray="${p.d.join(' ')}"`:''} stroke-linejoin="round" stroke-linecap="${p.d?'butt':'round'}"`:'';
    if(p.k==='p')return`<path d="M${p.pts.map(q=>n2(q[0])+' '+n2(q[1])).join('L')}${p.z?'z':''}" fill="${p.f||'none'}"${p.o?` fill-opacity="${p.o}"`:''}${st}/>`;
    if(p.k==='c')return`<circle cx="${n2(p.x)}" cy="${n2(p.y)}" r="${n2(p.r)}" fill="${p.f||'none'}"${st}/>`;
    if(p.k==='t')return`<text x="${n2(p.x)}" y="${n2(p.y)}" font-size="${p.h}" text-anchor="${p.a}"${p.b?' font-weight="700"':''} fill="${p.c}"${p.r?` transform="rotate(${p.r} ${n2(p.x)} ${n2(p.y)})"`:''}>${e(p.s)}</text>`;
    if(p.k==='i')return`<image x="${n2(p.x)}" y="${n2(p.y)}" width="${n2(p.w)}" height="${n2(p.h)}" href="${p.src}" preserveAspectRatio="xMidYMid slice"/>`;return''}).join('')+'</svg>'}
// PDF, written by hand: vector lines, the standard fonts Helvetica and Helvetica Bold, and JPEG pictures
const PDFC={'Ω':'ohm','≥':'>=','≤':'<=','✓':'ok','✗':'x','″':'"','⅜':'3/8','⅝':'5/8','→':'->','−':'-','₂':'2'},PDFW={'–':150,'—':151,'‘':145,'’':146,'“':147,'”':148,'•':149,'…':133,'™':153,'€':128};
function shPDF(sheets){const K=72/25.4,enc=new TextEncoder(),parts=[],off=[];let len=0;const W=b=>{const u=typeof b==='string'?enc.encode(b):b;parts.push(u);len+=u.length},obj=(n,b)=>{off[n]=len;W(n+' 0 obj\n');b();W('\nendobj\n')};
  const col=(c,s)=>{const v=parseInt(c.slice(1),16);return[(v>>16&255)/255,(v>>8&255)/255,(v&255)/255].map(q=>n2(q)).join(' ')+(s?' RG ':' rg ')};
  const str=s=>{let r='';for(const ch0 of s)for(const ch of PDFC[ch0]||ch0){const c=PDFW[ch]||ch.charCodeAt(0);r+=c>255?'?':c<32||c>126||'()\\'.includes(ch)?'\\'+c.toString(8).padStart(3,'0'):ch}return r};
  const imgs=[],N=sheets.length;W('%PDF-1.4\n%\u00e2\u00e3\n');const base=5,page=i=>base+i*2;let next=base+N*2;
  const body=(o)=>{let r='1 j 1 J ',used=[];const X=v=>n2(v*K),Y=v=>n2((o.h-v)*K);
    o.P.forEach(p=>{if(p.k==='t'){const w=tW(p.s,p.h,p.b),dx=p.a==='middle'?-w/2:p.a==='end'?-w:0,a=-(p.r||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);r+=`BT ${col(p.c)}/F${p.b?2:1} ${n2(p.h*K)} Tf ${n2(c)} ${n2(s)} ${n2(-s)} ${n2(c)} ${n2((p.x+dx*c)*K)} ${n2((o.h-p.y+dx*s)*K)} Tm ${p.s.split(/([²³])/).map(q=>q==='²'||q==='³'?`/F${p.b?2:1} ${n2(p.h*K*.6)} Tf ${n2(p.h*K*.33)} Ts (${q==='²'?2:3}) Tj 0 Ts /F${p.b?2:1} ${n2(p.h*K)} Tf`:q?`(${str(q)}) Tj`:'').join(' ')} ET\n`;return}
      if(p.k==='i'){if(!p.src)return;let q=imgs.find(z=>z.src===p.src);if(!q){q={src:p.src,n:next++,id:imgs.length};imgs.push(q)}used.push(q);
        const bx=[X(p.x),n2((o.h-p.y-p.h)*K),n2(p.w*K),n2(p.h*K)],[iw,ih]=jpegSize(q),s=Math.max(p.w/iw,p.h/ih),W2=iw*s,H2=ih*s;r+=`q ${bx.join(' ')} re W n ${n2(W2*K)} 0 0 ${n2(H2*K)} ${n2((p.x-(W2-p.w)/2)*K)} ${n2((o.h-p.y-p.h-(H2-p.h)/2)*K)} cm /I${q.id} Do Q\n`;return}
      if(p.c)r+=col(p.c,1)+n2(p.w*K)+' w ';r+=p.d?`[${p.d.map(v=>n2(v*K)).join(' ')}] 0 d 0 J `:'[] 0 d 1 J ';if(p.f)r+=(p.o?`/G${Math.round(p.o*10)} gs `:'')+col(p.f);
      if(p.k==='p')r+=p.pts.map((q,i)=>`${X(q[0])} ${Y(q[1])} ${i?'l':'m'} `).join('')+(p.z?'h ':'');else{const z=p.r*.5523,x=p.x,y=p.y,R=p.r,q=(a,b)=>X(a)+' '+Y(b)+' ';r+=q(x+R,y)+'m '+q(x+R,y+z)+q(x+z,y+R)+q(x,y+R)+'c '+q(x-z,y+R)+q(x-R,y+z)+q(x-R,y)+'c '+q(x-R,y-z)+q(x-z,y-R)+q(x,y-R)+'c '+q(x+z,y-R)+q(x+R,y-z)+q(x+R,y)+'c h '}
      r+=(p.f&&p.c?'B':p.f?'f':p.c?'S':'n')+(p.f&&p.o?' /G10 gs':'')+'\n'});return{r,used}};
  obj(1,()=>W('<</Type/Catalog/Pages 2 0 R>>'));obj(3,()=>W('<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>'));obj(4,()=>W('<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>'));
  sheets.forEach((o,i)=>{const{r,used}=body(o),b=enc.encode(r);obj(page(i),()=>W(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${n2(o.w*K)} ${n2(o.h*K)}]/Resources<</Font<</F1 3 0 R/F2 4 0 R>>/ExtGState<<${[1,2,3,4,5,6,7,8,9,10].map(q=>`/G${q}<</ca ${q/10}>>`).join('')}>>${used.length?`/XObject<<${[...new Set(used)].map(q=>`/I${q.id} ${q.n} 0 R`).join('')}>>`:''}>>/Contents ${page(i)+1} 0 R>>`));obj(page(i)+1,()=>{W(`<</Length ${b.length}>>stream\n`);W(b);W('\nendstream')})});
  obj(2,()=>W(`<</Type/Pages/Kids[${sheets.map((_,i)=>page(i)+' 0 R').join(' ')}]/Count ${N}>>`));
  imgs.forEach(q=>obj(q.n,()=>{const[w,h]=jpegSize(q);W(`<</Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${q.b.length}>>stream\n`);W(q.b);W('\nendstream')}));
  const x0=len;W(`xref\n0 ${next}\n0000000000 65535 f \n`);for(let i=1;i<next;i++)W(String(off[i]).padStart(10,'0')+' 00000 n \n');W(`trailer<</Size ${next}/Root 1 0 R>>\nstartxref\n${x0}\n%%EOF`);return new Blob(parts,{type:'application/pdf'})}
function jpegSize(q){if(q.s)return q.s;const t=atob(q.src.split(',')[1]),b=q.b=new Uint8Array(t.length);for(let i=0;i<t.length;i++)b[i]=t.charCodeAt(i);let i=2;while(i<b.length){if(b[i]!==255){i++;continue}const m=b[i+1];if(m>=0xC0&&m<=0xC3)return q.s=[b[i+7]*256+b[i+8],b[i+5]*256+b[i+6]];i+=2+b[i+2]*256+b[i+3]}return q.s=[4,3]}
// AutoCAD file: format R12, which every CAD program opens. The whole sheet is multiplied by the scale, so 1 unit = 1 mm in the real house
function shDXF(o){const f=o.scale||1,L=[],w=(...a)=>L.push(...a),Y=y=>n2((o.h-y)*f),X=x=>n2(x*f),lays=[...new Set(o.P.map(p=>p.l))],COL={'A-WALL':7,'A-DOOR':8,'A-FURN':9,'A-DIMS':3,'A-TEXT':7,'E-LIGHT':2,'E-SWITCH':4,'E-POWER':5,'E-APPL':1,'E-SOLAR':3,'E-EARTH':3,'P-WATER':4,'M-AIRCON':4,'E-SECURITY':6,'E-DATA':5,'E-CIRCUIT':8,'SHEET':7},u=s=>[...s].map(c=>c.charCodeAt(0)>126?'\\U+'+c.charCodeAt(0).toString(16).toUpperCase().padStart(4,'0'):c).join('');
  w(0,'SECTION',2,'HEADER',9,'$ACADVER',1,'AC1009',9,'$EXTMIN',10,0,20,0,9,'$EXTMAX',10,X(o.w),20,n2(o.h*f),0,'ENDSEC',0,'SECTION',2,'TABLES',0,'TABLE',2,'LTYPE',70,2,0,'LTYPE',2,'CONTINUOUS',70,0,3,'Solid',72,65,73,0,40,0,0,'LTYPE',2,'DASHED',70,0,3,'Dashed',72,65,73,2,40,n2(3*f),49,n2(2*f),49,n2(-f),0,'ENDTAB',0,'TABLE',2,'LAYER',70,lays.length);
  lays.forEach(l=>w(0,'LAYER',2,l,70,0,62,COL[l]||7,6,'CONTINUOUS'));w(0,'ENDTAB',0,'ENDSEC',0,'SECTION',2,'ENTITIES');
  o.P.forEach(p=>{const lt=p.d?[6,'DASHED']:[];if(p.k==='p'){if(p.f&&p.f!=='#FFFFFF'&&!p.o&&(p.pts.length===3||p.pts.length===4)){const q=p.pts,z=[q[0],q[1],q[3]||q[2],q[2]];w(0,'SOLID',8,p.l);z.forEach((v,i)=>w(10+i,X(v[0]),20+i,Y(v[1])));if(!p.c)return}if(!p.c)return;w(0,'POLYLINE',8,p.l,...lt,66,1,70,p.z?1:0,10,0,20,0);p.pts.forEach(v=>w(0,'VERTEX',8,p.l,10,X(v[0]),20,Y(v[1])));w(0,'SEQEND',8,p.l)}
    else if(p.k==='c')w(0,'CIRCLE',8,p.l,10,X(p.x),20,Y(p.y),40,n2(p.r*f));
    else if(p.k==='t'&&p.s&&p.c!=='#FFFFFF')w(0,'TEXT',8,p.l,10,X(p.x),20,Y(p.y),40,n2(p.h*.72*f),1,u(p.s),50,-(p.r||0),72,p.a==='middle'?1:p.a==='end'?2:0,11,X(p.x),21,Y(p.y))});
  w(0,'ENDSEC',0,'EOF');return new Blob([L.join('\n')+'\n'],{type:'application/dxf'})}
// picture of a sheet, for WhatsApp
function shPNG(o,px=2600){return new Promise((ok,no)=>{const im=new Image,s=shSVG(o).replace('<svg ',`<svg width="${px}" height="${Math.round(px*o.h/o.w)}" `);im.onload=()=>{const c=document.createElement('canvas');c.width=px;c.height=Math.round(px*o.h/o.w);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);c.toBlob(b=>b?ok(b):no(new Error('no picture')),'image/png')};im.onerror=()=>no(new Error('no picture'));im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)})}
// hands a file to the person: the share window of the phone when it can take files, else a download
const fileName=t=>{const j=S.job&&JOBS[S.job]&&JOBS[S.job].client;return('NAZON '+(j?j+' ':'')+t).replace(/[^\w .-]+/g,' ').replace(/ +/g,' ').trim()};
async function giveFile(blob,name,share){const f=new File([blob],name,{type:blob.type});if(share&&navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:name});return}catch(e){if(e&&e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),20000);toast(share?'Saved in your downloads. Send it from there.':name+' saved')}
