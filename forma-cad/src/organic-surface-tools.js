import {supportNonDestructiveBoolean} from './print-support-boolean.js';
import * as R from 'replicad';
import {b4Settings,makeB4Key,makeB4Socket} from './boss-b4.js';
import {placeSnapTool} from './boss-snap.js';
import {jointFrame} from './organic-analysis.js';

function validate(shape){
 const check=new (R.getOC().BRepCheck_Analyzer)(shape.wrapped,true,false),solids=shape.solids;
 try{
  if(!check.IsValid()||solids.length!==1||!(R.measureVolume(shape)>1e-6))throw Error('分割後に複数の殻ができます。B4の軸か位置を変更してください。');
 }finally{check.delete();solids.forEach(s=>s.delete());}
}
// Use exactly the same production cutting tools, including retention pockets,
// as the separate B4 key in the standard boss-joint command.
export function splitKeyed(body,s,emit,progress){
 const {center,n,idx,u}=jointFrame(s.joint),origin=center.toArray(),tmp=[],hold=q=>(tmp.push(q),q);
 const settings=b4Settings({keyAdjustment:s.joint.play??0,keyFit:'tail'});
 const box=body.boundingBox;let bounds;
 try{bounds=box.bounds;}finally{box.delete();}
 const names=[s.id,s.id+'-side',s.id+'-B4'];
 try{
  const key=placeSnapTool(hold(makeB4Key().rotate(90,[0,0,0],[1,0,0])),origin,n,u,hold);
  validate(key);
  const parts=[];
  for(const i of [0,1]){
   progress?.({stage:'B4の角穴と抜け止めを加工しています',current:i+1,total:2});
   const lo=bounds[0].map(v=>v-1),hi=bounds[1].map(v=>v+1);
   (i?lo:hi)[idx]=origin[idx];
   // Parts can be reused by further splits and intersected by inlays.
   // Keep the source triangles intact during both boolean operations.
   const side=hold(supportNonDestructiveBoolean('common',body,hold(R.makeBox(lo,hi))));
   const cutter=placeSnapTool(makeB4Socket(settings.sockets[i],hold),origin,n.clone().multiplyScalar(i?1:-1),u,hold);
   const cut=hold(supportNonDestructiveBoolean('cut',side,cutter));validate(cut);
   if(Math.abs(R.measureVolume(side)-R.measureVolume(cut))<100)throw Error('穴の周囲に十分な厚みがありません。');
   parts.push(cut);
  }
  for(const [i,obj] of [...parts,key].entries())emit(names[i],obj);
  return {partNames:names.map((id,i)=>({id,name:['有機造形 A','有機造形 B','B4 角ピン'][i]})),b4:settings};
 }finally{for(const shape of new Set(tmp.reverse()))shape.delete();}
}
