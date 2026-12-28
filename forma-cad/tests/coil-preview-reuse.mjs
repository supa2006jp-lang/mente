import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import * as R from 'replicad';
import {makeCoilJoint,makeCoilJointSteps} from '../src/coil-joint.js';
import {coilSeatDistance} from '../src/coil-collision.js';
import {finishCoilSteps,parallelCoilMotion} from '../src/coil-motion-pool.js';
import {coilNodeFactory} from './helpers/coil-node-factory.mjs';

R.setOC(await init({wasmBinary:await fs.readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
const base=R.makeBox([-25,-25,0],[25,25,80]);
const p={wire:2,pitch:4,turns:2,wall:2.9,jointGap:.4,jointSeam:0,jointSplit:60,hand:'右ねじ',autoAdjust:true,alignStop:false,closeAngle:0,jointPose:'閉じた状態',rimSeat:true,jointLatch:true,latchStyle:'ridge',latchGap:.2,latchEngagement:.9,latchFirm:true};
const progress=[],mark=s=>progress.push(s.stage);
function preview(options){
 progress.length=0;
 const result=makeCoilJoint(base,options,mark,{preview:true});
 try{
  assert.equal(result.analysis.motion.status,'pending');
  assert.equal(result.analysis.motion.checks.length,0);
  assert.ok(!progress.some(s=>s.includes('干渉')));
  return result.parts.map(s=>s.serialize());
 }finally{result.parts.forEach(s=>s.delete());}
}
const reused=(side)=>progress.includes(side+'を再利用しています');
try{
 const original=preview(p);
 const adjusted={...p,latchEngagement:.8};
 const changed=preview(adjusted);
 assert.ok(reused('オスのコイル')&&reused('メスの受け溝'));
 assert.notDeepEqual(changed,original);
 const bore=preview({...adjusted,bodyBoreWall:1.5});
 assert.ok(!reused('オスのコイル')&&reused('メスの受け溝'));
 assert.notEqual(bore[0],changed[0]);assert.equal(bore[1],changed[1]);
 // A fresh unshared cache must build exactly the same adjusted pair.
 const cold=await import('../src/coil-joint.js?cold');
 const rebuilt=cold.makeCoilJoint(base,adjusted,null,{preview:true});
 try{assert.deepEqual(rebuilt.parts.map(s=>s.serialize()),changed);}finally{rebuilt.parts.forEach(s=>s.delete());}
 progress.length=0;
 const result=await finishCoilSteps(makeCoilJointSteps(base,p,mark),mark,{
  async parallel(job,onProgress){
   const checks=await parallelCoilMotion(job,onProgress,{count:4,factory:coilNodeFactory});
   assert.ok(checks,'real worker sweep should finish');return checks;
  }
 });
 try{
  assert.ok(!progress.some(s=>s.includes('コイルを作成')||s.includes('受け溝を作成')));
  assert.deepEqual(result.parts.map(s=>s.serialize()),original);
  const {motion}=result.analysis;
  assert.equal(motion.status,'clear');assert.equal(motion.checks.length,29);
  assert.equal(motion.latch.checks.length,25);assert.equal(motion.latch.actualReceiver.status,'clear');
  assert.equal(motion.seating.contactDistance,0);assert.ok(motion.seating.tighteningOverlap>1e-5);
  for(const sample of motion.latch.checks)assert.equal(motion.checks.find(c=>c.turns===sample.turns).deflection,sample.deflection);
  const [body,lid]=result.parts;
  assert.equal(coilSeatDistance(body,lid),0);
  const shifted=lid.clone().translate([0,0,.025]);
  try{assert.ok(Math.abs(coilSeatDistance(body,shifted)-R.measureDistanceBetween(body,shifted))<1e-8);}finally{shifted.delete();}
 }finally{result.parts.forEach(s=>s.delete());}
}finally{base.delete();}
console.log('PASS exact coil preview cache, independent bore, native latch probes, all 29 positions, receiver and rim checks');
