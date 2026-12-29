import * as R from 'replicad';
import {Vector3} from 'three';
import {circularSurfaceAxis,partitionFaces} from './body-revolution.js';
import {closestCadPoints} from './assembly-contact.js';
import {cutWithClearance} from './cut-clearance.js';
import {fuseSolids} from './solid-fuse.js';

const vec=p=>new Vector3(...p);
const valid=p=>Array.isArray(p)&&p.length===3&&p.every(v=>Number.isFinite(v)&&Math.abs(v)<=100000);
function pieces(body){
 const solids=body.solids;
 try{return solids.length;}finally{solids.forEach(s=>s.delete());}
}
// Partition at the silhouettes before sweeping. Sweeping sample positions
// alone leaves ribs between successive poses of a thin moving part.
function linearRange(shape,axis,travel,onProgress){
 const planes=[],faces=shape.faces;
 try{
  for(const face of faces){
   if(face.geomType==='PLANE')continue;
   if(!['CYLINDRE','SPHERE','CONE'].includes(face.geomType))
    throw Error('直線移動の範囲は平面・円筒面・球面・同軸の円錐面に対応します。移動部品の丸みを簡略化してください。');
   const {center,dir}=circularSurfaceAxis(face);
   if(face.geomType==='CONE'){
    if(Math.abs(axis.dot(dir))<.999999)throw Error('円錐面の軸に沿って移動方向を指定してください。');
    continue;
   }
   const normal=axis.clone();
   if(face.geomType==='CYLINDRE')normal.addScaledVector(dir,-axis.dot(dir));
   if(normal.length()<1e-7)continue;
   normal.normalize();
   if(!planes.some(p=>Math.abs(p.normal.dot(normal))>1-1e-8&&Math.abs(normal.dot(p.origin.clone().sub(center)))<1e-6))
    planes.push({origin:center,normal});
  }
 }finally{faces.forEach(f=>f.delete());}
 const sections=partitionFaces(shape,planes),tools=[],v=new R.Vector(axis.clone().multiplyScalar(travel).toArray());
 try{
  for(const [i,section] of sections.entries()){
   onProgress?.({stage:'移動範囲を作成しています',current:i+1,total:sections.length});
   const center=section.center;
   let n;
   try{
    const vertex=R.makeVertex(center.toTuple());
    let pos;
    try{pos=closestCadPoints(vertex,section);}finally{vertex.delete();}
    n=section.normalAt(pos.points?.[1]||center.toTuple());
    if(vec(n.toTuple()).dot(axis)<1e-8)continue;
   }finally{n?.delete();center.delete();}
   const swept=R.basicFaceExtrusion(section,v);
   if(R.measureVolume(swept)<0)swept.wrapped.Reverse();
   tools.push(swept);
  }
  if(!tools.length)throw Error('動く部品の進行方向の面を特定できません。');
  return fuseSolids([shape,...tools],{onProgress,verifyMesh:true});
 }finally{v.delete();sections.forEach(s=>s.delete());tools.forEach(t=>t.delete());}
}
export function motionRelief(bodies,p,revolve,onProgress){
 const base=bodies.get(p.target),moving=bodies.get(p.sourceBody);
 if(!base||!moving||base===moving||!valid(p.axisVector)||Math.hypot(...p.axisVector)<1e-7||
  !['rotate','slide'].includes(p.motion)||!Number.isFinite(p.clearance)||p.clearance<0||p.clearance>100||
  (p.motion==='rotate'?(!valid(p.origin)||!Number.isFinite(p.angle)||!p.angle||Math.abs(p.angle)>360):
    (!Number.isFinite(p.travel)||!p.travel||Math.abs(p.travel)>10000)))
  throw Error('動かす部品と削る相手、移動量、軸、すき間を確認してください。');
 const axis=vec(p.axisVector).normalize();
 const sweep=p.motion==='rotate'?revolve(moving,{type:'revolve',operation:'cut',target:p.target,sourceBody:p.sourceBody,bodySweep:true,
  direction:p.angle<0?'逆方向':'片側',axisVector:axis.toArray(),origin:p.origin,angle:Math.abs(p.angle)}):
  linearRange(moving,axis.multiplyScalar(Math.sign(p.travel)),Math.abs(p.travel),onProgress);
 let body;
 try{
  onProgress?.({stage:'可動範囲にすき間を加えて相手側を切削中'});
  body=cutWithClearance(base,[sweep],p.clearance);
  onProgress?.({stage:'切削後の体積を検査中'});
  const original=R.measureVolume(base),after=R.measureVolume(body),removed=original-after;
  if(!(removed>1e-6))throw Error('可動範囲と指定したすき間には削る部分がありません。');
  if(!(after>1e-6)||pieces(body)!==pieces(base))throw Error('相手側が分離するか消失します。範囲かすき間を小さくしてください。');
  onProgress?.({stage:'可動範囲の干渉を検査中'});
  const residual=body.intersect(sweep);
  try{
   if(Math.abs(R.measureVolume(residual))>Math.max(1e-6,original*1e-8))throw Error('切削後も干渉が残っています。');
  }finally{residual.delete();}
  onProgress?.({stage:'すき間を検査中'});
  let gap;
  try{gap=R.measureDistanceBetween(body,sweep);}
  catch(error){
   if(error instanceof WebAssembly.RuntimeError)throw error;
   // OCCT distance queries sometimes fail on trimmed toroidal patches.
   // Validate the volume against a slightly smaller parallel surface.
   gap=null;
  }
  let verified;
  if(!Number.isFinite(gap)){
   verified=Math.max(0,p.clearance-.001);
   if(verified){
    const inner=cutWithClearance(body,[sweep],verified);
    try{if(Math.abs(R.measureVolume(inner)-after)>Math.max(1e-6,original*1e-8))throw Error('すき間が指定値より小さくなります。');}
    finally{inner.delete();}
   }
  }else if(gap<p.clearance-1e-4)throw Error('指定したすき間を確保できません。形状を確認してください。');
  onProgress?.({stage:'切削形状を確定中',gap});
  const result={body,info:{removed,original,gap,verified,clearance:p.clearance}};
  body=null;return result;
 }finally{body?.delete();sweep.delete();}
}
