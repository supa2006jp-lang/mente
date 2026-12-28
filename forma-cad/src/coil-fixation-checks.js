import * as R from 'replicad';
import {coilOverlapVolume} from './coil-collision.js';
import {cutCoilTools} from './coil-lock-machining.js';

// Preserve the original 14-step dyadic grid and native volume tolerance.
// Nearby poses often lie on the same plateau, or on a smooth ramp. Accept
// a prediction only after testing both adjacent grid points at THIS pose.
const bins=1<<14;
function gridValue(index,release){
 let a=0,b=bins,low=0,high=release;
 while(b-a>1){
  const mid=(a+b)/2,value=(low+high)/2;
  if(index===mid)return value;
  if(index<mid){b=mid;high=value;}else{a=mid;low=value;}
 }
 return index===a?low:high;
}
export function releaseBracket(measure,travel,turns,previous,older,oldest){
 const tested=new Map();
 function blocked(i){
  if(i===0)return true;
  if(i===bins)return false;
  if(!tested.has(i))tested.set(i,measure(gridValue(i,travel))>1e-7);
  return tested.get(i);
 }
 let a=0,b=bins;
 if(previous&&turns>previous.turns){
  let guess=previous.index,step=0;
  if(older&&previous.turns>older.turns&&previous.index!==older.index){
   const slope=(previous.index-older.index)/(previous.turns-older.turns);
   const dt=turns-previous.turns;
   guess+=slope*dt;
   if(oldest&&older.turns>oldest.turns){
    const prior=(older.index-oldest.index)/(older.turns-oldest.turns);
    // A gradual slope change is useful on rounded shoulders, but do not
    // extrapolate curvature across a change of direction or a flat.
    if(Math.abs(slope-prior)<.2*Math.abs(slope)){
     guess+=(slope-prior)*dt*(turns-older.turns)/(previous.turns-oldest.turns);
     step=16;
    }else if(Math.abs(slope)<.3*Math.abs(prior)&&guess>bins)guess=previous.index;
   }else step=64;
  }
  guess=Math.round(guess);
  if(guess>0&&guess<=bins){
   const direction=blocked(guess)?1:-1;
   if(direction>0)a=guess;else b=guess;
   for(const delta of (step?[1,step,step*8]:[1])){
    const i=guess+direction*delta;
    if(i<=a||i>=b)break;
    const hit=blocked(i);
    if(hit)a=i;else b=i;
    if(hit!==(direction>0))break;
   }
  }
 }
 while(b-a>1){const mid=(a+b)>>1;if(blocked(mid))a=mid;else b=mid;}
 return {index:b,turns,high:gridValue(b,travel)};
}

export const fixationTurns=(q,d)=>[0,.0005,.001,.002,.003,.005,.0075,.01,.015,.02,.03,.05,.125,.15,.175,.2,.225,.25,.275,.3,.325,.35,Math.max(.125,d.h/q.pitch-.001),d.h/q.pitch,.3];

// A worker may reset its slope predictor at the range boundary. Every
// range still resolves to the same two adjacent 14-bit search bins.
export function completeFixation(q,d,checks,tighteningOverlap,ridge){
 const positions=fixationTurns(q,d);
 if(!Array.isArray(checks)||checks.length!==positions.length||positions.some((turns,i)=>{
  const c=checks[i];
  return !c||c.turns!==turns||![c.rigidOverlap,c.releasedOverlap,c.deflection].every(Number.isFinite)||
   c.rigidOverlap<0||c.releasedOverlap<0||c.releasedOverlap>1e-6||c.deflection<0||c.deflection>d.release||
   (c.rigidOverlap>1e-7)!==(c.deflection>0);
 }))throw Error('ロックの検査位置・解除量が一致しません');
 const openingOverlap=Math.max(...checks.map(c=>c.rigidOverlap));
 if(checks[0].rigidOverlap>1e-6||openingOverlap<1e-4||!Number.isFinite(tighteningOverlap)||tighteningOverlap<1e-6)
  throw Error(ridge?'山と溝の掛かり・解除を正常に確認できませんでした':'内蔵爪の掛かり・解除を正常に確認できませんでした');
 return {dimensions:d,checks,tighteningOverlap,openingOverlap,releaseTravel:d.release,status:'clear',sampled:true,rigidGeometryOnly:true};
}

// Several small angle ranges run on the same engine. Their reference
// receiver has identical cutter geometry. Keep one native master, separate
// from the real lid whose retaining faces are always checked after machining.
let reference;
function referenceReceiver(q,shapes,ridge){
 const {d}=shapes,s=q.split;
 const key=JSON.stringify([ridge,s,q.radius,q.boreRadius,q.pitch,q.leftHand,d]);
 if(reference?.key===key&&reference.oc===R.getOC())return reference.part.clone();
 const blank=R.makeCylinder(q.radius,d.stopHeight+d.c+.1,[0,0,s]);
 let bore,shell;
 try{
  bore=R.makeCylinder(q.boreRadius,d.stopHeight+d.c+.3,[0,0,s-.1]);
  shell=blank.cut(bore);
  const part=cutCoilTools(shell,[shapes.channel,shapes.pocket,shapes.stopPocket]);
  reference?.part.delete();reference={key,oc:R.getOC(),part};
  return part.clone();
 }finally{blank.delete();bore?.delete();shell?.delete();}
}

// Each angle becomes available to the full-body check as soon as its actual
// release travel is known. The receiver, arm and all native probes stay local.
export function* checkFixationSteps(q,shapes,onProgress,stopProbeDegrees,range){
 const d=shapes.d,angle=d.hand*(d.phase+(d.toothA+d.toothB)/2);
 const poses=fixationTurns(q,d),checks=[],seen=new Map(),ridge=!!stopProbeDegrees;
 const stage=ridge?'山の掛かりと解除を確認しています':'爪の掛かりと解除を確認しています';
 let receiver,previous,older,oldest;
 try{
  receiver=referenceReceiver(q,shapes,ridge);
  for(const [index,turns] of poses.entries()){
   if(range&&(index<range.from||index>=range.to))continue;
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
     const bracket=releaseBracket(measure,d.release,turns,previous,older,oldest);
     oldest=older;older=previous;previous=bracket;
     deflection=Math.min(d.release,bracket.high+.02);
     releasedOverlap=deflection===d.release?fullyReleased:measure(deflection);
    }
    if(!deflection)previous=older=oldest=undefined;
    check={turns,rigidOverlap,deflection,releasedOverlap};
   }finally{moved.delete();}
   checks.push(check);seen.set(turns,check);yield check;
  }
  if(range?.from>0)return {...range,checks};
  const stopped=receiver.clone().rotate(-d.hand*(ridge?stopProbeDegrees(d):2),[0,0,0],[0,0,1]);let tighteningOverlap;
  try{tighteningOverlap=coilOverlapVolume(shapes.stop,stopped);}finally{stopped.delete();}
  if(range)return {...range,checks,tighteningOverlap};
  return completeFixation(q,d,checks,tighteningOverlap,ridge);
 }finally{
  receiver?.delete();
  for(const k of ['arm','stop','channel','pocket','stopPocket'])shapes[k].delete();
  shapes.cuts.forEach(shape=>shape.delete());
 }
}
