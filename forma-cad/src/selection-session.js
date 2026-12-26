import {rangeGesture} from './selection-range-gesture.js';
import {itemKey} from './selection-derived.js';
import {selectionSnapshot,restoreHits} from './selection-undo.js';

const stop=e=>{e.preventDefault();e.stopImmediatePropagation();};
const input=e=>e.isComposing||e.target?.closest?.('input,select,textarea,[contenteditable=true]');
const icon={face:'面',edge:'辺'};
export function currentSelection(api){
 const saved=selectionSnapshot(api.getState());
 const hits=restoreHits(saved,api.meshes,api.allowed);
 if(!hits)return {kind:'empty',hits:[]};
 return {kind:saved.kind,hits};
}
export function strokeResult(initial,stroke,kind,operation){
 const chosen=new Map((operation==='replace'?[]:initial).map(h=>[itemKey(kind,h),h]));
 if(operation==='pair')operation=stroke.every(h=>chosen.has(itemKey(kind,h)))?'erase':'add';
 for(const [key,hit] of new Map(stroke.map(h=>[itemKey(kind,h),h]))){
  if(operation==='erase'||operation==='toggle'&&chosen.has(key))chosen.delete(key);
  else chosen.set(key,hit);
 }
 return Array.from(chosen.values());
}
export function samplesBetween(from,to,step=4){
 const n=Math.max(1,Math.ceil(Math.hypot(to.clientX-from.clientX,to.clientY-from.clientY)/step));
 return Array.from({length:n},(_,i)=>({
  clientX:from.clientX+(to.clientX-from.clientX)*(i+1)/n,
  clientY:from.clientY+(to.clientY-from.clientY)*(i+1)/n
 }));
}

// A stroke becomes a single selection change. Never record a modelling step
// or change the permanent face/edge mode when collecting multiple targets.
export function selectionSession(api,{probe,overlay,view,radii,reset,automatic,mirror}){
 const {host,canvas,ready,getFeatures,notify}=api;
 const bar=document.createElement('div');
 bar.id='selection-session';bar.hidden=true;bar.setAttribute('role','group');bar.setAttribute('aria-label','まとめて選択');
 bar.innerHTML=`<div><strong></strong><output aria-live="polite"></output>
 <button type="button" data-kind="face">面</button><button type="button" data-kind="edge">辺</button>
 <button type="button" data-erase>消す</button><button type="button" data-back title="直前の選択を戻す（Backspace）">戻す</button>
 <button type="button" data-cancel>中止</button><button type="button" data-end>完了</button></div>
 <div data-range-ops hidden>
 <button type="button" data-op="add">追加</button>
 <button type="button" data-op="erase">解除</button>
 <button type="button" data-op="replace">入れ替え</button>
 <button type="button" data-fit></button><button type="button" data-depth></button></div>
 <small></small>`;
 host.append(bar);
 const q=s=>bar.querySelector(s);
 let session,stroke,busy=false;
 function refresh(){
  if(!session)return;
  const {kind,trace,erase,changes,region,op,crossing,scope}=session;
  const shape=region==='box'?'四角で選択':region?'投げ縄で選択':'';
  const state=api.getState(),count=kind==='edge'?state.edges.length:state.faces.length;
  q('strong').textContent=(shape||(trace?'なぞって選択':'連続選択'))+(automatic()?'・対称':'');
  q('output').textContent=count+(kind==='edge'?'本':'面');
  q('[data-range-ops]').hidden=!region;
  if(region){
   for(const b of bar.querySelectorAll('[data-op]'))b.setAttribute('aria-pressed',String(b.dataset.op===op));
   q('[data-fit]').textContent=crossing?'触れたもの':'完全に内側';
   q('[data-depth]').textContent=scope==='through'?'裏側も含む':'見える部分だけ';
   q('[data-fit]').title=crossing?'押すと範囲に収まるものだけを選びます':'押すと範囲に触れるものも選びます';
   q('[data-depth]').title=scope==='through'?'押すと見える部分だけを選びます':'押すと裏側も含めます';
  }
  q('small').textContent=(region?'左ドラッグで囲む　Ctrl で追加　Alt で解除':trace?'左ドラッグで'+icon[kind]+'を'+(erase?'解除':'追加'):'クリックで'+icon[kind]+'を追加・解除')+'　Enter で完了　Esc で中止';
  q('[data-erase]').hidden=!trace;q('[data-erase]').setAttribute('aria-pressed',String(erase));
  q('[data-back]').disabled=!changes.length;
  for(const b of bar.querySelectorAll('[data-kind]'))b.setAttribute('aria-pressed',String(b.dataset.kind===kind));
  host.dataset.collectKind=kind;
 }
 function valid(){return session&&session.revision===getFeatures()&&ready();}
 function discard(){
  if(!stroke)return;
  const id=stroke.id;stroke.gesture?.remove();stroke=null;
  if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
  overlay.clear();
 }
 function close(){
  if(!session)return;
  discard();session=null;bar.hidden=true;
  delete host.dataset.collectMode;delete host.dataset.collectKind;
  overlay.clear();view.remove();api.markEdge(null);api.render();
 }
 async function apply(next){
  if(!valid()||busy)return;
  busy=true;
  try{
   if(next.hits.some(h=>{const id=h?.object?.userData.bodyId||h?.mesh?.userData.bodyId||h?.bodyId||(typeof h==='string'?h:null);return id&&!api.allowed(id);}))
    throw Error('非表示またはロック中の部品があります。');
   await api.restore(next.hits.length?next.kind:'empty',next.hits);
  }catch(e){notify(e.message);}
  finally{busy=false;refresh();}
 }
 function start(mode,depth='visible'){
  if(!ready()){notify('加工を終了してから選択してください');return;}
  reset({keepMirror:true});api.closeCandidates();
  const initial=currentSelection(api);
  const kind=['edge','face'].includes(initial.kind)?initial.kind:api.getMode()==='edge'?'edge':'face';
  const region=['lasso','box'].includes(mode)?mode:null,trace=mode===true;
  session={revision:getFeatures(),initial,changes:[],trace,erase:false,kind,region,
   op:'add',crossing:true,scope:depth==='through'?'through':'visible'};
  host.dataset.collectMode=region||(trace?'brush':'click');
  bar.hidden=false;refresh();api.render();
 }
 async function finish(cancel){
  if(!session||busy)return;
  discard();
  if(cancel&&valid())await apply(session.initial);
  close();
 }
 function undo(){
  if(!session?.changes.length||busy)return;
  discard();const prev=session.changes.pop();
  if(['edge','face'].includes(prev.kind))session.kind=prev.kind;
  void apply(prev);
 }
 function sample(e){
  if(!stroke||!valid())return;
  const {kind,trace}=session;
  const points=trace&&stroke.last?samplesBetween(stroke.last,e):[e];
  const count=stroke.hits.size;
  for(const point of points){
   const c=probe(point,{mode:kind,radii:radii(),strokeCache:stroke.cache})[0];
   if(c?.kind===kind)stroke.hits.set(itemKey(kind,c.hit),c.hit);
  }
  stroke.last={clientX:e.clientX,clientY:e.clientY};
  if(stroke.hits.size===count)return;
  prepare(kind,[...stroke.hits.values()]);
  if(stroke)overlay.show(kind,stroke.picks,stroke.op==='erase');
 }
 function prepare(kind,hits){
  if(automatic()){
   try{
    const result=mirror(kind,hits);
    stroke.missing=result.missing;
    stroke.picks=result.hits;
   }catch(e){discard();notify(e.message);return;}
  }else stroke.picks=hits;
 }
 function down(e){
  if(e.target!==canvas||!valid()||e.button!==0||e.shiftKey||e.altKey&&!session.region)return;
  stop(e);
  if(busy||stroke)return;
  view.remove();api.cancelBox();api.markEdge(null);
  stroke={id:e.pointerId,hits:new Map(),cache:session.trace?new WeakMap():null,op:session.trace?session.erase?'erase':'add':'toggle'};
  canvas.setPointerCapture(e.pointerId);
  if(session.region){
   stroke.op=e.altKey?'erase':e.ctrlKey||e.metaKey?'add':session.op;
   stroke.gesture=rangeGesture(api,session,stroke.op==='erase');stroke.gesture.sample(e);
  }else sample(e);
 }
 function move(e){
  if(!stroke||e.pointerId!==stroke.id)return;
  stop(e);
  if(stroke.gesture)stroke.gesture.sample(e);
  else if(session?.trace)sample(e);
 }
 function end(e){
  if(!stroke||e.pointerId!==stroke.id)return;
  stop(e);
  if(!valid()||e.type!=='pointerup'||e.button!==0){discard();return;}
  if(stroke.gesture){
   try{prepare(session.kind,stroke.gesture.finish(e));}
   catch(error){discard();notify(error.message);return;}
  }else if(session.trace)sample(e);
  if(!stroke)return;
  const {picks,op,missing}=stroke,{kind,changes}=session;discard();
  if(!picks?.length)return;
  if(missing)notify('対称側が見つからない箇所は、指定した側だけ選択しました。');
  const prior=currentSelection(api),initial=prior.kind===kind?prior.hits:[];
  const result=strokeResult(initial,picks,kind,op==='toggle'&&automatic()?'pair':op);
  if(result.length===initial.length&&op!=='toggle'&&op!=='replace')return;
  changes.push(prior);
  if(changes.length>32)changes.shift();
  void apply({kind,hits:result});
 }
 window.addEventListener('pointerdown',down,true);
 window.addEventListener('pointermove',move,true);
 for(const event of ['pointerup','pointercancel'])window.addEventListener(event,end,true);
 canvas.addEventListener('lostpointercapture',e=>{if(stroke?.id===e.pointerId)discard();});
 window.addEventListener('keydown',e=>{
  if(!session||input(e)||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='Escape'||e.key==='Enter'||e.key==='Backspace'){
   stop(e);if(e.repeat)return;
   if(e.key==='Backspace')undo();else void finish(e.key==='Escape');
  }
 },true);
 for(const b of bar.querySelectorAll('[data-kind]'))b.onclick=()=>{
  if(!session||busy)return;
  discard();view.remove();session.kind=b.dataset.kind;refresh();
 };
 for(const b of bar.querySelectorAll('[data-op]'))b.onclick=()=>{
  if(!session||busy)return;
  discard();session.op=b.dataset.op;refresh();
 };
 q('[data-fit]').onclick=()=>{if(session){discard();session.crossing=!session.crossing;refresh();}};
 q('[data-depth]').onclick=()=>{if(session){discard();session.scope=session.scope==='visible'?'through':'visible';refresh();}};
 q('[data-erase]').onclick=()=>{if(session){session.erase=!session.erase;refresh();}};
 q('[data-cancel]').onclick=()=>void finish(true);q('[data-end]').onclick=()=>void finish(false);
 q('[data-back]').onclick=undo;
 function hover(e){
  if(!valid()||stroke||session.region)return;
  const hit=probe(e,{mode:session.kind,radii:radii()})[0];
  api.markEdge(hit?.kind==='edge'?hit.hit:null);view.show(hit);
 }
 return {start,close,hover,refresh,cancel:()=>void finish(true),get active(){return !!session;}};
}
