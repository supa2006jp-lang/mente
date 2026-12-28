import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {makeCoilJoint,screwLidPose} from '../src/coil-joint.js';
import {coilThreadGuard,coilSeatRegion,restoreThreadGuard} from '../src/coil-thread-clearance.js';
import {coilBoundaryCache,coilMotionContact,coilNearContact,coilOverlapVolume,coilMotionOverlap} from '../src/coil-collision.js';
import {detentReleaseMotion} from '../src/coil-detent.js';

R.setOC(await init({wasmBinary:await fs.readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
const base=R.makeBox([-25,-25,0],[25,25,80]);
const settings={wire:2,pitch:4.1,turns:2,wall:4.2,bodyBoreWall:1.5,jointGap:.4,jointSeam:0,
 jointSplit:0,jointPose:'閉じた状態',jointLatch:true,verifyMotion:false,latchStyle:'ridge',
 latchFirm:true,latchExtraFirm:true,latchGap:.05,latchEngagement:1.6,closeAngleZero:2,autoAdjust:true};
try{
 for(const hand of ['右ねじ','左ねじ']){
  const {parts:[body,lid],analysis:q}=makeCoilJoint(base,{...settings,hand},null,{preview:true});
  const release=detentReleaseMotion(body,q),cache=coilBoundaryCache();
  cache.remember(body);cache.remember(release.fixed);
  try{
   assert.equal(q.motion.status,'pending');assert.equal(q.verifyMotion,true);
   const inside=coilThreadGuard(lid,q);
   assert.equal(typeof inside,'function',hand+' should support the optimized path');
   assert.ok(inside.groove?.bounded,'the native groove has a bounded radius');
   const wire=structuredClone(inside.envelope);
   const shared=restoreThreadGuard(lid,q,wire);
   assert.equal(typeof shared,'function');
   const walls=body.faces;
   try{assert.deepEqual(walls.map(shared),walls.map(inside));}
   finally{walls.forEach(f=>f.delete());}
   assert.equal(restoreThreadGuard(lid,{...q,leftHand:!q.leftHand},wire),null);
   assert.equal(restoreThreadGuard(lid,q,{...wire,types:wire.types.slice(1)}),null);
   assert.equal(restoreThreadGuard(lid,q,{...wire,groove:{...wire.groove,radius:0}}),null);
   const reduced=coilSeatRegion(body,q,inside);
   assert.ok(reduced,'the proven thread section should be omitted');
   try{
    for(const t of [0,-.01/q.pitch]){
     const probe=screwLidPose(lid,q,t);
     try{
      const fast=coilOverlapVolume(reduced,probe),reference=coilOverlapVolume(body,probe);
      assert.ok(Math.abs(fast-reference)<1e-7,hand+' seat '+t);
      assert.equal(fast>.001,t<0);
     }finally{probe.delete();}
    }
   }finally{reduced.delete();}
   assert.equal(coilSeatRegion(body,q,null),null);
   assert.equal(coilSeatRegion(body,{...q,autoFillet:true},inside),null);
   const faces=body.faces;
   try{
    const guarded=faces.filter(inside);
    assert.ok(guarded.some(f=>f.geomType==='BSPLINE_SURFACE'),'the swept thread is proven clear');
    assert.ok(guarded.length<faces.length,'the lock and rim still need checking');
   }finally{faces.forEach(f=>f.delete());}
   assert.equal(coilThreadGuard(lid,{...q,leftHand:!q.leftHand}),null,'wrong thread hand');
   assert.equal(coilThreadGuard(lid,{...q,pitch:q.pitch*1.2}),null,'wrong lead');
   assert.equal(coilThreadGuard(lid,{...q,autoFillet:true}),null,'fillets take the full path');
   const intruder=R.makeCylinder(q.maleRadius+.1,q.neckLength,[0,0,q.split]);
   try{assert.equal(coilThreadGuard(intruder,q),null,'a solid intruding into the bore must disable the shortcut');}
   finally{intruder.delete();}
   // Compare the measured minimum as well as overlap, including a blocked
   // pose and a far pair that must not infer a gap from the thread envelope.
   for(const [turns,deflection] of [[.001,.18907958984374998],[.01,1.6231250000000002],[.125,.46077148437500004],[.002,0],[.5,0]]){
    const a=deflection?release.at(deflection):body.clone(),b=screwLidPose(lid,q,turns);
    try{
     const fast=coilNearContact(a,b,inside,cache),full=coilMotionContact(a,b);
     for(const k of ['distance','overlap'])assert.ok(Math.abs(fast[k]-full[k])<1e-7,hand+' '+k+' at '+turns);
    }finally{a.delete();b.delete();}
   }
   for(const [turns,deflection,blocked] of [[.002,0,true],[.02,0,true],[.02,q.latchEngagement+.2,false],[.3,0,false],[.5,0,false]]){
    const a=deflection?release.at(deflection):body.clone(),b=screwLidPose(lid,q,turns);
    try{
     const value=coilMotionOverlap(a,b,inside,cache),reference=coilOverlapVolume(a,b);
     assert.equal(reference>.001,blocked,hand+' expected overlap at '+turns);
     assert.ok(Math.abs(value-reference)<1e-7,hand+' native volume at '+turns+' and deflection '+deflection);
     console.log(hand,turns,deflection,reference);
    }finally{a.delete();b.delete();}
   }
  }finally{cache.delete();release.delete();body.delete();lid.delete();}
 }
}finally{base.delete();}
console.log('PASS both thread directions, invalid envelopes, collision and separation with exact solid intersections');
