import * as R from 'replicad';
import {offsetSolid} from './enclose.js';
import {fuseSolids} from './solid-fuse.js';

const shells=shape=>Array.from(R.iterTopo(shape.wrapped,'shell'),s=>R.cast(s));
const tol=1e-5;
const fail='収納部をひと続きにできません。接触面を広げるか、本体の壁厚を小さくしてください。';

function singleCavity(shape,hold){
 const solids=shape.solids.map(hold),faces=shells(shape).map(hold);
 if(solids.length!==1||faces.length!==1||R.measureVolume(shape)<=tol)throw Error(fail);
 return faces[0];
}

// Only the two small bevels at the hinge can get closer to the cavity than
// the specified wall. Protect the ceiling there with a single symmetric ramp.
// No partition or flange runs around the split inside the storage space.
function protectCeiling(core,s,pos,hold){
 if(!pos.recess)return core;
 const half=pos.length/2+s.gap+.05+s.bodyWall;
 const limit=pos.recess+Math.SQRT2*s.bodyWall;
 const wedge=hold(R.draw([-limit-.2,.2]).lineTo([0,-limit]).lineTo([limit+.2,.2])
  .close().sketchOnPlane('XY',-half).extrude(2*half));
 return hold(core.cut(wedge));
}

export function checkContainerFit(frame,boxes,s){
 if(s.bodyMode==='keep')return;
 if(frame.radii)throw Error('点や線で接する円柱には収納用の開口を作れません。平らな端面を合わせるか「元のまま」を選んでください。');
 const [a,b]=boxes;
 const bound=Math.min(...[1,2].map(i=>(Math.min(a[1][i],b[1][i])-Math.max(a[0][i],b[0][i]))/2));
 if(s.bodyWall+tol>=bound)throw Error('壁厚 '+s.bodyWall+' mm では開口が残りません。壁厚を '+Number(bound.toFixed(4))+' mm 未満にするか、「元のまま」を選んでください。');
 const depth=Math.min(a[1][0]-a[0][0],b[1][0]-b[0][0]);
 if(s.bodyWall>depth+tol)throw Error('片側が壁厚より薄いため収納部が開きません。壁厚を '+Number(depth.toFixed(4))+' mm 以下にしてください。');
}

// First reverse the print clearance. A single inward offset of the union
// gives both parts the same opening even when their outer profiles differ.
// Cutting each half with that same tool then restores the running clearance.
export function hollowHingeBodies(local,pair,s,pos,hold,checkSolid){
 if(s.bodyMode==='keep')return {shapes:pair,capacity:0};
 const shift=i=>(i?1:-1)*s.gap/2;
 const stock=local.map((body,i)=>hold(body.clone().translate([-shift(i),0,0])));
 let core,volume;
 try{
  const joined=hold(fuseSolids(stock));
  const outer=singleCavity(joined,hold);
  const copy=hold(R.deserializeShape(joined.serialize()).asShape3D());
  core=protectCeiling(hold(offsetSolid(copy,-s.bodyWall,false)),s,pos,hold);
  const inner=singleCavity(core,hold);
  const distance=R.measureDistanceBetween(outer,inner);
  volume=R.measureVolume(core);
  if(!Number.isFinite(distance)||distance<s.bodyWall-tol||!Number.isFinite(volume)||volume>=R.measureVolume(joined)-tol)throw Error(fail);
 }catch(error){
  if(error instanceof WebAssembly.RuntimeError)throw error;
  throw Error(fail);
 }
 let capacity=0;
 const shapes=pair.map((assembly,i)=>{
  const tool=hold(core.clone().translate([shift(i),0,0]));
  const result=hold(assembly.cut(tool));
  checkSolid(result);
  // A blind void has an extra shell. Never return two independent sealed
  // chambers. A lid exactly as thin as the requested wall can stay flat.
  if(shells(result).map(hold).length!==1)throw Error('収納部が閉じています。壁厚を小さくして、接触面に開口を確保してください。');
  const removed=R.measureVolume(assembly)-R.measureVolume(result);
  if(!Number.isFinite(removed)||removed < -tol)throw Error(fail);
  capacity+=removed;
  return result;
 });
 if(Math.abs(capacity-volume)>Math.max(tol,volume*1e-7))throw Error(fail);
 return {shapes,capacity};
}
