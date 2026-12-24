// Lab UI: NZ-8 educational CPU - assembler, animated datapath, memory, micro-step / step / run
LAB.cpu={n:'CPU and assembly',d:'Watch instructions move through registers, the ALU and memory',render(el,preset){
  const L=STORE.d.labs;let src=preset&&CPU.SAMPLES[preset]?CPU.SAMPLES[preset].src:(L.cpu||CPU.SAMPLES.add.src),asm=null,s=null,queue=[],last=null,instrAt=0,micro=0,timer=null,speed=+(L.cpuSpeed||4);
  const hx=v=>(v&255).toString(16).toUpperCase().padStart(2,'0');
  const BOX={PC:[40,40],MAR:[40,150],MEM:[40,260],MDR:[260,260],IR:[260,40],CU:[480,40],ACC:[480,150],ALU:[480,260],OUT:[700,150],IN:[700,260]};
  function assemble(){src=$('#asm',el).value;L.cpu=src;STORE.save();asm=CPU.assemble(src);stop();if(!asm.ok){$('#aerr',el).innerHTML=asm.errors.map(e=>`<div class="bad">${esc(e)}</div>`).join('');s=null;drawAll();return}
    $('#aerr',el).innerHTML=`<span class="ok">Assembled: ${asm.listing.reduce((t,l)=>t+l.bytes.length,0)} bytes, ${Object.keys(asm.labels).length} label${Object.keys(asm.labels).length===1?'':'s'}.</span>`;reset()}
  function reset(){stop();if(!asm||!asm.ok)return;s=CPU.reset(asm.mem);s.input=$('#cin',el).value.split(/[,\s]+/).filter(Boolean).map(x=>+x&255);queue=[];last=null;micro=0;instrAt=0;drawAll()}
  function microStep(){if(!s||s.halted&&!queue.length)return false;if(!queue.length){if(s.halted)return false;instrAt=s.PC;queue=CPU.plan(s)}const q=queue.shift();q.fn();last=q;micro++;if(!queue.length)s.cycles++;return true}
  function instr(){if(!s)return;if(!queue.length)microStep();while(queue.length)microStep()}
  function run(){if(timer){stop();return}if(!s)return;$('#crun',el).textContent='❚❚ Pause';const tick=()=>{const fast=speed>=9;let n=fast?40:1;while(n--){if(!microStep()){stop();break}if(fast&&!queue.length&&s.cycles>5000){s.err='Stopped after 5000 instructions: probably an endless loop.';s.halted=true;stop();break}}drawAll();if(timer)timer=setTimeout(tick,fast?16:Math.round(1200/speed))};timer=setTimeout(tick,10)}
  function stop(){clearTimeout(timer);timer=null;const b=$('#crun',el);if(b)b.textContent='▶ Run'}
  function datapath(){const act=new Set(last&&last.bus?last.bus:[]),v=s||{};const val={PC:v.PC,MAR:v.MAR,MDR:v.MDR,IR:v.IR,ACC:v.ACC};
    let g=`<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#FF6B00"/></marker></defs>`;
    g+=`<path d="M10 380H900" stroke="#2A3D70" stroke-width="8"/><text x="20" y="372" class="lx" style="fill:#9FB2D6">system bus</text>`;
    Object.entries(BOX).forEach(([k,[x,y]])=>{const on=act.has(k),w=k==='MEM'?160:k==='ALU'?170:160,h=k==='MEM'?90:80;let inner='';
      if(val[k]!=null&&s)inner=`<text x="${x+w/2}" y="${y+50}" text-anchor="middle" class="lv">0x${hx(val[k])}</text><text x="${x+w/2}" y="${y+70}" text-anchor="middle" class="lx">${val[k]}${k==='IR'&&CPU.BYCODE[val[k]]?' = '+CPU.BYCODE[val[k]]:''}</text>`;
      if(k==='CU')inner=`<text x="${x+80}" y="${y+50}" text-anchor="middle" class="lx">${s&&last?last.phase.toUpperCase():'—'}</text><text x="${x+80}" y="${y+70}" text-anchor="middle" class="lx">Z=${s?s.Z:0} N=${s?s.N:0} C=${s?s.C:0}</text>`;
      if(k==='ALU')inner=`<text x="${x+85}" y="${y+52}" text-anchor="middle" class="lx">add · sub · and · or · shift</text>`;
      if(k==='MEM')inner=`<text x="${x+80}" y="${y+55}" text-anchor="middle" class="lx">64 bytes · M[MAR]</text>`;
      if(k==='OUT')inner=`<text x="${x+80}" y="${y+52}" text-anchor="middle" class="lv" style="font-size:16px">${s&&s.out.length?s.out.slice(-4).join(', '):'—'}</text>`;
      if(k==='IN')inner=`<text x="${x+80}" y="${y+52}" text-anchor="middle" class="lx">${s?s.input.length+' value'+(s.input.length===1?'':'s')+' waiting':''}</text>`;
      g+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${on?'#3a2412':'#16224A'}" stroke="${on?'#FF6B00':'#00F2FE'}" stroke-width="${on?3:1.6}"/><text x="${x+12}" y="${y+22}" class="lk">${k==='CU'?'Control unit':k==='MEM'?'Memory':k}</text>${inner}`});
    if(last&&last.bus&&last.bus.length===2&&BOX[last.bus[0]]&&BOX[last.bus[1]]){const sz=k=>[k==='ALU'?170:160,k==='MEM'?90:80],c=k=>{const [x,y]=BOX[k],[w,h]=sz(k);return[x+w/2,y+h/2,w/2,h/2]},[A,Bx]=last.bus.map(c);
      const edge=(P,Q)=>{const dx=Q[0]-P[0],dy=Q[1]-P[1],t=Math.min(dx?P[2]/Math.abs(dx):1e9,dy?P[3]/Math.abs(dy):1e9);return[P[0]+dx*t,P[1]+dy*t]},a=edge(A,Bx),b=edge(Bx,A),gx=b[0]-a[0],gy=b[1]-a[1],gl=Math.hypot(gx,gy)||1,b2=[b[0]-gx/gl*4,b[1]-gy/gl*4];
      g+=`<path d="M${a[0]} ${a[1]}L${b2[0]} ${b2[1]}" stroke="#FF6B00" stroke-width="5" marker-end="url(#ah)"/>`}
    return`<style>.lk{fill:#00F2FE;font:700 14px Archivo,sans-serif}.lv{fill:#E8F1FF;font:700 20px "JetBrains Mono",monospace}.lx{fill:#9FB2D6;font:12px Inter,sans-serif}</style>${g}`}
  function drawAll(){$('#dp',el).innerHTML=datapath();
    $('#cstep',el).innerHTML=s?(last?`<b style="color:var(--orange)">${last.phase.toUpperCase()}</b> ${esc(last.text)}`:'Ready. Press Micro-step to begin the first fetch.')+(s.err?`<div class="bad">${esc(s.err)}</div>`:s.halted&&!queue.length?'<div class="ok">Halted.</div>':''):'<span class="note">Assemble a program first.</span>';
    $('#cst',el).textContent=s?`${s.cycles} instruction${s.cycles===1?'':'s'} · ${micro} micro-steps · output: ${s.out.join(', ')||'none'}`:'';
    const pcA=s?s.PC:-1,marA=s?s.MAR:-1,wr=last&&last.bus&&last.bus[1]==='MEM';$('#mem',el).innerHTML=s?s.mem.map((b,i)=>`<div class="${i===pcA?'pc':''} ${i===marA&&last?(wr?'wr':'mar'):''}" title="Address ${i}: ${b} = ${CPU.disasm(s.mem,i)}"><small>${i}</small>${hx(b)}</div>`).join(''):'';
    $('#lst',el).innerHTML=asm&&asm.ok?asm.listing.map(l=>`<div class="${s&&l.addr===instrAt&&(queue.length||last)?'cur':''}">${String(l.addr).padStart(2,' ')}: ${l.bytes.map(hx).join(' ').padEnd(6)}  ${esc(l.src)}</div>`).join(''):''}
  el.innerHTML=`<p class="note">NZ-8 is an educational 8-bit model CPU simulated in JavaScript, not real hardware. Its cycle follows the textbook register-transfer steps.</p>
  <div class="split"><div><svg id="dp" class="canvas" viewBox="0 0 900 400" style="aspect-ratio:9/4"></svg><div id="cstep" class="card" style="margin-top:8px;min-height:64px"></div>
    <div class="row" style="margin-top:8px"><button id="cmic" class="acc">Micro-step</button><button id="cins">Step instruction</button><button id="crun" class="pri">▶ Run</button><button id="crst">Reset</button><label style="flex-direction:row;align-items:center">Speed <input id="csp" type="range" min="1" max="10" value="${speed}" style="width:110px"></label></div><p id="cst" class="note"></p>
    <h4>Memory (hex)</h4><div id="mem" class="mem"></div><p class="note"><span style="color:var(--orange)">Orange outline</span>: PC. <span style="color:var(--cyan)">Teal</span>: address in MAR. <span style="color:#d98a3a">Brown</span>: just written.</p></div>
  <div><div class="card"><div class="row sp"><h3>Assembly program</h3><select id="csam" aria-label="Sample programs"><option value="">Load sample…</option>${Object.entries(CPU.SAMPLES).map(([k,v])=>`<option value="${k}">${esc(v.n)}</option>`).join('')}</select></div>
    <textarea id="asm" class="mono" rows="14" style="width:100%;margin-top:8px;font-size:14px;line-height:1.45" spellcheck="false" autocapitalize="off">${esc(src)}</textarea><label style="margin-top:6px">Input values for IN (comma separated)<input id="cin" class="mono" value="${esc(L.cpuIn||'')}"></label>
    <div class="row" style="margin-top:8px"><button id="casm" class="pri">Assemble and load</button></div><div id="aerr" style="margin-top:6px;font-size:14px"></div><h4>Listing (address: bytes  source)</h4><div id="lst" class="lst"></div></div>
    <details class="card" style="margin-top:10px"><summary><b>Instruction set</b></summary><table class="t"><tr><th>Mnemonic</th><th>Hex</th><th>Bytes</th><th>Does</th></tr>${Object.entries(CPU.ISA).map(([k,v])=>`<tr><td class="mono">${k}</td><td class="mono">${hx(v[0])}</td><td>${v[1]}</td><td>${esc(v[2])}</td></tr>`).join('')}<tr><td class="mono">DB n</td><td></td><td>1</td><td>Store a data byte</td></tr></table><p class="note">Labels end with a colon (LOOP:). Comments start with ;. Numbers: 42, 0x2A or 0b101010.</p></details></div></div>`;
  $('#casm',el).onclick=assemble;$('#cmic',el).onclick=()=>{stop();microStep();drawAll()};$('#cins',el).onclick=()=>{stop();instr();drawAll()};$('#crun',el).onclick=run;$('#crst',el).onclick=reset;
  $('#csp',el).oninput=e=>{speed=+e.target.value;L.cpuSpeed=speed;STORE.save()};$('#cin',el).onchange=e=>{L.cpuIn=e.target.value;STORE.save();reset()};
  $('#csam',el).onchange=e=>{if(!e.target.value)return;$('#asm',el).value=CPU.SAMPLES[e.target.value].src;e.target.value='';assemble()};
  $('#asm',el).addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();e.target.setRangeText('      ',e.target.selectionStart,e.target.selectionEnd,'end')}});
  assemble();
  const obs=new MutationObserver(()=>{if(!el.isConnected||!$('#dp',el)){stop();obs.disconnect()}});obs.observe(document.body,{childList:true,subtree:true})}};
