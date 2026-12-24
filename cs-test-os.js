const OS=require('./cs-engine-os.js'),SHELL=require('./cs-engine-shell.js');
let pass=0,fail=0;const eq=(a,b,m)=>{const ok=JSON.stringify(a)===JSON.stringify(b);ok?pass++:fail++;if(!ok)console.log('FAIL',m,'got',JSON.stringify(a),'want',JSON.stringify(b))};const r2=x=>Math.round(x*100)/100;
// Silberschatz: FCFS P1 24, P2 3, P3 3 -> avg wait 17; RR q=4 -> avg wait 5.66
const P=[{id:'P1',arr:0,burst:24},{id:'P2',arr:0,burst:3},{id:'P3',arr:0,burst:3}];
eq(OS.schedule(P,'FCFS').avg.wait,17,'FCFS 17');eq(r2(OS.schedule(P,'RR',4).avg.wait),5.67,'RR q4 5.66');
eq(OS.schedule(P,'RR',4).gantt.map(g=>g.id+':'+g.start+'-'+g.end),['P1:0-4','P2:4-7','P3:7-10','P1:10-30'],'RR gantt (P1 runs on)');
// SJF: 6,8,7,3 all at 0 -> avg wait 7
eq(OS.schedule([{id:'P1',arr:0,burst:6},{id:'P2',arr:0,burst:8},{id:'P3',arr:0,burst:7},{id:'P4',arr:0,burst:3}],'SJF').avg.wait,7,'SJF 7');
// SRTF: arr 0,1,2,3 bursts 8,4,9,5 -> avg wait 6.5
const S=OS.schedule([{id:'P1',arr:0,burst:8},{id:'P2',arr:1,burst:4},{id:'P3',arr:2,burst:9},{id:'P4',arr:3,burst:5}],'SRTF');eq(S.avg.wait,6.5,'SRTF 6.5');eq(S.gantt.map(g=>g.id),['P1','P2','P4','P1','P3'],'SRTF order');
// Priority: bursts 10,1,2,1,5 pri 3,1,4,5,2 -> avg wait 8.2
eq(OS.schedule([{id:'P1',arr:0,burst:10,pri:3},{id:'P2',arr:0,burst:1,pri:1},{id:'P3',arr:0,burst:2,pri:4},{id:'P4',arr:0,burst:1,pri:5},{id:'P5',arr:0,burst:5,pri:2}],'PRI').avg.wait,8.2,'priority 8.2');
// idle gap
const G=OS.schedule([{id:'A',arr:0,burst:2},{id:'B',arr:5,burst:1}],'FCFS');eq(G.gantt.map(g=>g.id),['A','idle','B'],'idle');eq(r2(G.util),0.5,'util');
// memory allocation: holes 100,500,200,300,600; requests 212,417,112,426 (Silberschatz)
const mk=()=>{const st=OS.memInit(1700);let at=0;['h1',100,'x1',50,'h2',500,'x2',50,'h3',200,'x3',50,'h4',300,'x4',50,'h5',600].forEach((v,i,a)=>{});
  // build blocks directly: holes separated by used blocks
  st.blocks=[];[[100,null],[50,'OS1'],[500,null],[50,'OS2'],[200,null],[50,'OS3'],[300,null],[50,'OS4'],[600,null]].forEach(([s,p])=>{st.blocks.push({start:at,size:s,pid:p});at+=s});st.M=at;return st};
const where=(st,p)=>st.blocks.find(b=>b.pid===p).start;
let m=mk();['212','417','112','426'].forEach((s,i)=>OS.alloc(m,'P'+(i+1),+s,'first'));eq([where(m,'P1'),where(m,'P2'),where(m,'P3')],[150,1300,362],'first fit');eq(m.blocks.some(b=>b.pid==='P4'),false,'first fit P4 fails');
m=mk();['212','417','112','426'].forEach((s,i)=>OS.alloc(m,'P'+(i+1),+s,'best'));eq([where(m,'P1'),where(m,'P2'),where(m,'P3'),where(m,'P4')],[950,150,700,1300],'best fit all placed');
m=mk();['212','417','112','426'].forEach((s,i)=>OS.alloc(m,'P'+(i+1),+s,'worst'));eq(m.blocks.some(b=>b.pid==='P4'),false,'worst fit P4 fails');
m=OS.memInit(100);OS.alloc(m,'A',30,'first');OS.alloc(m,'B',30,'first');OS.free(m,'A');let r=OS.alloc(m,'C',50,'first');eq(r.ok,false,'ext frag');eq(/fragmentation/.test(r.msg),true,'frag msg');OS.compact(m);eq(OS.alloc(m,'C',50,'first').ok,true,'after compaction');
// translation
eq(OS.translate(5000,4096,[3,7]).phys,7*4096+904,'translate');eq(OS.translate(9000,4096,[3,7]).fault,'segfault','segfault');eq(OS.translate(100,4096,[null]).fault,'page','page fault');
// page replacement Silberschatz ref string, 3 frames: FIFO 15, OPT 9, LRU 12
const R=[7,0,1,2,0,3,0,4,2,3,0,3,2,1,2,0,1,7,0,1];eq(OS.pageReplace(R,3,'FIFO').faults,15,'FIFO 15');eq(OS.pageReplace(R,3,'OPT').faults,9,'OPT 9');eq(OS.pageReplace(R,3,'LRU').faults,12,'LRU 12');
const B=[1,2,3,4,1,2,5,1,2,3,4,5];eq([OS.pageReplace(B,3,'FIFO').faults,OS.pageReplace(B,4,'FIFO').faults],[9,10],'Belady');
// Banker's (Silberschatz)
const avail=[3,3,2],max=[[7,5,3],[3,2,2],[9,0,2],[2,2,2],[4,3,3]],alloc=[[0,1,0],[2,0,0],[3,0,2],[2,1,1],[0,0,2]];
const bk=OS.bankers(avail,max,alloc);eq([bk.safe,bk.seq],[true,[1,3,4,0,2]],'bankers safe seq');
eq(OS.request(avail,max,alloc,1,[1,0,2]).granted,true,'P1 request granted');eq(OS.request([2,3,0],max,[[0,1,0],[3,0,2],[3,0,2],[2,1,1],[0,0,2]],4,[3,3,0]).granted,false,'P4 3,3,0 refused (not available)');
eq(OS.request([2,3,0],max,[[0,1,0],[3,0,2],[3,0,2],[2,1,1],[0,0,2]],0,[0,2,0]).granted,false,'P0 0,2,0 refused unsafe');
// race
const bad=OS.raceRun(1,['A','B','A','B','A','B'],false);eq(bad.shared,1,'lost update');const good=OS.raceRun(1,['A','B','A','B','A','B','A','B','A','B','B','B','B','B','B'],true);eq(good.shared,2,'mutex correct');
let worst=10;for(let s=1;s<40;s++){const x=OS.raceRandom(5,false,s);if(x.doneA===5&&x.doneB===5)worst=Math.min(worst,x.shared)}eq(worst<10,true,'random interleaving loses updates');
let allok=true;for(let s=1;s<40;s++){const x=OS.raceRandom(5,true,s);if(x.doneA===5&&x.doneB===5&&x.shared!==10)allok=false}eq(allok,true,'lock always 10');
// shell
const sh=SHELL.create();const o=c=>sh.run(c).out;
eq(o('pwd'),'/home/nazon','pwd');eq(o('ls'),'projects/  readme.txt  scripts/','ls');eq(o('cd projects && pwd'),'/home/nazon/projects','cd &&');
eq(o('grep -i check notes.txt'),'Check earth bonding at the DB\ncheck RCD trip time','grep -i');eq(o('cat loads.csv | grep -v appliance | wc -l'),'5','pipe wc');
eq(o('cat loads.csv | tail -n 5 | sort -t, | head -n 1'),'fridge,150','sort head');o('echo "hello world" > a.txt');o('echo again >> a.txt');eq(o('cat a.txt'),'hello world\nagain','redirect');
eq(o('cat /etc/shadow'),'\u0001cat: /etc/shadow: Permission denied','perm denied');eq(o('ls /root'),"ls: cannot open directory '/root': Permission denied",'ls root');
eq(o('cd /root'),'\u0001cd: /root: Permission denied','cd root');eq(o('echo hi > /etc/x'),'\u0001bash: /etc/x: Permission denied','write etc');
o('chmod 600 a.txt');eq(o('ls -l a.txt').slice(0,10),'-rw-------','chmod octal');o('chmod u+x a.txt');eq(o('ls -l a.txt').slice(0,10),'-rwx------','chmod u+x');o('chmod go+r a.txt');eq(o('ls -l a.txt').slice(0,10),'-rwxr--r--','chmod go+r');
eq(o('mkdir -p x/y/z && ls x/y'),'z/','mkdir -p');eq(o('rmdir x'),'\u0001rmdir: x: Directory not empty','rmdir nonempty');eq(o('rm x'),'\u0001rm: cannot remove \'x\': Is a directory (use rm -r)','rm dir');o('rm -r x');eq(o('ls x'),"ls: cannot access 'x': No such file or directory",'rm -r');
eq(o('ls *.txt'),'a.txt  notes.txt','glob');o('cp notes.txt n2.txt');eq(o('wc -l n2.txt'),'4 n2.txt','cp');o('mv n2.txt ../n3.txt');eq(o('ls ../n3.txt'),'../n3.txt','mv');
eq(o('echo $USER in $HOME'),'nazon in /home/nazon','vars');eq(o("echo '$USER'"),'$USER','single quotes no expand');
eq(/\[1\] \d+/.test(o('sleep 30 &')),true,'bg job');eq(/sleep 30/.test(o('ps')),true,'ps shows sleep');const pid=o('jobs').match(/PID (\d+)/)[1];eq(/Terminated/.test(o('kill '+pid)),true,'kill');eq(/Operation not permitted/.test(o('kill 1')),true,'kill init denied');
eq(o('foo'),'\u0001foo: command not found. Type help for the list.','not found');eq(o('find ~ -name "*.csv"'),'/home/nazon/projects/loads.csv','find');
eq(o('false_cmd && echo no'),'\u0001false_cmd: command not found. Type help for the list.','&& stops');eq(o('cd ~/scripts; ./backup.sh').includes('Permission denied'),true,'script not exec');
const sh2=SHELL.create(sh.save());eq(sh2.run('cat ~/projects/a.txt').out,'hello world\nagain','persist');
console.log(`${pass} passed, ${fail} failed`);process.exit(fail?1:0);
