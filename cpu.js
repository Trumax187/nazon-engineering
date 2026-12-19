// NAZON CS Lab: NZ-8, an educational 8-bit accumulator CPU with an assembler.
// This is a teaching model, not an emulator of any real processor.
const CPU=(()=>{
// op: [code, size, description]
const ISA={HLT:[0x00,1,'Stop the processor'],LDA:[0x01,2,'ACC ← memory[addr]'],STA:[0x02,2,'memory[addr] ← ACC'],ADD:[0x03,2,'ACC ← ACC + memory[addr]'],SUB:[0x04,2,'ACC ← ACC − memory[addr]'],
  LDI:[0x05,2,'ACC ← number'],JMP:[0x06,2,'PC ← addr'],JZ:[0x07,2,'If Z = 1, PC ← addr'],JNZ:[0x08,2,'If Z = 0, PC ← addr'],JC:[0x09,2,'If C = 1, PC ← addr'],
  OUT:[0x0A,1,'Output ← ACC'],AND:[0x0B,2,'ACC ← ACC AND memory[addr]'],OR:[0x0C,2,'ACC ← ACC OR memory[addr]'],SHL:[0x0D,1,'Shift ACC left by one bit'],INC:[0x0E,1,'ACC ← ACC + 1'],DEC:[0x0F,1,'ACC ← ACC − 1'],
  IN:[0x10,1,'ACC ← input device'],CMP:[0x11,2,'Set flags from ACC − memory[addr], ACC unchanged']};
const BYCODE={};Object.entries(ISA).forEach(([k,v])=>BYCODE[v[0]]=k);
const MEM=64;
function num(t,labels,ln){t=t.trim();if(labels&&t in labels)return labels[t];let v;if(/^0x[0-9a-f]+$/i.test(t))v=parseInt(t,16);else if(/^0b[01]+$/i.test(t))v=parseInt(t.slice(2),2);else if(/^-?\d+$/.test(t))v=parseInt(t,10);else throw new Error(`Line ${ln}: "${t}" is not a number or a known label.`);
  if(v<-128||v>255)throw new Error(`Line ${ln}: ${v} does not fit in one byte (−128 to 255).`);return v&255}
function assemble(src){const lines=src.split('\n'),labels={},items=[];let addr=0;const errs=[];
  lines.forEach((raw,i)=>{const ln=i+1;let s=raw.replace(/;.*/,'').trim();if(!s)return;const m=s.match(/^([A-Za-z_]\w*):\s*(.*)$/);if(m){const L=m[1].toUpperCase();if(L in labels)errs.push(`Line ${ln}: label ${m[1]} is defined twice.`);labels[L]=addr;s=m[2].trim();if(!s)return}
    const [op,...rest]=s.split(/\s+/),O=op.toUpperCase(),arg=rest.join(' ').replace(/^#/,'');
    if(O==='DB'){items.push({ln,addr,db:true,arg,src:raw.trim()});addr+=1;return}
    if(O==='ORG'){try{addr=num(arg,null,ln)}catch(e){errs.push(e.message)}return}
    if(!ISA[O]){errs.push(`Line ${ln}: unknown instruction "${op}". Known: ${Object.keys(ISA).join(', ')}, DB.`);return}
    const size=ISA[O][1];if(size===2&&!arg)errs.push(`Line ${ln}: ${O} needs an address or number after it.`);if(size===1&&arg)errs.push(`Line ${ln}: ${O} takes nothing after it.`);
    items.push({ln,addr,op:O,arg,src:raw.trim()});addr+=size});
  if(addr>MEM)errs.push(`The program needs ${addr} bytes but memory has only ${MEM}.`);if(errs.length)return{ok:false,errors:errs};
  const mem=new Array(MEM).fill(0),listing=[],lineOf={};
  for(const it of items){try{if(it.db){mem[it.addr]=num(it.arg,labels,it.ln);listing.push({addr:it.addr,bytes:[mem[it.addr]],src:it.src,ln:it.ln})}
    else{const [code,size]=ISA[it.op];mem[it.addr]=code;const b=[code];if(size===2){const v=num(it.arg.toUpperCase(),labels,it.ln);mem[it.addr+1]=v;b.push(v)}listing.push({addr:it.addr,bytes:b,src:it.src,ln:it.ln});lineOf[it.addr]=it.ln}}catch(e){errs.push(e.message)}}
  if(errs.length)return{ok:false,errors:errs};return{ok:true,mem,listing,labels,lineOf}}
function reset(mem){return{mem:mem.slice(),PC:0,IR:0,OPR:0,MAR:0,MDR:0,ACC:0,Z:0,N:0,C:0,halted:false,out:[],cycles:0,input:[],phase:'fetch',err:''}}
const flags=(s,v)=>{s.Z=(v&255)===0?1:0;s.N=(v&128)?1:0};
// Build the full micro-step list for the current instruction (fetch, operand fetch, decode, execute)
function plan(s){const m=s.mem,code=m[s.PC],name=BYCODE[code],steps=[],P=(phase,text,fn,bus)=>steps.push({phase,text,fn,bus});
  P('fetch','MAR ← PC: the address of the next instruction is placed on the address bus',()=>{s.MAR=s.PC},['PC','MAR']);
  P('fetch','MDR ← memory[MAR]: the instruction byte comes back on the data bus',()=>{s.MDR=m[s.MAR]},['MEM','MDR']);
  P('fetch','IR ← MDR and PC ← PC + 1',()=>{s.IR=s.MDR;s.PC=(s.PC+1)%MEM},['MDR','IR']);
  if(!name){P('decode',`Unknown opcode ${code}: the CPU stops with an error`,()=>{s.halted=true;s.err=`Unknown instruction byte ${code} at address ${s.PC-1}. Did the program run into data?`},null);return steps}
  const size=ISA[name][1];
  if(size===2){P('fetch','MAR ← PC: fetch the operand byte',()=>{s.MAR=s.PC},['PC','MAR']);P('fetch','MDR ← memory[MAR], PC ← PC + 1',()=>{s.MDR=m[s.MAR];s.OPR=s.MDR;s.PC=(s.PC+1)%MEM},['MEM','MDR'])}
  P('decode',`Decode: the control unit reads opcode ${code} = ${name} (${ISA[name][2]})`,()=>{},['IR','CU']);
  const rd=()=>{P('execute','MAR ← operand: address of the data',()=>{s.MAR=s.OPR%MEM},['MDR','MAR']);P('execute','MDR ← memory[MAR]: read the data',()=>{s.MDR=m[s.MAR]},['MEM','MDR'])};
  const alu=(t,f)=>P('execute',t,()=>{f();},['ALU','ACC']);
  switch(name){
    case'HLT':P('execute','Halt: the clock stops',()=>{s.halted=true},['CU']);break;
    case'LDA':rd();P('execute','ACC ← MDR',()=>{s.ACC=s.MDR;flags(s,s.ACC)},['MDR','ACC']);break;
    case'LDI':P('execute','ACC ← operand (an immediate number, no memory read)',()=>{s.ACC=s.OPR;flags(s,s.ACC)},['MDR','ACC']);break;
    case'STA':P('execute','MAR ← operand',()=>{s.MAR=s.OPR%MEM},['MDR','MAR']);P('execute','MDR ← ACC',()=>{s.MDR=s.ACC},['ACC','MDR']);P('execute','memory[MAR] ← MDR: the write',()=>{m[s.MAR]=s.MDR},['MDR','MEM']);break;
    case'ADD':rd();alu('ALU adds: ACC ← ACC + MDR, flags set',()=>{const r=s.ACC+s.MDR;s.C=r>255?1:0;s.ACC=r&255;flags(s,s.ACC)});break;
    case'SUB':rd();alu('ALU subtracts: ACC ← ACC − MDR (C = 1 means a borrow)',()=>{const r=s.ACC-s.MDR;s.C=r<0?1:0;s.ACC=r&255;flags(s,s.ACC)});break;
    case'CMP':rd();alu('ALU compares: works out ACC − MDR, keeps only the flags',()=>{const r=s.ACC-s.MDR;s.C=r<0?1:0;flags(s,r&255)});break;
    case'AND':rd();alu('ALU: ACC ← ACC AND MDR',()=>{s.ACC&=s.MDR;flags(s,s.ACC)});break;
    case'OR':rd();alu('ALU: ACC ← ACC OR MDR',()=>{s.ACC|=s.MDR;flags(s,s.ACC)});break;
    case'SHL':alu('ALU shifts left: every bit moves up, bit 7 goes to C',()=>{s.C=(s.ACC>>7)&1;s.ACC=(s.ACC<<1)&255;flags(s,s.ACC)});break;
    case'INC':alu('ALU: ACC ← ACC + 1',()=>{const r=s.ACC+1;s.C=r>255?1:0;s.ACC=r&255;flags(s,s.ACC)});break;
    case'DEC':alu('ALU: ACC ← ACC − 1',()=>{const r=s.ACC-1;s.C=r<0?1:0;s.ACC=r&255;flags(s,s.ACC)});break;
    case'JMP':P('execute','PC ← operand: jump',()=>{s.PC=s.OPR%MEM},['MDR','PC']);break;
    case'JZ':P('execute',s.Z?'Z = 1, so PC ← operand: the jump is taken':'Z = 0, so the jump is not taken',()=>{if(s.Z)s.PC=s.OPR%MEM},s.Z?['MDR','PC']:['CU']);break;
    case'JNZ':P('execute',!s.Z?'Z = 0, so PC ← operand: the jump is taken':'Z = 1, so the jump is not taken',()=>{if(!s.Z)s.PC=s.OPR%MEM},!s.Z?['MDR','PC']:['CU']);break;
    case'JC':P('execute',s.C?'C = 1, so PC ← operand: the jump is taken':'C = 0, so the jump is not taken',()=>{if(s.C)s.PC=s.OPR%MEM},s.C?['MDR','PC']:['CU']);break;
    case'OUT':P('execute','Output port ← ACC',()=>{s.out.push(s.ACC)},['ACC','OUT']);break;
    case'IN':P('execute','ACC ← input device (the next value in the input box)',()=>{s.ACC=(s.input.length?s.input.shift():0)&255;flags(s,s.ACC)},['IN','ACC']);break}
  return steps}
// run a whole instruction
function step(s){if(s.halted)return null;const st=plan(s);st.forEach(x=>x.fn());s.cycles++;return st}
function run(s,max=5000){let n=0;while(!s.halted&&n<max){step(s);n++}if(!s.halted)s.err=`Stopped after ${max} instructions: the program may be in an endless loop.`;return s}
const disasm=(mem,a)=>{const n=BYCODE[mem[a]];if(!n)return'DB '+mem[a];return ISA[n][1]===2?`${n} ${mem[a+1]}`:n};
const SAMPLES={
add:{n:'Add two numbers',src:'; Add the numbers at A and B, store and output the result\n      LDA A\n      ADD B\n      STA SUM\n      OUT\n      HLT\nA:    DB 5\nB:    DB 7\nSUM:  DB 0'},
count:{n:'Count down with a loop',src:'; Output 5, 4, 3, 2, 1 using a loop and a conditional jump\n      LDI 5\nLOOP: OUT\n      DEC\n      JNZ LOOP\n      HLT'},
mul:{n:'Multiply by repeated addition',src:'; 6 x 7 = 42: add X to the total Y times\nLOOP: LDA TOTAL\n      ADD X\n      STA TOTAL\n      LDA Y\n      DEC\n      STA Y\n      JNZ LOOP\n      LDA TOTAL\n      OUT\n      HLT\nX:     DB 6\nY:     DB 7\nTOTAL: DB 0'},
max:{n:'Larger of two numbers',src:'; Output the larger of P and Q using CMP and the carry (borrow) flag\n      LDA P\n      CMP Q\n      JC QBIG     ; P - Q borrowed, so Q is bigger\n      OUT\n      HLT\nQBIG: LDA Q\n      OUT\n      HLT\nP:    DB 23\nQ:    DB 41'},
over:{n:'Overflow and the carry flag',src:'; 200 + 100 = 300 does not fit in 8 bits: watch C and the result 44\n      LDA A\n      ADD B\n      OUT\n      HLT\nA:    DB 200\nB:    DB 100'}};
return{ISA,BYCODE,MEM,assemble,reset,plan,step,run,disasm,SAMPLES};
})();
if(typeof module!=='undefined')module.exports=CPU;
