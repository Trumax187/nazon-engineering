// Engineering Lab and Wiring Studio as apps: the file lists of the workers, the manifests and their pictures. Run after a build: node nz-app-test.js
const fs=require('fs'),c=require('crypto'),path=require('path'),rd=f=>fs.readFileSync(path.join(__dirname,f));let n=0,bad=0;const ok=(x,t)=>{n++;if(!x){bad++;console.log('  FAILED:',t)}};
const size=f=>{const b=rd(f);if(b[0]===0x89)return b.readUInt32BE(16)+'x'+b.readUInt32BE(20);for(let i=2;i<b.length;){const m=b[i+1],l=b.readUInt16BE(i+2);if(m>=0xc0&&m<=0xc3)return b.readUInt16BE(i+7)+'x'+b.readUInt16BE(i+5);i+=2+l}};
const between=(s,a,b)=>s.slice(s.indexOf(a)+a.length,s.indexOf(b)).trim(),code=String(rd('nz-app-code.js')).trim(),css=String(rd('nz-app-style.css')).trim();
for(const[k,home]of[['lab','lab.html'],['ws','wiring-studio.html']]){
  const w=String(rd(k+'-app-worker.js')),page=String(rd(home)),m=/^const FILES=(\{.*\}),ID='(\w+)',HOME='([\w.-]+)';$/m.exec(w),F=JSON.parse(m[1]);ok(m[2]===k&&m[3]===home,home+': the worker belongs to this page');ok(Object.keys(F).join()===`${home},${k}-icon-192.png`,home+': the list of files');
  for(const[f,[h,s]]of Object.entries(F)){const b=rd(f);ok(c.createHash('sha256').update(b).digest('hex').slice(0,16)===h&&b.length===s,`${f} has changed since the build: run python3 nz-app-build.py`)}
  ok(between(page,'/*NZAPPJS*/','/*/NZAPPJS*/').endsWith(code),home+': nz-app-code.js has changed since the build');ok(between(page,'/*NZAPPCSS*/','/*/NZAPPCSS*/')===css,home+': nz-app-style.css has changed since the build');
  const M=JSON.parse(rd(k+'-app-manifest.webmanifest'));for(const i of[...M.icons,...M.screenshots])ok(size(i.src)===i.sizes,`${i.src}: ${size(i.src)}, the manifest says ${i.sizes}`);
  ok(M.icons.some(i=>i.purpose==='maskable')&&M.icons.some(i=>i.sizes==='192x192')&&M.icons.some(i=>i.sizes==='512x512'),home+': the three icons that a phone needs');ok([M.start_url,M.scope,M.id].every(u=>u==='./'+home)&&M.short_name.length<=12,home+': start, scope and a name that fits under an icon');
  for(const s of M.shortcuts){const h=s.url.split('#')[1];ok(s.url.startsWith(M.scope)&&(page.includes(`data-tab="${h}"`)||page.includes(`data-d="${h}"`)||page.includes(`['${h}',`)),`${home}: the shortcut ${s.name} leads to a part of the page`)}
  for(const t of[`rel="manifest" href="${k}-app-manifest.webmanifest"`,`rel="apple-touch-icon" href="${k}-icon-apple.png"`,'name="theme-color"'])ok(page.split('<body')[0].includes(t),`${home}: in the head of the page: ${t}`);ok(size(k+'-icon-apple.png')==='180x180',k+': the icon for the iPhone');
  // everything that the page asks from other addresses is one of the hosts that the worker keeps
  for(const u of page.matchAll(/(?:src|href)="https:\/\/([^/"]+)[^"]*"/g))ok(/^(fonts\.googleapis\.com|fonts\.gstatic\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|trumax187\.github\.io)$/.test(u[1]),`${home}: ${u[1]} is not kept for work without internet`)}
console.log(`${n} checks, ${bad} failed`);process.exit(bad?1:0);
