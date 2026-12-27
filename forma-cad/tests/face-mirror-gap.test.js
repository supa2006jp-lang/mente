import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import * as R from 'replicad';
import * as THREE from 'three';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {runOperation} from '../src/kernel.js';
import {faceMirrorOffset} from '../src/mirror-placement.js';
import {createSolidMirrorPreview} from '../src/solid-mirror-preview.js';

const near=(actual,expected,tol=1e-6)=>assert.ok(Math.abs(actual-expected)<tol,actual+' vs '+expected);
test('face gap is the full separation of the faces, with zero preserving contact',()=>{
 for(const mm of [0,.1,.35,1,5,10000])assert.equal(faceMirrorOffset(mm)*2,mm);
 for(const mm of [-.0001,10000.1,NaN,Infinity,undefined,null,'',false,'5'])assert.throws(()=>faceMirrorOffset(mm),/mm/);
});

test('preview reflects a transformed mesh in world space, without changing the source',()=>{
 const scene=new THREE.Scene(),source=new THREE.Mesh(new THREE.BoxGeometry(20,10,8),new THREE.MeshBasicMaterial());
 const host={dataset:{}},preview=createSolidMirrorPreview({scene,meshes:new Map([['panel',source]]),host});
 source.position.set(40,-17,5);source.rotation.set(.35,-.75,.6);
 scene.add(source);scene.updateMatrixWorld(true);
 const n=new THREE.Vector3(0,-1,0).applyQuaternion(source.quaternion),p=source.position.clone().addScaledVector(n,5);
 const before=source.matrixWorld.clone();
 for(const gap of [0,.35,5,10000]){
  preview.show(['panel'],{mirrorNormal:n.toArray(),mirrorOrigin:p.toArray(),offset:faceMirrorOffset(gap)});
  scene.updateMatrixWorld(true);
  const copy=preview.group.children[0];
  const reflected=new THREE.Vector3(0,-5,0).applyMatrix4(copy.matrixWorld);
  near(reflected.distanceTo(p.clone().addScaledVector(n,gap)),0);
  assert.ok(before.equals(source.matrixWorld));assert.equal(scene.children.length,2);
 }
 preview.clear();assert.equal(preview.group,null);assert.deepEqual(host.dataset,{});
 assert.equal(scene.children.length,1);source.geometry.dispose();source.material.dispose();
});

test('native face resolution and saved-plane replay preserve the requested gap on oblique faces',async()=>{
 R.setOC(await init({wasmBinary:await fs.readFile(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url))}));
 const shape=R.makeBox([-8,-5,-4],[8,5,4]).rotate(35,[0,0,0],[1,0,0]).rotate(-22,[0,0,0],[0,1,0]).translate([2,-4,7]);
 const faces=shape.faces;
 try{
  const features=[{kind:'cadop',id:'seed',name:'傾いた板',outputs:[{id:'panel',brep:shape.serialize(),...shape.mesh()}],remove:[]}];
  const testFaces=faces.filter(face=>{const n=face.normalAt();try{return Math.abs(n.toTuple()[2])>.5;}finally{n.delete();}});
  assert.ok(testFaces.length>=2);
  for(const [index,face] of testFaces.entries()){
   const middle=face.center,normal=face.normalAt();
   const p=middle.toTuple(),n=normal.toTuple();middle.delete();normal.delete();
   const gap=[0,.35,5,10][index]??1.5;
   const spec={type:'mirror',target:'panel',id:'copy',plane:'FACE',mirrorMode:'コピー',
    mirrorFace:{bodyId:'panel',normal:n,point:p},mirrorNormal:n,mirrorOrigin:p.map(v=>Math.round(v*10)/10),
    offset:faceMirrorOffset(gap),quickFaceMirror:true};
   for(let run=0;run<2;run++){
    const result=runOperation(features,spec);
    assert.equal(result.outputs.length,1);assert.equal(result.outputs[0].id,'copy');
    assert.equal(result.analysis.mirrors[0].action,'copied');assert.deepEqual(result.remove,[]);
    const copy=R.deserializeShape(result.outputs[0].brep).asShape3D();
    try{
     near(R.measureVolume(copy),R.measureVolume(shape));near(R.measureDistanceBetween(shape,copy),gap);
    }finally{copy.delete();}
    if(!run){
     Object.assign(spec,result.analysis.mirrorPlane);delete spec.mirrorFace;
     const axis=new THREE.Vector3(...n),origin=new THREE.Vector3(...spec.mirrorOrigin);
     near(origin.dot(axis),new THREE.Vector3(...p).dot(axis));
    }
   }
  }
 }finally{faces.forEach(f=>f.delete());shape.delete();}
});
