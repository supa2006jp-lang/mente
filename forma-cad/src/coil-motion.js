import {coilThreadGuard} from './coil-thread-clearance.js';
import {coilOverlapVolume,coilNearContact,coilMotionOverlap} from './coil-collision.js';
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
 let releaseMotion,guard;
 const prepareArm=()=>{releaseMotion??=q.latchStyle==='ridge'?detentReleaseMotion(body,q):latchReleaseMotion(body,q);};
 return {
  prime(){prepareArm();guard=coilThreadGuard(lid,q);},
  check(sample,seating=initialSeating){
   if(sample.deflection>0)prepareArm();
   const {turns,deflection}=sample,moved=screwLidPose(lid,q,turns);let openingBody;
   try{
    openingBody=deflection>0?releaseMotion.at(deflection):null;
    if(guard===undefined&&turns>0&&turns<=q.turns)guard=coilThreadGuard(lid,q);
    const contact=turns===0&&seating&&!openingBody?{overlap:coilOverlapVolume(body,moved),distance:seating.contactDistance}:
     needsCoilDistance(q,turns)?coilNearContact(openingBody||body,moved,turns>0?guard:null):{overlap:coilMotionOverlap(openingBody||body,moved,turns>0?guard:null)};
    const result={turns,overlap:contact.overlap,...(q.jointLatch?{deflection}:{}),...(needsCoilDistance(q,turns)?{distance:contact.distance}:{})};
    if(sample.probeSeat){
     const closing=screwLidPose(lid,q,-seating.probeTurns);
     try{result.tighteningOverlap=coilOverlapVolume(body,closing);}finally{closing.delete();}
    }
    return validateCoilMotionCheck(result,sample,q);
   }finally{openingBody?.delete();moved.delete();}
  },
  delete(){releaseMotion?.delete();releaseMotion=undefined;}
 };
}

export function runCoilMotionSamples(body,lid,q,seating,samples,onProgress){
 const checker=createCoilMotionChecker(body,lid,q,seating);
 try{return samples.map((sample,index)=>{onProgress?.({stage:'開閉の干渉を確認しています',current:index+1,total:samples.length});return checker.check(sample);});}
 finally{checker.delete();}
}
