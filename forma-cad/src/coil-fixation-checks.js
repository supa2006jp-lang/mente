import * as R from 'replicad';
import {coilOverlapVolume} from './coil-collision.js';

export const fixationTurns=(q,d)=>[0,.0005,.001,.002,.003,.005,.0075,.01,.015,.02,.03,.05,.125,.15,.175,.2,.225,.25,.275,.3,.325,.35,Math.max(.125,d.h/q.pitch-.001),d.h/q.pitch,.3];

// Each angle becomes available to the full-body check as soon as its actual
// release travel is known. The receiver, arm and all native probes stay local.
export function* checkFixationSteps(q,shapes,onProgress,stopProbeDegrees){
 const d=shapes.d,s=q.split,angle=d.hand*(d.phase+(d.toothA+d.toothB)/2);
 const poses=fixationTurns(q,d),checks=[],seen=new Map(),ridge=!!stopProbeDegrees;
 const stage=ridge?'山の掛かりと解除を確認しています':'爪の掛かりと解除を確認しています';
 let receiver;
 try{
  receiver=R.makeCylinder(q.radius,d.stopHeight+d.c+.1,[0,0,s]);
  const bore=R.makeCylinder(q.boreRadius,d.stopHeight+d.c+.3,[0,0,s-.1]);let next;
  try{next=receiver.cut(bore);}finally{bore.delete();}
  receiver.delete();receiver=next;
  for(const tool of [shapes.channel,shapes.pocket,shapes.stopPocket]){
   next=receiver.cut(tool);receiver.delete();receiver=next;
  }
  for(const [index,turns] of poses.entries()){
   onProgress?.({stage,current:index+1,total:poses.length});
   // The report keeps the full original sequence, including its repeat at .3.
   if(seen.has(turns)){checks.push({...seen.get(turns)});continue;}
   const moved=receiver.clone().rotate(d.hand*turns*360,[0,0,0],[0,0,1]).translate([0,0,turns*q.pitch]);
   let check;
   try{
    const measure=delta=>{
     const shifted=shapes.arm.clone().translate([-delta*Math.cos(angle),-delta*Math.sin(angle),0]);
     try{return coilOverlapVolume(shifted,moved);}finally{shifted.delete();}
    };
    const rigidOverlap=measure(0);
    let deflection=0,releasedOverlap=rigidOverlap;
    if(rigidOverlap>1e-7){
     const fullyReleased=measure(d.release);
     if(fullyReleased>1e-7)throw Error(ridge?'山の腕を内側へたわませても解除できません。山と溝のすき間・掛かり量を調整してください':'爪を内側へたわませても解除できません。爪のすき間・掛かり量を調整してください');
     let low=0,high=d.release;
     for(let i=0;i<14;i++){const mid=(low+high)/2;if(measure(mid)>1e-7)low=mid;else high=mid;}
     deflection=Math.min(d.release,high+.02);
     releasedOverlap=deflection===d.release?fullyReleased:measure(deflection);
    }
    check={turns,rigidOverlap,deflection,releasedOverlap};
   }finally{moved.delete();}
   checks.push(check);seen.set(turns,check);yield check;
  }
  const stopped=receiver.clone().rotate(-d.hand*(ridge?stopProbeDegrees(d):2),[0,0,0],[0,0,1]);let tighteningOverlap;
  try{tighteningOverlap=coilOverlapVolume(shapes.stop,stopped);}finally{stopped.delete();}
  const openingOverlap=Math.max(...checks.map(c=>c.rigidOverlap));
  if(checks[0].rigidOverlap>1e-6||openingOverlap<1e-4||checks.some(c=>!Number.isFinite(c.rigidOverlap)||!Number.isFinite(c.releasedOverlap)||!Number.isFinite(c.deflection)||c.releasedOverlap>1e-6)||!Number.isFinite(tighteningOverlap)||tighteningOverlap<1e-6)throw Error(ridge?'山と溝の掛かり・解除を正常に確認できませんでした':'内蔵爪の掛かり・解除を正常に確認できませんでした');
  return {dimensions:d,checks,tighteningOverlap,openingOverlap,releaseTravel:d.release,status:'clear',sampled:true,rigidGeometryOnly:true};
 }finally{
  receiver?.delete();
  for(const k of ['arm','stop','channel','pocket','stopPocket'])shapes[k].delete();
  shapes.cuts.forEach(shape=>shape.delete());
 }
}
