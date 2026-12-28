import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {makeCoilJointSteps,resolveCoilJoint,coilJointInfo} from '../src/coil-joint.js';
import {runOperation} from '../src/kernel.js';
import {defaults} from '../src/geometry.js';
import {finishCoilSteps} from '../src/coil-motion-pool.js';

R.setOC(await init({wasmBinary:await fs.readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
const base=R.makeCylinder(18,55);
const settings={wire:1.5,pitch:3.2,turns:1,wall:2.5,bodyBoreWall:1.1,jointGap:.3,jointSeam:0,
 jointSplit:28,jointPose:'閉じた状態',hand:'右ねじ',autoAdjust:true,rimSeat:true};
let probes=0;
const progress=[];
async function make(changes={},options={}){
 const steps=makeCoilJointSteps(base,{...settings,...changes},p=>progress.push(p),options);
 return finishCoilSteps(steps,null,{parallel:async()=>{probes++;return undefined;}});
}
const discard=result=>result.parts.forEach(s=>s.delete());
try{
 const info=coilJointInfo(base);
 const q=resolveCoilJoint(info,settings);
 assert.equal(q.jointLatch,false);assert.equal(q.verifyMotion,false);
 assert.throws(()=>resolveCoilJoint(info,{...settings,verifyMotion:'false'}),/開閉検査/);
 for(const style of ['claw','ridge']){
  assert.equal(resolveCoilJoint(info,{...settings,verifyMotion:false,jointLatch:true,latchStyle:style}).verifyMotion,true);
 }
 const preview=await make({},{preview:true}),applied=await make();
 assert.equal(probes,0);
 assert.equal(progress.filter(p=>p.coilDraft).length,1);
 for(const result of [preview,applied]){
  assert.deepEqual(result.analysis.motion,{status:'skipped',reason:'no-lock',checks:[],checkedTurns:0,sampled:false});
  assert.equal(result.parts.length,2);
 }
 assert.equal(preview.displaySlots,applied.displaySlots);
 assert.equal(preview.parts[0].serialize(),applied.parts[0].serialize());
 const original=applied.parts.map(s=>R.measureVolume(s));discard(applied);discard(preview);
 const pose=await make({jointPose:'1回転開く'});
 assert.notEqual(pose.displaySlots,applied.displaySlots);
 assert.equal(probes,0);discard(pose);
 const pending=await make({verifyMotion:true},{preview:true});
 assert.equal(pending.analysis.motion.status,'pending');assert.equal(probes,0);discard(pending);
 const checked=await make({verifyMotion:true},{inspectOnly:true});
 assert.equal(probes,1);assert.equal(checked.parts,undefined);
 assert.equal(checked.analysis.motion.status,'clear');
 assert.ok(checked.analysis.motion.seating.tighteningOverlap>1e-5);
 assert.ok(checked.analysis.motion.checks.every(c=>c.overlap<=.001&&c.tighteningOverlap===undefined));
 const verified=await make({verifyMotion:true});
 assert.deepEqual(verified.analysis,checked.analysis);assert.equal(probes,1);discard(verified);
 const plainAgain=await make();
 assert.equal(plainAgain.analysis.motion.status,'skipped');discard(plainAgain);
 progress.length=0;
 const bore=await make({bodyBoreWall:1.5});
 assert.ok(progress.some(e=>e.reusedSide==='lid'));
 assert.ok(!progress.some(e=>e.reusedSide==='body'));
 assert.ok(R.measureVolume(bore.parts[0])>original[0]);assert.equal(R.measureVolume(bore.parts[1]),original[1]);
 discard(bore);
 const shift=await make({jointSplit:31});
 const change=R.measureVolume(shift.parts[0])-original[0];
 assert.ok(Math.abs(change-3*Math.PI*(q.radius**2-q.innerRadius**2))<.001);
 assert.equal(shift.analysis.split,31);assert.equal(probes,1);discard(shift);

 // A display returned to a renderer is not an editable cache entry.
 const source=[{...defaults,id:'src',kind:'extrusion',profile:'circle',diameter:36,depth:55}];
 const spec={...settings,type:'coilJoint',target:'src',id:'c'};
 const view=runOperation(source,{type:'preview',operation:spec});
 const point=view.outputs[0].vertices[0],planar=[...view.outputs[0].planarFaces];
 view.outputs[0].vertices[0]=1e7;view.outputs[0].planarFaces.length=0;
 const used=[];
 const commit=runOperation(source,spec,e=>{if(e.reusedDisplay)used.push(e.reusedDisplay);});
 assert.deepEqual(used,['src','c-lid']);assert.equal(commit.outputs[0].vertices[0],point);
 assert.deepEqual(commit.outputs[0].planarFaces,planar);
 assert.ok(commit.analysis.geometryHealth.rows.every(r=>r.valid));
 assert.equal(commit.analysis.motion.status,'skipped');
 console.log('PASS optional verification, explicit lock checks, inspection handoff, pose and split changes, one-sided reuse, immutable display and solid validity');
}finally{base.delete();}
