import {Quaternion,Vector3} from 'three';
import * as R from 'replicad';
import {supportNonDestructiveBoolean as combine,supportOverlapVolume} from './print-support-boolean.js';
import {bentParts,requestPose,wearIds} from './organic-kit-kinematics.js';

// All solids are still in assembly coordinates here. The stock, pin and
// moving member are read-only. Never cut through the sleeve of a D key.
export function reliefPlan(parts,reliefs){
 if(!Array.isArray(reliefs)||reliefs.length>12)throw Error('衣装の調整は12か所までです。元に戻してもう一度調整してください。');
 return reliefs.map(({panel,mover,pose})=>{
  const i=parts.findIndex(p=>p.key===panel),j=parts.findIndex(p=>p.key===mover);
  if(i<0||j<0||i===j||!wearIds.includes(panel)||!parts[i].pin||!pose)
   throw Error('衣装に合わせた部品が変わりました。「衣装の削りを解除」してください。');
  const m=bentParts(parts,requestPose(pose,parts));
  if(m[i].equals(m[j]))throw Error('この姿勢では衣装との位置関係が変わりません。衣装の削りを解除してください。');
  return {i,j,relative:m[i].clone().invert().multiply(m[j])};
 });
}
function cutter(stock,m,delta){
 const q=new Quaternion().setFromRotationMatrix(m).normalize();
 const axis=new Vector3(q.x,q.y,q.z),d=new Vector3().setFromMatrixPosition(m);
 const box=stock.boundingBox;
 let shape;
 try{
  // Allow for the chord difference between the mesh and the CAD surface.
  // Use a small allowance proportional to each moving part.
  shape=stock.clone().scale(1.002,box.center);
  if(axis.length()>1e-8)shape=shape.rotate(2*Math.atan2(axis.length(),q.w)*180/Math.PI,[0,0,0],axis.normalize().toArray());
  return shape.translate(d.add(new Vector3(...delta)).toArray());
 }catch(e){shape?.delete();throw e;}
 finally{box.delete();}
}
export function trimClothing(parts,k,plan,solid,progress){
 if(!k.reliefs?.length)return;
 const rows=parts.map(p=>{
  const key=p.section.slice(4);
  return {key,...plan.find(f=>f.id===key)};
 });
 for(const {i,j,relative} of reliefPlan(rows,k.reliefs)){
  const p=parts[i],q=parts[j],{normal,origin,fit}=rows[i];
  progress?.({stage:p.name+'と'+q.name+'が当たる所だけを削っています'});
  let tool,keep,next;
  try{
   keep=R.makeCylinder(fit.pin/2+fit.gap+.95,fit.depth+fit.gap+.95,origin,normal);
   const before=R.measureVolume(p.shape);
   // A translated envelope around concave petals leaves a small
   // clearance even at recessed edges where a radial scale would fail.
   const offsets=q.section==='kit-prop'?Array.from({length:8},(_,i)=>[1,2,4].map(k=>i&k?1:-1)):[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]];
   for(const v of offsets){
    const shift=new Vector3(...v).applyAxisAngle(new Vector3(2,3,5).normalize(),.27).multiplyScalar(.17).toArray();
    tool=cutter(q.shape,relative,shift);
    if(supportOverlapVolume(keep,tool)>.0001)throw Error('軸穴の周囲が薄くなります。');
    next=combine('cut',p.shape,tool);
    p.shape.delete();p.shape=next;next=null;tool.delete();tool=null;
   }
   const volume=solid(p.shape,p.name);
   if(volume<before*.65)throw Error('衣装の削り量が多すぎます。');
  }catch(e){
   if(e instanceof WebAssembly.RuntimeError)throw e;
   throw Error(p.name+'を調整できません。'+(e.message||'形状を確認してください。')+' 角度を小さくするか、衣装の削りを解除してください。');
  }finally{next?.delete();keep?.delete();tool?.delete();}
 }
}
