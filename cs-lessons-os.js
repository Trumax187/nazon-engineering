// NAZON CS Lab: the course Operating Systems. Every lesson has a file of its own with the full academic standard, cs-lesson-os1.js to cs-lesson-os7.js.
const OSC=(N=>N?[1,2,3,4,5,6,7].map(i=>require(`./cs-lesson-os${i}.js`)['OS'+i]):[OS1,OS2,OS3,OS4,OS5,OS6,OS7])(typeof OS1==='undefined');
// study time of the short versions that these lessons had before. A certificate counts it for whoever finished only the short version
OSC.forEach((l,i)=>l.mins0=[35,45,45,45,45,40,45][i]);
// spread the right answers of the course test over the four places
OSC.forEach((l,n)=>l.quiz.forEach((q,i)=>{const k=(n*3+i*5+2)%4,s=a=>{[a[q.a],a[k]]=[a[k],a[q.a]]};s(q.o);s(q.why);q.a=k}));
if(typeof module!=='undefined')module.exports={OSC};
