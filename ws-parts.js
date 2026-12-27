// ---------- more parts, and the choices of each part ----------
// The parts of the first version stand in the page itself. This file adds the rest: kinds of light, sockets, fans, alarms, sizes of aircon and geyser.
Object.assign(T,{
socket1:{n:'Single socket 13 A',w:100,c:'S',h:.3,col:'#1f6feb'},
sockx:{n:'Outdoor socket IP66',w:200,c:'S',h:.5,col:'#0B4FB3'},
spur:{n:'Fused spur 13 A (fridge, washer)',w:300,c:'S',h:1.1,col:'#1f6feb'},
shaver:{n:'Shaver socket (bathroom)',w:20,c:'L',h:1.4,col:'#6b7d8f'},
fan:{n:'Ceiling fan',w:75,c:'L',h:2.4,col:'#0F6E7C'},
xfan:{n:'Extractor fan',w:30,c:'L',h:2.3,col:'#0F6E7C'},
smoke:{n:'Smoke alarm',w:5,c:'L',h:2.65,col:'#C0262E'},
bell:{n:'Door bell',w:8,c:'L',h:1.4,col:'#6B3FC0'},
icom:{n:'Gate intercom',w:0,c:'',h:1.4,col:'#B0246B'},
alarm:{n:'Alarm panel',w:20,c:'X',h:1.5,col:'#B0246B'},
pir:{n:'Alarm motion sensor',w:0,c:'',h:2.2,col:'#B0246B'},
wifi:{n:'Wi-Fi access point',w:0,c:'',h:2.65,col:'#0969da'},
boost:{n:'Booster pump 0.75 kW',w:750,c:'P',h:.3,col:'#4D7C0F'},
sub:{n:'Sub-board (cottage, workshop)',w:5000,c:'B',h:1.6,col:'#0F6E7C'}});
CT.B={n:'Sub-board',per:1,mcb:32,cab:'6 mm² armoured (SWA)',col:'#0F6E7C',div:.6};
const DROP2=Object.assign({},{socket1:2.4,sockx:2.2,spur:1.6,shaver:1.3,fan:.3,xfan:.6,smoke:.3,bell:1.3,icom:1.3,alarm:1.2,pir:.5,boost:.5,sub:1.1,up:3.2});
T.ac.n='Aircon indoor unit';
const PGR=[['Lights',['light','switch','sw2','swi','pull','photo','fan']],['Sockets',['socket','socket1','sockx','spur','shaver','data','tv','wifi']],['Appliances',['geyser','stove','ac','acout','xfan','smoke','bell']],['Supply',['meter','cos','db','sub','erod','gen']],['Solar',['pv','inv']],['Water',['bore','tank','boost']],['Security',['cctv','nvr','efence','gmot','icom','alarm','pir']]];
// kinds of light. w: watts of the lamp, lm: light it gives, own: counted with its own watts and not with the 60 W allowance of a lamp holder
const LS={bulb:{n:'Bulb on a rose',w:9,lm:806,b:'Round junction box with lamp holder',f:'LED bulb 9 W'},pend:{n:'Pendant',w:12,lm:1050,f:'Pendant light with 12 W LED bulb'},down:{n:'Downlight',w:7,lm:600,own:1,f:'LED downlight 7 W, recessed'},panel:{n:'Round LED panel',w:24,lm:2160,own:1,f:'Round LED panel 24 W, surface'},tube:{n:'LED tube, 1.2 m',w:18,lm:1800,own:1,f:'LED tube fitting 1.2 m, 18 W'},chand:{n:'Chandelier',w:40,lm:3200,f:'Chandelier with 8 LED candle bulbs'},strip:{n:'Hidden LED strip, 5 m',w:50,lm:4000,own:1,f:'LED strip 5 m with driver and profile'},wall:{n:'Wall light',w:9,lm:700,f:'Wall light with LED bulb'},bulk:{n:'Bulkhead (outside)',w:9,lm:800,f:'Outdoor bulkhead light'},flood:{n:'Floodlight with motion sensor',w:30,lm:2700,own:1,f:'LED floodlight 30 W with motion sensor'},post:{n:'Garden post light',w:10,lm:700,own:1,f:'Garden post light with LED bulb'}};
const lsOf=it=>LS[it.k]?it.k:roomAt(it.x,it.y)==='Outside'?'bulk':'bulb';
const ACB={9000:{w:1000,p:'¼″ + ⅜″'},12000:{w:1300,p:'¼″ + ⅜″'},18000:{w:1900,p:'¼″ + ½″'},24000:{w:2600,p:'⅜″ + ⅝″'}},btuOf=it=>ACB[it.btu]?it.btu:12000;
const GEY={2:{l:100},3:{l:150},4:{l:200}},kwOf=it=>GEY[it.kw]?it.kw:3;
const PUMPI={bore:7.5,boost:5.2};
// watts of one part as it was chosen
function wOf(it){if(it.t==='ac')return ACB[btuOf(it)].w;if(it.t==='geyser')return kwOf(it)*1000;if(it.t==='light'){const l=LS[it.k];return l?l.own?l.w:Math.max(60,l.w):60}if(it.t==='sub'&&it.w>0)return it.w;if(it.t==='up')return upW();return T[it.t].w}
const isSock=t=>t==='socket'||t==='socket1'||t==='sockx',isSWA=c=>/SWA/.test(c.cab),CEIL=['light','geyser','fan','smoke','wifi'];
const swaCab=c=>c.c==='P'||c.c==='B';
// the choices of a part, shown when it is tapped
const OPT={light:{t:'Kind of light',k:'k',v:()=>Object.entries(LS).map(([k,l])=>[k,l.n]),cur:lsOf},ac:{t:'Size',k:'btu',v:()=>Object.keys(ACB).map(b=>[+b,fmt(+b)+' BTU']),cur:btuOf},geyser:{t:'Size',k:'kw',v:()=>[2,3,4].map(q=>[q,`${GEY[q].l} litres, ${q} kW`]),cur:kwOf},
switch:{t:'Switches on one plate',k:'g',v:()=>[1,2,3,4].map(q=>[q,q+'-gang']),cur:i=>i.g||1},sw2:{t:'Switches on one plate',k:'g',v:()=>[1,2,3].map(q=>[q,q+'-gang']),cur:i=>i.g||1},sub:{t:'Load of the second building',k:'w',v:()=>[3000,5000,7000].map(q=>[q,q/1000+' kW']),cur:i=>i.w||5000}};
function optHTML(it){const o=OPT[it.t];if(!o)return'';const c=o.cur(it);let x='';if(it.t==='ac'){const r=acRuns().find(q=>q.ac.id===it.id);if(r&&r.area)x=` <span class="note">This room (${r.area.toFixed(1)} m²) needs about ${fmt(r.btu)} BTU${r.two?', two units':''}.</span>`}
  return`<div class="opt"><b>${o.t}</b>${x}<div class="bar" style="margin:6px 0 2px">${o.v().map(([v,n])=>`<button data-ov="${v}" data-oi="${it.id}" aria-pressed="${v===c}">${n}</button>`).join('')}</div></div>`}
$('#pop').addEventListener('click',e=>{const b=e.target.closest('[data-ov]');if(!b)return;const it=S.items.find(i=>i.id===+b.dataset.oi);if(!it)return;push();const k=OPT[it.t].k;it[k]=k==='k'?b.dataset.ov:+b.dataset.ov;resetSim();draw();openDetail(it)});
// signs on the plan
function symMore(it,on,x,y){const c=T[it.t].col,W=on?c:'var(--paper)',I=on?'#fff':c,tx=(s,f=10)=>`<text x="${x}" y="${y+f*.36}" font-size="${f}" text-anchor="middle" font-weight="800" fill="${I}">${s}</text>`,bxs=(w,h)=>`<rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="3" fill="${W}" stroke="${c}" stroke-width="2"/>`;
  switch(it.t){
  case'socket1':return`<circle cx="${x}" cy="${y}" r="6.5" fill="${W}" stroke="${c}" stroke-width="2"/><path d="M${x} ${y-3}v6" stroke="${I}" stroke-width="2"/>`;
  case'sockx':return`<rect x="${x-9}" y="${y-9}" width="18" height="18" rx="3" fill="${W}" stroke="${c}" stroke-width="2"/><path d="M${x-3} ${y-3}v6M${x+3} ${y-3}v6" stroke="${I}" stroke-width="2"/>`;
  case'spur':return bxs(20,14)+tx('FCU',8);case'shaver':return bxs(20,14)+tx('SH',9);
  case'fan':return`<circle cx="${x}" cy="${y}" r="15" fill="none" stroke="${c}" stroke-width="1.5" stroke-dasharray="3 3"/>`+[0,1,2].map(i=>`<ellipse cx="${x}" cy="${y-8}" rx="3" ry="7" fill="${c}" transform="rotate(${i*120} ${x} ${y})"/>`).join('')+`<circle cx="${x}" cy="${y}" r="3" fill="${c}"/>`;
  case'xfan':return`<rect x="${x-9}" y="${y-9}" width="18" height="18" rx="2" fill="${W}" stroke="${c}" stroke-width="2"/><path d="M${x-6} ${y-6}L${x+6} ${y+6}M${x+6} ${y-6}L${x-6} ${y+6}" stroke="${I}" stroke-width="2.4" stroke-linecap="round"/>`;
  case'smoke':return`<circle cx="${x}" cy="${y}" r="9" fill="${W}" stroke="${c}" stroke-width="2"/>`+tx('S',11);
  case'bell':return`<path d="M${x-9} ${y+6}a9 11 0 0 1 18 0z" fill="${W}" stroke="${c}" stroke-width="2"/><circle cx="${x}" cy="${y+9}" r="2.6" fill="${c}"/>`;
  case'icom':return bxs(18,22)+tx('IC',9);case'alarm':return bxs(28,20)+tx('ALM',9);
  case'pir':return`<path d="M${x-9} ${y-6}h18l-5 13h-8z" fill="${W}" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>`;
  case'wifi':return`<circle cx="${x}" cy="${y}" r="10" fill="#ddf4ff" stroke="${c}" stroke-width="2"/><path d="M${x-6} ${y-1}q6 -6 12 0M${x-3.5} ${y+2}q3.500 -3.500 7 0" fill="none" stroke="${c}" stroke-width="1.8"/><circle cx="${x}" cy="${y+5}" r="1.4" fill="${c}"/>`;
  case'boost':return`<circle cx="${x}" cy="${y}" r="13" fill="${W}" stroke="${c}" stroke-width="2"/>`+tx('BP',10);
  case'up':return`<rect x="${x-18}" y="${y-11}" width="36" height="22" rx="3" fill="#fff" stroke="${c}" stroke-width="2" stroke-dasharray="4 3"/><text x="${x}" y="${y+4}" font-size="11" text-anchor="middle" font-weight="800" fill="${c}">UP</text>`;
  case'sub':return`<rect x="${x-18}" y="${y-11}" width="36" height="22" rx="3" fill="${c}" stroke="#0B132B" stroke-width="2"/><text x="${x}" y="${y+4}" font-size="11" text-anchor="middle" font-weight="800" fill="#fff">DB2</text>`}
  return''}
// the light on the plan shows its kind
function lightMore(it,x,y){const k=it.k,ink='var(--ink)';if(k==='chand')return[0,60,120,180,240,300].map(a=>`<circle cx="${x+15*Math.cos(a*Math.PI/180)}" cy="${y+15*Math.sin(a*Math.PI/180)}" r="2.600" fill="${ink}"/>`).join('');
  if(k==='panel')return`<circle cx="${x}" cy="${y}" r="13" fill="none" stroke="${ink}" stroke-width="1.5"/>`;if(k==='tube')return`<rect x="${x-26}" y="${y-5}" width="52" height="10" fill="none" stroke="${ink}" stroke-width="1.8"/>`;if(k==='strip')return`<path d="M${x-28} ${y+13}h56" stroke="${ink}" stroke-width="3" stroke-dasharray="6 3"/>`;
  if(k==='flood')return`<path d="M${x-9} ${y+10}l-6 11M${x} ${y+12}v12M${x+9} ${y+10}l6 11" stroke="${ink}" stroke-width="1.8"/>`;if(k==='wall')return`<path d="M${x-12} ${y+11}h24" stroke="${ink}" stroke-width="3"/>`;if(k==='post')return`<rect x="${x-12}" y="${y-12}" width="24" height="24" fill="none" stroke="${ink}" stroke-width="1.6"/>`;return''}
// what the parts do in Simulate
const ALWAYS=['nvr','efence','smoke','alarm'];
function tapMore(it){const t=it.t;if(['fan','xfan','boost','sub','spur','shaver'].includes(t)){S.on[it.id]=!S.on[it.id];return true}
  if(t==='smoke'){toast('Beep! Press the button once a month to test it. Its battery keeps it working in a power cut.');return true}if(t==='bell'){toast('Ding-dong');return true}if(t==='icom'){toast('The visitor speaks at the gate, and you open the gate from inside');return true}
  if(t==='alarm'){toast('The panel has its own battery: it works in a power cut');return true}if(t==='pir'){toast('It sees the warmth of a person who moves, and tells the alarm panel');return true}if(t==='wifi'){toast('Wi-Fi for the rooms around it. It gets its power through the data cable');return true}return false}
// close-ups
const DET2={
socket1:(it,c,cs,C,f)=>DETAIL({...it,t:'socket'},c,cs,C,S.cc==='old'?['red','black']:['brown','blue']),
sockx:(it,c,cs,C,f)=>({...generic(it,[{l:`From ${c?c.id+' '+c.mcb+' A':'MCB'}`,c:[C.L,C.N,'E']}],[],'Outdoor socket IP66'),notes:`<p>${f}. A socket outside the house for the garden, a pressure washer or a braai.</p><ul><li>IP66 box with a cover that closes over the plug.</li><li>It must be behind the 30 mA RCD: a person outside stands on wet ground.</li><li>Seal the hole in the wall, and let the cable come in from below.</li></ul>`}),
spur:(it,c,cs,C,f)=>({...generic(it,[{l:`From ${c?c.id+' '+c.mcb+' A':'MCB'}`,c:[C.L,C.N,'E']}],[{l:'Flex to the appliance',c:[C.L,C.N,'E']}],'Fused spur 13 A'),notes:`<p>${f}. For an appliance that stays in its place: a fridge, a washing machine, a cooker hood. It has a switch that cuts live and neutral, and its own fuse: 3 A up to 700 W, 13 A above.</p><p>Fit it above the worktop, where a hand can reach it.</p>`}),
shaver:(it,c,cs,C,f)=>({...generic(it,[{l:`From ${c?c.id+' '+c.mcb+' A':'MCB'}`,c:[C.L,C.N,'E']}],[],'Shaver socket'),notes:`<p>${f}. The only kind of socket for a bathroom. A small transformer inside keeps the outlet apart from the mains, so touching one wire does not give a shock. It gives 20 W: enough for a shaver or a toothbrush, and never for a hair dryer.</p>`}),
fan:(it,c,cs,C,f)=>({...generic(it,[{l:'Switched live from the regulator',c:[C.L,C.N,'E']}],[],'Ceiling fan 75 W'),notes:`<p>${f}. The wall regulator takes the place of a switch: off, then five speeds.</p><ul><li>Hang it from a roof timber or a steel hook in the slab, never from the ceiling board.</li><li>Blades at least 2.3 m above the floor and 0.5 m from any wall.</li><li>Fit the safety cord.</li></ul>`}),
xfan:(it,c,cs,C,f)=>({...generic(it,[{l:'Live, switched live and neutral',c:[C.L,C.L,C.N]}],[],'Extractor fan 30 W'),notes:`<p>${f}. It takes out the steam that makes mould, and the smell of the kitchen. With a timer it runs on for a few minutes after the light is off: that kind needs the permanent live too.</p><p>In a bathroom choose IPX4 or better and keep it out of reach of the shower.</p>`}),
smoke:(it,c,cs,C,f)=>({...generic(it,[{l:`From ${c?c.id+' '+c.mcb+' A':'MCB'}, permanent live`,c:[C.L,C.N]}],[{l:'Link wire to the other alarms',c:['#e3b100']}],'Smoke alarm'),notes:`<p>${f}. On a lighting circuit, so nobody can switch it off and forget it: when it has no power, the lights are off too.</p><ul><li>On the ceiling in the corridor outside the bedrooms, at least 0.3 m from walls and lights.</li><li>Not in the kitchen or bathroom: steam sets it off. There a <b>heat</b> alarm is right.</li><li>Test it once a month. Change it after 10 years.</li></ul>`}),
bell:(it,c,cs,C,f)=>({...generic(it,[{l:`From ${c?c.id+' '+c.mcb+' A':'MCB'}`,c:[C.L,C.N]}],[{l:'Bell wire, 8 V',c:['#57606a','#57606a']}],'Bell and transformer'),notes:`<p>${f}. A small transformer beside the board gives 8 V for the bell. So the push button outside carries no dangerous voltage, even in the rain.</p>`}),
icom:(it,c,cs,C,f)=>({...generic(it,[{l:'From the unit in the house',c:['#57606a','#57606a']}],[{l:'To the gate motor: open',c:['#B0246B','#B0246B']}],'Gate intercom'),notes:`<p>${f}. The unit at the gate has a camera and a button, the one in the house a screen. Lay its cable in its own pipe beside the gate motor cable, 0.5 m deep.</p>`}),
alarm:(it,c,cs,C,f)=>({...generic(it,[{l:`From ${c?c.id+' '+c.mcb+' A':'MCB'}`,c:[C.L,C.N,'E']}],[{l:'Sensors and siren, 6-core cable',c:['#B0246B']}],'Alarm panel'),notes:`<p>${f}. Hidden in a cupboard, with a keypad by the front door. Its battery holds it for a day without power. Connect the electric fence to it, so a cut fence sounds the siren too.</p>`}),
pir:(it,c,cs,C,f)=>({...generic(it,[{l:'6-core alarm cable from the panel',c:['#B0246B']}],[],'Motion sensor'),notes:'<p>In a corner at 2.2 m, looking <b>across</b> the way a person walks. Not facing a window, a stove or an aircon: warm moving air sets it off.</p>'}),
wifi:(it,c,cs,C,f)=>({...generic(it,[{l:'Cat6 from the recorder or a PoE switch',c:['#0969da']}],[],'Wi-Fi access point'),notes:'<p>One data cable brings both the network and the power. In the middle of the house on the ceiling it reaches about 10 to 15 m through brick walls. The Computer Science Lab shows how to plan Wi-Fi.</p>'}),
boost:(it,c,cs,C,f)=>({...generic(it,[{l:`From ${c?c.id+' '+c.mcb+' A type C':'MCB'}`,c:[C.L,C.N,'E']}],[{l:'Water to the house, 3 bar',c:['#00a3d9']}],'Booster pump 0.75 kW'),notes:`<p>${f}. A tank on a 4 m stand gives only 0.4 bar. For a good shower or a pressure geyser this pump lifts it to about 3 bar. It starts by itself when a tap opens.</p><p>Fit a non-return valve and protection against running dry.</p>`}),
sub:(it,c,cs,C,f)=>({...generic(it,[{l:`From ${c?c.id+' '+c.mcb+' A':'MCB'}, ${c?c.cab:''}`,c:[C.L,C.N,'E']}],[{l:'Its own circuits',c:[C.L,C.N,'E']}],'Board of the second building'),notes:`<p>${f}. A small board of its own for a cottage, a workshop or a shop on the plot, with a main switch, an RCD and its breakers.</p><ul><li>Armoured cable, 0.6 m deep, with warning tape 0.3 m above it.</li><li>More than a few metres away it gets its own earth rod.</li></ul>`})};
DET2.up=(it,c,cs,C,f)=>({...generic(it,[{l:`From ${c?c.id+' '+c.mcb+' A':'MCB'}, ${c?c.cab:''}`,c:[C.L,C.N,'E']}],[{l:'Circuits upstairs',c:[C.L,C.N,'E']}],'Board upstairs'),notes:`<p>${f}. The cable goes up through the slab to the board upstairs, which stands right above this mark. Its size follows the demand upstairs: about ${(upW()/1000).toFixed(1)} kW.</p><p>Move the board on the plan of the upper floor, and this mark moves with it.</p>`});
// rules for placing the new parts
function checkMore(i,{E,W,o,wet,inR,wallD,its}){const n=T[i.t].n;switch(i.t){
  case'socket1':case'spur':if(wet(i))E(i,'No 13 A outlet in a bathroom: fit a shaver socket or move it out');if(!o&&wallD(i)>.3)W(i,`${n} must be on a wall`);if(o)W(i,'Outside, use the outdoor socket IP66');break;
  case'sockx':if(!o)W(i,'This socket is made for outside');else if(wallD(i)>.7)W(i,'The outdoor socket needs a wall or a strong post');break;
  case'shaver':if(o)E(i,'Shaver socket is for indoors');else if(wallD(i)>.3)W(i,'Shaver socket must be on a wall');break;
  case'fan':if(o)W(i,'Ceiling fan belongs under a roof');else{if(wallD(i)<.95)W(i,'Ceiling fan: the blades need at least 0.5 m to every wall');if(its.some(q=>q.t==='light'&&Math.hypot(q.x-i.x,q.y-i.y)<.65))W(i,'Light beside the fan flickers when the blades turn: move it 0.7 m away or use a fan with a light')}break;
  case'smoke':if(o)E(i,'Smoke alarm must be inside');else if(wet(i)||inR(i,'kitchen'))W(i,'Steam and cooking set off a smoke alarm: move it to the corridor, or use a heat alarm here');break;
  case'xfan':if(o)E(i,'Extractor fan belongs in a wall or ceiling of the house');break;
  case'boost':if(!its.some(q=>q.t==='tank'))W(i,'A booster pump needs a water tank');break;
  case'icom':{const P=plot();if(Math.hypot(i.x-(P.gx+P.gw/2),i.y-(P.y+P.h))>3)W(i,'The gate intercom belongs beside the gate');break}
  case'pir':if(!its.some(q=>q.t==='alarm'))W(i,'A motion sensor needs an alarm panel');break;
  case'wifi':if(!its.some(q=>q.t==='nvr'))W(i,'The access point gets its power from the PoE recorder or a PoE switch: place the recorder');break;
  case'sub':if(o&&false)W(i,'');break}}
// automatic design: the parts that a finished house has
function autoMore(add){const its=S.items,free=q=>!its.some(i=>Math.hypot(i.x-q.x,i.y-q.y)<.45);
  const corr=S.house.find(r=>has(r,'corridor','passage','hall'));if(corr){const c=corr.b?corr:rMain(corr),hz=c.w>=c.h,q=[.38,.62,.25,.75].map(f=>hz?{x:c.x+c.w*f,y:c.y+c.h/2}:{x:c.x+c.w/2,y:c.y+c.h*f}).find(p=>free(p));if(q)add('smoke',q.x,q.y)}
  S.house.filter(r=>has(r,'bath','suite','shower','toilet','wc','kitchen')).forEach(r=>{const c=[['N',r.x+r.w*.3,r.y+.2,0,-.5],['S',r.x+r.w*.3,r.y+r.h-.2,0,.5],['W',r.x+.2,r.y+r.h*.3,-.5,0],['E',r.x+r.w-.2,r.y+r.h*.3,.5,0]].find(q=>roomAt(q[1]+q[3],q[2]+q[4])==='Outside');if(c&&free({x:c[1],y:c[2]}))add('xfan',c[1],c[2])});
  const f=extDoors().sort((a,b)=>b.oz-a.oz)[0];if(f){const g=f.g,hz=g.o==='h',W=hz?(f.oz>g.at?g.at-.15:g.at+.15):(f.ox>g.at?g.at-.15:g.at+.15);for(const d of[.6,.9,1.2,1.5,1.8,2.1]){const p=[g.b+d,g.a-d].map(v=>hz?{x:v,y:W}:{x:W,y:v}).find(p=>roomObj(p.x,p.y)&&free(p)&&!inOpening(p));if(p){add('bell',p.x,p.y);break}}}
  fitSizes()}
// lamps strong enough for each room, and aircons of the right size
function fitSizes(){const its=S.items;
  // the lamp that gives each room enough light
  S.house.forEach(r=>{const L=its.filter(i=>i.t==='light'&&roomObj(i.x,i.y)===r),q=LUXT(r)*rA(r)*.9/L.length;L.forEach(i=>{if(q>806)i.k=has(r,'dining')&&q<=1050?'pend':q<=2160?'panel':'chand'})});
  its.filter(i=>i.t==='ac').forEach(i=>{const r=acRuns().find(q=>q.ac===i);if(r)i.btu=r.btu})}
// panels: enough for the loads, and enough in one string to wake up the inverter
function minString(c){const pv=nzS(S.sol.pv),iv=nzS(c||S.sol.inv||'NZ-INV-5K'),m=/(\d+)\D+(\d+)/.exec(iv.MPPT)||[0,120,450];return Math.ceil(+m[1]/(pv.Vmp*(1+pv.cP/100*(CXHOT-25))))}
// 3D for the new parts
function richMore(it,on,H){const g=R3.g,low=S.low,box=(w,o,W,Hh,D,m,y)=>{const b=bx(W,Hh,D,m,w.x,y,w.z);b.rotation.y=w.ry;return b},wh=()=>M(0xf7f7f3,{roughness:.35}),cy=(r1,r2,h,m,x,y,z,seg=24)=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg),m);c.position.set(x,y,z);c.castShadow=true;g.add(c);return c};
  const top=(low?1.12:H);
  switch(it.t){
  case'socket1':case'spur':case'shaver':{const w=nearWallN(it,.075);box(w,0,.086,.086,.012,wh(),T[it.t].h);const d=bx(.045,.035,.006,M(0x2c3035),w.x+w.nx*.007,T[it.t].h-.006,w.z+w.nz*.007);d.rotation.y=w.ry;return true}
  case'sockx':{const o=roomObj(it.x,it.y),w=o?nearWallN(it,.09):outWall(it);box(w,0,.17,.14,.09,M(0x8f9aa5,{roughness:.5}),.55);box({...w,x:w.x+(w.nx||0)*.05,z:w.z+(w.nz||0)*.05},0,.15,.11,.02,M(0xd9dfe5,{transparent:true,opacity:.7}),.555);return true}
  case'fan':{const y=low?1:H-.32,m=M(0xe9e6df,{roughness:.4}),bl=TM('wood',.3,1,{roughness:.5});cy(.02,.02,.26,m,it.x,y+.17,it.y,10);cy(.1,.13,.11,m,it.x,y,it.y);for(let i=0;i<3;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(.52,.012,.13),bl),a=i*Math.PI*2/3+.4;b.position.set(it.x+.36*Math.cos(a),y-.02,it.y-.36*Math.sin(a));b.rotation.y=a;b.rotation.x=.12;b.castShadow=true;g.add(b)}return true}
  case'xfan':{const w=nearWallN(it,.09),y=low?.95:2.35;box(w,0,.24,.24,.05,wh(),y);[-.06,0,.06].forEach(d=>{const b=bx(.17,.012,.01,M(0x9aa3ad),w.x+w.nx*.028,y+d,w.z+w.nz*.028);b.rotation.y=w.ry});return true}
  case'smoke':cy(.06,.07,.035,wh(),it.x,top-.03,it.y);cy(.008,.008,.006,M(0xd1242f,{emissive:0xd1242f}),it.x+.035,top-.05,it.y,8);return true;
  case'wifi':cy(.09,.09,.03,wh(),it.x,top-.025,it.y);cy(.015,.015,.006,M(0x00c2cf,{emissive:0x00a5b2}),it.x,top-.043,it.y,10);return true;
  case'bell':case'icom':case'alarm':{const o=roomObj(it.x,it.y),w=o?nearWallN(it,.085):{x:it.x,z:it.y,ry:0,nx:0,nz:1},s={bell:[.14,.2,.05],icom:[.13,.22,.05],alarm:[.26,.3,.09]}[it.t],y=T[it.t].h;if(!o)bx(.1,1.35,.1,M(0x3a4550),it.x,.67,it.y);box(w,0,...s,it.t==='icom'?M(0x1b2430,{roughness:.3}):wh(),y);if(it.t==='icom')box({...w,x:w.x+(w.nx||0)*.027,z:w.z+(w.nz||0)*.027},0,.09,.07,.004,M(0x8fc7e6,{emissive:0x245a74}),y+.04);return true}
  case'pir':{const w=nearWallN(it,.1),y=low?1:2.2;box(w,0,.06,.11,.05,wh(),y);return true}
  case'boost':{const a=cy(.14,.14,.4,M(0x2563a8,{roughness:.4}),it.x,.24,it.y);a.rotation.z=Math.PI/2;cy(.2,.2,.34,M(0x3b82c4,{roughness:.45}),it.x+.45,.28,it.y);bx(1,.05,.4,M(0x9d988f),it.x+.2,.03,it.y);return true}
  case'up':return true;
  case'sub':{const o=roomObj(it.x,it.y);if(o){const w=nearWallN(it,.13);box(w,0,.34,.4,.1,wh(),1.6);return true}
    bx(4,2.5,3,M(0xefe7d8,{roughness:.95}),it.x,1.25,it.y-1.75);const r=bx(4.6,.08,3.6,TM('ibr',4,3,{roughness:.45,metalness:.55}),it.x,2.62,it.y-1.75);r.rotation.x=.07;bx(.85,2,.05,M(0x5a3a22),it.x-.9,1,it.y-.24);bx(1.1,.9,.03,M(0x9fc3d9,{roughness:.05,metalness:.3}),it.x+.9,1.5,it.y-.235);bx(.34,.4,.12,wh(),it.x,1.6,it.y-.18);return true}
  }return false}
function outWall(it){const b=bbox(),px=Math.min(Math.max(it.x,b.x),b.x+b.w),pz=Math.min(Math.max(it.y,b.y),b.y+b.h),nx=Math.sign(+(it.x-px).toFixed(3)),nz=Math.sign(+(it.y-pz).toFixed(3));return{x:px+nx*.12,z:pz+nz*.12,nx,nz,ry:nz?0:Math.PI/2}}
// what this and the other separate files keep with a job: furniture, colours of the house, test results, title block of the drawings, client view
const XST={wl:()=>[],fl:()=>null,furni:()=>[],fin:()=>({}),tst:()=>({}),dw:()=>({}),cv:()=>({}),gd:()=>null,wk:()=>null},xNew=()=>Object.fromEntries(Object.keys(XST).map(q=>[q,XST[q]()])),xOut=()=>Object.fromEntries(Object.keys(XST).map(q=>[q,S[q]])),xIn=d=>Object.keys(XST).forEach(q=>S[q]=clone(d[q]||XST[q]()));
// the price list of the person: a price typed once on the Materials tab is used for every other house on this phone, until another one is typed
const PBK='nazon-ws-prices',bkKey=n=>n.replace(/^AC\d+ /,'AC ');let BOOK={};try{BOOK=JSON.parse(localStorage.getItem(PBK))||{}}catch(e){}
const bookPr=n=>+BOOK[bkKey(n)]||0,bookPut=(n,v)=>{if(v>0)BOOK[bkKey(n)]=v;else delete BOOK[bkKey(n)];try{localStorage.setItem(PBK,JSON.stringify(BOOK))}catch(e){}};
let PONLY=false;
