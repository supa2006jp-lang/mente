import {Raycaster,Vector3} from 'three';
import {basisFor} from './frames.js';

// Recommendations describe the last new feature on this exact solid, never
// an item loaded from a document or a replay of a previously used command.
export function nextStep(feature,ctx,holes,focus){
 if(!feature||feature.suppressed||ctx.ids.length!==1||ctx.faceCount>1)return;
 const body=ctx.ids[0];
 if(feature.hole){
  if(feature.target!==body||feature.holeSlot||feature.holeMate||feature.holeBatch&&feature.holeBatch.role!=='main'||
     feature.counterbore||feature.countersink||feature.capBolt||feature.holeChamfer?.entry)return;
  const bore=holes.find(h=>h.id===feature.id&&!h.reason&&!h.threaded)?.mouths.find(m=>m.target===body);
  if(!bore||focus&&focus.id!==feature.id)return;
  // Single holes also have a 'main' batch tag. Skip multi-hole batches:
  // the last array element is not necessarily the hole the user intends.
  if(feature.holeBatch&&ctx.history.some(f=>f!==feature&&f.holeBatch?.group===feature.holeBatch.group))return;
  if(ctx.kind==='body'||focus)return {bore,after:'穴あけ'};
  return;
 }
 if(focus)return;
 if(feature.kind==='extrusion'&&(feature.id===body||feature.target===body)){
  const ids=ctx.kind==='edge'?['fillet','chamfer']:ctx.kind==='plane'?['hole','shell']:['direct-fillet','direct-chamfer'];
  return {ids,after:feature.operation==='cut'?'切り取り':'押し出し'};
 }
 if(feature.spec?.target!==body)return;
 switch(feature.spec.type){
  case 'shell':return {ids:['cut-tool','hole','direct-fillet'],after:'シェル'};
  case 'fillet':case 'chamfer':return {ids:['dimension-measure-open'],after:feature.spec.type==='fillet'?'フィレット':'面取り'};
 }
}

// Probe outwards from *inside* the drilled opening. A hit on the opposite
// wall, a floor or a different radius must not start a thread command.
export function boreWall(mesh,bore){
 if(!mesh?.visible||mesh.userData.bodyId!==bore.target||!(bore.diameter>0)||!bore.depth)return;
 const {u,v,n}=basisFor(bore),r=bore.diameter/2;
 const axis=new Vector3(bore.x,bore.y,bore.z),length=Math.abs(bore.depth);
 const ray=new Raycaster();ray.far=r+Math.max(.02,r*.01);
 mesh.updateWorldMatrix(true,false);
 for(const depth of new Set([Math.min(length/2,Math.max(.15,r*.2)),length/2,Math.min(.07,length/3)])){
  ray.ray.origin.copy(axis).addScaledVector(n,Math.sign(bore.depth)*depth);
  for(const dir of [u,v,u.clone().negate(),v.clone().negate()]){
   ray.ray.direction.copy(dir);
   const hit=ray.intersectObject(mesh,false)[0];
   if(hit&&Math.abs(hit.distance-r)<Math.max(.02,r*.01)&&hit.face.normal.dot(dir)<-.92)return hit;
  }
 }
}
