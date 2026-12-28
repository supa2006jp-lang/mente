import * as R from 'replicad';
import {coilThreadGuard,coilSeatRegion,restoreThreadGuard} from './coil-thread-clearance.js';
import {coilBoundaryCache,coilOverlapVolume,coilNearContact,coilMotionOverlap} from './coil-collision.js';
import {latchReleaseMotion} from './coil-latch.js';
import {detentReleaseMotion} from './coil-detent.js';

export function screwLidPose(lid,q,turns){return lid.clone().rotate((q.leftHand?-1:1)*turns*360,[0,0,0],[0,0,1]).translate([0,0,turns*q.pitch]);}
export const needsCoilDistance=(q,turns)=>(turns===0&&!q.stop)||turns===.125||q.rimSeat&&(turns===.001||turns===.01);

// Both serial and worker execution use the same native queries and thresholds.
export function validateCoilMotionCheck(check,sample,q){
 if(!check||check.turns!==sample.turns||q.jointLatch&&check.deflection!==sample.deflection)throw Error('開閉の検査結果が一致しません');
 if(sample.probeSeat&&(!Number.isFinite(check.tighteningOverlap)||check.tighteningOverlap<1e-5))throw Error('縁の面で締め込みを止められませんでした');
 if(!Number.isFinite(check.overlap)||check.overlap<0)throw Error('開閉の干渉量を測定できませんでした');
 if(check.overlap>.001)throw Error('開閉時の干渉を検出しました。かみ合わせのすき間を増やしてください');
 if(needsCoilDistance(q,sample.turns)){
  const distance=check.distance;
  if(!Number.isFinite(distance)||distance<0)throw Error('開閉のすき間を測定できませんでした');
  if(!(q.jointLatch&&sample.deflection>0)&&distance<(q.rimSeat?Math.min(q.gap,sample.turns*q.pitch):Math.min(q.gap,q.seam))-.02)throw Error('開閉時のすき間が不足しています。すき間の設定を増やしてください');
 }
 return check;
}

// A worker keeps the deserialized solids and the release geometry while it
// takes more poses from the queue. Each pose still uses the same native query.
export function createCoilMotionChecker(body,lid,q,initialSeating){
 let releaseMotion,guard,region,closed,unseated,overtravel;
 const cache=coilBoundaryCache();
 cache.remember(body);
 const verify=()=>{if(guard===undefined)guard=coilThreadGuard(lid,q);};
 const reused={};
 const prepareArm=fixed=>{
  if(!releaseMotion){
   releaseMotion=q.latchStyle==='ridge'?detentReleaseMotion(body,q,fixed):latchReleaseMotion(body,q,fixed);
   cache.remember(releaseMotion.fixed);
  }
 };
 const seatOverlap=(turns,moved)=>{
  const probe=.01/q.pitch;
  if(turns===0&&closed!==undefined)return closed;
  if(!q.rimSeat||turns!==0&&turns!==-probe)return coilOverlapVolume(body,moved);
  if(turns!==0&&overtravel!==undefined)return overtravel;
  verify();
  if(region===undefined)region=coilSeatRegion(body,q,guard);
  const overlap=coilOverlapVolume(region||body,moved);
  if(turns===0)closed=overlap;else overtravel=overlap;
  return overlap;
 };
 return {
  prime(){if(q.jointLatch)prepareArm();verify();},
  reused,
  prepareInput(kind){
   if(kind==='clearance'){verify();return guard?.envelope??null;}
   if(kind!=='fixed'||!q.jointLatch)return null;
   prepareArm();
   const brep=releaseMotion.fixed.serialize();
   if(brep.length>2*1024*1024)return null;
   return {brep,volume:R.measureVolume(releaseMotion.fixed)};
  },
  useInputs(inputs){
   if(!inputs)return;
   if(guard===undefined&&inputs.clearance){
    const shared=restoreThreadGuard(lid,q,inputs.clearance);
    if(shared){guard=shared;reused.clearance=true;}
   }
   if(!q.jointLatch||releaseMotion||!inputs.fixed)return;
   const {brep,volume}=inputs.fixed;
   if(typeof brep!=='string'||brep.length>2*1024*1024||!(volume>0))return;
   let shape;
   try{
    shape=R.deserializeShape(brep).asShape3D();
    if(!(Math.abs(R.measureVolume(shape)-volume)<=Math.max(.00001,volume*1e-9)))return;
    prepareArm(shape);shape=null;reused.fixed=true;
   }catch(error){if(error instanceof WebAssembly.RuntimeError)throw error;}
   finally{shape?.delete();}
  },
  // Cache raw native volumes only for this exact pair. The real release
  // travel and rim contact must still be checked before accepting any sample.
  primeSeat(mode='both'){
   if(!q.rimSeat){
    const moved=screwLidPose(lid,q,0);
    try{unseated=needsCoilDistance(q,0)?coilNearContact(body,moved,null,cache):
     {overlap:coilMotionOverlap(body,moved,null,cache)};}
    finally{moved.delete();}
    return 'closed';
   }
   const extra=-.01/q.pitch;
   for(const turns of mode==='both'?[0,extra]:[mode==='closed'?0:extra]){
    const moved=screwLidPose(lid,q,turns);
    try{seatOverlap(turns,moved);}finally{moved.delete();}
    if(mode==='both'&&!region)return 'closed';
   }
   return mode;
  },
  check(sample,seating=initialSeating){
   if(sample.deflection>0)prepareArm();
   const {turns,deflection}=sample,moved=screwLidPose(lid,q,turns);let openingBody;
   try{
    openingBody=deflection>0?releaseMotion.at(deflection):null;
    if(turns>0&&turns<=q.turns)verify();
    const contact=turns===0&&!openingBody&&!seating&&unseated?unseated:
     turns===0&&seating&&!openingBody?{overlap:seatOverlap(turns,moved),distance:seating.contactDistance}:
     needsCoilDistance(q,turns)?coilNearContact(openingBody||body,moved,turns>0?guard:null,cache):{overlap:coilMotionOverlap(openingBody||body,moved,turns>0?guard:null,cache)};
    const result={turns,overlap:contact.overlap,...(q.jointLatch?{deflection}:{}),...(needsCoilDistance(q,turns)?{distance:contact.distance}:{})};
    if(sample.probeSeat){
     const closing=screwLidPose(lid,q,-seating.probeTurns);
     try{result.tighteningOverlap=seatOverlap(-seating.probeTurns,closing);}finally{closing.delete();}
    }
    return validateCoilMotionCheck(result,sample,q);
   }finally{openingBody?.delete();moved.delete();}
  },
  delete(){cache.delete();region?.delete();region=undefined;releaseMotion?.delete();releaseMotion=undefined;}
 };
}

export function runCoilMotionSamples(body,lid,q,seating,samples,onProgress){
 const checker=createCoilMotionChecker(body,lid,q,seating);
 try{return samples.map((sample,index)=>{onProgress?.({stage:'開閉の干渉を確認しています',current:index+1,total:samples.length});return checker.check(sample);});}
 finally{checker.delete();}
}
