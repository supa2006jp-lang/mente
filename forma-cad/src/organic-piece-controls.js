import {unpair} from './organic-unpair.js';
import {hitPart,baseAt,choosePart,chosen,groupParts,positionParts,basisFor,partRows,nearestHit} from './organic-parts.js';
import {library,savePiece,forgetPiece,placePiece} from './organic-parts-library.js';
import {mirrorRow} from './organic-shapes.js';
import {motifs} from './organic-motif.js';

export function clearPartPick(t){
 t.picked='';t.partKeys=[];t.flipPick=false;t.partTitle='';t.forgetPiece=false;
 reset(t);
}
function reset(t){t.pieceDelta=[0,0,0];t.pieceFactor=100;t.pieceTurn=0;}
export function pieceController(t,ui){
 function option(k,v){
  if(k.startsWith('pieceItem-')){
   const key=k.slice(10),keys=new Set(t.partKeys);
   if(v){keys.add(key);t.picked=key;}
   else{keys.delete(key);if(t.picked===key)t.picked=keys.values().next().value||'';}
   t.partKeys=[...keys];t.flipPick=false;
   const a=chosen(ui.shape(),t).find(r=>r.key===key);
   if(a&&keys.size===1)t.partTitle=a.p.bundleName||a.name;
   ui.repaint();return true;
  }
  if(k==='customPiece'){t.customPiece=+v;t.forgetPiece=false;return true;}
  if(k==='pieceTitle'){t.partTitle=v;return true;}
  if(/^pieceDelta[012]$/.test(k)){t.pieceDelta[+k.at(-1)]=v===''?0:+v;return true;}
  if(['pieceInk','pieceSize','pieceRoll','pieceScale','pieceFactor','pieceTurn'].includes(k)){
   t[k]=v===''?NaN:+v;return true;
  }
  return false;
 }
 function action(k){
  const s=ui.shape();
  if(k==='unpair'){ui.change(o=>{unpair(o,t);reset(t);});return true;}
  if(k.startsWith('piece-')){
   const key=k.slice(6);
   if(key!=='mine'&&!Object.hasOwn(motifs,key))return false;
   t.piece=key;t.forgetPiece=false;
   t.pieceSize=({eye:7,nose:6,ear:9,beak:9,paw:12})[key]||8;
   ui.repaint();return true;
  }
  if(!['pickPage','libraryPage','findLoose','pieceClear','storePiece','forgetPiece','bundle','unbundle','pieceHide','pieceDelete','movePieces','nearestPiece','toInk','toLayer','toBranch'].includes(k))return false;
  const selected=chosen(s,t);
  if(k==='pickPage'||k==='libraryPage')ui.page(k==='pickPage'?'parts':'library');
  else if(k==='pieceClear'){clearPartPick(t);ui.repaint();}
  else if(k==='findLoose'){
   const a=partRows(s).find(e=>e.q.detached||e.q.orphan);
   if(a){choosePart(s,t,a.key);ui.repaint();}
  }else if(k==='storePiece'){
   savePiece(localStorage,s,t);
   t.piece='mine';t.customPiece=0;t.pieceScale=100;t.pieceRoll=0;t.forgetPiece=false;
   ui.page('library');ui.note('自作パーツに登録しました。配置したい場所を選べます。');
  }else if(k==='forgetPiece'){
   if(t.forgetPiece){
    forgetPiece(localStorage,t.customPiece);t.customPiece=0;
    if(!library(localStorage).length)t.piece='eye';
   }
   t.forgetPiece=!t.forgetPiece;ui.repaint();
  }else if(k==='toLayer'){
   const a=selected.find(a=>['surface','cuts'].includes(a.k));
   if(a){t.layer=a.k+a.i;ui.page('layers');}
  }else if(k==='toInk'){
   t.regionIndex=selected.find(a=>a.k==='regions').i;ui.page('colors');ui.scrollInk();
  }else if(k==='toBranch'){
   const a=selected.find(a=>a.k==='branches');ui.branch({kind:'branch'+a.i,i:Math.floor(a.p.points.length/2)});
  }else if(k==='bundle'||k==='unbundle')ui.change(o=>groupParts(o,t,k==='unbundle'));
  else if(k==='pieceHide')ui.change(()=>{
   const hide=!selected.every(a=>a.p.hidden);
   for(const a of selected)a.p.hidden=hide;
  });
  else if(k==='pieceDelete')ui.change(o=>{
   for(const a of [...selected].sort((a,b)=>b.i-a.i))o[a.k].splice(a.i,1);
   clearPartPick(t);
  });
  else if(k==='movePieces'){
   const args={offset:t.pieceDelta.slice(),roll:t.pieceTurn,factor:t.pieceFactor/100};
   ui.change(o=>{positionParts(o,t,args);reset(t);});
  }else if(k==='nearestPiece'){
   const {origin}=basisFor(selected);
   const hit=nearestHit(ui.mesh(),origin.toArray());
   t.flipPick=false;
   ui.change(o=>positionParts(o,t,{hit,reconnect:true}));
  }
  return true;
 }
 function place(hit){
  const stamp=t.brush==='stamp';
  const custom=stamp&&t.piece==='mine'?library(localStorage)[t.customPiece]:null;
  if(stamp&&t.piece==='mine'&&!custom)throw Error('登録したパーツを選び直してください。');
  ui.stop();
  ui.change(o=>{
   if(stamp)placePiece(o,t,hit,custom);
   else positionParts(o,t,{hit,reconnect:true});
   reset(t);t.panel='parts';
  });
  ui.top();
 }
 function markers(s){
  try{
   return chosen(s,t).map(a=>a.p.mirror&&t.flipPick?mirrorRow(s,a.center):a.center);
  }catch{return [];}
 }
 return {option,action,place,markers};
}

// A passive click also works in the basic/layer/colour panels. Only the
// dedicated parts panel captures a drag; a camera orbit never edits a part.
export function bindPiecePick(view,api){
 const {canvas,controls}=view;
 const signals=new AbortController(),on=(name,fn)=>canvas.addEventListener(name,fn,{capture:true,passive:false,signal:signals.signal});
 const pos=e=>{const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];};
 const consume=e=>{e.stopImmediatePropagation();e.preventDefault();};
 let gesture=null;
 const clear=()=>{
  const g=gesture;gesture=null;
  if(g?.owned){
   controls.enabled=true;
   if(canvas.hasPointerCapture(g.id))canvas.releasePointerCapture(g.id);
   api.trace();
  }
 };
 on('pointerdown',e=>{
  const {s,tool:t,ready,busy,grow,draw,easy}=api.state();
  if(easy||!s||!ready||busy||grow||draw||t.brush||!e.isPrimary||e.button||gesture||
    !['base','layers','colors','parts'].includes(t.panel))return;
  const start=pos(e);
  // The first click of a centreline double-click belongs to point insertion.
  if(api.onGuide(start))return;
  const hit=view.hit(start);
  if(!hit)return;
  const item=hitPart(s,hit,api.state().motion),base=!item&&!e.shiftKey&&!e.ctrlKey&&baseAt(s,hit);
  if(!item&&!base)return;
  const owned=!!item&&t.panel==='parts';
  if(owned){consume(e);canvas.setPointerCapture(e.pointerId);controls.enabled=false;}
  gesture={id:e.pointerId,item,base,start,hit,owned,shift:e.shiftKey||e.ctrlKey,moved:false};
 });
 on('pointermove',e=>{
  if(!gesture||gesture.id!==e.pointerId)return;
  const p=pos(e),g=gesture;
  if(Math.hypot(p[0]-g.start[0],p[1]-g.start[1])>4)g.moved=true;
  if(g.owned){consume(e);if(g.moved)api.trace(g.start,p);}
 });
 on('pointerup',e=>{
  if(!gesture||gesture.id!==e.pointerId)return;
  const g=gesture,p=pos(e);
  if(g.owned)consume(e);
  clear();
  if(g.moved&&!g.owned)return;
  const {s,tool:t}=api.state();
  if(!s)return;
  if(g.base){clearPartPick(t);api.handle(g.base);return;}
  const {key,flip}=g.item;
  if(!g.shift&&t.partKeys.includes(key)&&g.owned){t.picked=key;t.flipPick=flip;}
  else choosePart(s,t,key,g.shift,flip);
  reset(t);api.page('parts');
  if(!g.moved)return;
  const end=view.hit(p);
  if(!end){api.note('立体の上までドラッグしてください。移動は取り消しました。',true);return;}
  const offset=end.point.map((v,i)=>v-g.hit.point[i]);
  api.change(o=>positionParts(o,t,{offset}));
 });
 on('pointercancel',clear);on('lostpointercapture',clear);
 return {dragging:()=>!!gesture?.owned,cancel:clear,dispose(){clear();signals.abort();}};
}
