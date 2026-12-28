// Tests of the house in a power cut: link of neutral and earth, whole house on backup, drawings, parts, papers (ws-backup.js): node ws-test-backup.js
const W=require('./ws-test-harness.js')(),{S}=W;let ok=0,bad=0;const t=(n,v,x)=>{if(v)ok++;else{bad++;if(bad<25)console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,400))}},J=x=>JSON.stringify(x);
const HOUSES=Object.keys(W.PRESETS).filter(n=>W.PRESETS[n].length);let id=5e5;
const house=(n,x=[],s='1ph',up)=>{W.gdStart('Mr Test','Lusaka');S.supply=s;S.house=W.clone(W.PRESETS[n]);S.items=[];S.furni=[];S.wl=[];S.fl=null;S.site={rows:{}};S.tst={};S.sol.ess={};S.sol.rows=null;S.cs={...S.cs,sys:'TT',ze:.8,zl:0,ra:0,pf:0,dm:'guide',nei:'',neg:'',nem:'',way:'ceil'};W.autoDesign();S.items=S.items.filter(i=>!['pv','inv','gen','cos'].includes(i.t));x.forEach((q,i)=>S.items.push({id:id++,t:q,x:1+i,y:-4,r:0}));if(up){S.fl={cur:0,st:[null,{house:W.upHouse(),items:[],furni:[]}]};W.floorTo(1);W.autoDesign();W.floorTo(0)}};
const SOL=['pv','pv','pv','pv','pv','pv','inv'],GEN=['gen','cos'],msg=()=>W.checks().map(q=>q.m).join(' | '),sld=()=>J(W.dwSheet('E-06')),parts=()=>W.boq().map(r=>r.n);
// lowest text of a sheet, read from the picture itself
const lowest=o=>[...W.shSVG(o).matchAll(/<text[^>]* y="(-?[\d.]+)"/g)].map(m=>+m[1]).sort((a,b)=>b-a).slice(0,1);
// ---- readings ----
[['0','ok'],['0,4','ok'],['5','ok'],['5.1','bad'],['80','bad'],['115 V','bad'],['-2','ask'],['about','ask']].forEach(([v,r])=>{const q=W.tsNe(v);t(`neutral to earth ${v}: ${r}`,q&&q[0]===r,q)});t('empty is no reading',W.tsNe('')==null);
// ---- without a second source nothing is asked ----
for(const n of HOUSES){house(n);t(n+': no inverter, nothing about a power cut',!W.neHTML('x')&&!W.neRows().length&&!W.tsIsl().length&&!/Power cut:|its neutral/.test(msg())&&!/N-E link/.test(sld())&&!parts().some(p=>/eutral-earth/.test(p))&&!W.tiOn(16)&&!W.tiOn(17))}
// ---- with an inverter, a generator, both ----
for(const n of HOUSES)for(const s of['1ph','3ph'])for(const up of[0,1])for(const[k,X]of[['solar',SOL],['generator',GEN],['both',[...SOL,...GEN]]]){house(n,X,s,up);const q=`${n}, ${s}${up?', two floors':''}, ${k}`,I=k!=='generator',G=k!=='solar';
  t(q+': a message while nobody has decided',/Power cut: nobody has said/.test(msg())===I&&/Generator: nobody has said/.test(msg())===G,msg());
  t(q+': the parts list counts on the relay',parts().some(p=>/^Neutral-earth relay/.test(p))===I);t(q+': and on the link at the generator',parts().some(p=>/neutral-earth link/.test(p))===G);
  const d=sld();t(q+': the single-line diagram has it',/N-E link, relay/.test(d)===I&&/neutral joined to earth here/.test(d)===G);t(q+': two readings for each source',W.tsIsl().length===I+G);t(q+': points to look at',W.tiOn(16)===I&&W.tiOn(17)===G);
  S.cs.nei='relay';S.cs.neg='link';t(q+': decided, no message',!/nobody has said|page of the manual/.test(msg()),msg());
  S.cs.nei='own';t(q+': own link needs the page of the manual',/page of the manual/.test(msg())===I);S.cs.nem='page 23';t(q+': with the page it is quiet',!/page of the manual/.test(msg()));t(q+': then no relay to buy',!parts().some(p=>/^Neutral-earth relay/.test(p)));t(q+': the diagram says so',/N-E link, inside the inverter/.test(sld())===I);
  S.cs.neg='own';t(q+': no link in the inlet then',!parts().some(p=>/neutral-earth link/.test(p)));
  const all=J(W.dwAll())+J(W.tsSheets())+J(W.tsSheets(1))+J(W.hbSheets())+W.neHTML('x')+J(W.neRows());t(q+': all papers can be drawn',!/NaN|undefined|Infinity/.test(all),(all.match(/.{40}(NaN|undefined|Infinity).{20}/)||[])[0]);t(q+': the house book asks for the measurement each year',/while the house runs from the/.test(all));
  const off=[];for(const L of[W.tsSheets(),W.tsSheets(1)])L.forEach((o,k0)=>lowest(o).forEach(y=>{if(y>o.h-5)off.push([k0,y])}));t(q+': the record of tests stays on its pages',!off.length,off)}
// ---- readings count ----
house('3-bedroom',SOL);{const a=W.tsSum().all;S.items=S.items.filter(i=>i.t!=='inv');t('more readings with an inverter',a>W.tsSum().all)}
house('3-bedroom',SOL);{const b=W.tsSum().bad;S.tst.vbi='80';t('80 V counts as failed',W.tsSum().bad===b+1);S.tst.vbi='0.3';t('0.3 V does not',W.tsSum().bad===b)}
// ---- whole house on backup ----
for(const n of HOUSES)for(const s of['1ph','3ph']){house(n,SOL,s);W.circuits().forEach(c=>S.sol.ess[c.id]=true);const q=`${n}, ${s}, whole house on backup`,d=sld(),p=parts();t(q+': the inverter is on the diagram',/Hybrid inverter/.test(d)&&/Backup board/.test(d)&&!/ZESCO-only board/.test(d));t(q+': and its breaker in the parts',p.some(x=>/^Inverter supply breaker/.test(x))&&p.some(x=>/backup board/.test(x)));t(q+': no numbers missing',!/NaN|undefined|null,null/.test(d))
  const A=W.demand(W.circuits()).list.a,I=W.solWire().sup[0]*Math.max(1,W.solCalc().invN);t(q+': a message when the inverter is too small',/its breaker will trip/.test(msg())===(A>I),[A,I])}
// ---- the scenes ----
house('3-bedroom',[...SOL,...GEN]);t('the relay is at least 40 A and not under the inverter supply',W.neAmp()>=40&&W.neAmp()>=W.solWire().sup[0]);
// ---- kept with the job ----
S.cs.nei='own';S.cs.nem='page <b>9</b>';{const d=JSON.parse(J(W.snapD()));S.cs.nei='';W.load(d);t('the answer stays with the job',W.neI()==='own'&&S.cs.nem==='page <b>9</b>');t('text of the user is shown as text',!/page <b>/.test(W.neHTML('x')+J(W.neRows())))}
S.cs.nei='nonsense';t('an unknown answer counts as none',W.neI()==='');
console.log(`${ok} passed, ${bad} failed`);process.exit(bad?1:0);
