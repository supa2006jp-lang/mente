import * as R from 'replicad';
import {readGuards} from './workshop-settings.js';

function tool({center:c,size:s,shape}){
 const k='XYZ'.indexOf(shape);
 if(k<0)return R.makeBox(c.map((v,i)=>v-s[i]/2),c.map((v,i)=>v+s[i]/2));
 const axis=[0,1,2].map(i=>+(k===i)),base=c.map((x,i)=>x-axis[i]*s[k]/2);
 return R.makeCylinder(s[(k+1)%3]/2,s[k],base,axis);
}
function volume(shape){
 if(!shape)return 0;
 const v=Math.abs(R.measureVolume(shape));
 if(!Number.isFinite(v))throw Error('領域の体積が不明です。');
 return v;
}
// Subtract in both directions. A relocated hole can keep the total volume.
export function checkGuards(before,after,rows,sameSource=()=>false,progress){
 const warnings=[];
 for(const r of readGuards(rows)){
  if(!r.enabled)continue;
  const a=before.get(r.target),b=after.get(r.target);
  if((!a&&!b)||(a&&b&&sameSource(a,b)))continue;
  progress?.({stage:'加工禁止領域を検査　'+r.label});
  let box,old,now,common;
  try{
   box=tool(r);
   if(a)old=a.intersect(box);
   if(b)now=b.intersect(box);
   const left=volume(old),right=volume(now);
   if(left>1e-8&&right>1e-8)common=old.intersect(now);
   const shared=volume(common),eps=Math.max(1e-7,Math.max(left,right)*1e-9);
   if(shared>Math.min(left,right)+eps)throw Error('差分を判定できません。');
   const loss=left-shared,gain=right-shared;
   if(loss>eps||r.mode==='both'&&gain>eps||!b)warnings.push({id:r.id,label:r.label,loss:Math.max(0,loss),gain:Math.max(0,gain),missing:!b});
  }catch{warnings.push({id:r.id,label:r.label,unknown:true});}
  finally{for(const shape of [common,old,now,box])shape?.delete();}
 }
 return {warnings};
}
export function protectChanges(features,operation,build,sameSource,progress){
 const before=build(features);let after;
 try{after=build(operation.after);return checkGuards(before,after,operation.guards,sameSource,progress);}
 finally{for(const group of [before,after])group?.forEach(s=>s.delete());}
}
