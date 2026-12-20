import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import * as R from 'replicad';
import init from 'replicad-opencascadejs';
import {savedBodyMeshes} from '../src/cad-output-mesh.js';
import {createPreciseStl} from '../src/stl-export-mesh.js';
import {inspectCadStl} from '../src/stl-cad-inspection.js';
import {transferStlMeshes} from '../src/kernel-transfer.js';
import {ExportRepairCache} from '../src/export-repair-cache.js';

const oc=await init({wasmBinary:await fs.readFile(new URL(import.meta.resolve('replicad-opencascadejs/wasm')))});
R.setOC(oc);
function fixture(){
 const shapes=[];
 for(let i=0;i<24;i++){
  const x=i*14;
  shapes.push(R.makeBox([x,0,0],[x+10,10,3]));
  shapes.push(R.makeCylinder(3,6,[x+5,22,0]));
 }
 const shape=R.makeCompound(shapes).asShape3D().rotate(19,[0,0,0],[0,1,0]).translate(10,30,40);
 try{return {id:'parts',brep:shape.serialize()};}
 finally{shape.delete();}
}
const body=fixture();
const bytes=view=>new Uint8Array(view.buffer,view.byteOffset,view.byteLength);
const old=inspectCadStl(body);
test('batched faces on rotated CAD solids preserve double positions, triangle order and inspection',()=>{
 const result=inspectCadStl(body,{binaryStl:true});
 assert.equal(old.report.ok,true);
 assert.ok(old.output.normals.length);
 assert.ok(result.output.faceGroups.length>=128);
 assert.equal(result.output.normals,undefined,'expected batched path');
 assert.deepEqual(result.output.vertices,old.output.vertices);
 assert.deepEqual(result.output.triangles,old.output.triangles);
 assert.deepEqual(result.report,old.report);
});
test('partial native meshing failure retries the original solid at the same precision',t=>{
 const extract=oc.ReplicadMeshExtractor.extract;
 let batches=0;
 t.mock.method(oc.ReplicadMeshExtractor,'extract',function(...args){
  if(args[3]===true&&++batches===3)throw Error('batch interrupted');
  return extract.apply(this,args);
 });
 const result=inspectCadStl(body,{binaryStl:true});
 assert.equal(batches,3);
 assert.deepEqual(result.report,old.report);
 assert.deepEqual(result.output.vertices,old.output.vertices);
 assert.deepEqual(result.output.triangles,old.output.triangles);
 assert.ok(result.output.normals.length);
});
test('worker transfer and cached re-export produce the original binary STL',async()=>{
 const cache=new ExportRepairCache();
 let requests=0;
 const run=async(_,spec)=>{
  assert.equal(spec.binaryStl,true);
  requests++;
  const response=savedBodyMeshes(spec),transfer=transferStlMeshes(response);
  assert.equal(transfer.length,2);
  const copy=structuredClone(response,{transfer});
  assert.ok(transfer.every(buffer=>!buffer.byteLength));
  assert.ok(copy.outputs[0].vertices instanceof Float64Array);
  assert.ok(copy.outputs[0].triangles instanceof Uint32Array);
  return copy;
 };
 const original=await createPreciseStl([body],(_,spec)=>savedBodyMeshes({...spec,binaryStl:false}));
 const first=await createPreciseStl([body],run,{cache});
 const next=await createPreciseStl([body],run,{cache});
 assert.equal(requests,1);
 assert.deepEqual(bytes(first),bytes(original));
 assert.deepEqual(bytes(next),bytes(original));
});
test('unresolved and repaired results retain the original repair information',()=>{
 for(const state of [{ok:false},{complete:false},{repairedBodies:1},{removedOverlapFaces:2}]){
  const response={inspection:{ok:true,complete:true,...state},outputs:[old.output]};
  assert.deepEqual(transferStlMeshes(response),[]);
  assert.equal(response.outputs[0],old.output);
 }
});
