const NUM=require('../src/sims/numbers.js'),LOGIC=require('../src/sims/logic.js'),CPU=require('../src/sims/cpu.js'),NET=require('../src/sims/net.js');
let pass=0,fail=0;const eq=(a,b,m)=>{const ok=JSON.stringify(a)===JSON.stringify(b);ok?pass++:fail++;if(!ok)console.log('FAIL',m,'got',JSON.stringify(a),'want',JSON.stringify(b))};
const th=(f,m)=>{try{f();fail++;console.log('FAIL (no error)',m)}catch(e){pass++}};
// numbers: known conversions
eq(NUM.fmt(NUM.parse('255',10),2),'11111111','255->bin');eq(NUM.fmt(NUM.parse('FF',16),10),'255','FF');eq(NUM.fmt(NUM.parse('777',8),10),'511','777o');
eq(NUM.fmt(NUM.parse('1010',2),16),'A','1010');eq(NUM.fmt(156n,16),'9C','156');eq(NUM.fmt(NUM.parse('0x1F4',16),10),'500','0x1F4');
eq(NUM.divSteps(13,2).map(s=>s.r).reverse().join(''),'1101','div steps 13');
th(()=>NUM.parse('102',2),'bad binary digit');th(()=>NUM.parse('G',16),'bad hex');
eq(NUM.toTwos(-5,8),'11111011','-5 twos');eq(NUM.toTwos(-128,8),'10000000','-128');eq(NUM.fromTwos('11111011').toString(),'-5','from twos');th(()=>NUM.toTwos(128,8),'128 out of 8-bit');
let r=NUM.add('01111111','00000001',8);eq([r.R,r.V,r.C],['10000000',true,false],'127+1 overflow');
r=NUM.add('11111111','00000001',8);eq([r.R,r.C,r.Z,r.V],['00000000',true,true,false],'255+1 carry');
r=NUM.add('00000101','00000011',8,true);eq([r.R,r.sr.toString()],['00000010','2'],'5-3');
r=NUM.add('00000011','00000101',8,true);eq([r.R,r.sr.toString()],['11111110','-2'],'3-5');
let f=NUM.float32(-6.25);eq([f.sign,f.exp,f.hex],[1,129,'C0C80000'],'-6.25 float');f=NUM.float32(0.1);eq(f.hex,'3DCCCCCD','0.1 float');
eq(NUM.textCodes('A')[0].bin,'01000001','A ascii');eq(NUM.textCodes('é')[0].utf8,'C3 A9','utf8 é');
// logic
let t=LOGIC.exprTable("A·B + A·B'");eq(t.mins,[2,3],'mins');eq(LOGIC.simplify(t.vars,t.mins).expr,'A','A·B+A·B\'=A');
t=LOGIC.exprTable("A'B'C + A'BC + AB'C + ABC");eq(LOGIC.simplify(t.vars,t.mins).expr,'C','sum to C');
t=LOGIC.exprTable('A ^ B');eq(t.mins,[1,2],'xor');t=LOGIC.exprTable("(A+B)'");eq(t.mins,[0],'nor');
eq(LOGIC.equivalent("(A·B)'","A'+B'").same,true,'De Morgan');eq(LOGIC.equivalent('A+B','A·B').same,false,'not equiv');
t=LOGIC.exprTable("A'B'C'D' + A'B'CD' + AB'C'D' + AB'CD'");eq(LOGIC.simplify(t.vars,t.mins).expr,"B'·D'",'corners K-map');
t=LOGIC.exprTable("A B + A' C + B C");eq(LOGIC.simplify(t.vars,t.mins).expr.split(' + ').sort(),["A'·C","A·B"],'consensus');
th(()=>LOGIC.parse('A + (B'),'unclosed');th(()=>LOGIC.parse('A $ B'),'bad char');
// circuit: half adder
const ha={nodes:[{id:1,type:'IN',label:'A',ins:[]},{id:2,type:'IN',label:'B',ins:[]},{id:3,type:'XOR',ins:[1,2]},{id:4,type:'AND',ins:[1,2]},{id:5,type:'OUT',label:'S',ins:[3]},{id:6,type:'OUT',label:'C',ins:[4]}]};
let ct=LOGIC.circuitTable(ha);eq(ct.rows.map(r=>r.o.join('')),['00','10','10','01'],'half adder');
th(()=>LOGIC.evaluate({nodes:[{id:1,type:'NOT',ins:[2]},{id:2,type:'NOT',ins:[1]}]},{}),'loop');
// cpu: samples and known results
const runS=k=>{const a=CPU.assemble(CPU.SAMPLES[k].src);if(!a.ok)throw new Error(a.errors);const s=CPU.reset(a.mem);CPU.run(s);return s};
eq(runS('add').out,[12],'add');eq(runS('count').out,[5,4,3,2,1],'count');eq(runS('mul').out,[42],'mul');eq(runS('max').out,[41],'max');
let s=runS('over');eq([s.out[0],s.C],[44,1],'overflow');
eq(CPU.assemble('LDA').ok,false,'missing operand');eq(CPU.assemble('FOO 3').ok,false,'unknown op');eq(CPU.assemble('JMP NOWHERE').ok,false,'unknown label');
s=CPU.reset(CPU.assemble('LOOP: JMP LOOP').mem);CPU.run(s,100);eq(!!s.err,true,'endless loop caught');
s=CPU.reset(CPU.assemble('LDI 3\nOUT\nHLT').mem);const st=CPU.plan(s);eq(st.map(x=>x.phase),['fetch','fetch','fetch','fetch','fetch','decode','execute'],'LDI micro steps');
// net
eq(NET.subnet('192.168.1.130',26).net,'192.168.1.128','/26 net');eq(NET.subnet('192.168.1.130',26).bc,'192.168.1.191','/26 bc');eq(NET.subnet('192.168.1.130',26).hosts,62,'/26 hosts');
eq(NET.subnet('10.20.30.40',8).mask,'255.0.0.0','/8 mask');eq(NET.subnet('172.16.5.4',20).net,'172.16.0.0','/20 net');eq(NET.subnet('172.16.5.4',20).last,'172.16.15.254','/20 last');
eq(NET.subnet('10.0.0.1',30).hosts,2,'/30');eq(NET.subnet('200.1.1.1',24).cls,'C','class C');eq(NET.subnet('172.20.0.1',16).priv,true,'private');th(()=>NET.subnet('300.1.1.1',24),'bad ip');
let T=NET.SAMPLES.lan.build();eq(NET.ping(T,2,'192.168.1.12').ok,true,'lan ping');eq(NET.ping(T,2,'192.168.1.99').ok,false,'lan ping missing');
T=NET.SAMPLES.two.build();let p=NET.ping(T,4,'192.168.2.10');eq(p.ok,true,'routed ping');eq(p.routers,1,'one router');
p=NET.ping(T,4,'www.nazon.zm');eq(p.ok,true,'dns ping');
const c=T.devs.find(d=>d.name==='PC6');c.gw='';p=NET.ping(T,4,'192.168.2.10');eq([p.ok,/reply could not get back/.test(p.log.join(' '))],[false,true],'missing gw on far side');
const a=T.devs.find(d=>d.name==='PC4');a.gw='';p=NET.ping(T,4,'192.168.2.10');eq([p.ok,/no default gateway/.test(p.reason)],[false,true],'no gw');
a.gw='192.168.1.1';a.ports[0].pre=16;eq(NET.ping(T,4,'192.168.2.10').ok,false,'wrong mask makes it think local');
T=NET.SAMPLES.dhcp.build();let d=NET.dhcp(T,3);eq([d.ok,T.devs[2].ports[0].ip,T.devs[2].gw],[true,'10.0.0.100','10.0.0.1'],'dhcp');NET.dhcp(T,4);eq(T.devs[3].ports[0].ip,'10.0.0.101','dhcp next');
eq(NET.ping(T,3,'10.0.0.101').ok,true,'ping after dhcp');
T=NET.SAMPLES.lan.build();T.devs[2].ports[0].ip='192.168.1.10';eq(NET.check(T).some(w=>/Duplicate/.test(w)),true,'dup ip check');
T.links.splice(0,1);eq(NET.ping(T,2,'192.168.1.12').ok,false,'unplugged');
console.log(`${pass} passed, ${fail} failed`);process.exit(fail?1:0);
