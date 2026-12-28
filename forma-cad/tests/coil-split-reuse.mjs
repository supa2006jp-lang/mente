import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {makeCoilJoint,coilJointInfo,resolveCoilJoint} from '../src/coil-joint.js';
import {solidMeshComplete} from '../src/solid-mesh.js';
import {coilSeatDistance} from '../src/coil-collision.js';
R.setOC(await init({wasmBinary:await fs.readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
const square=R.makeBox([-25,-25,0],[25,25,80]);
const settings={wire:2,pitch:4.1,turns:2,wall:4.2,bodyBoreWall:1.5,jointGap:.4,jointSeam:0,
 jointPose:'閉じた状態',latchStyle:'ridge',latchFirm:true,latchExtraFirm:true,latchGap:.05,
 latchEngagement:1.6,closeAngleZero:2,autoAdjust:true,rimSeat:true};
try{
 for(const hand of ['右ねじ','左ねじ']){
  const info=coilJointInfo(square),warm={...settings,hand,jointSplit:48};
  makeCoilJoint(square,warm,null,{preview:true}).parts.forEach(s=>s.delete());
  for(const [jointSplit,jointLatch] of [[40,false],[54.7,true]]){
   const p={...warm,jointSplit,jointLatch},q=resolveCoilJoint(info,p),progress=[];
   const start=performance.now();
   const result=makeCoilJoint(square,p,e=>progress.push(e),{preview:true});
   const ms=Math.round(performance.now()-start);
   const cold=await import('../src/coil-parts.js?fresh='+hand+jointSplit);
   const coldStages=[];
   const ref=cold.localParts(q,e=>coldStages.push(e)).next().value;
   assert.ok(!coldStages.some(e=>e.reusedSection||e.reusedSide),'the reference must be a fresh build');
   try{
    assert.deepEqual(progress.filter(e=>e.reusedSection).map(e=>e.reusedSection),['body','lid']);
    assert.equal(progress.some(e=>/コイルを作成|受け溝を作成/.test(e.stage)),false,'remounted without falling back');
    assert.equal(result.analysis.motion.status,jointLatch?'pending':'skipped');
    assert.equal(coilSeatDistance(...result.parts,jointSplit),0);
    for(const [i,s] of result.parts.entries()){
     assert.equal(solidMeshComplete(s),true);
     const f=s.faces,g=ref[i].faces;
     try{assert.equal(f.length,g.length,'no extra edges between the joined surfaces');}
     finally{f.concat(g).forEach(x=>x.delete());}
     assert.ok(Math.abs(R.measureVolume(s)-R.measureVolume(ref[i]))<.01);
     const x=s.boundingBox,y=ref[i].boundingBox;
     try{for(const [j,v] of x.bounds.flat().entries())assert.ok(Math.abs(v-y.bounds.flat()[j])<1e-5);}
     finally{x.delete();y.delete();}
    }
    console.log('matched',hand,jointSplit,'locked',jointLatch,'ms',ms);
   }finally{result.parts.concat(ref).forEach(s=>s.delete());}
  }
 }
}finally{square.delete();}
console.log('PASS split relocation preserves both thread directions, section, volume, seat and complete display mesh');
