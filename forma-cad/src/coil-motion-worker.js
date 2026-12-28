import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import * as R from 'replicad';
import {createCoilMotionChecker} from './coil-motion.js';
import {checkDetentSteps} from './coil-detent.js';
import {checkLatchSteps} from './coil-latch.js';
import {finishCadSteps} from './cad-steps.js';
import {meshCoilLid} from './coil-display.js';
import {buildCoilLid} from './coil-parts.js';
let body,lid,checker,slot,seating,warm,initialized=false;
let ready;
function prepare(){
 return ready??=initialize().catch(e=>{ready=null;throw e;});
}
async function initialize(){
 const response=await fetch(new URL('replicad_single.wasm',self.location.href));
 if(!response.ok)throw Error('CADエンジンを取得できませんでした');
 R.setOC(await init({wasmBinary:await response.arrayBuffer()}));initialized=true;
}
function clear(){
 checker?.delete();body?.delete();lid?.delete();checker=body=lid=slot=seating=warm=undefined;
}
self.onmessage=async({data})=>{
 if(data.type==='prime'){prepare().catch(()=>{});return;}
 try{
  if(data.type==='clear'){clear();return;}
  if(warm&&data.type!=='init')clear();
  if(data.type==='warmGeometry'){
   if(!initialized||checker)return;
   try{
    body=R.deserializeShape(data.body).asShape3D();lid=R.deserializeShape(data.lid).asShape3D();
    checker=createCoilMotionChecker(body,lid,data.q);
    checker.prime();
    warm={body:data.body,lid:data.lid,key:JSON.stringify(data.q)};
   }catch{clear();}
   return;
  }
  if(data.type==='lockRange'){
   await prepare();
   const solve=data.q.latchStyle==='ridge'?checkDetentSteps:checkLatchSteps;
   const result=finishCadSteps(solve(data.q,null,data.range));
   self.postMessage({ticket:data.ticket,result});return;
  }
  if(data.type==='lidMesh'){
   await prepare();
   const result=meshCoilLid(data.brep);
   const buffers=result?[result.vertices,result.normals,result.triangles].filter(ArrayBuffer.isView).map(v=>v.buffer):[];
   self.postMessage({ticket:data.ticket,result},[...new Set(buffers)]);return;
  }
  if(data.type==='buildLid'){
   const loading=prepare();
   // The nested worker has fetched its module and started its own WASM
   // request. Let the parent build the body while that request finishes.
   self.postMessage({type:'building'});
   await loading;
   const result=buildCoilLid(data.q,progress=>self.postMessage({progress}));
   self.postMessage({type:'lid',...result});return;
  }
  if(data.type==='init'&&(!checker||warm)){
   await prepare();
   // A result from another revision, even with the same nominal dimensions,
   // must not use this worker's native arm or verified thread envelope.
   const primed=!!warm&&warm.body===data.body&&warm.lid===data.lid&&warm.key===JSON.stringify(data.q);
   if(!primed){
    clear();
    body=R.deserializeShape(data.body).asShape3D();lid=R.deserializeShape(data.lid).asShape3D();
    checker=createCoilMotionChecker(body,lid,data.q);
   }
   slot=data.slot;seating=data.seating;warm=undefined;
   self.postMessage({slot,ready:true,primed});
  }else if(data.type==='sample'&&checker&&data.slot===slot&&Number.isInteger(data.index)){
   self.postMessage({slot,index:data.index,check:checker.check(data.sample,seating)});
  }else throw Error('開閉の検査要求が一致しません');
 }catch(error){
  self.postMessage({slot:data.slot,error:typeof error==='number'?'開閉の形状計算に失敗しました':error.message||String(error),infrastructure:!initialized});
  clear();
 }
};
