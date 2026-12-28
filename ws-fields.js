// ---------- fields that keep their place while the page is drawn again ----------
// putH writes new HTML into a part of the page, but changes only what is different.
// A field in which somebody is typing stays as it is. What it should show afterwards waits until it is left.
const fKey=e=>/^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(e.nodeName)?e.id+'|'+(e.type||'')+JSON.stringify({...e.dataset}):e.nodeName==='OPTION'?e.value:e.id||'',
  fSame=(x,y)=>x.nodeType===y.nodeType&&(x.nodeType!==1||x.nodeName===y.nodeName&&fKey(x)===fKey(y));
function fTake(x,y){if(x.nodeType!==1){if(x.data!==y.data)x.data=y.data;return}const on=x===document.activeElement,fld=/^(INPUT|SELECT|TEXTAREA)$/.test(x.nodeName);
  [...x.attributes].forEach(a=>{if(!y.hasAttribute(a.name)&&a.name!=='data-l'&&!(on&&a.name==='value'))x.removeAttribute(a.name)});[...y.attributes].forEach(a=>{if(x.getAttribute(a.name)!==a.value&&!(on&&a.name==='value'))x.setAttribute(a.name,a.value)});
  if(x.nodeName!=='TEXTAREA')fWalk(x,y);if(!fld||x.type==='file')return;if(x.type==='checkbox'||x.type==='radio'){x.checked=y.hasAttribute('checked');return}const v=x.nodeName==='INPUT'?y.getAttribute('value')??'':y.value;if(on)x._later=v;else if(x.value!==v)x.value=v}
function fWalk(a,b){let x=a.firstChild,y=b.firstChild;while(y){const n=y.nextSibling;if(!x)a.appendChild(y);else if(fSame(x,y)){fTake(x,y);x=x.nextSibling}else{let q=n;while(q&&!fSame(x,q))q=q.nextSibling;if(q)a.insertBefore(y,x);else{const z=x.nextSibling;a.replaceChild(y,x);x=z}}y=n}while(x){const z=x.nextSibling;x.remove();x=z}}
function putH(el,html){if(el.nodeType!==1||!el.firstChild){el.innerHTML=html;return}const t=document.createElement('template');t.innerHTML=html;fWalk(el,t.content)}
// a date counts when its year has four digits. While the year is typed the browser already reports 0002, 0020 and 0202. "26" is taken as 2026
const fDate=v=>{const m=/^(\d{4,6})-(\d\d-\d\d)$/.exec(String(v||''));if(!m)return'';const y=+m[1];return y<100?`${2000+y}-${m[2]}`:y<2000||y>2100?'':m[0]};
document.addEventListener('focusout',e=>{const x=e.target;if(x._later!==undefined){const v=x._later;delete x._later;if(x.type!=='date'&&x.value!==v)x.value=v}
  if(x.type==='date'&&x.value){const v=fDate(x.value);if(v!==x.value){x.value=v;['input','change'].forEach(n=>x.dispatchEvent(new Event(n,{bubbles:true})));if(!v)toast('Write the year with four digits, for example 2026')}}});
// the button Today beside a date
document.addEventListener('click',e=>{const b=e.target.closest('[data-today]');if(!b)return;e.preventDefault();const x=b.parentNode.querySelector('input[type=date]'),d=new Date();x.value=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;['input','change'].forEach(n=>x.dispatchEvent(new Event(n,{bubbles:true})))});
// Enter goes to the next reading
document.addEventListener('keydown',e=>{const x=e.target;if(e.key!=='Enter'||x.nodeName!=='INPUT'||!(x.dataset.ts||x.dataset.tc||x.dataset.tr||x.dataset.tw||x.dataset.sb||x.dataset.sl))return;const L=[...x.closest('section').querySelectorAll('input,select')].filter(q=>q.offsetParent),n=L[L.indexOf(x)+1];e.preventDefault();if(n){n.focus();if(n.select)n.select()}else x.blur()});
// ---- readings as people write them: 45, 45 ohm, 0,35, >999, OL. "< 200" is the limit and no reading ----
function rdNum(v){let s=String(v??'').trim().toLowerCase().replace(/\s+/g,' ');if(!s)return null;if(/^>? ?(ol|o\.l\.?|∞|inf(inity)?)$/.test(s))return{n:1e6,s:'>'};if(/^[<>]? ?[1-9]\d{0,2}(,\d{3})+$/.test(s))s=s.replace(/,/g,'');
  const m=/^(<|>|≤|≥|=|~|≈|less than|under|below|more than|over|above|about)? ?(\d+(?:[.,]\d*)?|[.,]\d+) ?(m?[ωΩω]|m?ohms?|megohms?|ms|milliseconds?|v|volts?|a|amps?)?\.?$/.exec(s);if(!m)return null;return{n:parseFloat(m[2].replace(',','.')),s:/^(<|≤|less|under|below)/.test(m[1]||'')?'<':/^(>|≥|more|over|above)/.test(m[1]||'')?'>':''}}
// a message when a text is no reading. lim: a text such as "< 200" is not enough
const rdAsk=(v,lim)=>{if(!String(v??'').trim())return'';const q=rdNum(v);return!q?'write a number, for example 45':lim&&q.s==='<'?'write the number on the tester, for example 45':''};
// ---- numbers that cannot be right are not used, and the field says which ones it takes ----
const fLim=x=>x.min!==''&&x.max!==''?`${(+x.min).toLocaleString('en-GB')} to ${(+x.max).toLocaleString('en-GB')}`:x.max!==''?`at most ${x.max}`:`${x.min} or more`;
function fBad(x){if(x.validity.badInput)return'Write a number';if(x.value==='')return'';const v=+x.value;return x.min!==''&&v<+x.min||x.max!==''&&v>+x.max?`Not used. Write ${fLim(x)}`:''}
['input','change'].forEach(n=>document.addEventListener(n,e=>{const x=e.target;if(x.nodeName!=='INPUT'||x.type!=='number')return;const m=fBad(x),q=x.nextElementSibling;let s=q&&q.classList.contains('fx')?q:null;if(!m){x.classList.remove('badf');if(s)s.remove();return}
  e.stopImmediatePropagation();if(n==='input'&&!s&&x.value!==''&&+x.value>=0&&x.min!==''&&+x.value<+x.min)return;x.classList.add('badf');if(!s){s=document.createElement('small');s.className='fh bad fx';x.after(s)}s.textContent=m},true));
