import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import * as R from 'replicad';
import {createCoilMotionChecker} from './coil-motion.js';
import {buildCoilLid} from './coil-parts.js';
let body,lid,checker,slot,initialized=false;
async function prepare(){
 if(initialized)return;
 const response=await fetch(new URL('replicad_single.wasm',self.location.href));
 if(!response.ok)throw Error('CADエンジンを取得できませんでした');
 R.setOC(await init({wasmBinary:await response.arrayBuffer()}));initialized=true;
}
function clear(){
 checker?.delete();body?.delete();lid?.delete();checker=body=lid=slot=undefined;
}
self.onmessage=async({data})=>{
 try{
  if(data.type==='clear'){clear();return;}
  if(data.type==='buildLid'){
   await prepare();
   self.postMessage({type:'building'});
   const result=buildCoilLid(data.q,progress=>self.postMessage({progress}));
   self.postMessage({type:'lid',...result});return;
  }
  if(data.type==='init'&&!checker){
   await prepare();slot=data.slot;
   body=R.deserializeShape(data.body).asShape3D();lid=R.deserializeShape(data.lid).asShape3D();
   checker=createCoilMotionChecker(body,lid,data.q,data.seating);
   self.postMessage({slot,ready:true});
  }else if(data.type==='sample'&&checker&&data.slot===slot&&Number.isInteger(data.index)){
   self.postMessage({slot,index:data.index,check:checker.check(data.sample)});
  }else throw Error('開閉の検査要求が一致しません');
 }catch(error){
  self.postMessage({slot:data.slot,error:typeof error==='number'?'開閉の形状計算に失敗しました':error.message||String(error),infrastructure:!initialized});
  clear();
 }
};
