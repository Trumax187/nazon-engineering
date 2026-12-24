// NAZON CS Lab: the course Python Programming. Every lesson has a file of its own with the full academic standard, cs-lesson-py1.js to cs-lesson-py12.js.
const PYC=(N=>N?[1,2,3,4,5,6,7,8,9,10,11,12].map(i=>require(`./cs-lesson-py${i}.js`)['PY'+i]):[PY1,PY2,PY3,PY4,PY5,PY6,PY7,PY8,PY9,PY10,PY11,PY12])(typeof PY1==='undefined');
// study time of the short versions that these lessons had before. A certificate counts it for whoever finished only the short version
PYC.forEach((l,i)=>l.mins0=[15,20,20,20,25,25,25,25,25,30,25,35][i]);
// spread the right answers of the course test over the four places
PYC.forEach((l,n)=>l.quiz.forEach((q,i)=>{const k=(n*3+i*5+2)%4,s=a=>{[a[q.a],a[k]]=[a[k],a[q.a]]};s(q.o);s(q.why);q.a=k}));
const pythonCourse=()=>PYC;
if(typeof module!=='undefined')module.exports={PYC,pythonCourse};
