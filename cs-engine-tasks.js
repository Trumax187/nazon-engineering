// NAZON CS Lab engine: marks SQL tasks. An answer is run on the data the student sees and on a second set that the page never shows, and its style is measured. No UI.
// set: {seed, vary, dict, tasks}. task: {q, sol, hints, edge, ord?, probe?, tests?, start?, free?}
//   pre    SQL that is run after the data and before the answer, for a task that builds on an earlier one
//   free   the style rules for reading queries do not apply, for example because a star is right here
//   sol    model answer       ord   1: the order of the rows counts, equal values may change places. 2: the order must be exactly the same
//   probe  SELECT that looks at the data after a script has changed it
//   must   [[pattern, message]] something that the script itself has to contain, for example BEGIN
//   tests  [{say, sql, want:'refuse'|'accept'|function(result), hide?}] commands that are tried after the script, each on fresh data
const SQLTASK=(()=>{const E=typeof DBE!=='undefined'?DBE:require('./cs-engine-db.js').DBE,PT={seen:5,hid:3,qual:2},FULL=10,RUB=[['seen','Right on the data you see',5],['hid','Right on a second set of data, with unusual cases',3],['qual','Clear SQL',2]];
  // the text without comments and without what stands in quotes
  const bare=s=>s.replace(/--[^\n]*/g,' ').replace(/\/\*[\s\S]*?\*\//g,' ').replace(/'(?:''|[^'])*'/g,"''");
  const empty=s=>!bare(s).replace(/[;\s]/g,'');
  function style(t,sql,cols){const s=bare(sql),f=[],rd=!t.probe&&!t.tests&&!t.free;
    if(rd&&/\bselect\s+(distinct\s+)?\*|,\s*\*|\b\w+\.\*/i.test(s))f.push('Name the columns instead of writing *.');
    if(rd&&(cols||[]).some(c=>/[()*+\/]|\|\||^\d|\bcase\b/i.test(c)))f.push('Give each calculated column a name with AS.');
    if(/\bfrom\s+[\w"]+(\s+(as\s+)?(?!where|join|left|on|group|order|having|limit|union|inner|cross|natural)\w+)?\s*,\s*[\w"(]+/i.test(s))f.push('Join with JOIN … ON, not with a comma.');
    const L=sql.trim().split('\n').map(x=>x.replace(/--.*/,'').length);if(Math.max(...L)>90)f.push('One line is longer than 90 characters. Put each part, such as FROM and WHERE, on its own line.');
    return f}
  const num=v=>typeof v==='number',near=(a,b)=>num(a)&&num(b)?Math.abs(a-b)<=1e-6*Math.max(1,Math.abs(a),Math.abs(b)):a===b,show=v=>v==null?'NULL':num(v)?String(Math.round(v*1e6)/1e6):`'${v}'`,pl=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
  // what is different, in words
  function diff(g,w,ord){if(!g)return'Your command gives no result.';if(g.cols.length!==w.cols.length)return`Your result has ${pl(g.cols.length,'column')}. The question asks for ${w.cols.length}.`;if(g.n!==w.n)return`Your result has ${pl(g.n,'row')}. There should be ${w.n}.`;
    const k=r=>JSON.stringify(r.map(v=>num(v)?Math.round(v*1e6)/1e6:v)),sorted=E.same(g,w,false).ok;if(sorted)return ord?'The rows are right, but the order is not.':'';
    const W=new Set(w.rows.map(k)),i=ord?g.rows.findIndex((r,j)=>!r.every((v,c)=>near(v,w.rows[j][c]))):g.rows.findIndex(r=>!W.has(k(r)));if(i<0)return'Some rows stand there too often, and others are missing.';
    const r=g.rows[i],best=w.rows.map(x=>x.filter((v,c)=>near(v,r[c])).length),b=ord?i:best.indexOf(Math.max(...best)),c=r.findIndex((v,j)=>!near(v,w.rows[b][j]));return`Row ${i+1} of your result is not right: look at the column ${g.cols[c<0?0:c]} (${show(r[c<0?0:c])}).`}
  const base=(set,t,hidden)=>set.seed+'\n'+(hidden?set.vary||'':'')+(t.pre?'\n'+t.pre:'');
  // result: {score, pts, say, full, err, plain}
  async function mark(call,set,t,sql){if(empty(sql))return{err:'empty',plain:'Write your answer first.',blank:true};const pts={seen:0,hid:0,qual:0},say={};let cols=null;
    const miss=(t.must||[]).find(([re])=>!re.test(bare(sql)));if(miss){Object.assign(say,{seen:miss[1],hid:'Checked when the first line is right.',qual:'Judged when the result is right.'});return{score:0,pts,say,full:false}}
    if(t.tests){const seed=base(set,t);await call({op:'open',sql:seed});const R=await call({op:'run',sql,max:300});if(R.err)return{err:R.err,plain:E.plain(R.err)};const one=async x=>{await call({op:'open',sql:base(set,t,x.hide)});const u=await call({op:'run',sql,max:300});if(u.err)return false;const r=await call({op:'run',sql:x.sql,max:300}),last=r.out.filter(o=>o.cols.length).pop()||{cols:[],rows:[],n:0};try{return x.want==='refuse'?!!r.err&&!/syntax error|no such|incomplete/i.test(r.err):x.want==='accept'?!r.err:!r.err&&!!x.want({...r,last})}catch(e){return false}};
      const part=async(L,m,k,name)=>{const bad=[];for(const x of L)if(!await one(x))bad.push(x.say);pts[k]=L.length?Math.floor(m*(L.length-bad.length)/L.length):m;say[k]=bad.length?`${L.length-bad.length} of ${L.length} ${name} passed. ${k==='seen'?`Not yet: ${bad.join('. ')}.`:t.edge||''}`:`${L.length} of ${L.length} ${name} passed.`};
      await part(t.tests.filter(x=>!x.hide),5,'seen','tests');await part(t.tests.filter(x=>x.hide),3,'hid','hidden tests')}
    else{const ask=vary=>call({op:'check',seed:set.seed+'\n',vary,pre:t.pre?'\n'+t.pre:'',user:sql,sol:t.sol,probe:t.probe});let r=await ask('\n'+(set.vary||'')),stop='';if(r.err){stop=r.err;r=await ask('');if(r.err)return{err:r.err,plain:E.plain(r.err)};r.pairs[1]=[null,null]}const[a,b]=r.pairs,o=!!t.ord,ok=p=>!!p[0]&&!!p[1]&&E.same(p[0],p[1],o).ok&&(t.ord!==2||p[0].rows.every((r,i)=>r.every((v,k)=>near(v,p[1].rows[i][k]))));cols=a[0]&&a[0].cols;const s=ok(a),h=ok(b);
      pts.seen=s?5:0;say.seen=s?'Exactly the right result.':t.probe?'After your script the data is not as it should be. '+diff(a[0],a[1],o):diff(a[0],a[1],o);
      pts.hid=h&&s?3:0;say.hid=h&&s?'Right there as well.':!s?'Checked when the first line is right.':stop?`There your command stops with an error. ${E.plain(stop)} ${t.edge||''}`.trim():`${diff(b[0],b[1],o)} ${t.edge||''}`.trim()}
    const f=style(t,sql,cols),right=pts.seen===5;pts.qual=right?Math.max(0,2-f.length):0;say.qual=!right?'Judged when the result is right.':f.length?f.join(' '):'Nothing to improve.';
    const score=pts.seen+pts.hid+pts.qual;return{score,pts,say,full:pts.seen===5&&pts.hid===3}}
  // hints open one after another: the first at once, each further one after another marked attempt
  const allowed=(t,s)=>Math.min(t.hints.length,1+(s&&s.tries||0));
  const total=(set,S)=>set.tasks.reduce((n,_,i)=>n+((S&&S[i]&&S[i].best)||0),0),max=set=>set.tasks.length*FULL,need=set=>Math.ceil(max(set)*(set.pass||70)/100);
  const passed=(set,S)=>total(set,S)>=need(set);
  return{mark,base,style,bare,diff,allowed,total,max,need,passed,RUB,FULL,PT}})();
if(typeof module!=='undefined')module.exports={SQLTASK};
