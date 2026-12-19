// NAZON CS Lab: operating-system algorithms (pure functions). CPU scheduling, memory allocation, address translation,
// page replacement, the Banker's algorithm and a race-condition interleaving model.
const OS=(()=>{
// ---- CPU scheduling. procs: [{id,arr,burst,pri}] (lower pri number = higher priority). Returns Gantt + metrics.
function schedule(procs,algo,q=2){const P=procs.map(p=>({...p,rem:p.burst,start:null,end:null}));if(!P.length)return{gantt:[],rows:[],avg:{}};
  P.forEach(p=>{if(!(p.burst>0))throw new Error(`${p.id}: burst time must be greater than 0.`);if(p.arr<0)throw new Error(`${p.id}: arrival time cannot be negative.`)});
  const gantt=[],push=(id,a,b)=>{if(b<=a)return;const last=gantt[gantt.length-1];if(last&&last.id===id&&last.end===a)last.end=b;else gantt.push({id,start:a,end:b})};
  let t=0;const done=()=>P.every(p=>p.rem===0),arrived=()=>P.filter(p=>p.arr<=t&&p.rem>0);
  const byArr=(a,b)=>a.arr-b.arr||P.indexOf(a)-P.indexOf(b);
  if(algo==='FCFS'||algo==='SJF'||algo==='PRI'){while(!done()){let r=arrived();if(!r.length){const nx=Math.min(...P.filter(p=>p.rem>0).map(p=>p.arr));push('idle',t,nx);t=nx;continue}
      const p=algo==='FCFS'?r.sort(byArr)[0]:algo==='SJF'?r.sort((a,b)=>a.burst-b.burst||byArr(a,b))[0]:r.sort((a,b)=>a.pri-b.pri||byArr(a,b))[0];p.start=t;push(p.id,t,t+p.rem);t+=p.rem;p.rem=0;p.end=t}}
  else if(algo==='SRTF'||algo==='PPRI'){while(!done()){const r=arrived();if(!r.length){const nx=Math.min(...P.filter(p=>p.rem>0).map(p=>p.arr));push('idle',t,nx);t=nx;continue}
      const p=algo==='SRTF'?r.sort((a,b)=>a.rem-b.rem||byArr(a,b))[0]:r.sort((a,b)=>a.pri-b.pri||byArr(a,b))[0];if(p.start==null)p.start=t;
      const nextArr=Math.min(Infinity,...P.filter(x=>x.arr>t&&x.rem>0).map(x=>x.arr)),run=Math.min(p.rem,nextArr-t);push(p.id,t,t+run);t+=run;p.rem-=run;if(!p.rem)p.end=t}}
  else if(algo==='RR'){if(!(q>0))throw new Error('The time quantum must be greater than 0.');const queue=[],seen=new Set();const admit=()=>P.slice().sort(byArr).forEach(p=>{if(p.arr<=t&&!seen.has(p)){seen.add(p);queue.push(p)}});admit();
    while(!done()){if(!queue.length){const nx=Math.min(...P.filter(p=>p.rem>0&&!seen.has(p)).map(p=>p.arr));push('idle',t,nx);t=nx;admit();continue}
      const p=queue.shift();if(p.start==null)p.start=t;const run=Math.min(q,p.rem);push(p.id,t,t+run);t+=run;p.rem-=run;admit();if(p.rem>0)queue.push(p);else p.end=t}}
  else throw new Error('Unknown algorithm '+algo);
  const rows=P.map(p=>({id:p.id,arr:p.arr,burst:p.burst,pri:p.pri,start:p.start,end:p.end,tat:p.end-p.arr,wait:p.end-p.arr-p.burst,resp:p.start-p.arr}));
  const av=k=>rows.reduce((s,r)=>s+r[k],0)/rows.length,busy=gantt.filter(g=>g.id!=='idle').reduce((s,g)=>s+g.end-g.start,0),span=gantt.length?gantt[gantt.length-1].end-Math.min(...P.map(p=>p.arr)):0;
  const cs=gantt.filter(g=>g.id!=='idle').length-1;
  return{gantt,rows,avg:{tat:av('tat'),wait:av('wait'),resp:av('resp')},util:span?busy/span:0,switches:Math.max(0,cs),throughput:span?rows.length/span:0}}
// ---- contiguous allocation. holes as blocks list [{start,size,pid|null}] over a memory of size M
function memInit(M){return{M,blocks:[{start:0,size:M,pid:null}],next:0}}
function alloc(st,pid,size,fit){if(!(size>0))throw new Error('Size must be greater than 0.');if(st.blocks.some(b=>b.pid===pid))throw new Error(`${pid} is already in memory.`);
  const holes=st.blocks.map((b,i)=>({b,i})).filter(x=>x.b.pid==null&&x.b.size>=size);let pick=null;
  if(fit==='first')pick=holes[0];else if(fit==='best')pick=holes.sort((a,c)=>a.b.size-c.b.size||a.b.start-c.b.start)[0];else if(fit==='worst')pick=holes.sort((a,c)=>c.b.size-a.b.size||a.b.start-c.b.start)[0];
  else if(fit==='next'){pick=holes.find(x=>x.b.start>=st.next)||holes[0]}
  if(!pick){const free=st.blocks.filter(b=>b.pid==null).reduce((s,b)=>s+b.size,0);return{ok:false,msg:free>=size?`No single hole is big enough for ${size} KB, although ${free} KB is free in total: external fragmentation. Compaction would fix it.`:`Not enough free memory: ${free} KB free, ${size} KB needed.`}}
  const {b,i}=pick,rest=b.size-size;st.blocks.splice(i,1,{start:b.start,size,pid},...(rest?[{start:b.start+size,size:rest,pid:null}]:[]));st.next=b.start+size;return{ok:true,msg:`${pid} (${size} KB) placed at ${b.start} KB using ${fit} fit, in a ${b.size} KB hole${rest?`, leaving a ${rest} KB hole`:''}.`,at:b.start}}
function free(st,pid){const i=st.blocks.findIndex(b=>b.pid===pid);if(i<0)throw new Error(`${pid} is not in memory.`);st.blocks[i].pid=null;
  for(let k=st.blocks.length-1;k>0;k--){const a=st.blocks[k-1],b=st.blocks[k];if(a.pid==null&&b.pid==null){a.size+=b.size;st.blocks.splice(k,1)}}return{ok:true,msg:`${pid} freed; neighbouring holes merged.`}}
function compact(st){let at=0;const used=st.blocks.filter(b=>b.pid!=null).map(b=>{const n={start:at,size:b.size,pid:b.pid};at+=b.size;return n});st.blocks=[...used,...(at<st.M?[{start:at,size:st.M-at,pid:null}]:[])];st.next=0}
function memStats(st){const holes=st.blocks.filter(b=>b.pid==null),free=holes.reduce((s,b)=>s+b.size,0),big=Math.max(0,...holes.map(b=>b.size));return{free,used:st.M-free,holes:holes.length,largest:big,extFrag:free?1-big/free:0}}
// ---- paging: logical address -> physical
function translate(addr,pageSize,table){if(!(pageSize>0)||(pageSize&(pageSize-1)))throw new Error('Page size must be a power of two.');const page=Math.floor(addr/pageSize),off=addr%pageSize;
  if(addr<0)throw new Error('Addresses cannot be negative.');if(page>=table.length)return{page,off,fault:'segfault',msg:`Page ${page} is outside the page table (${table.length} pages): segmentation fault.`};const f=table[page];
  if(f==null||f<0)return{page,off,fault:'page',msg:`Page ${page} is not in memory: page fault. The OS loads it from disk, updates the table, then restarts the instruction.`};
  const bits=Math.log2(pageSize);return{page,off,frame:f,phys:f*pageSize+off,bits,msg:`Page ${page}, offset ${off} → frame ${f}: physical address ${f}×${pageSize} + ${off} = ${f*pageSize+off}.`}}
// ---- page replacement: returns per-step frames and faults
function pageReplace(refs,n,algo){if(!(n>0))throw new Error('Need at least one frame.');const frames=[],steps=[],last={},loaded={};let faults=0;
  refs.forEach((p,t)=>{last[p]=last[p];const hit=frames.includes(p);let out=null;
    if(!hit){faults++;if(frames.length<n)frames.push(p);else{let vi;
      if(algo==='FIFO')vi=frames.reduce((b,x,i)=>loaded[x]<loaded[frames[b]]?i:b,0);
      else if(algo==='LRU')vi=frames.reduce((b,x,i)=>last[x]<last[frames[b]]?i:b,0);
      else{const nextUse=x=>{const k=refs.indexOf(x,t+1);return k<0?Infinity:k};vi=frames.reduce((b,x,i)=>nextUse(x)>nextUse(frames[b])?i:b,0)}
      out=frames[vi];frames[vi]=p}loaded[p]=t}
    last[p]=t;steps.push({ref:p,frames:frames.slice(),hit,out})});return{steps,faults,hits:refs.length-faults,rate:refs.length?faults/refs.length:0}}
// ---- Banker's algorithm
function bankers(avail,max,alloc){const n=alloc.length,m=avail.length,need=max.map((r,i)=>r.map((x,j)=>x-alloc[i][j]));
  need.forEach((r,i)=>r.forEach(x=>{if(x<0)throw new Error(`P${i} has more allocated than its maximum.`)}));
  const work=avail.slice(),fin=Array(n).fill(false),seq=[],log=[];let progress=true;
  while(progress){progress=false;for(let i=0;i<n;i++){if(fin[i])continue;if(need[i].every((x,j)=>x<=work[j])){log.push(`P${i}: need (${need[i]}) ≤ work (${work}) → it can finish and release (${alloc[i]}).`);alloc[i].forEach((x,j)=>work[j]+=x);fin[i]=true;seq.push(i);progress=true}}}
  return{safe:fin.every(Boolean),seq,need,log,stuck:fin.map((f,i)=>f?null:i).filter(x=>x!=null)}}
function request(avail,max,alloc,i,req){const need=max[i].map((x,j)=>x-alloc[i][j]);if(req.some((x,j)=>x>need[j]))return{granted:false,msg:`P${i} asks for more than it declared it would ever need.`};
  if(req.some((x,j)=>x>avail[j]))return{granted:false,msg:`Not enough resources available now: P${i} must wait.`};
  const A=avail.map((x,j)=>x-req[j]),AL=alloc.map((r,k)=>k===i?r.map((x,j)=>x+req[j]):r.slice()),r=bankers(A,max,AL);
  return r.safe?{granted:true,msg:`Granted: the new state is still safe (sequence ${r.seq.map(x=>'P'+x).join(', ')}).`,avail:A,alloc:AL}:{granted:false,msg:`Refused: granting it would leave an unsafe state (${r.stuck.map(x=>'P'+x).join(', ')} could not be sure to finish). P${i} waits.`}}
// ---- race condition: two threads each do LOAD, ADD 1, STORE on a shared counter, n times. order = list of thread ids per micro-step
function raceRun(n,order,useLock){const r=(()=>{let shared=0;const T={A:{reg:0,pc:0,done:0},B:{reg:0,pc:0,done:0}},log=[];let lock=null;const per=useLock?5:3;
  for(const id of order){const t=T[id];if(t.done>=n)continue;const step=t.pc%per;
    if(useLock){if(step===0){if(lock&&lock!==id){log.push({id,t:`${id}: waits: the lock is held by ${lock}`});continue}lock=id;log.push({id,t:`${id}: lock()`})}
      else if(step===1){t.reg=shared;log.push({id,t:`${id}: LOAD counter → reg = ${t.reg}`})}else if(step===2){t.reg++;log.push({id,t:`${id}: ADD 1 → reg = ${t.reg}`})}else if(step===3){shared=t.reg;log.push({id,t:`${id}: STORE → counter = ${shared}`})}else{lock=null;t.done++;log.push({id,t:`${id}: unlock()`})}}
    else{if(step===0){t.reg=shared;log.push({id,t:`${id}: LOAD counter → reg = ${t.reg}`})}else if(step===1){t.reg++;log.push({id,t:`${id}: ADD 1 → reg = ${t.reg}`})}else{shared=t.reg;t.done++;log.push({id,t:`${id}: STORE → counter = ${shared}`})}}
    t.pc++}return{shared,log,doneA:T.A.done,doneB:T.B.done}})();return r}
function raceRandom(n,useLock,seed=1){let s=seed;const rnd=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648};const order=[];const per=useLock?5:3;for(let i=0;i<n*per*2*4;i++)order.push(rnd()<.5?'A':'B');return raceRun(n,order,useLock)}
return{schedule,memInit,alloc,free,compact,memStats,translate,pageReplace,bankers,request,raceRun,raceRandom};
})();
if(typeof module!=='undefined')module.exports=OS;
