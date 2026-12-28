import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import * as R from 'replicad';
import * as THREE from 'three';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {makeCoilJoint} from '../src/coil-joint.js';
import {coilViewTransforms} from '../src/coil-opening.js';
import {cadSubshapes} from '../src/cad-topology.js';
import {earlyCoilMesh,placeCoilMesh,rememberCoilMesh} from '../src/coil-display.js';

R.setOC(await init({wasmBinary:await fs.readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
function points(shape){
 const vertices=cadSubshapes(shape,'vertex');
 try{return vertices.map(p=>new THREE.Vector3(...p.asTuple()));}
 finally{vertices.forEach(p=>p.delete());}
}
const options={wire:2,pitch:4.1,turns:2,wall:4.2,bodyBoreWall:1.5,jointGap:.4,jointSeam:0,
 jointSplit:40,jointPose:'分けて並べる',jointLatch:false,autoAdjust:true,rimSeat:true};
const modes=[
 {jointPose:'分けて並べる'},{jointPose:'閉じた状態'},{jointPose:'1回転開く'},
 {jointPose:'開閉スライダー',jointOpenTurns:.375},{jointPose:'閉じた状態',flipLidToGrid:true}
];
for(const [hand,axis] of [['右ねじ',[0,0,1]],['左ねじ',[1,0,0]]]){
 const base=R.makeCylinder(25,80,[23,35,7],axis);
 const p={...options,hand},preview=makeCoilJoint(base,{...p,previewPlacement:true},null,{preview:true});
 const q={...preview.analysis,coilViewFrames:preview.viewFrames};
 const templates=preview.parts.map((part,i)=>{
  const mesh=earlyCoilMesh(part),checked=placeCoilMesh(part,mesh,new THREE.Matrix4());
  assert.ok(checked);
  return rememberCoilMesh(part,checked,preview.matrices[i]);
 });
 try{
  const source=preview.parts.map(points);
  for(const [n,mode] of modes.entries()){
   const progress=[],result=makeCoilJoint(base,{...p,...mode},event=>progress.push(event));
   try{
    const mapping=coilViewTransforms(q,mode);
    assert.equal(progress.some(e=>e.reusedCoilPlacement),n===0);
    for(const [i,part] of result.parts.entries()){
     const actual=points(part);
     assert.equal(actual.length,source[i].length);
     for(const [j,v] of source[i].entries())
      assert.ok(v.clone().applyMatrix4(mapping[i]).distanceTo(actual[j])<1e-6,hand+' '+mode.jointPose+' '+i+' vertex '+j);
     assert.ok(placeCoilMesh(part,templates[i],result.matrices[i]),'valid transformed mesh and native face IDs');
     if(n===0)assert.ok(part.wrapped.IsEqual(preview.parts[i].wrapped),'OK reuses native placement');
    }
   }finally{result.parts.forEach(s=>s.delete());}
  }
 }finally{preview.parts.forEach(s=>s.delete());base.delete();}
 console.log('PASS',hand,axis,'five view poses, placement identity and all native vertices');
}
