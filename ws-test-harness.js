// Loads the real Wiring Studio page script in Node with a stand-in for the browser page,
// so the tests check the same code that people use.
const fs=require('fs'),path=require('path'),vm=require('vm');
module.exports=function(file){
  const html=fs.readFileSync(file||path.join(__dirname,'wiring-studio.html'),'utf8');
  const parts=html.split(/<script(?: [^>]*)?>/).slice(1).map(s=>s.split('</script>')[0]).filter(s=>s.includes('function circuits()'));
  let js=parts[0];if(!js)throw new Error('page script not found');
  const store={};
  const mk=()=>{const f=function(){};const own={value:'',textContent:'',innerHTML:'',hidden:false,dataset:{},style:{},children:[],clientWidth:0,clientHeight:0,checked:false};
    return new Proxy(f,{get:(t,p)=>{if(p===Symbol.toPrimitive)return()=>0;if(p===Symbol.iterator)return function*(){};if(p==='then')return undefined;if(p in own)return own[p];return mk()},set:(t,p,v)=>{own[p]=v;return true},apply:()=>mk(),construct:()=>mk(),has:()=>true})};
  const els={},q=s=>els[s]||(els[s]=mk());
  const document={querySelector:q,querySelectorAll:()=>[],getElementById:s=>q('#'+s),createElement:mk,addEventListener(){},documentElement:mk(),body:mk(),head:mk()};
  const sb={document,localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}},navigator:mk(),matchMedia:()=>({matches:false,addEventListener(){}}),devicePixelRatio:1,addEventListener(){},setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},requestAnimationFrame:()=>0,ResizeObserver:function(){return{observe(){}}},IntersectionObserver:function(){return{observe(){}}},console,Math,Date,JSON,Blob:function(p){this.parts=p},TextEncoder,atob,URL:{createObjectURL:()=>''},location:{href:'',hash:''},alert(){},print(){},scrollTo(){},scrollBy(){}};
  sb.window=sb;sb.globalThis=sb;sb.self=sb;
  const names=['S','wlNet','wlFaces','wlAdd','wlDel','wlShift','wlTake','wlPutQ','wlRun','wlAt','wlClear','wlEdge','wlSegs','wlSnap','wlPutLine','wlReLen','drSnap','drPlace','drPieces','drSug','drRel','nmFit','rNm','rTo','rHas','allDoors','gdAddRoom','wkDoors','hist','push','undoLast','wlIn','rPts','rA','rIsl','rEdges','rWalls','rParts','rMain','rMid','rSet','rLap','rCx','rIn','pArea','pIn','eDist','doorSeg','drAbs','gdWalls','rmSz','snap','swPos','rmPlan','rmUse','rmNum','rmFree','rmGiven','rmOv','rmWall','has','gdNeed','roomAt','rmSays','isW','wkSuggest','wkExample','WPRE','wkOpen','wkBoq','wkDwList','wkSheet','wkDwAll','wkTSheets','wkBookS','wkScope','wkExtra','wkLay','wkDone','wkPulled','wkPl','wkKinds','wkPlan','quoteData','wkTj','wkTs','wkNeed','WGC','WK0','wkCalc','wkWrong','wkNeed','wkLux','wkMot','SWP','SWX','SWZ','MACH','MOTA','wkPE','wkIn','wkKs','CAPS','TRS','GS','gdNew','gdDoors','gdDoorOf','gdSuggest','gdLayAll','gdOpen','gdPull','gdDone','gdNeed','gdCirc','GC','GX','GK','gdOn','gdAct','gdGo','gdStart','JOBS','extDoors','planSVG','gdFit','eachFloor','roomObj','T','CT','CABT','CA','CG','SIZES','DROP','PRESETS','NZP','NZG','circuits','route','demand','phaseMap','sizeCalc','cableCheck','lenTo','boq','solCalc','solRows','autoDesign','checks','quoteData','clone','runs','feed','siteRows','siteSum','switchRuns','acRuns','upHouse','floorTo','withFloor','allCirc','allItems','syncUp','upFeed','isUp','dwList','cvPacks','cvDays','cvPack','tW','shPDF','shDXF','shSVG','dwAll','dwSheet','dwDoor','tsSheets','hbSheets','tsJudge','tsRcd','tsExp','autoFurni','fBox','FU','luxRows','snapD','load','CX','CXS','solWire','solLoads','solTick','cxPath','cxSvg'];
  js=js.replace('// boot',`globalThis.__W={${names.map(n=>`get ${n}(){return typeof ${n}==='undefined'?undefined:${n}}`).join(',')}};\n// boot`);
  vm.createContext(sb);vm.runInContext(js,sb,{filename:'wiring-studio.js'});
  return sb.__W;
};
