const NUM=require('./cs-engine-numbers.js'),NET=require('./cs-engine-net.js');const out=[];let seed=7;const rnd=n=>{seed=(seed*1103515245+12345)%2147483648;return seed%n};
for(let i=0;i<300;i++){const ip=[rnd(256),rnd(256),rnd(256),rnd(256)].join('.'),pre=rnd(31)+1,s=NET.subnet(ip,pre);out.push(['net',ip,pre,s.net,s.bc,s.hosts,s.first,s.last])}
for(let i=0;i<300;i++){const x=(rnd(200000)-100000)/rnd(997+1)||1.5;out.push(['f32',x,NUM.float32(x).hex])}
for(let i=0;i<300;i++){const v=rnd(65536)-32768;out.push(['tw',v,NUM.toTwos(v,16)])}
console.log(JSON.stringify(out));
