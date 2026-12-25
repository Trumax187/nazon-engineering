// NAZON CS Lab: core services - storage, routing, UI helpers, marking, Python runtime and editor component
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// pointer position in an SVG's own units, whatever its size on the screen
function svgPoint(sv,e){const m=sv.getScreenCTM().inverse();return{x:e.clientX*m.a+m.e,y:e.clientY*m.d+m.f}}
// on a phone, bring a moving picture back on screen when its button is lower down the page
function showTop(e){if(!e||DEMO.on())return;const r=e.getBoundingClientRect();if(r.top<80||r.bottom>innerHeight)scrollTo({top:scrollY+r.top-100,behavior:'smooth'})}
function toast(t,ms=2600){const d=document.createElement('div');d.className='toast';d.setAttribute('role','status');d.textContent=t;document.body.append(d);setTimeout(()=>d.remove(),ms)}
// ---- file saving: the Claude app's downloads capability when available, otherwise a normal browser download (GitHub Pages) ----
let DL=null;try{if(window.claude&&window.claude.use)window.claude.use('downloads').then(d=>{DL=d}).catch(()=>{})}catch(e){}
async function saveFile(filename,data,type){if(DL){try{await DL.save({filename,data});return}catch(e){toast('The file was not saved.');return}}
  if(window.claude&&window.claude.use){toast('Saving files is not available in this view.');return}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=filename;document.body.append(a);a.click();a.remove()}
const view={}; // every page of the app, filled in by cs-instructor.js and cs-views.js
// ---- storage ----
// d: the work of whoever is here. A guest has the place 'nazon-cs-v1', and an account has a place of its own (use), with what the device knows about the account beside it (meta). On a shared computer the place is gone when the tab is closed.
const STORE=(()=>{const K='nazon-cs-v1',def=()=>({name:'',done:{},quiz:{},ex:{},code:{},tests:{},prac:{},certs:{},last:null,labs:{},started:Date.now()}),fill=d=>{const x=def();for(const k in x)if(d[k]==null)d[k]=x[k];return d},read=(k,box)=>{try{return JSON.parse(box.getItem(k))||null}catch(e){return null}};
  let key=K,box=null,meta=null,t=null,hear=null;try{box=localStorage}catch(e){}const d=fill(read(K,box)||{});
  const write=()=>{clearTimeout(t);t=null;box.setItem(key,JSON.stringify(meta?{d,m:meta}:d))},now=()=>{try{write()}catch(e){toast('Progress could not be saved: browser storage is full or blocked.')}},save=(quiet)=>{clearTimeout(t);t=setTimeout(now,150);if(quiet!==true&&hear)hear()},flush=()=>{if(t)now()},become=x=>{for(const k of Object.keys(d))delete d[k];Object.assign(d,fill(x||{}))};
  if(typeof addEventListener==='function')addEventListener('pagehide',flush); // nothing is lost if the page is closed at once
  // k: the place, or null for the guest. Returns what the device knows about the account
  function use(k,where){flush();box=where||localStorage;if(k){key=k;const x=read(k,box)||{};meta=x.m||{};become(x.d)}else{key=K;box=localStorage;meta=null;become(read(K,box))}return meta}
  return{d,save,now,write,use,guest:()=>read(K,localStorage),forget:(k,where)=>{if(k===key||!k&&key===K)clearTimeout(t),t=null;(where||localStorage).removeItem(k||K)},on:f=>hear=f,reset(){become(def());save()},exportJSON:()=>JSON.stringify({app:'NAZON CS Lab',v:1,saved:new Date().toISOString(),data:d},null,1),
    importJSON(s){const j=JSON.parse(s);if(j.app!=='NAZON CS Lab'||!j.data)throw new Error('This is not a NAZON CS Lab progress file.');Object.assign(d,j.data);save()}}})();
// ---- marking ----
const norm=s=>String(s).toLowerCase().replace(/[\s_]/g,'').replace(/[’`]/g,"'").replace(/×/g,'*');
// a number as people write it: 1,200 or 1 200 or 43.2 or 43,2 or −58 dBm
const numIn=v=>{const s=String(v||'').replace(/[−–]/g,'-').replace(/(\d) (?=\d{3}(\D|$))/g,'$1').trim();return parseFloat(/^-?\d{1,3}(,\d{3})+(\D|$)/.test(s)?s.replace(/,/g,''):s.replace(',','.'))};
// a program must do the work itself: the required words count only outside comments and plain text, and the answer may not be typed in as a number
function codeFault(code,{need=[],ban=[]}){const bare=code.replace(/#[^\n]*|([fF][rR]?|[rR][fF])?("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')/g,(m,f,s)=>m[0]==='#'?'':m),code2=bare.replace(/(^|[^\w])("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')/g,(m,a)=>a+'""'),q=x=>x.replace(/'/g,'"');
  const miss=need.filter(w=>/["']/.test(w)?!q(bare).includes(q(w)):!code2.includes(w)),typed=ban.find(n=>new RegExp('(^|[^\\w.])'+n.replace('.','\\.')+'(?![\\w.]|\\.\\d)').test(bare));return{miss,typed}}
// tries: how many wrong attempts so far. The worked solution is only shown after the second wrong attempt.
function markText(ex,input,tries=0){const v=String(input||'').trim();if(!v)return{ok:false,msg:'Type an answer first.',blank:true};let ok;
  if(ex.num!=null){const n=numIn(v);if(isNaN(n))return{ok:false,msg:'This answer should be a number.',blank:true};ok=Math.abs(n-ex.num)<=(ex.tol||0)+1e-9}else ok=ex.ans.some(a=>norm(a)===norm(v));
  if(ok)return{ok,msg:'Correct. '+ex.why};return{ok,msg:tries>=1?`Not quite. Here is the working: ${ex.why}`:`Not quite. Hint: ${ex.hint} Check your method and try again.`}}
function quizHTML(qs,prefix){return qs.map((q,i)=>`<div class="q" data-q="${prefix}:${i}"><p><b>${i+1}.</b> ${esc(q.q)}</p><div class="opts">${shuffle(q.o.map((_,j)=>j)).map(j=>`<button data-opt="${j}">${esc(q.o[j])}</button>`).join('')}</div><div class="fb" aria-live="polite"></div></div>`).join('')}
// answer a quiz question: show why the chosen option is right or wrong; returns true if correct
function answerQ(box,q,j){const ok=j===q.a;$$('[data-opt]',box).forEach(b=>{const k=+b.dataset.opt;b.classList.toggle('right',ok&&k===j);b.classList.toggle('wrong',!ok&&k===j)});
  $('.fb',box).innerHTML=(ok?'<b class="ok">✓ Correct.</b> ':'<b class="bad">✗ Not this one.</b> ')+esc(q.why[j])+(ok?'':' Try again: think about why the other options might fit.');box.dataset.ok=ok?'1':'';box.dataset.tried=(+box.dataset.tried||0)+1;return ok}
// ---- Python runtime (Pyodide in a Web Worker: no page access, can be stopped) ----
const PY=(()=>{const URL_='https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
  const SRC=`importScripts('${URL_}pyodide.js');let py=null;
onmessage=async e=>{const {code,input,data}=e.data;try{if(!py){postMessage({s:'loading'});py=await loadPyodide({indexURL:'${URL_}'});postMessage({s:'ready'})}
py.setStdout({batched:t=>postMessage({o:t+'\\n'})});py.setStderr({batched:t=>postMessage({o:t+'\\n',e:1})});
const g=py.globals.get('dict')();g.set('__nz_input',py.toPy(input||[]));if(data!=null)g.set('__nz_data',data);
try{await py.runPythonAsync('import builtins\\n_q=list(__nz_input)\\ndef _inp(p=""):\\n    print(p,end="")\\n    if not _q: raise EOFError("The program asked for input but the input box is empty. Type values in the Input box, one per line.")\\n    v=_q.pop(0); print(v); return v\\nbuiltins.input=_inp',{globals:g});await py.runPythonAsync(code,{globals:g})}finally{g.destroy()}postMessage({done:1})}catch(err){postMessage({err:String(err&&err.message||err)})}}`;
  let w=null,ready=false,stopFn=null;const mk=()=>new Worker(URL.createObjectURL(new Blob([SRC],{type:'text/javascript'})));
  const clean=m=>{const L=m.split('\n'),i=L.findIndex(l=>/File "<exec>"/.test(l));return(i>=0?L.slice(i):L.slice(-3)).map(l=>l.replace('File "<exec>", ','').replace(/^\s*line (\d+), in <module>$/,'Error on line $1:').replace(/^\s*line (\d+), in (\w+)$/,'Error on line $1, inside $2():')).join('\n').trim()};
  function run(code,{input=[],data=null,onOut,limit=10000}={}){return new Promise(res=>{let out='',json='',done=false,timer;const fin=r=>{if(done)return;done=true;clearTimeout(timer);stopFn=null;res({out,json,...r})};
    const arm=ms=>{clearTimeout(timer);timer=setTimeout(()=>{w.terminate();w=null;ready=false;fin({err:`Stopped after ${ms/1000} s. Check for a loop that never ends.`,stopped:1})},ms)};
    if(!w){w=mk();ready=false}w.onmessage=e=>{const m=e.data;if(m.s==='loading'){onOut&&onOut('Loading Python (about 6 MB the first time; the browser keeps it after that)…',1);arm(90000)}else if(m.s==='ready'){ready=true;onOut&&onOut('',1);arm(limit)}
      else if(m.o!=null){if(data!=null&&m.o[0]==='\x1e')json=m.o.slice(1);else if(out.length<50000){out+=m.o;onOut&&onOut(out)}}else if(m.done)fin({});else if(m.err!=null)fin({err:clean(m.err)})};
    w.onerror=e=>{e.preventDefault();w.terminate();w=null;fin({err:'Python could not load. Check the internet connection, then run again.'})};
    arm(ready?limit:90000);w.postMessage({code,input,data});stopFn=()=>{w.terminate();w=null;ready=false;fin({err:'Stopped.',stopped:1})}})}
  // sends a task to the harness of cs-engine-pytask.js: mark a program, run it, or record it line by line
  async function ask(task,{onOut,limit=25000}={}){const r=await run(PYTASK.HARNESS+"\nprint('\\x1e' + serve(__nz_data))",{data:JSON.stringify(task),onOut,limit});if(r.err||!r.json)throw new Error(r.stopped&&r.err!=='Stopped.'?'Stopped, because the program takes too long. Look for a loop that never ends, or for a calculation with enormous numbers.':r.err||'Python gave no answer. Try again.');return JSON.parse(r.json)}
  return{run,ask,stop:()=>stopFn&&stopFn()}})();
// ---- code editor component (textarea with line numbers, tab/indent support, Ctrl+Enter to run) ----
function ideHTML(id,code,{file='main.py',input=false,extra=''}={}){return`<div class="ide" data-ide="${id}"><div class="tb"><b>${esc(file)}</b><span class="row"><button class="run" data-run="${id}">▶ Run</button><button data-stop="${id}" hidden>■ Stop</button><button data-reset="${id}">Reset</button>${extra}</span></div>
<div class="ed"><div class="gut" aria-hidden="true"></div><div class="cw"><pre class="hl" aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Python code editor">${esc(code)}</textarea></div></div>
${input?`<details class="noprint" style="border-top:1px solid var(--line);padding:6px 10px"><summary class="note">Input for input() (one value per line)</summary><textarea class="inp" rows="3" style="width:100%;margin-top:6px"></textarea></details>`:''}<div class="con" aria-live="polite"></div></div>`}
function ideWire(root,{onRun,go}={}){root.addEventListener('input',e=>{const ta=e.target;if(ta.tagName==='TEXTAREA'&&ta.closest('.ed'))gutter(ta)});
  root.addEventListener('keydown',e=>{const a=e.target;if(a.tagName!=='TEXTAREA'||!a.closest('.ed'))return;const id=a.closest('[data-ide]').dataset.ide;
    if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();go?go(id):ideRun(root,id,onRun);return}
    if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();a.setRangeText('    ',a.selectionStart,a.selectionEnd,'end');gutter(a);return}
    if(e.key==='Enter'){const s=a.value.slice(0,a.selectionStart),line=s.slice(s.lastIndexOf('\n')+1),cur=line.match(/^\s*/)[0],more=/:\s*$/.test(line)?'    ':'';e.preventDefault();a.setRangeText('\n'+cur+more,a.selectionStart,a.selectionEnd,'end');gutter(a)}});
  root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.run)ideRun(root,b.dataset.run,onRun);if(b.dataset.stop)PY.stop()});
  $$('.ed textarea',root).forEach(gutter)}
// colours for keywords, text, numbers, comments and names, drawn behind the transparent text box
const KW=new Set('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case'.split(' ')),BI=new Set('print input len range int float str list dict set tuple sum min max sorted open type enumerate zip map filter abs round bool any all isinstance super reversed repr ord chr bin hex'.split(' '));
function paint(src){return src.replace(/(#[^\n]*)|([rbfRBF]{0,2}(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?))|(@\w+)|\b(\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?|0[xb][\da-fA-F]+)\b|([A-Za-z_]\w*)|([<>&])/g,(m,c,s,d,n,w,x)=>c?`<span class="c">${esc(c)}</span>`:s?`<span class="s">${esc(s)}</span>`:d?`<span class="d">${d}</span>`:n?`<span class="n">${n}</span>`:w?(KW.has(w)?`<span class="k">${w}</span>`:BI.has(w)?`<span class="f">${w}</span>`:w):esc(x))}
function gutter(ta){const n=ta.value.split('\n').length;ta.rows=Math.max(8,n+1);const cw=ta.parentElement;$('.hl',cw).innerHTML=paint(ta.value)+'\n';cw.previousElementSibling.textContent=Array.from({length:n},(_,i)=>i+1).join('\n')}
async function ideRun(root,id,onRun){const box=$(`[data-ide="${id}"]`,root),ta=$('.ed textarea',box),con=$('.con',box),rb=$(`[data-run="${id}"]`,box),sb=$(`[data-stop="${id}"]`,box),inp=$('.inp',box);
  rb.disabled=true;sb.hidden=false;con.innerHTML='<span class="s">Running…</span>';
  const r=await PY.run(ta.value,{input:inp?inp.value.split('\n').filter(x=>x!==''):[],onOut:(t,sys)=>{con.innerHTML=sys?`<span class="s">${esc(t)}</span>`:esc(t)}});
  rb.disabled=false;sb.hidden=true;con.innerHTML=esc(r.out||'')+(r.err?`<span class="e">${esc(r.err)}</span>`:'');if(!r.out&&!r.err)con.innerHTML='<span class="s">(The program ran but printed nothing.)</span>';onRun&&onRun(id,r,ta.value);return r}
if(typeof module!=='undefined')module.exports={markText,norm,codeFault,numIn};
