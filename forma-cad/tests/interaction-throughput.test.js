import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {sketchAnalysisBodies,analyzeSketchRegions} from '../src/sketch-region-analysis.js';
import {retainCadCoordinates,cadPosition} from '../src/cad-coordinates.js';
import {solidSketchSection} from '../src/sketch-solid-overlap.js';
import {sketchSectionBounds,touchesSketchPlane} from '../src/sketch-section-bounds.js';
import {basisFor} from '../src/frames.js';
import {fillFaceColors} from '../src/face-paint-buffer.js';
import {captureHistory,restoreHistory} from '../src/document-history.js';

const rect=(id,z)=>({id,profile:'rect',kind:'sketch',plane:'XY',width:24,height:16,x:0,y:0,z,angle:0});
function box(id,z){
 const mesh=new THREE.Mesh(new THREE.BoxGeometry(8,6,4));
 mesh.position.z=z;mesh.userData.bodyId=id;
 return [id,mesh];
}
function dispose(meshes){for(const m of meshes.values()){m.geometry.dispose();m.material.dispose();}}
test('only candidate solids enter the sketch worker and overlap targets stay on their own plane',()=>{
 const features=[rect('first',2),rect('mid',18),{...rect('aux',90),construction:true}];
 const meshes=new Map([box('A',0),box('B',18),box('aux',90),box('hidden',1)]);
 try{
  meshes.get('hidden').visible=false;
  const full=analyzeSketchRegions({features,bodies:sketchAnalysisBodies(meshes)});
  const subset=sketchAnalysisBodies(meshes,features);
  assert.deepEqual(subset.map(b=>b.id),['A','B']);
  assert.deepEqual(sketchAnalysisBodies(meshes,features.slice(2)),[]);
  const payload=structuredClone(subset,{transfer:subset.flatMap(b=>[b.positions.buffer,b.indices.buffer])});
  assert.ok(subset.every(b=>b.positions.byteLength===0&&b.indices.byteLength===0));
  assert.ok(meshes.get('A').geometry.attributes.position.array.byteLength>0);
  const reduced=analyzeSketchRegions({features,bodies:payload});
  assert.deepEqual(reduced,full);
  for(const [offset,target] of [[2,'A'],[18,'B']]){
   const patches=reduced.overlap.filter(r=>r.offset===offset);
   assert.equal(patches.length,2);
   assert.ok(patches.every(r=>r.overlapTargets.length===1&&r.overlapTargets[0]===target));
   assert.ok(Math.abs(patches.find(r=>r.partitionSide==='inside').area-48)<.001);
  }
  meshes.get('aux').geometry.clone=()=>assert.fail('disjoint mesh must not be copied');
  assert.ok(solidSketchSection([...meshes.values()],basisFor(rect('xy',2)),2).length>0);
 }finally{dispose(meshes);}
});
test('oblique, reversed, tangent and transformed bounds stay conservative with CAD doubles',()=>{
 const meshes=new Map([box('sloped',0),box('other',75)]);
 try{
  const slope=meshes.get('sloped'),c=Math.SQRT1_2;
  slope.rotation.y=Math.PI/4;slope.scale.set(2,1,-1);
  const frame={u:[-c,0,c],v:[0,1,0],n:[-c,0,-c]};
  const features=[{...rect('s',0),plane:'CUSTOM',frame}];
  assert.deepEqual(sketchAnalysisBodies(meshes,features).map(b=>b.id),['sloped']);
  const parent=new THREE.Group();parent.add(slope);parent.position.x=100;
  assert.equal(sketchAnalysisBodies(meshes,features).length,0);
  const m=meshes.get('other'),p=m.geometry.attributes.position;
  m.position.z=0;
  retainCadCoordinates(m.geometry,Float64Array.from(p.array,(v,i)=>i%3===2?v+100.00000009:v));
  const b=basisFor({plane:'XY'});
  assert.ok(touchesSketchPlane(sketchSectionBounds(m),b.n,102.00009));
  assert.equal(touchesSketchPlane(sketchSectionBounds(m),b.n,102.1),false);
  const a=cadPosition(m.geometry);a.setZ(0,104);a.needsUpdate=true;
  assert.ok(touchesSketchPlane(sketchSectionBounds(m),b.n,104));
  assert.equal(sketchAnalysisBodies(meshes,[rect('x',104)])[0].positions[2],104);
  assert.ok(touchesSketchPlane(null,b.n,500));
 }finally{dispose(meshes);}
});
test('partial face colours update only contiguous changes and keep pending strokes until GPU upload',()=>{
 const n=100000,filaments=['#123456','#771100','#33aa66','#00aaff'];
 const base='#ffffff',palette=new Map([[base,'#112244']]);
 const make=()=>new THREE.BufferAttribute(new Float32Array(n*9),3);
 const attr=make(),paint=(out,slots,previous,partial=true)=>fillFaceColors(out,null,palette,base,undefined,slots,filaments,{previous,partial});
 const start=new Int8Array(n).fill(-1);
 assert.equal(paint(attr,start,null,false),n);
 attr.onUploadCallback();
 const first=start.slice();first[11]=1;first[12]=3;first[n-1]=2;
 assert.equal(paint(attr,first,start),3);
 assert.deepEqual(attr.updateRanges,[{start:99,count:18},{start:(n-1)*9,count:9}]);
 const second=first.slice();second[11]=-1;
 assert.equal(paint(attr,second,first),1);assert.equal(attr.updateRanges.length,3);
 const version=attr.version;
 assert.equal(paint(attr,second.slice(),second),0);assert.equal(attr.version,version);
 const reference=make();paint(reference,second,null,false);
 assert.deepEqual(attr.array,reference.array);
 attr.onUploadCallback();
 assert.equal(paint(attr,undefined,second),2);
 assert.equal(attr.updateRanges.length,2);
 palette.set(base,'#ffaabb');paint(attr,start,null,false);
 paint(attr,first,start);assert.equal(attr.updateRanges.length,0);
 paint(reference,first,null,false);assert.deepEqual(attr.array,reference.array);
 attr.onUploadCallback();paint(attr,second,first);assert.deepEqual(attr.updateRanges,[{start:99,count:9}]);
});
test('restoring a new body owns its arrays across undo, redo and a one-number edit',()=>{
 const vertices=Array.from({length:63000},(_,i)=>Math.cos(i));vertices[42]=-0;
 const original=[{kind:'cadop',id:'f',outputs:[{id:'a',vertices,triangles:[0,1,2]}]}];
 const saved=captureHistory(original,[]),restored=restoreHistory(saved,[]);
 const changed=restored[0].outputs[0].vertices;
 assert.notEqual(changed,vertices);assert.notEqual(changed,saved[0].outputs[0].vertices);
 assert.deepEqual(changed,vertices);changed[42]=1.23;
 const after=captureHistory(restored,saved);
 assert.notEqual(after[0].outputs[0].vertices,changed);
 assert.equal(saved[0].outputs[0].vertices[42],-0);
 const undo=restoreHistory(saved,restored),redo=restoreHistory(after,undo);
 assert.deepEqual(undo,original);assert.deepEqual(redo,restored);
 redo[0].outputs[0].vertices[60]=123;assert.deepEqual(restored,after);
});
