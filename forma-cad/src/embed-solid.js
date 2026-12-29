import * as R from 'replicad';
import {solidBounds} from './trial-geometry.js';
import {insertPlan,upTurns,hexCorners} from './embed-plan.js';

function tool(kind,w,h,center){
 if(kind==='magnet')return R.makeCylinder(w/2,h,center);
 const corners=hexCorners(w),d=R.draw(corners[0]);
 for(const pt of corners.slice(1))d.lineTo(pt);
 return d.close().sketchOnPlane('XY',center[2]).extrude(h).translate([center[0],center[1],0]);
}
export function insertCavity(body,spec,emit){
 if(!body)throw Error('封入する部品が見つかりません。');
 const info=insertPlan(spec),{bottom,width,height}=info,{kind,x,y,up,wall}=spec;
 const turn=upTurns[up],center=[0,0,0];
 let aligned,core,envelope,overlap,result;
 try{
  aligned=turn?body.clone().rotate(turn[0],center,turn[1]):body.clone();
  const [lo]=solidBounds(aligned),pos=[x,y,lo[2]+bottom];
  core=tool(kind,width,height,pos);
  envelope=tool(kind,width+wall*2,height+wall*2,[x,y,pos[2]-wall]);
  overlap=aligned.intersect(envelope);
  const v=Math.abs(R.measureVolume(envelope)),inside=Math.abs(R.measureVolume(overlap));
  if(!Number.isFinite(inside)||Math.abs(v-inside)>Math.max(1e-5,v*1e-7))
   throw Error('封入部が外側や別の空洞に近すぎます。位置・底厚・周囲の肉厚を見直してください。');
  result=aligned.cut(core);
  const diff=Math.abs(R.measureVolume(aligned))-Math.abs(R.measureVolume(result));
  if(!Number.isFinite(diff)||diff<1e-7||Math.abs(diff-Math.abs(R.measureVolume(core)))>Math.max(1e-5,diff*1e-6))
   throw Error('指定した空洞を正しく加工できません。');
  if(turn)result=result.rotate(-turn[0],center,turn[1]);
  emit(spec.target,result);
  return {...info,up,kind,removed:diff};
 }finally{for(const p of [aligned,core,envelope,overlap,result])p?.delete();}
}
