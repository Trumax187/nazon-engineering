// Tests of the solar side: strings, DC breaker, fuses, surge arrester, solar cable, battery breaker (ws-solar.js): node ws-test-solar.js
const W=require('./ws-test-harness.js')(),{S,CX}=W,cp=require('child_process'),fs=require('fs');let ok=0,bad=0;const t=(n,v,x)=>{if(v)ok++;else{bad++;if(bad<25)console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,400))}},near=(a,b,e=.01)=>Math.abs(a-b)<=e,J=x=>JSON.stringify(x);
const PV=['NZ-PV-450','NZ-PV-550','NZ-PV-100'],BAT=['NZ-BAT-5K','NZ-BAT-2K','NZ-BAT-G200'],INV=W.NZP.filter(p=>p[1]==='inv').map(p=>p[0]);
const base=(n,pv='NZ-PV-550',inv='NZ-INV-5K',o={})=>{S.sol.pv=pv;S.sol.inv=inv;S.sol.bat=o.bat||'NZ-BAT-5K';S.sol.mp=o.mp||0;S.sol.cold=o.cold===undefined?0:o.cold;S.sol.dcl=o.dcl===undefined?20:o.dcl;S.supply=/3P/.test(inv)?'3ph':'1ph';S.sol.rows=[{on:true,n:'Lights',w:o.w||900,q:1,h:4}];S.items=S.items.filter(i=>i.t!=='pv');for(let i=0;i<n;i++)S.items.push({id:9e5+i,t:'pv',x:2+(i%6)*1.2,y:2+Math.floor(i/6)*2.5});CX.st.solar={};return W.solWire()};
W.gdStart('Mr Test','Lusaka');S.house=W.clone(W.PRESETS['3-bedroom']);S.items=[];W.autoDesign();
// ---- worked by hand: 9 panels of 550 W in one string on one input ----
{const D=base(9,'NZ-PV-550','NZ-INV-5K',{mp:1}),d=D.dc;t('9 in one string',J(D.per)==='[9]',D.per);t('49.9 × 1.0675 × 9 = 479.4 V',near(d.U,479.41,.02),d.U);t('1.25 × 14 = 17.5 A',near(d.I,17.5));t('breaker 32 A 550 V',d.i===32&&d.u===550);t('1.2 × 9 × 49.9 = 538.9 V: arrester 600 V',near(d.us,538.92)&&d.sp===600);t('no fuse for one string',!d.need);
  t('cable: 2 × 20 m × 3.39 × 1.2 × 13.11 = 2.13 V, 0.6%',near(d.dv,2.133,.002)&&near(d.pct,.565,.005)&&d.z===6,[d.dv,d.pct]);t('battery nearly empty, 44.8 V: 5000 ÷ 0.92 ÷ 44.8 = 121 A, breaker 125 A, 35 mm²',near(D.Ib,5000/.92/44.8,.01)&&D.bb===125&&D.bc===35,[D.Ib,D.bb])}
// published values that the tables must keep: EN 50618 table A.3 as Segen, Eupen and AEI print it
[[6,57,3.39],[10,79,1.95],[16,107,1.24]].forEach(([z,a,r])=>t(`solar cable ${z} mm²`,W.PVC[z][0]===a&&W.PVC[z][1]===r));
// ---- fuses, by the rule of IEC 62548 ----
{const D=base(27,'NZ-PV-550','NZ-INV-10K',{mp:1}),d=D.dc;t('27 panels on one input: three strings of 9',J(D.per)==='[9,9,9]',D.per);t('2 × 14 = 28 A back, over 25 A: fuse 25 A',d.need&&near(d.back,28)&&d.fu===25,d);t('and it is said',D.chk.some(q=>/needs its own fuses/.test(q[1])));t('and bought, two for each string',W.boq().some(r=>/^Fuse 25 A gPV/.test(r.n)&&r.q===6));t('and on the diagram',/25 A gPV fuses/.test(J(W.dwSheet('E-06'))))}
{const d=base(18,'NZ-PV-550','NZ-INV-10K',{mp:1}).dc;t('two strings push 14 A: no fuse',!d.need&&near(d.back,14))}
{const d=base(24,'NZ-PV-450','NZ-INV-8K',{mp:1}).dc;t('450 W: 23 A over 20 A, fuse 20 A',d.need&&d.fu===20,d)}
// ---- longer strings on the 800 V inverter: other parts ----
{const D=base(15,'NZ-PV-550','NZ-INV-12K3P',{mp:1}),d=D.dc;t('15 in one string on 800 V',J(D.per)==='[15]',D.per);t('799 V: breaker 800 V',near(d.U,799.02,.02)&&d.u===800,[d.U,d.u]);t('898 V: arrester 1000 V',d.sp===1000,d.us);t('parts say it',W.boq().some(r=>/^DC breaker 32 A 800 V/.test(r.n))&&W.boq().some(r=>/^Surge arrester 1000 V/.test(r.n)));t('no old 550 V text left',!/550 V/.test(J(W.dwSheet('E-06'))+W.solHTML()))}
// ---- cold morning ----
{const a=base(9,'NZ-PV-550','NZ-INV-5K',{mp:1,cold:-5});t('−5 °C: 9 panels stay under 500 V',a.nmax===9&&near(a.vocC,49.9*1.081,.001),[a.nmax,a.vocC]);const b=base(9,'NZ-PV-550','NZ-INV-5K',{mp:1,cold:5});t('5 °C gives less volt than −5 °C',b.vocC<a.vocC);S.sol.cold=77;t('an impossible answer counts as 0 °C',near(W.solWire().vocC,49.9*1.0675,.001));S.sol.cold=0}
// ---- length of the cable ----
{let last=0;for(const L of[5,20,40,80,120,200]){const d=base(4,'NZ-PV-550','NZ-INV-5K',{mp:1,dcl:L}).dc;t(`${L} m: a thicker cable or a message`,d.pct<=3+1e-9||d.bad.length>0,[d.z,d.pct]);t('never thinner for a longer way',d.z>=last);last=d.z}}
// ---- the diagram to play with changes no paper ----
{base(6);const A=()=>J(W.boq().map(r=>[r.n,r.q]))+J(W.dwAll())+W.solHTML(),a=A();CX.st.solar={n:18,s:3,m:1};t('drawings and parts stay the design',A()===a);t('the diagram itself shows the trial',W.solWire(1).n===18&&W.solWire(1).per.length===3);CX.st.solar={}}
// ---- every number of panels, every panel, inverter, number of inputs ----
const L=[];for(const pv of PV)for(const inv of INV)for(const mp of[0,1,2])for(let n=1;n<=40;n++){const D=base(n,pv,inv,{mp,bat:BAT[n%3],cold:[5,0,-5][n%3],dcl:n%4?10+n:0}),d=D.dc,q=`${n} × ${pv}, ${inv}, ${mp} inputs`,BAD=D.chk.some(c=>c[0]==='bad');
  t(q+': every panel is in a string',D.per.reduce((a,b)=>a+b,0)===D.n);t(q+': not more inputs than there are',D.used<=(mp||2));
  if(!BAD){D.per.forEach(k=>t(q+': string within the limits',k*D.vocC<=D.iv.Voc+1e-6&&k*D.vmpH>=D.vmin-1e-6));for(let g=0;g<D.used;g++)t(q+': same length on one input',new Set(D.per.filter((_,i)=>D.grp[i]===g)).size===1);
    t(q+': breaker stands the voltage and the current',d.u>=d.U-1e-6&&d.i*.8>=d.I-1e-6);t(q+': arrester over the working voltage',d.sp>=d.us-1e-6&&d.sp>=d.U-1e-6);t(q+': fuse rule',d.need===(d.back>d.lim)&&(!d.need||d.fu>=1.5*D.pv.Isc-1e-6&&d.fu<=2.4*D.pv.Isc+1e-6&&d.fu<=d.lim));t(q+': cable',W.PVC[d.z][0]*.92>=d.I&&d.pct<=3+1e-9)}
  else t(q+': a wrong design says what to do',D.chk.some(c=>c[0]==='bad'&&/Use|Take|Join|Otherwise|Move/.test(c[1]))||D.chk.some(c=>/Take/.test(c[1])));
  t(q+': battery breaker and cable',D.bb>=D.Ib-1e-6&&W.CXBAT[D.bc]>=D.bb||D.bb===400||D.Ib>300,[D.Ib,D.bb,D.bc]);
  const h=W.solHTML();t(q+': the page can be shown',!/NaN|undefined|Infinity/.test(h),(h.match(/.{40}(NaN|undefined|Infinity).{20}/)||[])[0]);
  L.push({q,n:D.n,per:D.per,grp:D.grp,pv:D.pv,iv:{Voc:D.iv.Voc,MPPT:D.iv.MPPT,P:D.iv.P},cold:+S.sol.cold,L:d.L.one,bad:BAD,out:{U:d.U,I:d.I,u:d.u,i:d.i,sp:d.sp,need:d.need,fu:d.fu,z:d.z,pct:d.pct}})}
// ---- the app's own proposals can be wired ----
for(const pv of PV)for(const inv of['',...INV])for(const mp of[0,1,2])for(const kwh of[1,3,5,8,12,16,20]){base(0,pv,inv||'NZ-INV-5K',{mp});S.sol.inv=inv;S.sol.rows=[{on:true,n:'x',w:900,q:1,h:kwh/.9}];const c=W.solCalc(),D=W.solWire(),most=D.nmax*4*(D.m||1);if(D.n<=most)t(`proposal ${pv} ${inv||'auto'} ${mp} ${kwh} kWh can be wired`,!D.chk.some(q=>q[0]==='bad'),[D.n,D.per,D.chk.filter(q=>q[0]==='bad').map(q=>q[1])]);t('and is enough for the energy',c.panels>=c.panE)}
// ---- RCD for the inverter only with a rod of the house ----
base(6);S.cs.sys='TT';t('rod of the house: delayed RCD for the inverter',W.boq().some(r=>/^RCD 100 mA, delayed/.test(r.n))&&/RCD 100 mA, type S/.test(J(W.dwSheet('E-06'))));S.cs.sys='TNS';t('earth from ZESCO: the breaker is enough',!W.boq().some(r=>/^RCD 100 mA/.test(r.n)));S.cs.sys='TT';
// ---- impossible entries ----
base(6);S.sol.dcl=-40;t('a negative length is not used',W.solWire().dc.L.one>0&&!W.solWire().dc.L.own);S.sol.dcl='x';t('nor is a word',W.solWire().dc.L.one>0);S.sol.dcl=0;S.sol.mp=7;t('nor seven solar inputs',W.solWire().m===2);S.sol.mp=0;
fs.writeFileSync('/tmp/ws-solar-cases.json',J(L));console.log(`${ok} passed, ${bad} failed`);process.exit(bad?1:0);
