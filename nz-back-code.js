// The back button of the phone, the same for all three tools. nz-app-build.py puts this into the Engineering Lab and the Wiring Studio, cs-build.py into the Computer Science Lab.
// Back closes an open window first, then goes to the part that was open before. Only in the installed app, on the first page, it asks before the app closes: the first press shows a line, the second one closes.
// tabs: the buttons that open the parts of the page (the Computer Science Lab has an address for each page and needs none). over: windows on top of the page, each with the button that closes it.
function NZBACK({tabs='',over=[]}={}){
  if(window.top!==window.self||!history.pushState)return;
  const Q=s=>document.querySelector(s),app=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true,id=b=>b.dataset.d||b.dataset.tab,T=()=>tabs?[...document.querySelectorAll(tabs)]:[],now=()=>{const b=T().find(b=>b.getAttribute('aria-pressed')==='true');return b?id(b):''};
  let cur=now();
  // the first entry of this window is marked. After a new version is loaded the mark is still there
  const K='nz-base '+location.pathname;let first=true;try{first=!sessionStorage.getItem(K)||history.length===1;sessionStorage.setItem(K,'1')}catch(e){}if(first)history.replaceState({...history.state,nz:cur,base:1},'',location.href);
  // a phone skips entries that nobody asked for, so the second one is added at the first touch
  const arm=()=>{const s=history.state;if(s&&s.base&&app())history.pushState({nz:cur},'',location.href)};
  const say=()=>{let d=Q('#nzback');if(!d){d=document.createElement('div');d.id='nzback';d.setAttribute('role','status');d.style.cssText='position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:99;background:#0B132B;color:#fff;border-radius:8px;padding:12px 18px;font:500 15px/1.35 Inter,sans-serif;box-shadow:0 8px 28px rgba(11,19,43,.3);width:max-content;max-width:calc(100vw - 32px);text-align:center';document.body.append(d)}d.textContent='Press back once more to close the app';clearTimeout(say.t);say.t=setTimeout(()=>d.remove(),2600)};
  // windows on top of the page
  const W=new Map(),shown=([s,,max])=>{const e=Q(s);return!!e&&e.getClientRects().length>0&&(!max||innerWidth<=max)},shut=o=>{const b=Q(o[1]);if(b)b.click()};
  const sync=()=>over.forEach(o=>{const on=shown(o);if(on&&!W.has(o)){let w=null;try{w=new CloseWatcher;w.onclose=()=>{W.delete(o);shut(o)}}catch(e){w=null}W.set(o,w)}else if(!on&&W.has(o)){const w=W.get(o);W.delete(o);if(w)w.destroy()}});
  for(const t of['pointerup','click','keydown'])addEventListener(t,()=>{arm();if(over.length)setTimeout(sync,80)},true);
  addEventListener('popstate',e=>{const s=e.state||{},d=Q('dialog[open]'),o=over.filter(shown);if(d||o.length){if(d)d.close();o.forEach(shut);setTimeout(sync,80);history.forward();return} // only browsers that do not close windows by themselves come here
    if(tabs&&s.nz&&s.nz!==cur){const b=T().find(b=>id(b)===s.nz);cur=s.nz;if(b){b.click();b.scrollIntoView({inline:'center',block:'nearest'})}}
    if(s.base&&app())say()});
  if(tabs&&T().length)new MutationObserver(()=>{const h=now();if(!h||h===cur)return;cur=h;const a=navigator.userActivation;if(a&&!a.hasBeenActive)history.replaceState({...history.state,nz:h},'',location.href);else history.pushState({nz:h},'','#'+h);if(over.length)setTimeout(sync,80)}).observe(T()[0].parentElement,{subtree:true,attributes:true,attributeFilter:['aria-pressed']});
}
