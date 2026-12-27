import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ExportRepairCache} from '../src/export-repair-cache.js';
import {createPreciseStl} from '../src/stl-export-mesh.js';
import {prepareColor3mfParts} from '../src/color-3mf-parts.js';
import {binaryTriangles} from '../src/stl-binary.js';
import {inspectStlMesh} from '../src/stl-mesh-health.js';
import {sharedMeshKey} from '../src/shared-mesh-checks.js';
import {savedBodyMeshes} from '../src/cad-output-mesh.js';

const palette=['#FF0000','#0000FF','#00FF00','#FFCC00'];
function tetra(size){
 return {id:'test',name:'A',color:palette[1],colors:[...palette],
  vertices:[0,0,0,size,0,0,0,size,0,0,0,size],
  triangles:[0,2,1,0,1,3,0,3,2,1,2,3]};
}
const raw=({id,vertices,triangles})=>({id,vertices,triangles});
const typed=m=>({...m,vertices:new Float64Array(m.vertices),triangles:new Uint16Array(m.triangles)});
const run=async(_,spec)=>savedBodyMeshes(spec);

test('STL and painted 3MF reuse exact clean topology while preserving the current face order and colour',async()=>{
 const cache=new ExportRepairCache(),part=tetra(3);
 let reused;
 const stl=await createPreciseStl([raw(part)],run,{cache});
 assert.deepEqual(stl,binaryTriangles([part]));assert.equal(cache.checks.size,1);
 const paint=async colors=>prepareColor3mfParts([{...typed(part),colors}],{cache,onReuse:(_,n)=>{reused=n;}});
 const [first]=await paint(palette);
 assert.equal(reused,1);assert.deepEqual(first.colors,palette);
 const next=palette.slice().reverse();
 const [changed]=await paint(next);
 assert.equal(reused,1);assert.deepEqual(changed.colors,next);
 assert.deepEqual(first.triangles,changed.triangles);assert.deepEqual(first.colors,palette);
 cache.clear();assert.equal(cache.checks.size,0);
});
test('a fresh STL from a 3MF check has the original bytes and diagnostics even with different labels',async()=>{
 const cache=new ExportRepairCache(),part=tetra(5);
 await prepareColor3mfParts([typed(part)],{cache});
 assert.equal(cache.checks.size,1);
 const body={...raw(part),id:'changed-id'};
 let report;
 const stl=await createPreciseStl([body],()=>assert.fail('clean mesh should not need a second worker inspection'),
  {cache,onInspection:r=>{report=r;}});
 assert.equal(report.sharedBodies,1);assert.equal(report.rows[0].id,body.id);
 assert.deepEqual(report.rows[0],{id:body.id,...inspectStlMesh(body),attempts:1,repaired:false});
 assert.deepEqual(stl,binaryTriangles([body]));
 const changed=structuredClone(body);changed.vertices[3]+=1e-10;
 let audits=0;
 await createPreciseStl([changed],(...args)=>{audits++;return run(...args);},{cache});
 assert.equal(audits,1);
 // Do not trust a display mesh in place of the BREP.
 await assert.rejects(createPreciseStl([{...body,brep:'native'}],async()=>{throw Error('native check required');},{cache}),/native check required/);
});
test('an STL-proof never welds an exact 3MF seam or accepts invalid input or changed winding',async()=>{
 const cache=new ExportRepairCache(),part=tetra(7);
 part.vertices.push(7+1e-10,0,0);part.triangles[2]=4;
 assert.equal(inspectStlMesh(part).ok,true);
 await createPreciseStl([raw(part)],run,{cache});
 assert.equal(cache.checks.size,1);
 await assert.rejects(prepareColor3mfParts([typed(part)],{cache}),{code:'color3mf-geometry'});
 const corrupt=tetra(11),prior=await sharedMeshKey(corrupt);
 corrupt.triangles.reverse();
 assert.notEqual(await sharedMeshKey(corrupt),prior);
 for(const value of [1.2,-1,null,NaN,'0',2**32]){
  corrupt.triangles[0]=value;assert.equal(await sharedMeshKey(corrupt),undefined);
 }
 const flat=tetra(13);flat.triangles.push(1,1,2);flat.colors.push(palette[0]);
 cache.clear();
 const [clean]=await prepareColor3mfParts([flat],{cache});
 assert.equal(cache.checks.size,0);assert.deepEqual(clean.colors,palette);
});
