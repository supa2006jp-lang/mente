import {releaseSearch} from './asset-url.js';
import {observeViewportMotion} from './viewport-frames.js';

const labels={
 body:'部品一覧から選択',history:'履歴から編集',menu:'選択メニュー',canvas:'作図画面をクリック',
 face:'面を選択',edge:'辺を選択',point:'点を選択',solid:'ボディを選択',tool:'コマンドを開く',view:'視点を変更',
 zoom:'ズーム',rotate:'視点の回転',drag:'ドラッグ'
};
const movements=new Set(['zoom','rotate','drag']);
const ranges=['0～19部品','20～99部品','100～499部品','500部品以上'];
const storageKey='forma.interaction.medians.v1';
const minSamples=10;
const quantile=(sorted,p)=>sorted[Math.max(0,Math.ceil(sorted.length*p)-1)];
export function summarizeTimes(values,reference){
 const sorted=[...values].sort((a,b)=>a-b);
 const median=quantile(sorted,.5),p95=quantile(sorted,.95);
 const compared=sorted.length>=minSamples&&Number.isFinite(reference)&&reference>0;
 return {median,p95,count:sorted.length,reference:compared?reference:null,
  slower:compared&&median>=reference*1.35&&median-reference>=12};
}
// Never persist individual clicks, file names, DOM text or model geometry.
// Optional cross-release comparison uses rounded medians for fixed buckets.
export function interactionTimes({storage,version}={}){
 const samples=new Map(),listeners=new Set();
 let reference={},savedVersion='',epoch=0;
 try{
  const saved=JSON.parse(storage?.getItem(storageKey)||'null');
  if(saved?.values&&typeof saved.values==='object'){
   reference=saved.values;
   savedVersion=/^[a-z0-9.-]{1,32}$/i.test(saved.version)?saved.version:'';
  }
 }catch{}
 const notify=()=>{for(const fn of listeners)fn();};
 function add(kind,size,ms){
  if(!Object.hasOwn(labels,kind)||!Number.isFinite(ms)||ms<=0)return;
  const bucket=size<20?0:size<100?1:size<500?2:3,key=kind+'-'+bucket;
  if(!samples.has(key))samples.set(key,{kind,bucket,values:[]});
  const {values}=samples.get(key);
  values.push(ms);if(values.length>60)values.shift();
  notify();
 }
 function rows(){
  const results=[];
  for(const [key,{kind,bucket,values}] of samples){
   const saved=Number.isFinite(reference[key])&&reference[key]>0;
   const baseline=saved?reference[key]:values.length>=20?summarizeTimes(values.slice(-20,-10)).median:null;
   const stats=summarizeTimes(values,baseline);
   // A temporary slow frame should not trigger a warning. Compare two
   // distinct windows when the user has not kept a baseline.
   const comparison=!saved&&baseline?summarizeTimes(values.slice(-10),baseline):stats;
   results.push({key,label:labels[kind],range:ranges[bucket],motion:movements.has(kind),saved,...stats,
    slower:comparison.slower,comparisonMedian:comparison.median});
  }
  return results.sort((a,b)=>Number(b.slower)-Number(a.slower)||b.p95-a.p95);
 }
 function save(){
  const entries=rows().filter(row=>row.count>=minSamples);
  if(!storage||!entries.length)return false;
  const values=Object.fromEntries(entries.map(row=>[row.key,Math.max(1,Math.round(row.median))]));
  try{storage.setItem(storageKey,JSON.stringify({version,values}));}catch{return false;}
  reference=values;savedVersion=version;notify();return true;
 }
 function forget(){
  try{storage?.removeItem(storageKey);}catch{return false;}
  reference={};savedVersion='';notify();return true;
 }
 return {rows,add,save,forget,clear(){epoch++;samples.clear();notify();},
  invalidate(){epoch++;},get epoch(){return epoch;},
  get savedVersion(){return savedVersion;},get hasReference(){return !!Object.keys(reference).length;},
  subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn);}};
}

// Use the first input handled by a frame, even when several pointer events
// arrive before paint. Do not count idle time, damping or trailing refreshes.
export function viewportMotionMeter(log,tracker,count,now=()=>performance.now()){
 let pending=null;
 return {
  input(kind,start){
   if(!log.enabled||!movements.has(kind)||!Number.isFinite(start))return;
   if(!pending||pending.epoch!==tracker.epoch)pending={kind,start,epoch:tracker.epoch,count:count()};
  },
  present(){
   if(!pending)return;
   const sample=pending;pending=null;
   if(log.enabled&&sample.epoch===tracker.epoch)tracker.add(sample.kind,sample.count,now()-sample.start);
  },
  reset(){pending=null;}
 };
}

function action(el,doc){
 if(!el?.closest||el.closest('#workspace-speed,#workspace-speed-open'))return;
 if(el.closest('#bodies .row-label'))return 'body';
 if(el.closest('#features .row-label'))return 'history';
 if(el.closest('#solid-actions button'))return 'menu';
 if(el.closest('[data-view],#fit,#fit-selection'))return 'view';
 if(el.closest('.command-toolbar button,nav.toolbar button'))return 'tool';
 if(el.closest('#canvas-host canvas')){
  const mode=doc.getElementById('selection-mode')?.value;
  return ({face:'face',edge:'edge',point:'point',body:'solid'})[mode]||'canvas';
 }
}
export function monitorInteractions(log,doc=document){
 let storage;
 try{storage=doc.defaultView.localStorage;}catch{}
 const version=new URLSearchParams(releaseSearch()).get('v')||'local';
 const tracker=interactionTimes({storage,version});
 observeViewportMotion(viewportMotionMeter(log,tracker,()=>Number(doc.getElementById('body-count')?.textContent)||0));
 // Pointer capture can dispatch a canvas click at the end of an orbit.
 // Count the drag's frames, without counting this as a separate selection.
 let press=null;
 doc.addEventListener('pointerdown',e=>{
  press=log.enabled&&e.isTrusted&&e.button===0&&e.target?.closest?.('#canvas-host canvas')?
   {x:e.clientX,y:e.clientY}:null;
 },{capture:true,passive:true});
 doc.addEventListener('visibilitychange',()=>{press=null;tracker.invalidate();});
 doc.addEventListener('click',e=>{
  const from=press;press=null;
  if(!log.enabled||!e.isTrusted||doc.hidden)return;
  if(from&&e.detail&&e.target?.closest?.('#canvas-host canvas')&&Math.hypot(e.clientX-from.x,e.clientY-from.y)>=5)return;
  const kind=action(e.target,doc);
  if(!kind)return;
  const count=Number(doc.getElementById('body-count')?.textContent)||0;
  const start=e.timeStamp,epoch=tracker.epoch;
  // Sample after the browser's next rendering opportunity, not at the
  // start of the frame. Asynchronous kernel work is timed independently.
  requestAnimationFrame(()=>setTimeout(()=>{
   if(!doc.hidden&&log.enabled&&epoch===tracker.epoch)tracker.add(kind,count,performance.now()-start);
  },0));
 },{capture:true,passive:true});
 return tracker;
}
