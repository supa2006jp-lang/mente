import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {runOperation} from '../src/kernel.js';
import {placementStats,clearPlacementMeshes} from '../src/placement-mesh.js';
import {verifiedCadMesh} from '../src/verified-cad-mesh.js';
import {serializeCadShape} from '../src/cad-serialization.js';
import {displayRepairRequest} from '../src/project-display-data.js';
import {verifyDisplay} from '../src/display-repair-pool.js';
import {groupDisplayPlacements} from '../src/display-placement.js';
import {displayMeasures} from '../src/project-display-repair.js';
import {cadSubshapes} from '../src/cad-topology.js';
import {solidMeshComplete} from '../src/solid-mesh.js';

const wasmBinary=fs.readFileSync(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url));
R.setOC(await init({wasmBinary}));
function sample(){
 const shape=R.makeCylinder(5,17,[3,6,5]);
 try{
  const source={id:'source',brep:serializeCadShape(shape),...verifiedCadMesh(shape)};
  const model=[{kind:'cadop',id:'f',outputs:[source],remove:[]}];
  for(const [i,p] of [
   {type:'rectangular',count:4,count2:1,spacing:25,spacing2:30},
   {type:'move',copy:true,x:12,y:34,z:20,rotation:[0,0,0]},
   {type:'mirror',plane:'YZ',offset:2},
   {type:'circular',axis:'Z',angle:360,count:5,origin:[35,6,0]}
  ].entries()){
   const spec={target:'source',id:'op'+i,...p};
   model.push({kind:'cadop',id:spec.id,spec,...runOperation(model,spec)});
  }
  return model;
 }finally{shape.delete();}
}
test('rigid copies use one native prototype, independent arrays, correct winding and current face partitions',()=>{
 clearPlacementMeshes();
 const model=sample(),[base,...copies]=model.flatMap(f=>f.outputs);
 assert.equal(placementStats.hits,9);
 assert.equal(placementStats.builds,1);
 const reference=[
  ...[25,50,75].map(d=>s=>s.translate([d,0,0])),
  s=>s.translate([12,34,20]),
  s=>s.mirror(new R.Plane([2,0,0],[0,1,0],[1,0,0])),
  ...[72,144,216,288].map(a=>s=>s.rotate(a,[35,6,0],[0,0,1]))
 ];
 for(const [index,o] of copies.entries()){
  const shape=R.deserializeShape(o.brep).asShape3D(),faces=cadSubshapes(shape,'face');
  try{
   assert.equal(o.faceGroups.length,faces.length);
   // The deserializer assigns fresh native handles.
   // Meshing clears OCCT's transient face check flags. A placed shape
   // must serialize like a fresh mesh, including those flags.
   const direct=reference[index](R.deserializeShape(base.brep).asShape3D());
   try{
    verifiedCadMesh(direct);
    assert.equal(serializeCadShape(direct),o.brep);
   }finally{direct.delete();}
   const faceGroups=o.faceGroups.map((g,i)=>({...g,faceId:faces[i].hashCode}));
   assert.equal(solidMeshComplete(shape,{...o,faceGroups},{faces}),true);
   assert.ok(Math.abs(displayMeasures(o).volume-displayMeasures(base).volume)<1e-5);
  }finally{faces.forEach(f=>f.delete());shape.delete();}
 }
 const reflected=model[3].outputs[0];
 assert.ok(Math.abs(reflected.vertices[0]-(4-base.vertices[0]))<1e-6);
 const preserved=structuredClone(copies[1]);
 copies[0].vertices.fill(0);copies[0].triangles.fill(0);
 assert.deepEqual(copies[1],preserved);
 assert.ok(base.vertices.some(x=>x!==0));
});
test('load proves exact BREP equality and ignores forged transforms, changed solids and untrusted saved meshes',async()=>{
 const model=sample(),{entries}=displayRepairRequest(model);
 const check=rows=>verifyDisplay(rows,{prepareSave:'early'},null,{store:{}});
 const initial=await check(entries);
 assert.equal(initial.placedParts,9);
 assert.equal(initial.checked,10);
 assert.deepEqual(initial.warnings,[]);
 assert.ok(!initial.packed?.slots.length);
 // Corrupt the saved source triangles, plus an independent copy. Neither
 // may become the reference for the others.
 entries[0].output.vertices.fill(0);
 entries[1].output.vertices.fill(0);
 const repaired=await check(entries);
 assert.equal(repaired.placedParts,9);
 assert.deepEqual(repaired.packed.slots.map(([i,j])=>[i,j]),[[0,0],[1,0]]);
 assert.ok(repaired.packed.meshes.every(m=>displayMeasures(m).volume>1000));
 entries[1].placement.offset=[2,3,4];
 const other=R.makeCylinder(2,19,[3,6,5]);
 try{entries.at(-1).output.brep=serializeCadShape(other);}finally{other.delete();}
 const changed=await check(entries);
 assert.equal(changed.placedParts,7);
 assert.deepEqual(changed.warnings,[]);
 assert.deepEqual(changed.packed.slots.map(([i,j])=>[i,j]),[[0,0],[1,0],[4,3]]);
 assert.ok(displayMeasures(changed.packed.meshes.at(-1)).volume<300);
 const withoutSource=groupDisplayPlacements(entries.slice(1));
 assert.ok(withoutSource.every(e=>!e.placement&&!e.family));
 entries[0].output.displayMesh={tolerance:.001};
 assert.ok(groupDisplayPlacements(entries).every(e=>!e.family));
});
