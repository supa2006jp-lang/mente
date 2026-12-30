import {Matrix4,Vector3} from 'three';
import {dimensions,axisOf} from './organic-articulation-plan.js';

// Work from assembly coordinates. Accessories inherit the rigid transform
// of the member carrying the key, not the transform of the print plate.
export function bentParts(parts,angles,lower=0){
 if(!Number.isFinite(lower)||lower<0||lower>10000)throw Error('腰を下げる量を確認してください。');
 const matrices=new Map([['main',new Matrix4().makeTranslation(0,0,-lower)]]),byKey=new Map(parts.map(p=>[p.key,p]));
 function pose(id,level=0){
  if(matrices.has(id))return matrices.get(id);
  const part=byKey.get(id);
  if(!part||level>=parts.length)throw Error('部品の親子関係を確認してください。');
  const m=pose(part.joint?.parent||part.owner||'main',level+1).clone();
  if(part.joint&&angles[id]){
   const q=dimensions(part.joint.spec),pos=q.center;
   const n=new Vector3(...q.n),direction=new Vector3().setComponent(axisOf(q.facing),q.facing[1]==='+'?1:-1);
   const axes=[n.clone().cross(direction).normalize(),direction,n];
   m.multiply(new Matrix4().makeTranslation(...pos));
   for(const [k,axis] of axes.entries()){
    const angle=angles[id][k]??0;
    if(!Number.isFinite(angle)||Math.abs(angle)>180)throw Error('関節の角度を確認してください。');
    m.multiply(new Matrix4().makeRotationAxis(axis,angle*Math.PI/180));
   }
   m.multiply(new Matrix4().makeTranslation(...pos.map(v=>-v)));
  }
  matrices.set(id,m);return m;
 }
 return parts.map(p=>pose(p.key));
}

export const wearIds=['shirt','flankR','flankL','pack','hat'];
export function requestPose(angles,parts){
 const pose={};
 for(const [key,v] of Object.entries(angles)){
  if(!parts.some(p=>p.key===key&&p.joint)||!Array.isArray(v)||v.length!==3||v.some(a=>!Number.isFinite(a)||Math.abs(a)>90))
   throw Error('動かす関節と角度を確認してください。');
  if(v.some(a=>a!==0))pose[key]=v.slice();
 }
 return pose;
}
