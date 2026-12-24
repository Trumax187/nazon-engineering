// NAZON CS Lab: the course Computer Architecture and Organization. Every lesson has a file of its own with the full academic standard, cs-lesson-ar1.js to cs-lesson-ar8.js.
// The order of the course is not the order of the names: ar1 and ar2 are the two oldest lessons and keep their names, so that nobody loses progress.
const ARCH=(N=>N?[3,4,1,2,5,6,7,8].map(i=>require(`./cs-lesson-ar${i}.js`)['AR'+i]):[AR3,AR4,AR1,AR2,AR5,AR6,AR7,AR8])(typeof AR1==='undefined');
// study time of the short versions that two of these lessons had before. A certificate counts it for whoever finished only the short version
ARCH.forEach(l=>{if(l.id==='ar1')l.mins0=40;if(l.id==='ar2')l.mins0=45});
// spread the right answers of the course test over the four places
ARCH.forEach((l,n)=>l.quiz.forEach((q,i)=>{const k=(n*3+i*5+1)%4,s=a=>{[a[q.a],a[k]]=[a[k],a[q.a]]};s(q.o);s(q.why);q.a=k}));
if(typeof module!=='undefined')module.exports={ARCH};
