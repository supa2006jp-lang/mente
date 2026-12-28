import {exchangeMotionInputs} from './coil-motion-inputs.js';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import * as R from 'replicad';
import {createCoilMotionChecker} from './coil-motion.js';
import {checkDetentSteps} from './coil-detent.js';
import {checkLatchSteps} from './coil-latch.js';
import {finishCadSteps} from './cad-steps.js';
import {meshCoilLid,earlyCoilMesh} from './coil-display.js';
import {buildCoilLid} from './coil-parts.js';
let body,lid,checker,slot,seating,warm,angles,initialized=false;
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
 checker?.delete();body?.delete();lid?.delete();checker=body=lid=slot=seating=warm=angles=undefined;
}
// A cold warm-up may be awaiting WASM when init or clear arrives. Process
// requests in order so those messages can never race the native objects.
let pending=Promise.resolve();
self.onmessage=({data})=>{pending=pending.then(()=>handle(data));};
async function handle(data){
 if(data.type==='prime'){prepare().catch(()=>{});return;}
 try{
  if(data.type==='clear'){clear();return;}
  if(data.type==='warmAngle'){
   if(!warm||warm.sequence!==data.key||!checker||!data.sample||angles.size>=3)return;
   try{
    const check=checker.check(data.sample);
    angles.set(data.sample.turns,check);
   }catch(error){
    // A speculative calculation can never approve or reject an edit.
    // Retry the normal check with the final validated table.
    if(error instanceof WebAssembly.RuntimeError)throw error;
   }
   return;
  }
  if(warm&&data.type!=='init'&&data.type!=='lockRange')clear();
  if(data.type==='warmGeometry'){
   if(checker)return;
   try{
    if(!initialized)await prepare();
    body=R.deserializeShape(data.body).asShape3D();lid=R.deserializeShape(data.lid).asShape3D();
    checker=createCoilMotionChecker(body,lid,data.q);
    const exchange=exchangeMotionInputs(checker,data.inputs);
    // The producer already owns the envelope. It can check the rim while
    // another solver removes the moving arm from the fixed body.
    let seat;
    try{if(data.seat&&data.inputs?.out.clearance)seat=checker.primeSeat(data.seat);}
    finally{await exchange;}
    if(data.seat&&!seat)seat=checker.primeSeat(data.seat);
    if(!data.seat)checker.prime();
    angles=new Map();warm={sequence:data.key,body:data.body,lid:data.lid,key:JSON.stringify(data.q),seat};
   }catch{clear();}
   return;
  }
  if(data.type==='lockRange'){
   const loading=prepare();
   self.postMessage({ticket:data.ticket,type:'loading'});
   await loading;
   const solve=data.q.latchStyle==='ridge'?checkDetentSteps:checkLatchSteps;
   const result=finishCadSteps(solve(data.q,null,data.range));
   self.postMessage({ticket:data.ticket,result});return;
  }
  if(data.type==='lidMesh'||data.type==='bodyMesh'){
   await prepare();
   const result=data.type==='bodyMesh'?earlyCoilMesh(data.brep):meshCoilLid(data.brep);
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
   // Deliver the exact solid first. The parent can validate and place it
   // while this same engine continues tessellating the lid.
   const pendingMesh=!data.q.autoFillet&&result.brep.length<=4*1024*1024;
   self.postMessage({type:'lid',...result,pendingMesh});
   if(!pendingMesh)return;
   const mesh=earlyCoilMesh(result.brep,true);
   const buffers=mesh?[mesh.vertices.buffer,mesh.normals.buffer,mesh.triangles.buffer]:[];
   self.postMessage({type:'lidMesh',mesh},[...new Set(buffers)]);return;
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
   await exchangeMotionInputs(checker,data.inputs);
   const primedSeat=primed&&warm.seat;
   slot=data.slot;seating=data.seating;warm=undefined;
   self.postMessage({slot,ready:true,primed,primedSeat,primedAngles:angles?[...angles.keys()]:[],reused:checker.reused});
  }else if(data.type==='sample'&&checker&&data.slot===slot&&Number.isInteger(data.index)){
   const old=angles?.get(data.sample.turns);
   const early=!!old&&!data.sample.probeSeat&&old.deflection===data.sample.deflection;
   self.postMessage({slot,index:data.index,early,check:early?old:checker.check(data.sample,seating)});
  }else throw Error('開閉の検査要求が一致しません');
 }catch(error){
  self.postMessage({slot:data.slot,error:typeof error==='number'?'開閉の形状計算に失敗しました':error.message||String(error),infrastructure:!initialized});
  clear();
 }
}
