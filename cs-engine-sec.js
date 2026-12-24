// NAZON CS Lab engine: security. Hashing, one-time codes, web addresses, password strength, firewall, login records, safe queries, office check. No UI.
// Everything here is for defence. Nothing contacts another computer, and every company, person and address in the exercises is invented.
if(typeof WORDS==='undefined'&&typeof require!=='undefined')globalThis.WORDS=require('./cs-words.js').WORDS;
const SEC=(()=>{
  const te=new TextEncoder(),bytes=s=>typeof s==='string'?te.encode(s):s,hex=b=>[...b].map(x=>x.toString(16).padStart(2,'0')).join('');
  // ---------- SHA-256 and SHA-1 (FIPS 180-4), HMAC (RFC 2104) ----------
  const rr=(x,n)=>(x>>>n)|(x<<(32-n)),rl=(x,n)=>(x<<n)|(x>>>(32-n));
  const K=(()=>{const k=[];let n=2;while(k.length<64){let p=true;for(let i=2;i*i<=n;i++)if(n%i===0){p=false;break}if(p)k.push(Math.floor((Math.cbrt(n)%1)*4294967296));n++}return k})();
  function pad(m){const l=m.length,n=((l+8)>>6)+1,b=new Uint8Array(n*64);b.set(m);b[l]=128;const v=new DataView(b.buffer);v.setUint32(n*64-4,(l*8)>>>0);v.setUint32(n*64-8,Math.floor(l/536870912));return v}
  function sha256(m){const v=pad(bytes(m)),h=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19],w=new Int32Array(64);
    for(let o=0;o<v.byteLength;o+=64){for(let i=0;i<16;i++)w[i]=v.getInt32(o+i*4);for(let i=16;i<64;i++){const a=w[i-15],b=w[i-2];w[i]=(rr(b,17)^rr(b,19)^(b>>>10))+w[i-7]+(rr(a,7)^rr(a,18)^(a>>>3))+w[i-16]|0}
      let[a,b,c,d,e,f,g,q]=h;for(let i=0;i<64;i++){const t1=q+(rr(e,6)^rr(e,11)^rr(e,25))+((e&f)^(~e&g))+K[i]+w[i]|0,t2=(rr(a,2)^rr(a,13)^rr(a,22))+((a&b)^(a&c)^(b&c))|0;q=g;g=f;f=e;e=d+t1|0;d=c;c=b;b=a;a=t1+t2|0}
      [a,b,c,d,e,f,g,q].forEach((x,i)=>h[i]=h[i]+x|0)}const out=new DataView(new ArrayBuffer(32));h.forEach((x,i)=>out.setInt32(i*4,x));return new Uint8Array(out.buffer)}
  function sha1(m){const v=pad(bytes(m)),h=[0x67452301,0xefcdab89,0x98badcfe,0x10325476,0xc3d2e1f0],w=new Int32Array(80);
    for(let o=0;o<v.byteLength;o+=64){for(let i=0;i<16;i++)w[i]=v.getInt32(o+i*4);for(let i=16;i<80;i++)w[i]=rl(w[i-3]^w[i-8]^w[i-14]^w[i-16],1);let[a,b,c,d,e]=h;
      for(let i=0;i<80;i++){const f=i<20?(b&c)|(~b&d):i<40?b^c^d:i<60?(b&c)|(b&d)|(c&d):b^c^d,k=i<20?0x5a827999:i<40?0x6ed9eba1:i<60?0x8f1bbcdc:0xca62c1d6,t=rl(a,5)+f+e+k+w[i]|0;e=d;d=c;c=rl(b,30);b=a;a=t}[a,b,c,d,e].forEach((x,i)=>h[i]=h[i]+x|0)}
    const out=new DataView(new ArrayBuffer(20));h.forEach((x,i)=>out.setInt32(i*4,x));return new Uint8Array(out.buffer)}
  function hmac(H,key,msg){let k=bytes(key);if(k.length>64)k=H(k);const i=new Uint8Array(64).fill(0x36),o=new Uint8Array(64).fill(0x5c);k.forEach((x,n)=>{i[n]^=x;o[n]^=x});const j=(a,b)=>{const r=new Uint8Array(a.length+b.length);r.set(a);r.set(b,a.length);return r};return H(j(o,H(j(i,bytes(msg)))))}
  const bits=h=>[...h].flatMap(x=>[7,6,5,4,3,2,1,0].map(i=>x>>i&1)),differ=(a,b)=>bits(a).map((x,i)=>x!==bits(b)[i]);
  // ---------- one-time codes: HOTP (RFC 4226) and TOTP (RFC 6238) ----------
  const B32='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const b32=b=>{let s='',v=0,n=0;for(const x of b){v=(v<<8)|x;n+=8;while(n>=5){s+=B32[(v>>>(n-5))&31];n-=5}v&=(1<<n)-1}if(n)s+=B32[(v<<(5-n))&31];return s};
  const unb32=s=>{const o=[];let v=0,n=0;for(const c of s.toUpperCase().replace(/[^A-Z2-7]/g,'')){v=(v<<5)|B32.indexOf(c);n+=5;if(n>=8){o.push((v>>>(n-8))&255);n-=8}v&=(1<<n)-1}return new Uint8Array(o)};
  function hotp(key,counter,digits=6){const m=new DataView(new ArrayBuffer(8));m.setUint32(0,Math.floor(counter/4294967296));m.setUint32(4,counter>>>0);const h=hmac(sha1,key,new Uint8Array(m.buffer)),o=h[19]&15,n=((h[o]&127)<<24)|(h[o+1]<<16)|(h[o+2]<<8)|h[o+3];return String(n%10**digits).padStart(digits,'0')}
  const totp=(key,sec,digits=6,step=30)=>hotp(key,Math.floor(sec/step),digits);
  // ---------- reading a web address (nothing is opened) ----------
  const SUF=new Set('co.zm com.zm org.zm net.zm gov.zm ac.zm sch.zm edu.zm mil.zm info.zm biz.zm co.uk org.uk ac.uk gov.uk co.za org.za ac.za gov.za co.ke or.ke ac.ke go.ke co.tz go.tz ac.tz co.zw org.zw ac.zw gov.zw co.bw co.mz com.ng gov.ng edu.ng com.gh gov.gh com.na com.au com.br co.in co.jp com.cn'.split(' ')),SHORT=new Set('bit.ly tinyurl.com t.co cutt.ly is.gd goo.gl rb.gy ow.ly buff.ly shorturl.at tiny.cc'.split(' '));
  const regOf=h=>{const l=h.split('.');if(l.length<2)return h;const two=l.slice(-2).join('.');return l.slice(SUF.has(two)?-3:-2).join('.')};
  const plain=s=>s.toLowerCase().replace(/rn/g,'m').replace(/vv/g,'w').replace(/0/g,'o').replace(/[1!|]/g,'l').replace(/3/g,'e').replace(/5/g,'s').replace(/[^a-z]/g,'');
  function link(url,expect=''){const s=String(url||'').trim(),m=/^(?:([a-z][a-z0-9+.-]*):\/\/)?(?:([^\/?#@]*)@)?(\[[^\]]+\]|[^\/?#:@\s]+)(?::(\d+))?([\/?#]\S*)?$/i.exec(s);if(!m||!/[.\]]/.test(m[3]))return{ok:false,msg:'That does not look like a web address. Try one like https://www.nazon.example/quote'};
    const scheme=(m[1]||'').toLowerCase(),user=m[2],host=m[3].toLowerCase().replace(/\.$/,''),port=m[4]||'',path=m[5]||'',ip=/^\d{1,3}(\.\d{1,3}){3}$/.test(host)||host[0]==='[',reg=ip?host:regOf(host),sub=ip||host===reg?'':host.slice(0,-reg.length-1),w=[],add=(lv,t)=>w.push({lv,t});
    if(scheme&&!/^https?$/.test(scheme))add(2,`"${scheme}:" is not a web page. Do not open it.`);
    if(user!=null)add(2,`Everything before the @ sign is ignored by the browser. The real site is ${reg}.`);
    if(ip)add(2,'A number instead of a name. Real companies use their name.');
    if(/[^\x00-\x7f]/.test(host)||/(^|\.)xn--/.test(host))add(2,'It uses letters from another alphabet that can look the same as ours.');
    if(SHORT.has(reg))add(1,'A short link hides where it really goes.');
    if(scheme==='http')add(1,'Not encrypted (http): others on the network can read what you type.');
    if(sub.split('.').filter(x=>x&&x!=='www').length>=3)add(1,'Many names in front. Only the last part decides whose site it is.');
    if(port&&!(port==='443'&&scheme==='https')&&!(port==='80'&&scheme==='http'))add(1,`An unusual port number (${port}).`);
    const e=String(expect||'').trim().toLowerCase().replace(/^https?:\/\//,'').replace(/\/.*$/,'').replace(/^www\./,'');let match=null;if(e&&e.includes('.')){const er=regOf(e);match=er===reg;if(!match){const b=er.split('.')[0],pb=plain(b);add(2,pb.length>2&&plain(user||'').includes(pb)||plain(host).includes(pb)?`It shows "${b}", but it belongs to ${reg}, not to ${er}.`:`It belongs to ${reg}, not to ${er}.`)}}
    const top=Math.max(0,...w.map(x=>x.lv));return{ok:true,scheme,user,host,sub,reg,port,path,ip,warns:w,match,verdict:top===2?'stop':top===1?'care':match?'match':'unknown'}}
  // ---------- password strength: the cheapest way to guess it, piece by piece ----------
  const COMMON='123456 password 123456789 12345678 12345 qwerty 1234567 111111 123123 abc123 1234 iloveyou password1 admin welcome monkey dragon letmein football sunshine princess master shadow superman michael jesus blessed love angel lovely zambia lusaka kitwe ndola chipolopolo money business secret computer internet samsung mother father mary john peter grace mercy joseph david hello freedom school family summer december january monday friday christmas kwacha nkana zesco power dynamos chalala livingstone copperbelt africa victory amen faith hope 000000 654321 121212 qwerty123 pass user test guest root office company nazon router camera change default'.split(' ');
  const RANK=new Map(COMMON.map((w,i)=>[w,i+1])),ROWS=['abcdefghijklmnopqrstuvwxyz','qwertyuiop','asdfghjkl','zxcvbnm','0123456789'],SEQ=ROWS.concat(ROWS.map(r=>[...r].reverse().join('')));
  const wordRank=typeof WORDS!=='undefined'?new Set(WORDS):new Set();
  function strength(pw){const n=pw.length,low=pw.toLowerCase(),leet=low.replace(/@|4/g,'a').replace(/0/g,'o').replace(/1|!/g,'i').replace(/3/g,'e').replace(/\$|5/g,'s').replace(/7/g,'t'),c=[...pw],set=(/[a-z]/.test(pw)?26:0)+(/[A-Z]/.test(pw)?26:0)+(/\d/.test(pw)?10:0)+(/[^A-Za-z0-9]/.test(pw)?33:0)||1;
    const best=Array(n+1).fill(Infinity),from=Array(n+1).fill(null);best[0]=0;const put=(i,j,g,k)=>{const v=best[i]+Math.log10(g);if(v<best[j]-1e-12){best[j]=v;from[j]={i,k}}};
    for(let i=0;i<n;i++){put(i,i+1,set,'random');if(/[ \-_.]/.test(pw[i]))put(i,i+1,pw.slice(0,i).includes(pw[i])?1:3,'space');
      for(let j=i+2;j<=Math.min(n,i+24);j++){const a=low.slice(i,j),b=leet.slice(i,j),caps=/[A-Z]/.test(pw.slice(i,j))?2:1;
        if(RANK.has(a))put(i,j,(RANK.get(a)+1)*caps,'common');else if(RANK.has(b))put(i,j,(RANK.get(b)+1)*caps*4,'common');
        if(a.length>2){if(wordRank.has(a))put(i,j,1296*caps,'word');else if(wordRank.has(b)&&/[a-z]/.test(a))put(i,j,1296*caps*4,'word')}
        if(/^(19[4-9]\d|20[0-3]\d)$/.test(a))put(i,j,100,'year');if(/^\d{6}(\d{2})?$/.test(a)){const d=+a.slice(0,2),mo=+a.slice(2,4);if(d>=1&&d<=31&&mo>=1&&mo<=12)put(i,j,36500,'date')}
        if(j-i>=3){if(SEQ.some(q=>q.includes(a)))put(i,j,10*(j-i),'pattern');if(/^(.)\1+$/.test(a))put(i,j,10*(j-i),'repeat')}}}
    const parts=[];for(let j=n;j>0;){const f=from[j],t=pw.slice(f.i,j),p=parts[0];if(p&&p.k==='random'&&f.k==='random')p.t=t+p.t;else parts.unshift({t,k:f.k});j=f.i}
    const lg=n?best[n]:0;return{lg,bits:lg/Math.log10(2),parts,len:n,common:RANK.has(low)||RANK.has(leet)}}
  // guesses per second: a website that slows down wrong tries; a stolen list hashed once with SHA-256; the same list hashed slowly
  const RATE={site:100/3600,fast:1e10,slow:1e4};
  const crack=(lg,r)=>Math.pow(10,lg)/2/r;
  function span(s){const f=(n,u)=>{const v=n<10?Math.round(n*10)/10:Math.round(n);return`${v.toLocaleString('en-GB')} ${u}${v===1?'':'s'}`};if(s<1)return'less than a second';if(s<60)return f(s,'second');if(s<3600)return f(s/60,'minute');if(s<86400)return f(s/3600,'hour');if(s<31557600)return f(s/86400,'day');const y=s/31557600;return y<1000?f(y,'year'):y<1e6?`${Math.round(y/1000).toLocaleString('en-GB')} thousand years`:y<1e9?`${Math.round(y/1e6).toLocaleString('en-GB')} million years`:'over a billion years'}
  function advice(pw){const s=strength(pw),r=[];r.push([pw.length>=15,`At least 15 characters (now ${pw.length}). 8 is allowed only with a second step.`],[!s.common&&pw.length>0,'Not on the list of common passwords'],[!!pw.length&&!s.parts.every(p=>['common','year','date','pattern','repeat','space'].includes(p.k)),'Not made only of common words, dates and patterns'],[s.bits>=50,'Hard to guess even if the website\'s list is stolen']);return{...s,checks:r}}
  const phrase=(n,rnd=a=>crypto.getRandomValues(a))=>{const o=[],lim=Math.floor(65536/WORDS.length)*WORDS.length;while(o.length<n){const v=rnd(new Uint16Array(1))[0];if(v<lim)o.push(WORDS[v%WORDS.length])}return o.join('-')};
  // ---------- firewall: rules are read from the top and the first match decides ----------
  const PORT={80:'Web (http)',443:'Secure web (https)',22:'Remote login (SSH)',23:'Old remote login (Telnet)',3306:'Database',3389:'Remote desktop'},SRC={any:'Anyone',office:'Office network',admin:'Administrator\'s laptop'};
  const CONN=[{who:'Customer in Ndola',ip:'198.51.100.24',port:443,want:true,what:'opens the shop website'},{who:'Unknown computer',ip:'203.0.113.9',port:22,want:false,what:'tries the remote login'},{who:'Customer\'s phone',ip:'203.0.113.80',port:80,want:true,what:'uses the old address and is sent to the secure one'},{who:'Unknown computer',ip:'198.51.100.77',port:3306,want:false,what:'tries to reach the database'},
    {who:'Office computer',ip:'192.168.10.21',port:443,want:true,what:'checks today\'s orders'},{who:'Administrator\'s laptop',ip:'192.168.10.5',port:22,want:true,what:'logs in to update the server'},{who:'Unknown computer',ip:'192.0.2.45',port:3389,want:false,what:'looks for remote desktop'},{who:'Office camera',ip:'192.168.10.60',port:3306,want:false,what:'should never need the database'},{who:'Unknown computer',ip:'192.0.2.200',port:23,want:false,what:'looks for an old Telnet login'},{who:'Office computer',ip:'192.168.10.33',port:22,want:false,what:'tries remote login, which only the administrator needs'}];
  const inSrc=(ip,s)=>s==='any'||s==='office'&&ip.startsWith('192.168.10.')||s==='admin'&&ip==='192.168.10.5',hitRule=(r,c)=>inSrc(c.ip,r.src)&&(r.port==='any'||+r.port===c.port);
  const decide=(rules,def,c)=>{const n=rules.findIndex(r=>hitRule(r,c));return n<0?{act:def,n:-1}:{act:rules[n].act,n}};
  const LV={any:0,office:1,admin:2},covers=(a,b)=>LV[a.src]<=LV[b.src]&&(a.port==='any'||String(a.port)===String(b.port));
  function grade(rules,def){const R=CONN.map(c=>({...c,...decide(rules,def,c)})),broken=R.filter(c=>c.want&&c.act==='deny'),open=R.filter(c=>!c.want&&c.act==='allow'),dead=rules.map((r,i)=>rules.slice(0,i).findIndex(q=>covers(q,r))).map((k,i)=>k<0?null:{i,by:k}).filter(Boolean);return{R,broken,open,dead,ok:!broken.length&&!open.length}}
  // ---------- login records ----------
  function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}
  const STAFF={mary:'192.168.10.21',john:'192.168.10.33',chanda:'192.168.10.34',peter:'192.168.10.40',ruth:'192.168.10.41'},CASES=['guess','spray','forgot','taken'];
  const KIND={guess:'One address is guessing the password of one account',spray:'One address is trying a few passwords on many accounts',forgot:'Nothing bad: a member of staff mistyped a password',taken:'Someone guessed the password and got in'};
  function makeLog(kind,seed=7){const r=rng(seed*7919+CASES.indexOf(kind)+1),L=[],T0=8*3600,add=(t,ev,user,ip,x='')=>L.push({t:Math.round(t),ev,user,ip,x}),bad=['203.0.113.50','198.51.100.140','192.0.2.66'][Math.floor(r()*3)],names=Object.keys(STAFF),st=T0+600+r()*900;
    names.forEach(u=>{const t=T0+r()*1500;add(t,'OK',u,STAFF[u]);for(let i=0;i<3;i++)add(t+60+r()*1400,'VIEW',u,STAFF[u],['orders','stock','customers','prices'][Math.floor(r()*4)])});
    const who=names[Math.floor(r()*names.length)];let ans={kind,ip:bad,user:null};
    if(kind==='guess'){const n=34+Math.floor(r()*10);for(let i=0;i<n;i++)add(st+i*(4+r()*2),'FAILED','admin',bad)}
    if(kind==='spray'){['mary','john','chanda','peter','ruth','admin','sales','info','accounts','stores','manager','office'].forEach((u,i)=>{add(st+i*37+r()*9,'FAILED',u,bad);add(st+i*37+12+r()*9,'FAILED',u,bad)})}
    if(kind==='forgot'){const ip=STAFF[who];for(let i=0;i<3;i++)add(st+i*14+r()*4,'FAILED',who,ip);add(st+52,'OK',who,ip);ans={kind,ip:null,user:null}}
    if(kind==='taken'){const n=26+Math.floor(r()*8);for(let i=0;i<n;i++)add(st+i*(5+r()*2),'FAILED',who,bad);const t=st+n*7+6;add(t,'OK',who,bad);add(t+20,'VIEW',who,bad,'customers');add(t+45,'EXPORT',who,bad,'customers, 412 rows');ans.user=who}
    L.sort((a,b)=>a.t-b.t);const by={};L.forEach(l=>{const b=by[l.ip]=by[l.ip]||{ip:l.ip,fail:0,ok:0,users:new Set()};if(l.ev==='FAILED'){b.fail++;b.users.add(l.user)}if(l.ev==='OK'){b.ok++;b.users.add(l.user)}});
    return{L,ans,by:Object.values(by).sort((a,b)=>b.fail-a.fail),t0:T0}}
  const clock=t=>[t/3600,t/60%60,t%60].map(x=>String(Math.floor(x)).padStart(2,'0')).join(':');
  // ---------- how a database and a browser read what a visitor typed ----------
  const ORDERS={'Mary Phiri':'Packed, ready to collect','John Banda':'On the road','Ruth O\'Brien':'Waiting for payment','Peter D\'Almeida':'Delivered'};
  function query(name,safe){const A="SELECT status FROM orders WHERE name = ";if(safe)return{segs:[{t:A+'?',k:'cmd'}],data:name,changed:false,row:ORDERS[name]??null};
    const s=A+"'"+name+"'",a=A.length+1,b=a+name.length,segs=[];let q=false;for(let i=0;i<s.length;i++){const typed=i>=a&&i<b;let k;if(s[i]==="'"){if(q&&s[i+1]==="'"){segs.push({t:"''",k:'data',typed});i++;continue}k='cmd';q=!q}else k=q?'data':'cmd';const p=segs[segs.length-1];if(p&&p.k===k&&p.typed===typed)p.t+=s[i];else segs.push({t:s[i],k,typed})}
    const changed=q||segs.some(x=>x.typed&&x.k==='cmd');return{segs,changed,row:changed?null:ORDERS[name]??null}}
  function page(text,safe){if(safe)return{segs:[{t:text,k:'data'}],changed:false};const segs=[],re=/<\/?[a-z][^<>]*>?/gi;let i=0,m;while((m=re.exec(text))){if(m.index>i)segs.push({t:text.slice(i,m.index),k:'data'});segs.push({t:m[0],k:'cmd'});i=m.index+m[0].length}if(i<text.length)segs.push({t:text.slice(i),k:'data'});return{segs,changed:segs.some(x=>x.k==='cmd')}}
  // ---------- the office: what is set, what it is worth, and what a bad week does to it ----------
  // each choice: [text, points out of the weight (0 to 1)]
  const OFFICE=[
    {id:'r1',dev:'router',w:6,q:'Administrator password',o:[['The one printed on the box',0],['A new long one, kept in a password manager',1]],why:'Lists of factory passwords are public. Change it the day you install the router.'},
    {id:'r2',dev:'router',w:8,q:'Wi-Fi protection',o:[['Open, no password',0],['WEP (very old)',0],['WPA2 with a long password',.8],['WPA3, or WPA2/WPA3 together',1]],why:'WEP can be broken in minutes. Use WPA2 or WPA3 with a long password.'},
    {id:'r3',dev:'router',w:6,q:'Settings page',o:[['Can be opened from the internet',0],['Only from inside the office',1]],why:'Nobody outside needs the settings page, so nobody outside should reach it.'},
    {id:'r4',dev:'router',w:4,q:'Router software (firmware)',o:[['Never updated',0],['Updated, automatic updates on',1]],why:'Updates close holes that are already known to everyone.'},
    {id:'r5',dev:'router',w:5,q:'Visitors',o:[['Join the office Wi-Fi',0],['Have their own guest Wi-Fi',1]],why:'A guest network keeps a visitor\'s infected laptop away from yours.'},
    {id:'c1',dev:'camera',w:6,q:'Camera system password',o:[['The factory one',0],['A new long one',1]],why:'Cameras with factory passwords are found and watched by strangers.'},
    {id:'c2',dev:'camera',w:6,q:'Watching from home',o:[['A port opened straight to the internet',0],['Through a VPN or the maker\'s secure app',1]],why:'An open port lets everyone knock. A VPN lets in only you.'},
    {id:'c3',dev:'camera',w:3,q:'Network for the cameras',o:[['Same network as the computers',0],['Their own separate network',1]],why:'If a camera is taken over, it should not be able to reach the computers.'},
    {id:'p1',dev:'pc',w:7,q:'Updates',o:[['Switched off',0],['Automatic',1]],why:'Most break-ins use holes that already have a fix.'},
    {id:'p2',dev:'pc',w:5,q:'Everyday account',o:[['Administrator',0],['Standard user',1]],why:'A bad program gets only the rights of the person who opens it.'},
    {id:'p3',dev:'pc',w:4,q:'Screen lock',o:[['Never locks',0],['Locks after 5 minutes',1]],why:'An open screen is an open door for anyone who walks past.'},
    {id:'p4',dev:'pc',w:5,q:'Disk encryption',o:[['Off',0],['On',1]],why:'A thief gets the metal box, not your customers\' details.'},
    {id:'p5',dev:'pc',w:4,q:'Where the password is kept',o:[['On a note stuck to the screen',0],['In a password manager',1]],why:'Every visitor and every photo of the office can read the note.'},
    {id:'m1',dev:'phone',w:5,q:'Phone lock',o:[['None',0],['PIN and fingerprint',1]],why:'The phone holds your email, WhatsApp and mobile money.'},
    {id:'m2',dev:'phone',w:4,q:'Installing apps',o:[['From links in messages',0],['Only from the official store',1]],why:'Fake apps can read your messages, and with them your codes.'},
    {id:'b1',dev:'backup',w:10,q:'Copies of the files',o:[['None',0],['One drive that is always plugged in',.4],['Three copies, two kinds of storage, one kept elsewhere',1]],why:'A drive that is always plugged in gets locked or stolen together with the computer.'},
    {id:'b2',dev:'backup',w:4,q:'Testing the copies',o:[['Never tried',0],['One file restored every month',1]],why:'A copy you have never opened is only a hope.'},
    {id:'k1',dev:'cabinet',w:3,q:'Cabinet door',o:[['Left open',0],['Locked, key signed for',1]],why:'Anyone who can touch the equipment can reset it.'},
    {id:'h1',dev:'people',w:5,q:'A message asks to change payment details',o:[['We pay as the email says',0],['We phone a number we already had',1]],why:'Fake payment emails are among the most expensive crimes against businesses.'}];
  const DEVS={router:'Wi-Fi router',camera:'Security cameras',pc:'Office computer',phone:'Office phone',backup:'Backup drive',cabinet:'Equipment cabinet',people:'Notice board'};
  const start=()=>Object.fromEntries(OFFICE.map(i=>[i.id,0])),best=()=>Object.fromEntries(OFFICE.map(i=>[i.id,i.o.length-1])),val=(s,id)=>{const i=OFFICE.find(x=>x.id===id);return i.o[s[id]||0][1]};
  const score=s=>Math.round(OFFICE.reduce((a,i)=>a+i.w*val(s,i.id),0)/OFFICE.reduce((a,i)=>a+i.w,0)*100),dev=(s,d)=>{const I=OFFICE.filter(i=>i.dev===d),v=I.reduce((a,i)=>a+val(s,i.id),0)/I.length;return v>=.99?2:v>0?1:0};
  function week(s){const v=k=>val(s,k),g=k=>v(k)>=.8,E=[];const add=(day,t,r,why)=>E.push({day,t,r,why}); // r: 2 stopped, 1 limited, 0 hit
    add('Monday','A stranger in the street tries your Wi-Fi.',g('r2')?2:0,g('r2')?'The Wi-Fi password is long and the protection is modern.':'They are on your network in minutes.');
    add('Tuesday','Someone on the internet looks for router settings pages.',g('r3')?2:g('r1')?1:0,g('r3')?'Your settings page cannot be opened from outside.':g('r1')?'They find the page but not the password. Close the page too.':'The factory password works. They control your router.');
    add('Wednesday','An email says your supplier has a new bank account.',g('h1')?2:0,g('h1')?'You phoned the number you already had. The supplier knew nothing about it.':'You paid K48,600 to a thief.');
    add('Thursday','A visitor joins the Wi-Fi with an infected laptop.',g('r5')?2:g('p1')?1:0,g('r5')?'The guest network cannot see your computers.':g('p1')?'It reached your computer, but the hole was already closed by an update.':'It spread to your computer through an old hole.');
    add('Friday','A website that lists open cameras scans your address.',g('c2')?2:g('c1')?1:0,g('c2')?'There is no open port to find.':g('c1')?'They found the login page but not the password. Use a VPN.':'Strangers are watching your office.');
    add('Saturday','A thief breaks in and takes the computer.',g('p4')&&v('b1')===1?1:0,g('p4')&&v('b1')===1?'You lost a machine, not your data: the disk is encrypted and a copy is kept elsewhere.':g('p4')?'The disk is encrypted, but your only copy of the files is gone.':'The thief can read every customer record.');
    const inn=g('p2')&&g('p1'),bk=v('b1')===1;add('Sunday','A bad attachment is opened and tries to lock every file.',inn?(bk?2:1):bk?1:0,inn?(bk?'It had no rights to do much, and you have good copies.':'It had no rights to do much this time. Next time you will want a separate copy.'):bk?(g('b2')?'Files were locked, but you restored them the same day.':'Files were locked. You have a copy, but nobody has ever tried to restore it.'):'All files are locked and there is no safe copy.');
    return E}
  return{bytes,hex,sha256,sha1,hmac,bits,differ,b32,unb32,hotp,totp,link,regOf,strength,advice,crack,span,RATE,phrase,PORT,SRC,CONN,decide,grade,makeLog,CASES,KIND,clock,query,page,ORDERS,OFFICE,DEVS,start,best,score,dev,week,val}})();
if(typeof module!=='undefined')module.exports={SEC};
