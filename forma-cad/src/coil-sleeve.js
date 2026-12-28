// The joint is prepared as two short, independent sleeves. The only join
// surfaces are the shoulder and a cylinder outside the largest groove.
// Their position is independent of the outline, height and end-wall size.
import * as R from 'replicad';
import {fuseSolid} from './solid-fuse.js';
import {detentDimensions,detentShapes} from './coil-detent.js';
import {latchDimensions,latchShapes} from './coil-latch.js';
import {lockSide,disposeLockTools} from './coil-lock-machining.js';
import {attachCoilStop,cutCoilStopPocket} from './coil-stop.js';
import {cutCoilMouthRunout} from './coil-runout.js';

function sleeveKey(q,body,radius,ridge,trim=0){
 // All dimensions are resolved after automatic fit/strength adjustments.
 // Do not round nominal sizes or use q.split, placement or face IDs.
 const common=[body,q.leftHand,q.pitch,q.wire,q.lead,q.turns,q.threadLength,q.neckLength,q.maleRadius];
 if(body)return JSON.stringify([...common,q.innerRadius]);
 const m=q.mouthRunout;
 return JSON.stringify([...common,radius,q.gap,q.seam,q.pilot,q.pilotRadius,q.boreRadius,q.extension,
  m.version,m.reach,m.thickness,m.radialRelief,ridge,trim]);
}
function remember(sections,key,section){
 sections.delete(key);sections.set(key,section);
 let size=0;
 for(const k of [...sections.keys()].reverse()){
  size+=sections.get(k).brep.length;
  if(size>8*1024*1024||sections.size>6&&k===sections.keys().next().value)sections.delete(k);
 }
}
// A reused section follows the screw transform (including the handedness).
// Rotate matching bore tools too, never the polygon or lock relative to it.
const orient=(s,theta)=>theta?s.rotate(theta,[0,0,0],[0,0,1]):s;
function preciseVolume(s){
 const oc=R.getOC(),props=new oc.GProp_GProps();
 try{
  const error=oc.BRepGProp.VolumePropertiesGK(s.wrapped,props,1e-9,true,true,false,false,false);
  return error>=0?props.Mass():NaN;
 }finally{props.delete();}
}
function join(a,b,glue){
 const oc=R.getOC(),op=new oc.BRepAlgoAPI_Fuse();
 const args=new oc.NCollection_List_TopoDS_Shape(),tools=new oc.NCollection_List_TopoDS_Shape();
 try{
  args.Append(a.wrapped);tools.Append(b.wrapped);
  op.SetArguments(args);op.SetTools(tools);op.SetNonDestructive(true);
  if(glue)op.SetGlue(oc.BOPAlgo_GlueEnum.BOPAlgo_GlueShift);
  op.SetToFillHistory(false);
  op.Build();if(op.HasErrors()||!op.IsDone())throw Error('接合部が一致しません');
  op.SimplifyResult(true,true);
  return R.cast(op.Shape()).asShape3D();
 }finally{op.delete();args.delete();tools.delete();}
}
export function* mountSection(q,plan,outer,{make,cut,validVolume,sections},onProgress){
 const {side}=plan,body=side==='body',z=q.split;
 const ridge=!body&&q.jointLatch&&q.latchStyle==='ridge';
 const top=q.neckLength+q.extension+.1;
 const d=!body&&q.jointLatch?(ridge?detentDimensions(q):latchDimensions(q)):null;
 // On a claw lid the stop can cross the cylinder used for the join.
 // When the shell permits, include all three cutters in a wider sleeve.
 // Cut it before the thread. Only the original angular phase can be reused.
 const wide=d&&!ridge&&q.radius-.25>Math.max(q.pilotRadius+.1,d.toothOuter+d.c,
  d.channel,d.stopOuter+d.c)+.01&&top>Math.max(d.h,d.stopHeight)+d.c+.02;
 const radius=wide?q.radius-.25:q.pilotRadius+Math.min(.25,q.wall*.45);
 // If the cylindrical channel spans this entire insert, and the deeper
 // stop pocket lies wholly outside, its bottom is exactly the channel top.
 // The mountain and claw pockets end at that same plane. No cut into the
 // assembled threaded face is required. A previous longer sleeve can be
 // trimmed on reuse, but it is never permissible to extend a shorter one.
 const trim=!wide&&d&&d.h+d.c>q.seam&&d.h+d.c+.01<top&&d.channel>radius+.01&&d.stopInner-d.c>radius+.01&&
  Math.abs(d.h+d.c-q.pilot)>.01?d.h+d.c+.01:0;
 const raw=sleeveKey(q,body,radius,ridge);
 const full=wide?JSON.stringify([raw,z,d]):raw;
 const key=trim?sleeveKey(q,body,radius,ridge,trim):full;
 const plain=ridge?sleeveKey(q,false,radius,false):full;
 const ref=sections.get(key)||sections.get(full)||sections.get(plain),delta=ref?z-ref.split:0;
 const theta=(q.leftHand?-1:1)*360*(delta/q.pitch%1);
 const cylinder=(r,low,high)=>orient(R.makeCylinder(r,high-low,[0,0,low]),theta);
 const bore=(blank,r,low,high)=>{
  const tool=cylinder(r,low,high);
  try{return cut(blank,tool,true);}finally{tool.delete();}
 };
 let part,tube,tools,result,deferStop=false;
 const wall=next=>{part?.delete();part=next;};
 const replace=next=>{tube?.delete();tube=next;};
 try{
  // Form the lock on the simple shell before it acquires any helical faces.
  if(body){
   wall(outer(z));
   wall(bore(part,q.innerRadius,q.wall,z+.3));
   if(q.stop)wall(attachCoilStop(part,q));
  }else{
   const low=z+q.seam;
   wall(outer(q.height-low,low));
   if(q.profile&&q.closeAngle)part=orient(part,q.closeAngle);
   wall(bore(part,q.boreRadius,low-.1,q.height-q.wall));
   wall(bore(part,radius,low-.1,z+top));
   if(q.stop)wall(cutCoilStopPocket(part,{...q,closeAngle:0},cut));
  }
  if(q.jointLatch){
   if(typeof Worker!=='undefined')yield {type:'coilCheckpoint'};
   tools=q.latchStyle==='ridge'?detentShapes(q,side):latchShapes(q,side);
   // The nearest slot is at rm + .08, outside the straight neck. The
   // raised thread begins above the shoulder. Reject a changed layout.
   if(body&&(tools.d.inner-tools.d.release-.02<=q.maleRadius+.01||q.lead<=.02))return;
   // A high stop can just enter the first turn. Glue is valid only for
   // abutting faces, so fuse that stop separately after the neck is seated.
   deferStop=body&&tools.d.stopInner<=q.maleRadius+q.wire/2+.02&&tools.d.stopHeight>=q.lead-.02;
   if(!wide){
    wall(lockSide(part,side,tools,deferStop));
    onProgress?.({stage:body?'本体にロックを取り付けました':'蓋にロックの受けを加工しました',earlyCoilLock:side});
   }
  }
  if(ref){
   tube=R.deserializeShape(ref.brep).asShape3D();
   if(delta)tube=orient(tube,theta).translate([0,0,delta]);
   if(ridge&&!ref.ridge)replace(cutCoilMouthRunout(tube,q,cut));
  }else{
   const low=body?z:z+(trim||q.seam),high=z+(body?q.neckLength:top);
   tube=cylinder(body?q.maleRadius:radius,low,high);
   replace(bore(tube,body?q.innerRadius:q.boreRadius,low-.1,high+.1));
   if(!body&&low<z+q.seam+q.pilot+.01)replace(bore(tube,q.pilotRadius,low-.01,z+q.seam+q.pilot+.01));
   if(typeof Worker!=='undefined')yield {type:'coilCheckpoint'};
   if(wide){
    replace(lockSide(tube,'lid',tools));
    onProgress?.({stage:'蓋に爪の受けを加工しました',earlyCoilLock:'lid'});
   }
   replace(yield* make(tube));
  }
  // Keep the narrow insert independent of the lock pockets.
  // A new lock is fixed to its own phase. Where its channel or stop enters
  // this sleeve, continue the identical cut through the inside as well.
  if(typeof Worker!=='undefined')yield {type:'coilCheckpoint'};
  const direct=trim&&(!ref||ref.trim===trim);
  const next=!ref||ref.ridge!==ridge?{split:z,brep:tube.serialize(),ridge,trim:direct?trim:0}:null;
  if(!body){
   if(tools&&!direct&&!wide)replace(lockSide(tube,'lid',tools));
   if(direct)onProgress?.({stage:'蓋の入口をロックの位置に合わせました',directCoilMouth:true});
   if(q.stop)replace(cutCoilStopPocket(tube,{...q,closeAngle:0},cut));
  }
  const sum=R.measureVolume(part)+R.measureVolume(tube);
  result=join(part,tube,!wide);
  const after=validVolume(result);
  if(!(after>0&&sum>0))return;
  if(Math.abs(after-sum)>Math.max(.00001,sum*1e-8)){
   const diff=preciseVolume(result)-preciseVolume(part)-preciseVolume(tube);
   if(!(Math.abs(diff)<=Math.max(.00001,sum*1e-9)))return;
  }
  if(deferStop){
   const complete=fuseSolid(result,tools.stop);
   result.delete();result=complete;
   if(!(validVolume(result)>after))return;
   onProgress?.({stage:'ねじ山にかかる回転止めを接合しました',separateCoilStop:true});
  }
  if(next&&next.brep.length<=4*1024*1024)remember(sections,next.trim?key:full,next);
  else if(ref)remember(sections,ref.trim?key:ref.ridge?full:plain,ref);
  if(ref)onProgress?.({stage:body?'オスのコイルを再利用しています':'メスの受け溝を再利用しています',reusedSection:side});
  onProgress?.({stage:body?'ねじ部を本体に接合しました':'受け溝を蓋に接合しました',coilSleeve:side});
  const ready=result;result=null;return ready;
 }finally{part?.delete();tube?.delete();result?.delete();if(tools)disposeLockTools(tools);}
}
