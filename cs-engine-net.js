// NAZON CS Lab: network simulator engine. Models IPv4 addressing, subnet masks, Ethernet switching with MAC learning,
// ARP, default gateways, static and connected routes, TTL, DHCP and DNS. It is a teaching model: no real packets are sent.
const NET=(()=>{
const ip2n=s=>{const p=String(s).trim().split('.');if(p.length!==4||p.some(x=>!/^\d{1,3}$/.test(x)||+x>255))return null;return((+p[0]<<24)>>>0)+(+p[1]<<16)+(+p[2]<<8)+(+p[3])};
const n2ip=n=>[n>>>24,(n>>>16)&255,(n>>>8)&255,n&255].join('.');
const maskN=p=>p===0?0:(0xFFFFFFFF<<(32-p))>>>0;
const sameNet=(a,b,p)=>((ip2n(a)&maskN(p))>>>0)===((ip2n(b)&maskN(p))>>>0);
function subnet(ip,pre){const n=ip2n(ip);if(n==null)throw new Error(`"${ip}" is not a valid IPv4 address: use four numbers 0–255 separated by dots.`);pre=+pre;if(!(pre>=0&&pre<=32))throw new Error('The prefix must be between /0 and /32.');
  const m=maskN(pre),net=(n&m)>>>0,bc=(net|(~m>>>0))>>>0,hosts=pre>=31?(pre===32?1:2):Math.max(0,2**(32-pre)-2),f=n>>>24;
  return{ip,pre,mask:n2ip(m),wild:n2ip(~m>>>0),net:n2ip(net),bc:n2ip(bc),first:pre>=31?n2ip(net):n2ip(net+1),last:pre>=31?n2ip(bc):n2ip(bc-1),hosts,cls:f<128?'A':f<192?'B':f<224?'C':f<240?'D (multicast)':'E (reserved)',
    priv:(f===10)||(f===172&&((n>>>16)&255)>=16&&((n>>>16)&255)<=31)||(f===192&&((n>>>16)&255)===168),isNet:n===net&&pre<31,isBc:n===bc&&pre<31,maskBin:m.toString(2).padStart(32,'0').replace(/(.{8})(?!$)/g,'$1.')}}
const TYPES={pc:{n:'PC',ports:1,pn:i=>'eth0'},server:{n:'Server',ports:1,pn:i=>'eth0'},switch:{n:'Switch',ports:8,pn:i=>'fa0/'+(i+1)},router:{n:'Router',ports:3,pn:i=>'g0/'+i}};
let seq=1;
function mac(id,i){const h=(id*7919+i*131)&0xFFFFFF;return'02:4E:5A:'+[h>>16,(h>>8)&255,h&255].map(x=>x.toString(16).toUpperCase().padStart(2,'0')).join(':')}
function device(type,x,y,id){id=id||seq++;seq=Math.max(seq,id+1);const T=TYPES[type],cnt=Object.create(null);
  return{id,type,name:T.n+id,x,y,ports:Array.from({length:T.ports},(_,i)=>({n:T.pn(i),ip:'',pre:24,mac:mac(id,i)})),gw:'',dns:'',routes:[],dhcp:type==='router'?[]:type==='server'?null:undefined,dnsRec:type==='server'?{}:undefined,auto:false}}
// topology helpers
const linkAt=(T,d,p)=>T.links.find(l=>(l.a[0]===d&&l.a[1]===p)||(l.b[0]===d&&l.b[1]===p));
const other=(l,d,p)=>(l.a[0]===d&&l.a[1]===p)?l.b:l.a;
const dev=(T,id)=>T.devs.find(d=>d.id===id);
function freePort(T,d){const D=dev(T,d);for(let i=0;i<D.ports.length;i++)if(!linkAt(T,d,i))return i;return-1}
function connect(T,a,b){if(a===b)throw new Error('A device cannot be cabled to itself.');const pa=freePort(T,a),pb=freePort(T,b);
  if(pa<0)throw new Error(`${dev(T,a).name} has no free port.`);if(pb<0)throw new Error(`${dev(T,b).name} has no free port.`);
  if(T.links.some(l=>(l.a[0]===a&&l.b[0]===b)||(l.a[0]===b&&l.b[0]===a))&&dev(T,a).type!=='switch'&&dev(T,b).type!=='switch')throw new Error('These two are already connected.');
  const l={a:[a,pa],b:[b,pb]};T.links.push(l);return l}
// Layer 2: every endpoint (non-switch port) reachable from (d,p) through cables and switches, with the path of devices
function l2(T,d,p){const out=[],seen=new Set(),q=[];const l=linkAt(T,d,p);if(!l)return out;const [nd,np]=other(l,d,p);q.push({d:nd,p:np,path:[d,nd]});
  while(q.length){const x=q.shift(),k=x.d+':'+x.p;if(seen.has(k))continue;seen.add(k);const D=dev(T,x.d);
    if(D.type!=='switch'){out.push(x);continue}
    D.ports.forEach((_,i)=>{if(i===x.p)return;const L=linkAt(T,x.d,i);if(!L)return;const [od,op]=other(L,x.d,i);if(!seen.has(od+':'+op))q.push({d:od,p:op,path:[...x.path,od]})})}
  return out}
function routeLookup(R,dst){let best=null;R.ports.forEach((p,i)=>{if(p.ip&&ip2n(p.ip)!=null&&sameNet(p.ip,dst,p.pre)&&(!best||p.pre>best.pre))best={pre:p.pre,port:i,via:null,how:'connected'}});
  (R.routes||[]).forEach(r=>{if(ip2n(r.net)!=null&&sameNet(r.net,dst,+r.pre)&&(!best||+r.pre>best.pre)){const pi=R.ports.findIndex(p=>p.ip&&sameNet(p.ip,r.via,p.pre));if(pi>=0)best={pre:+r.pre,port:pi,via:r.via,how:`static route ${r.net}/${r.pre} via ${r.via}`}}});return best}
// forward one packet from device src towards dst IP. Returns {ok, path:[device ids], log:[...], reason}
function forward(T,srcId,dst,label){const log=[],path=[srcId];let cur=dev(T,srcId),ttl=64;
  const fail=r=>({ok:false,path,log:[...log,'✗ '+r],reason:r});
  for(let hop=0;hop<16;hop++){let ePort,nh,how='';
    if(cur.type==='router'){const r=routeLookup(cur,dst);if(!r)return fail(`${cur.name} has no route to ${dst}. Add an interface in that network or a static route.`);ePort=r.port;nh=r.via||dst;how=r.how}
    else{ePort=cur.ports.findIndex(p=>p.ip);if(ePort<0)return fail(`${cur.name} has no IP address. Set one, or use DHCP.`);const me=cur.ports[ePort];
      if(ip2n(me.ip)==null)return fail(`${cur.name}'s IP address "${me.ip}" is not valid.`);
      if(sameNet(me.ip,dst,me.pre)){nh=dst;how=`${dst} is in my network ${subnet(me.ip,me.pre).net}/${me.pre}, so I send it directly`}
      else{if(!cur.gw)return fail(`${dst} is not in ${cur.name}'s network (${subnet(me.ip,me.pre).net}/${me.pre}) and ${cur.name} has no default gateway.`);
        if(ip2n(cur.gw)==null||!sameNet(me.ip,cur.gw,me.pre))return fail(`${cur.name}'s gateway ${cur.gw} is not in its own network ${subnet(me.ip,me.pre).net}/${me.pre}, so it cannot reach it.`);
        nh=cur.gw;how=`${dst} is in another network, so I send it to my default gateway ${cur.gw}`}}
    if(!linkAt(T,cur.id,ePort))return fail(`${cur.name} ${cur.ports[ePort].n} has no cable plugged in.`);
    log.push(`${cur.name}: ${how}.`);
    const reach=l2(T,cur.id,ePort),hits=reach.filter(e=>dev(T,e.d).ports[e.p].ip===nh);
    log.push(`${cur.name}: ARP broadcast "Who has ${nh}?" goes to ${reach.length} device port${reach.length===1?'':'s'} on this segment.`);
    if(!hits.length)return fail(`No reply to ARP for ${nh}: nothing on this segment has that address (check the cables and the address).`);
    if(hits.length>1)log.push(`⚠ ${hits.length} devices answer for ${nh}: duplicate IP address!`);
    const h=hits[0],H=dev(T,h.d);log.push(`${H.name} replies "${nh} is at ${H.ports[h.p].mac}". The frame goes ${h.path.map(i=>dev(T,i).name).join(' → ')}.`);
    h.path.slice(1).forEach(i=>path.push(i));
    if(nh===dst)return{ok:true,path,log,ttl};
    if(H.ports.some(p=>p.ip===dst)){log.push(`${H.name}: ${dst} is one of my own addresses, so the packet has arrived.`);return{ok:true,path,log,ttl}}
    if(H.type!=='router')return fail(`${nh} is ${H.name}, which is not a router, so it drops packets for ${dst}.`);
    ttl--;if(ttl<=0)return fail('TTL reached 0: a routing loop.');log.push(`${H.name}: receives the packet, TTL ${ttl+1} → ${ttl}, looks up ${dst} in its routing table.`);cur=H}
  return fail('Too many hops: there is probably a routing loop.')}
function owner(T,ip){for(const d of T.devs)for(const p of d.ports)if(p.ip===ip)return d;return null}
function resolve(T,src,name){if(ip2n(name)!=null)return{ip:name,log:[]};const S=dev(T,src);if(!S.dns)return{err:`"${name}" is a name, but ${S.name} has no DNS server set.`};
  const q=forward(T,src,S.dns),log=[`DNS: ${S.name} asks ${S.dns} for the address of ${name}.`,...q.log];if(!q.ok)return{err:'The DNS server cannot be reached. '+q.reason,log};
  const D=owner(T,S.dns);if(!D||D.type!=='server'||!D.dnsRec)return{err:`${S.dns} is not a DNS server.`,log};const ip=D.dnsRec[name.toLowerCase()];
  if(!ip)return{err:`DNS server ${D.name} has no record for "${name}".`,log};log.push(`DNS answer: ${name} = ${ip}.`);return{ip,log,path:q.path}}
function ping(T,src,target){const S=dev(T,src);if(!S)return{ok:false,log:['Pick a device first.']};if(S.type==='switch')return{ok:false,log:['A switch works at layer 2 and has no IP address here, so it cannot ping. Ping from a PC, server or router.']};
  const r=resolve(T,src,String(target).trim());if(r.err)return{ok:false,log:[...(r.log||[]),'✗ '+r.err],reason:r.err};const dst=r.ip;
  if(S.ports.some(p=>p.ip===dst))return{ok:true,log:[...r.log,`${dst} is ${S.name} itself: reply from the loopback.`],path:[src],back:[src]};
  const go=forward(T,src,dst);const log=[...r.log,`— Echo request from ${S.name} to ${dst} —`,...go.log];if(!go.ok)return{ok:false,log,path:go.path,reason:go.reason};
  const D=dev(T,go.path[go.path.length-1]),srcIp=(S.ports.find(p=>p.ip)||{}).ip,back=forward(T,D.id,srcIp);log.push(`— Echo reply from ${D.name} back to ${S.name} —`,...back.log);
  if(!back.ok)return{ok:false,log:[...log,'The request arrived but the reply could not get back: check the default gateway and routes on the far side.'],path:go.path,back:back.path,reason:back.reason};
  const routers=go.path.slice(1,-1).filter(i=>dev(T,i).type==='router').length;log.push(`✓ Reply from ${dst}: TTL=${64-routers}, ${routers} router${routers===1?'':'s'} crossed (simulated).`);return{ok:true,log,path:go.path,back:back.path,dst,routers}}
function dhcp(T,id){const C=dev(T,id);if(!linkAt(T,id,0))return{ok:false,msg:`${C.name} has no cable plugged in.`};const reach=l2(T,id,0);
  for(const e of reach){const D=dev(T,e.d),P=D.ports[e.p];let pool=null;if(D.type==='router'&&D.dhcp&&D.dhcp[e.p]&&D.dhcp[e.p].on&&P.ip)pool={...D.dhcp[e.p],pre:P.pre,gw:P.ip,base:P.ip};
    if(D.type==='server'&&D.dhcp&&D.dhcp.on&&P.ip)pool={...D.dhcp,pre:D.dhcp.pre||P.pre,base:P.ip};if(!pool)continue;
    const s=subnet(pool.base,pool.pre),lo=ip2n(pool.start||s.first),hi=ip2n(pool.end||s.last),used=new Set(T.devs.flatMap(d=>d.ports.map(p=>p.ip)).filter(Boolean));
    for(let n=lo;n<=hi;n++){const a=n2ip(n);if(!used.has(a)){C.ports[0].ip=a;C.ports[0].pre=pool.pre;C.gw=pool.gw||'';C.dns=pool.dns||'';C.auto=true;
      return{ok:true,msg:`DHCP: Discover → Offer from ${D.name} → Request → Acknowledge. ${C.name} gets ${a}/${pool.pre}, gateway ${C.gw||'none'}, DNS ${C.dns||'none'}.`,path:e.path}}}
    return{ok:false,msg:`${D.name}'s DHCP pool is full.`}}
  return{ok:false,msg:'DHCP Discover got no offer: no DHCP server on this network segment.'}}
function check(T){const w=[];T.devs.forEach(d=>{d.ports.forEach(p=>{if(p.ip&&ip2n(p.ip)==null)w.push(`${d.name} ${p.n}: "${p.ip}" is not a valid address.`);else if(p.ip){const s=subnet(p.ip,p.pre);if(s.isNet)w.push(`${d.name}: ${p.ip} is the network address of ${s.net}/${p.pre} and cannot be given to a device.`);if(s.isBc)w.push(`${d.name}: ${p.ip} is the broadcast address of its subnet.`)}});
  if(d.type==='router'){const nets=d.ports.filter(p=>p.ip).map(p=>subnet(p.ip,p.pre).net+'/'+p.pre);if(new Set(nets).size<nets.length)w.push(`${d.name} has two interfaces in the same network: each router interface needs its own network.`)}});
  const seen={};T.devs.forEach(d=>d.ports.forEach(p=>{if(p.ip){if(seen[p.ip])w.push(`Duplicate IP ${p.ip} on ${seen[p.ip]} and ${d.name}.`);else seen[p.ip]=d.name}}));return w}
const SAMPLES={
lan:{n:'One office LAN',build(){seq=1;const T={devs:[],links:[]},sw=device('switch',300,200),a=device('pc',100,80),b=device('pc',100,320),s=device('server',500,80),c=device('pc',500,320);T.devs.push(sw,a,b,s,c);
  [[a,'192.168.1.10'],[b,'192.168.1.11'],[s,'192.168.1.5'],[c,'192.168.1.12']].forEach(([d,ip])=>{d.ports[0].ip=ip});[a,b,s,c].forEach(d=>connect(T,d.id,sw.id));return T}},
two:{n:'Two networks and a router',build(){seq=1;const T={devs:[],links:[]},r=device('router',350,215),s1=device('switch',150,215),s2=device('switch',550,215),a=device('pc',70,70),b=device('pc',70,370),c=device('pc',630,70),srv=device('server',630,370);
  T.devs.push(r,s1,s2,a,b,c,srv);r.ports[0].ip='192.168.1.1';r.ports[1].ip='192.168.2.1';a.ports[0].ip='192.168.1.10';a.gw='192.168.1.1';b.ports[0].ip='192.168.1.11';b.gw='192.168.1.1';
  c.ports[0].ip='192.168.2.10';c.gw='192.168.2.1';srv.ports[0].ip='192.168.2.5';srv.gw='192.168.2.1';srv.dnsRec={'www.nazon.zm':'192.168.2.5'};a.dns='192.168.2.5';
  connect(T,a.id,s1.id);connect(T,b.id,s1.id);connect(T,r.id,s1.id);connect(T,r.id,s2.id);connect(T,c.id,s2.id);connect(T,srv.id,s2.id);return T}},
dhcp:{n:'DHCP from the router',build(){seq=1;const T={devs:[],links:[]},r=device('router',340,80),sw=device('switch',340,230),a=device('pc',140,360),b=device('pc',340,380),c=device('pc',540,360);T.devs.push(r,sw,a,b,c);
  r.ports[0].ip='10.0.0.1';r.ports[0].pre=24;r.dhcp[0]={on:true,start:'10.0.0.100',end:'10.0.0.150',dns:''};connect(T,r.id,sw.id);[a,b,c].forEach(d=>connect(T,d.id,sw.id));return T}}};
return{ip2n,n2ip,maskN,sameNet,subnet,TYPES,device,connect,linkAt,other,l2,forward,ping,dhcp,check,routeLookup,SAMPLES,dev,setSeq:n=>{seq=n}};
})();
if(typeof module!=='undefined')module.exports=NET;
