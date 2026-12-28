// ---------- the solar side: strings, DC protection, solar cable, battery breaker ----------
// Rules: IEC 62548 and IEC 60364-7-712 for strings, switches and fuses, IEC 61643-32 for surge arresters, EN 50618 table A.3 for solar cable.
// The panel and inverter numbers come from the parts library. They are typical values: the label of the part that is bought counts.
const PVHOT=70,solCold=()=>[5,0,-5].includes(+S.sol.cold)&&S.sol.cold!==''&&S.sol.cold!=null?+S.sol.cold:0; // hot cell at noon, coldest morning (°C)
const DCU=[550,800,1000],DCI=[32,40,50,63],SPU=[600,800,1000,1500],GPV=[10,12,15,16,20,25,30,32];
// solar cable: A for two that touch on a surface at 60 °C, and Ω per km at 20 °C. Under a hot roof (70 °C) × 0.92
const PVC={6:[57,3.39],10:[79,1.95],16:[107,1.24]},PVT=.92;
// largest fuse in front of one panel, usual value of the data sheet
const PVF={'NZ-PV-450':20,'NZ-PV-550':25,'NZ-PV-100':10};
const SOLM={0:'Not known yet',1:'One',2:'Two'};
// limits of one string, from panel and inverter
function solLim(pv,iv){const q=/(\d+)\D+(\d+)/.exec(iv.MPPT)||[0,120,450],vmin=+q[1],vmax=+q[2],vocC=pv.Voc*(1+pv.cVoc/100*(solCold()-25)),vmpH=pv.Vmp*(1+pv.cP/100*(PVHOT-25));return{vmin,vmax,vocC,vmpH,nmax:Math.max(1,Math.floor(iv.Voc/vocC+1e-9)),nmin:Math.ceil(vmin/vmpH-1e-9),k:Math.max(1,Math.floor(iv.Ipv*1.02/pv.Imp))}}
const solMd=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const solM=iv=>+S.sol.mp===1||+S.sol.mp===2?+S.sol.mp:iv.P>=5000?2:1;
// the best way to share n panels: strings on one input have the same length, every string starts the inverter when hot and stays under its limit when cold
function solFit(n,l,m){let b=null;for(let a=1;a<=4;a++)for(let c=0;c<=(m>1?a:0);c++)for(let p=l.nmin;p<=l.nmax;p++){const r=n-a*p;if(c?r<=0||r%c:r!==0)continue;const q=c?r/c:0;if(c&&(q<l.nmin||q>l.nmax))continue;const sc=100*(Math.max(0,a-l.k)+Math.max(0,c-l.k))+(m>1&&!c?10:0)+a+c+Math.abs(p-(c?q:p))*.1;if(!b||sc<b.sc)b={sc,per:[...Array(a).fill(p),...Array(c).fill(q)],grp:[...Array(a).fill(0),...Array(c).fill(1)]}}return b}
// the next number of panels that can be wired, not less than n
function solNext(n,N,pv,iv){const l=solLim(pv,iv),m=solM(iv);let k=Math.ceil(n/N);for(let i=0;i<24;i++,k++)if(solFit(k,l,m))return k*N;return n}
// play: with the numbers that somebody tries in the moving diagram. Drawings, parts and papers never use those
function solWire(play){
  const st=play&&CX.st.solar||{},c=solCalc(),pv=nzS(S.sol.pv),iv=nzS(c.inv),bt=nzS(S.sol.bat),plan=S.items.filter(i=>i.t==='pv').length||c.panels,l=solLim(pv,iv),{vmin,vmax,vocC,vmpH,nmax,nmin}=l;
  const mine=Math.max(1,Math.ceil(plan/c.invN)),n=play?Math.max(1,Math.min(36,st.n||mine)):mine,m=st.m||solM(iv);
  const fit=st.s?null:solFit(n,l,m);let per,grp,s;
  if(fit){({per,grp}=fit);s=per.length}else{s=Math.max(Math.ceil(n/(play?21:40)),Math.min(4,n,Math.max(1,st.s||Math.ceil(n/nmax))));per=Array.from({length:s},(_,i)=>Math.floor(n/s)+(i<n%s?1:0));const u=Math.min(m,s);grp=per.map((_,i)=>Math.min(u-1,Math.floor(i*u/s)))}
  const used=Math.max(...grp)+1,ser=c.series,vlow=(bt.Vmin||iv.Vbat*.9)*ser,vtop=(bt.Vmax||iv.Vbat*1.2)*ser;
  const Ib=iv.P/.92/vlow,bb=[63,80,100,125,160,200,250,300,400].find(b=>b>=Ib)||400,bc=+Object.keys(CXBAT).find(k=>CXBAT[k]>=bb)||120;
  const sup=CXSUP.find(q=>q[0]>=1.25*iv.P/(S.supply==='3ph'&&/3P/.test(c.inv)?690:230))||CXSUP[5];
  const chk=[],V=v=>Math.round(v)+' V';
  per.forEach((k,i)=>{const cold=k*vocC,hot=k*vmpH,nm=s>1?`String ${i+1} (${k} panels)`:`The string of ${k} panel${k>1?'s':''}`;
    if(k>nmax)chk.push(['bad',`<b>${nm} is too long.</b> On a cold morning it reaches ${V(cold)}, and the inverter takes ${iv.Voc} V at most. This destroys the inverter. Use ${nmax} panels or fewer in one string.`]);
    else if(k<nmin)chk.push(['bad',`<b>${nm} is too short.</b> When the panels are hot it gives only ${V(hot)}. The inverter needs ${vmin} V before it takes solar power. Use at least ${nmin} panels in one string.`]);
    else chk.push(['ok',`<b>${nm}: voltage is right.</b> Between ${V(hot)} (hot) and ${V(cold)} (cold, no load). The inverter needs ${vmin} V and takes ${iv.Voc} V at most.`])});
  for(let g=0;g<used;g++){const q=per.filter((_,i)=>grp[i]===g),I=q.length*pv.Imp;if(q.length>1&&new Set(q).size>1)chk.push(['bad','<b>Strings joined together must have the same number of panels.</b> Otherwise one string pulls the other one down.']);if(q.length>1&&(q.length-1)*pv.Isc>pvFuse())chk.push(['warn',`<b>${q.length} strings are joined, so each string needs its own fuses.</b> The other strings can push ${((q.length-1)*pv.Isc).toFixed(0)} A back into a damaged one, and a panel stands ${pvFuse()} A.`]);
    if(I>iv.Ipv*1.02)chk.push(['warn',`<b>Solar input ${g+1} gets ${I.toFixed(1)} A and the inverter uses ${iv.Ipv} A.</b> The rest of the sun is lost. Longer strings, or a second solar input, work better.`])}
  if(!fit&&!st.s&&chk.some(q=>q[0]==='bad')){const lo=[...Array(n).keys()].reverse().find(k=>k&&solFit(k,l,m)),hi=[...Array(24).keys()].map(k=>n+1+k).find(k=>solFit(k,l,m)),L=[lo,hi].filter(Boolean);if(L.length)chk.push(['warn',`<b>${n} panel${n>1?'s':''} cannot be shared well.</b> Take ${L.join(' or ')}${c.invN>1?' for each inverter':''}.`])}
  if(n*pv.Pmax>iv.PVmax)chk.push(['warn',`<b>${fmt(n*pv.Pmax)} W of panels is more than the ${fmt(iv.PVmax)} W</b> that this inverter is made for.`]);
  c.warn.forEach(w=>chk.push(['warn',esc(w)]));
  const D={c,pv,iv,bt,n,mine,plan,m,s,per,used,grp,nmax,nmin,vmin,vmax,vocC,vmpH,vlow,vtop,Ib,bb,bc,sup,chk};D.dc=solDC(D);D.dc.bad.forEach(t=>chk.push(['bad',t]));return D}
const pvFuse=()=>PVF[S.sol.pv]||20;
// way of the solar cable, from the plan: to the nearest panel, and through all of them
function solLen(s){const inv=S.items.find(i=>i.t==='inv'),P=S.items.filter(i=>i.t==='pv');if(+S.sol.dcl>0)return{one:+S.sol.dcl,all:s*+S.sol.dcl,own:1};if(!inv||!P.length)return{one:20,all:20*s,guess:1};let pl=0,cur=inv,d0=0;route(P,inv).forEach((p,i)=>{const d=solMd(cur,p);pl+=d;if(!i)d0=d;cur=p});return{one:d0+6+(pl-d0)/s,all:s*(d0+6)+pl-d0}}
// what has to be bought for this DC side, with the sum behind each part
function solDC(D){const{pv,iv,bt,per,grp,used}=D,bad=[],k=Math.max(...per),U=k*D.vocC,I=1.25*pv.Isc,most=Math.max(...Array.from({length:used},(_,g)=>grp.filter(q=>q===g).length));
  const u=DCU.find(v=>v>=U-1e-9),i=DCI.find(a=>a*.8>=I-1e-9);if(!u)bad.push(`<b>No DC breaker for ${Math.round(U)} V.</b> Use shorter strings.`);if(!i)bad.push(`<b>No DC breaker for ${I.toFixed(1)} A.</b>`);
  const us=k*pv.Voc*1.2,sp=SPU.find(v=>v>=Math.max(us,U)-1e-9)||SPU[3];
  const back=(most-1)*pv.Isc,lim=pvFuse(),need=back>lim,fu=need?GPV.find(a=>a>=1.5*pv.Isc-1e-9&&a<=Math.min(2.4*pv.Isc,lim)+1e-9):0;if(need&&!fu)bad.push('<b>No fuse fits these strings.</b> Join fewer strings on one solar input.');
  const L=solLen(D.s*D.c.invN),vm=Math.min(...per)*pv.Vmp,dv=z=>2*L.one*PVC[z][1]/1000*1.2*pv.Imp,z=[6,10,16].find(z=>PVC[z][0]*PVT>=I&&dv(z)/vm<=.03)||16,pct=dv(z)/vm*100;if(pct>3)bad.push(`<b>The solar cable loses ${pct.toFixed(1)}% even with 16 mm².</b> Move the inverter nearer to the panels, or use longer strings.`);
  return{U,I,k,most,u:u||1000,i:i||63,us,sp,back,lim,need,fu:fu||0,L,z,pct,dv:dv(z),iz:PVC[z][0]*PVT,ub:D.vtop>60?125:80,bad}}
// with a rod of the house a breaker does not trip at a fault to earth in the cable or the case of the inverter: this part needs its own RCD
const solRcd=()=>isTT()?'RCD 100 mA, delayed (type S)':'';
const dcbN=d=>`DC breaker ${d.i} A ${d.u} V, two poles (one for each string)`,spdN=d=>`Surge arrester ${d.sp} V DC, solar side`;
// every part with formula, numbers, result and rule
function solRows2(D){const d=D.dc,{pv,iv,bt}=D,f=v=>v.toFixed(1),n0=v=>Math.round(v);return[
  ['Voltage of the longest string, cold morning',`${d.k} × ${pv.Voc} V × (1 + ${Math.abs(pv.cVoc)}% × ${25-solCold()} °C) = ${n0(d.U)} V`,`${n0(d.U)} V`,'IEC 62548. Panel data: typical values, use the data sheet'],
  ['Voltage of the shortest string, hot',`${Math.min(...D.per)} × ${pv.Vmp} V × (1 − ${Math.abs(pv.cP)}% × ${PVHOT-25} °C) = ${n0(Math.min(...D.per)*D.vmpH)} V`,`${n0(Math.min(...D.per)*D.vmpH)} V, the inverter starts at ${D.vmin} V`,`Hot cell ${PVHOT} °C, app rule`],
  ['Highest current of a string',`1.25 × ${pv.Isc} A`,`${f(d.I)} A`,'IEC 62548: very bright sun'],
  ['DC breaker, two poles, one for each string',`voltage ≥ ${n0(d.U)} V; ${f(d.I)} A ÷ 0.8 = ${f(d.I/.8)} A`,`${d.i} A, ${d.u} V DC`,'IEC 60364-7-712. 0.8 for the heat in the box: app rule'],
  ['Fuses in each string',`(${d.most} − 1) × ${pv.Isc} A = ${f(d.back)} A back into one string; a panel stands ${d.lim} A`,d.need?`${d.fu} A gPV, 1,000 V DC, in + and −`:'not needed',d.need?`IEC 62548: from 1.5 to 2.4 × ${pv.Isc} A, and not over ${d.lim} A`:'IEC 62548: only when strings together push too much'],
  ['Surge arrester on the solar side',`1.2 × ${d.k} × ${pv.Voc} V = ${n0(d.us)} V`,`type 2, ${d.sp} V DC or more`,'IEC 61643-32. With a lightning rod on the house: type 1+2'],
  ['Solar cable',`2 × ${f(d.L.one)} m × ${PVC[d.z][1]} mΩ/m × 1.2 × ${pv.Imp} A = ${f(d.dv)} V, ${f(d.pct)}% of ${n0(Math.min(...D.per)*pv.Vmp)} V; carries ${f(d.iz)} A under a hot roof`,`${d.z} mm² for each string`,`EN 50618 table A.3. At most 3%: app rule${d.L.guess?'. Length assumed':''}`],
  ['Battery breaker or fuse',`${fmt(iv.P)} W ÷ 0.92 ÷ ${f(D.vlow)} V (battery nearly empty) = ${n0(D.Ib)} A`,`${D.bb} A DC, ${d.ub} V, close to the battery`,'It must cut the short circuit of the battery: number from its data sheet, often 10 kA and more'],
  ['Battery cable',`must carry ${D.bb} A`,`${D.bc} mm², carries ${CXBAT[D.bc]} A`,'BS 7671 table 4D1A, method C'],
  ...(solRcd()?[['Supply of the inverter from ZESCO','A fault to earth in its cable or case finds only the earth rod, and a breaker does not trip',`breaker ${D.sup[0]} A and ${solRcd()}`,'BS 7671 chapter 41, section 712: type B, unless the manual of the inverter allows type A']]:[])]}
const solLabel=D=>{const d=D.dc;return[['Highest solar voltage',`at least ${Math.round(d.U)} V`],['Working range of a solar input (MPPT)',`must hold ${Math.round(Math.min(...D.per)*D.vmpH)} to ${Math.round(d.k*D.pv.Vmp*(1+D.pv.cP/100*(solCold()-25)))} V`],['Number of solar inputs (MPPT)',`${D.used}${+S.sol.mp?'':D.used>1?' <span class="warn">assumed, many 5 kW inverters have only one</span>':''}`],['Working current of one input',`at least ${(d.most*D.pv.Imp).toFixed(1)} A`],['Short-circuit current of one input',`at least ${(d.most*d.I).toFixed(1)} A`],['Solar power',`at least ${fmt(D.n*D.pv.Pmax)} W`],['Battery voltage',`${D.iv.Vbat} V, up to ${D.vtop.toFixed(1)} V when charging`]]};
function solHTML(){const D=solWire(),s=D.per.length,grp=g=>D.per.filter((_,i)=>D.grp[i]===g),R=solRows2(D);
  return`<p>${D.c.invN>1?`For each of the ${D.c.invN} inverters: `:''}<b>${D.n} panels in ${s} string${s>1?'s':''}</b>: ${Array.from({length:D.used},(_,g)=>`${grp(g).join(' + ')} on solar input ${g+1}`).join(', ')}.</p>${D.chk.map(q=>`<p class="note" style="margin:4px 0"><span class="${q[0]}">${{ok:'✓',warn:'!',bad:'✗'}[q[0]]}</span> ${q[1]}</p>`).join('')}${solTb(['Part','How it is worked out','Take','Rule'],R,2)}<h3 class="s">Compare with the label of the inverter you buy</h3><p class="note">The numbers of the inverter in the app are usual ones. If the label says less than this, the inverter does not fit.</p>${solTb(['On the label','This design needs'],solLabel(D),1)}`}
function drawDC(){putH($('#sDCq'),`<label>Coldest morning (°C)<select data-dcq="cold">${[5,0,-5].map(v=>`<option value="${v}" ${v===solCold()?'selected':''}>${v}</option>`).join('')}</select></label><label>Solar inputs (MPPT) of the inverter<select data-dcq="mp">${Object.entries(SOLM).map(([v,t])=>`<option value="${v}" ${+v===(+S.sol.mp||0)?'selected':''}>${t}</option>`).join('')}</select></label><label>Panels to the inverter, one way (m)<input data-dcq="dcl" type="number" inputmode="decimal" min="1" max="200" step="1" value="${+S.sol.dcl>0?S.sol.dcl:''}" placeholder="${solLen(1).guess?'20, assumed':'from the plan'}"></label>`);$('#sDC').innerHTML=solHTML()}
document.addEventListener('change',e=>{const k0=e.target.dataset&&e.target.dataset.dcq;if(!k0)return;S.sol[k0]=e.target.value===''?0:+e.target.value||0;if(e.target.nodeName==='SELECT')e.target.blur();draw();solOut();save()});
// for the list of messages
function solWrong(B,W){if(isUp()||!hasT('inv')||!hasT('pv'))return;const T=t=>t.replace(/<[^>]*>/g,'');solWire().chk.forEach(([k0,t])=>{if(k0==='bad')B('Solar: '+T(t));else if(k0==='warn'&&/cannot be shared|needs its own fuses/.test(t))W('Solar: '+T(t))})}
// the same sums on the sheet for the engineer
const solTb=(h,rows,b)=>`<table class="stack"><thead><tr>${h.map(q=>`<th>${q}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((q,i)=>`<td>${i===b?`<b>${q}</b>`:q}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
function solEng(){if(isUp()||!hasT('inv')||!hasT('pv'))return'';const D=solWire(),w=D.chk.filter(q=>q[0]==='bad');return`<h3 class="s">Solar side</h3><p>${D.c.invN>1?`${D.c.invN} inverters, on each: `:''}${D.n} panels in strings of ${D.per.join(' + ')}, ${D.used} solar input${D.used>1?'s':''}${+S.sol.mp?'':' (assumed)'}.</p>${w.map(q=>`<p class="bad">${q[1]}</p>`).join('')}${solTb(['Part','How it is worked out','Take','Rule'],solRows2(D),2)}`}
