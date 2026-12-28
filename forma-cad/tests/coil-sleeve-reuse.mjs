import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {coilJointInfo,resolveCoilJoint} from '../src/coil-joint.js';
import {solidMeshComplete} from '../src/solid-mesh.js';
import {localParts} from '../src/coil-parts.js';
import {earlyCoilMesh,acceptCoilMesh} from '../src/coil-display.js';
import {detentShapes} from '../src/coil-detent.js';
import {latchShapes} from '../src/coil-latch.js';
import {disposeLockTools} from '../src/coil-lock-machining.js';
import {indexMeshVertices,pairedMeshEdges} from '../src/mesh-audit-buffers.js';
R.setOC(await init({wasmBinary:await fs.readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
const square=R.makeBox([-25,-25,0],[25,25,80]);
const settings={wire:2,pitch:4.1,turns:2,wall:4.2,bodyBoreWall:1.5,jointGap:.4,jointSeam:0,
 jointPose:'閉じた状態',latchStyle:'ridge',latchFirm:true,latchExtraFirm:true,latchGap:.05,
 latchEngagement:1.6,closeAngleZero:2,autoAdjust:true,rimSeat:true};

const common={...settings,hand:'右ねじ',jointLatch:false,jointSplit:48};
const round=R.makeCylinder(25,80),long=R.makeCylinder(25,115);
function build(shape,changes={}){
 const q=resolveCoilJoint(coilJointInfo(shape),{...common,...changes});
 const events=[],pair=localParts(q,e=>events.push(e)).next().value;
 return {pair,q,events,flags:key=>events.map(e=>e[key]).filter(Boolean)};
}
function checkMesh(part,i){
 const remote=earlyCoilMesh(part,!!i),mesh=acceptCoilMesh(part,remote);
 assert.ok(mesh&&solidMeshComplete(part,mesh),'every face is present');
 const {map}=indexMeshVertices(mesh.vertices,true);
 assert.ok(pairedMeshEdges(Uint32Array.from(mesh.triangles,n=>map[n])),'closed triangle edges at STL precision');
}
const drop=pair=>pair.forEach(s=>s.delete());
try{
 const first=build(square);
 try{
  for(const key of ['stitchedCoil','coilSleeve'])assert.deepEqual(first.flags(key),['body','lid']);
  first.pair.forEach(checkMesh);
 }finally{drop(first.pair);}
 const alternate=build(round);
 try{
  assert.deepEqual(alternate.flags('reusedSection'),['body','lid']);
  assert.deepEqual(alternate.flags('coilBatch'),[]);
  // Only the exterior changed. A fresh module has no sleeve or side entries.
  const fresh=await import('../src/coil-parts.js?round-reference');
  const expected=fresh.localParts(alternate.q).next().value;
  try{
   for(const [i,part] of alternate.pair.entries()){
    assert.ok(Math.abs(R.measureVolume(part)-R.measureVolume(expected[i]))<1e-5);
    const box=part.boundingBox,ref=expected[i].boundingBox;
    try{assert.deepEqual(box.bounds,ref.bounds);}finally{box.delete();ref.delete();}
   }
  }finally{drop(expected);}
 }finally{drop(alternate.pair);}
 const taller=build(long);
 try{
  assert.deepEqual(taller.flags('reusedSide'),['body']);
  assert.deepEqual(taller.flags('reusedSection'),['lid']);
  assert.deepEqual(taller.flags('coilBatch'),[]);
 }finally{drop(taller.pair);}
 const changed=build(long,{pitch:5,turns:6});
 try{
  assert.deepEqual(changed.flags('reusedSection'),[]);
  assert.deepEqual(changed.flags('reusedSide'),[]);
  changed.pair.forEach(checkMesh);
 }finally{drop(changed.pair);}
 console.log('PASS remounting on new outlines, height-only edits, changed pitch, six turns and closed display');
 for(const style of ['ridge','claw']){
  const q=resolveCoilJoint(coilJointInfo(round),{...common,jointLatch:true,latchStyle:style,latchGap:.2,latchEngagement:.9});
  const tools=style==='ridge'?detentShapes:latchShapes;
  for(const [scope,keys] of [['lid',['channel','pocket','stopPocket']],['arm',['arm']],['body',['arm','stop','cuts']]]){
   const shapes=tools(q,scope);
   try{
    for(const key of ['arm','stop','channel','pocket','stopPocket','cuts']){
     const built=key==='cuts'?!!shapes.cuts.length:!!shapes[key];
     assert.equal(built,keys.includes(key),style+' '+scope+' '+key);
    }
   }finally{disposeLockTools(shapes);}
  }
 }
 console.log('PASS body and receiver tool allocation for both lock types');
}finally{square.delete();round.delete();long.delete();}
