// NAZON CS Lab: the course Cybersecurity. Every lesson has a file of its own with the full academic standard, cs-lesson-sc1.js to cs-lesson-sc7.js. Defence only.
const SECC=(N=>N?[1,2,3,4,5,6,7].map(i=>require(`./cs-lesson-sc${i}.js`)['SC'+i]):[SC1,SC2,SC3,SC4,SC5,SC6,SC7])(typeof SC1==='undefined');
// study time of the short versions that these lessons had before. A certificate counts it for whoever finished only the short version
SECC.forEach((l,i)=>l.mins0=[35,35,45,45,45,45,45][i]);
// spread the right answers of the course test over the four places
SECC.forEach((l,n)=>l.quiz.forEach((q,i)=>{const k=(n*3+i*5+2)%4,s=a=>{[a[q.a],a[k]]=[a[k],a[q.a]]};s(q.o);s(q.why);q.a=k}));
if(typeof module!=='undefined')module.exports={SECC};
