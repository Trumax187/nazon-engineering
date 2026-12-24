// NAZON CS Lab: number systems engine (pure functions, no UI)
const NUM=(()=>{
const DIG='0123456789ABCDEF',NAMES={2:'binary',8:'octal',10:'decimal',16:'hexadecimal'};
function parse(str,base){
  let s=String(str).trim().toUpperCase().replace(/[\s_]/g,'');
  if(base===16)s=s.replace(/^0X/,'');if(base===2)s=s.replace(/^0B/,'');if(base===8)s=s.replace(/^0O/,'');
  if(!s)throw new Error('Type a number first.');
  let neg=false;if(s[0]==='-'){neg=true;s=s.slice(1)}
  let v=0n;for(const ch of s){const d=DIG.indexOf(ch);if(d<0||d>=base)throw new Error(`"${ch}" is not a ${NAMES[base]} digit. ${NAMES[base][0].toUpperCase()+NAMES[base].slice(1)} uses ${DIG.slice(0,base).split('').join(', ')}.`);v=v*BigInt(base)+BigInt(d)}
  return neg?-v:v}
function fmt(v,base){v=BigInt(v);if(v===0n)return'0';const neg=v<0n;if(neg)v=-v;let s='';const b=BigInt(base);while(v>0n){s=DIG[Number(v%b)]+s;v/=b}return(neg?'-':'')+s}
// step-by-step: repeated division (decimal -> base)
function divSteps(v,base){v=BigInt(v);if(v<0n)v=-v;const b=BigInt(base),st=[];if(v===0n)return[{n:'0',q:'0',r:'0'}];while(v>0n){st.push({n:v.toString(),q:(v/b).toString(),r:DIG[Number(v%b)]});v/=b}return st}
// positional expansion (base -> decimal)
function placeSteps(str,base){const s=String(str).trim().toUpperCase().replace(/^(0X|0B|0O)/,'').replace(/^-/,'');const n=s.length;return s.split('').map((ch,i)=>{const p=n-1-i,d=DIG.indexOf(ch);return{ch,d,p,w:(BigInt(base)**BigInt(p)).toString(),val:(BigInt(d)*BigInt(base)**BigInt(p)).toString()}})}
const range=bits=>({min:-(2n**BigInt(bits-1)),max:2n**BigInt(bits-1)-1n,umax:2n**BigInt(bits)-1n});
function toTwos(v,bits){v=BigInt(v);const r=range(bits);if(v<r.min||v>r.max)throw new Error(`${v} does not fit in ${bits}-bit two's complement (range ${r.min} to ${r.max}).`);const u=v<0n?(2n**BigInt(bits))+v:v;return fmt(u,2).padStart(bits,'0')}
function fromTwos(bitsStr){const b=bitsStr.length,u=parse(bitsStr,2);return u>=2n**BigInt(b-1)?u-2n**BigInt(b):u}
// binary addition with carry row and flags, on fixed width
function add(aStr,bStr,bits,sub=false){const a=parse(aStr,2),bRaw=parse(bStr,2),M=2n**BigInt(bits);if(a>=M||bRaw>=M)throw new Error(`Each number must fit in ${bits} bits.`);
  const b=sub?((~bRaw)&(M-1n)):bRaw,cin=sub?1n:0n;let carry=cin;const A=fmt(a,2).padStart(bits,'0'),B=fmt(b,2).padStart(bits,'0');let out='',crow=Array(bits+1).fill('0');crow[bits]=String(cin);
  for(let i=bits-1;i>=0;i--){const s=BigInt(+A[i])+BigInt(+B[i])+carry;out=String(s%2n)+out;carry=s/2n;crow[i]=String(carry)}
  const msbA=A[0],msbB=B[0],msbR=out[0],V=msbA===msbB&&msbR!==msbA;
  return{A,B,R:out,carries:crow.join(''),C:carry===1n,V,Z:/^0+$/.test(out),N:out[0]==='1',ua:a,ub:bRaw,ur:parse(out,2),sa:fromTwos(A),sb:fromTwos(fmt(bRaw,2).padStart(bits,'0')),sr:fromTwos(out)}}
// IEEE 754 single precision
function float32(x){const dv=new DataView(new ArrayBuffer(4));dv.setFloat32(0,x);const u=dv.getUint32(0),b=u.toString(2).padStart(32,'0'),s=+b[0],e=parseInt(b.slice(1,9),2),m=b.slice(9);
  const stored=dv.getFloat32(0);let kind=e===255?(parseInt(m,2)?'NaN':'Infinity'):e===0?(parseInt(m,2)?'subnormal':'zero'):'normal';
  return{bits:b,sign:s,exp:e,unb:e-127,mant:m,hex:u.toString(16).toUpperCase().padStart(8,'0'),stored,kind,err:x-stored}}
function textCodes(t){return[...t].map(ch=>{const cp=ch.codePointAt(0),u8=[...new TextEncoder().encode(ch)];return{ch,cp,hex:cp.toString(16).toUpperCase().padStart(2,'0'),bin:cp.toString(2).padStart(8,'0'),utf8:u8.map(x=>x.toString(16).toUpperCase().padStart(2,'0')).join(' ')}})}
return{parse,fmt,divSteps,placeSteps,toTwos,fromTwos,add,float32,textCodes,range,NAMES};
})();
if(typeof module!=='undefined')module.exports=NUM;
