import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import * as R from 'replicad';
import {createCoilMotionChecker} from './coil-motion.js';
let body,lid,checker,slot,initialized=false,starting=false;
self.onmessage=async({data})=>{
 try{
  if(data.type==='init'&&!starting){
   starting=true;slot=data.slot;
   const response=await fetch(new URL('replicad_single.wasm',self.location.href));
   if(!response.ok)throw Error('CADエンジンを取得できませんでした');
   R.setOC(await init({wasmBinary:await response.arrayBuffer()}));initialized=true;
   body=R.deserializeShape(data.body).asShape3D();lid=R.deserializeShape(data.lid).asShape3D();
   checker=createCoilMotionChecker(body,lid,data.q,data.seating);
   self.postMessage({slot,ready:true});
  }else if(data.type==='sample'&&checker&&data.slot===slot&&Number.isInteger(data.index)){
   self.postMessage({slot,index:data.index,check:checker.check(data.sample)});
  }else throw Error('開閉の検査要求が一致しません');
 }catch(error){
  self.postMessage({slot:data.slot,error:typeof error==='number'?'開閉の形状計算に失敗しました':error.message||String(error),infrastructure:!initialized});
  checker?.delete();body?.delete();lid?.delete();checker=body=lid=undefined;
 }
 // The parent terminates this short-lived engine after the queue completes,
 // on cancellation, or on failure, releasing its WASM heap and native solids.
};
