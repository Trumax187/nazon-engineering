// NAZON CS Lab: the course Computer Networking. Every lesson has a file of its own with the full academic standard, cs-lesson-nw1.js to cs-lesson-nw8.js. Cables come before switches, so nw3 stands before nw2.
const NETL=(N=>N?[1,3,2,4,5,6,7,8].map(i=>require(`./cs-lesson-nw${i}.js`)['NW'+i]):[NW1,NW3,NW2,NW4,NW5,NW6,NW7,NW8])(typeof NW1==='undefined');
// study time of the short versions that these lessons had before. A certificate counts it for whoever finished only the short version
NETL.forEach((l,i)=>l.mins0=[45,45,45,45,40,40,50,50][i]);
// spread the right answers of the course test over the four places
NETL.forEach((l,n)=>l.quiz.forEach((q,i)=>{const k=(n*3+i*5+2)%4,s=a=>{[a[q.a],a[k]]=[a[k],a[q.a]]};s(q.o);s(q.why);q.a=k}));
if(typeof module!=='undefined')module.exports={NETL};
