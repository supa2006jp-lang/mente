import assert from 'node:assert/strict';
import {test} from 'node:test';
import {strFromU8,unzipSync} from 'three/addons/libs/fflate.module.js';
import {bambuModelPlacement,bambuPreviewParts} from '../src/bambu-a1-mini-project.js';
import {bambuPaintCode,packColor3mf,packColor3mfAsync} from '../src/color-3mf.js';
import {pairedMeshEdges} from '../src/mesh-audit-buffers.js';
import {inspectIndexed3mfMesh} from '../src/print-support-3mf-mesh.js';
import {inspectStlMesh} from '../src/stl-mesh-health.js';

const vertices=[0,0,0,220.0000000001,0,0,0,2,0,0,0,3];
const triangles=[0,2,1,0,1,3,0,3,2,1,2,3];
const body={name:'角 & 🟨',vertices,triangles,color:'#123456'};
const model='3D/3dmodel.model';

test('the preview shares one transformed buffer and keeps the full precision build transform',()=>{
 const original=vertices.slice(),parts=[body,{...body,triangles:triangles.slice(3)}];
 for(const fit of [true,false]){
  const placement=bambuModelPlacement(parts,fit);
  const [a,b]=bambuPreviewParts(parts,placement);
  assert.equal(a.vertices,b.vertices);
  assert.deepEqual(a.vertices,new Float32Array(original.map((n,i)=>n*placement.scale+placement.offset[i%3])));
  const xml=strFromU8(unzipSync(packColor3mf([body],{bambuA1Mini:true,placement}).data)[model]);
  assert.ok(xml.includes('x="220.0000000001"'));
  assert.ok(xml.includes('transform="'+[placement.scale,0,0,0,placement.scale,0,0,0,placement.scale,...placement.offset].join(' ')+'"'));
  assert.deepEqual(vertices,original);
 }
});

test('compact edge pairing handles collisions, open meshes, duplicate faces and nonmanifold edges',()=>{
 const many=[];
 for(let i=0;i<1200;i++)for(const id of triangles)many.push(id+i*4);
 assert.ok(pairedMeshEdges(many));
 assert.ok(!pairedMeshEdges(many.slice(6)));
 assert.ok(!pairedMeshEdges([0,1,2,2,1,0]));
 assert.ok(!pairedMeshEdges([...triangles,...triangles]));
 const reversed=triangles.slice();reversed.splice(0,3,0,1,2);
 assert.ok(!pairedMeshEdges(reversed));
 assert.ok(inspectIndexed3mfMesh({vertices,triangles:reversed}).error);
 assert.equal(inspectIndexed3mfMesh({vertices,triangles:[...triangles,...triangles]}).error.code,'coincident-support-edges');
});

test('rounding, duplicates and negative volumes still get the full slicer diagnostics',()=>{
 const cases=[
  {vertices,triangles:triangles.slice().reverse()},
  {vertices:[...vertices,0,0,8,1,0,8,1,1,8],triangles:[...triangles,4,5,6,6,5,4]},
  {vertices:[1,0,0,1.0000000001,0,0,1,1,0,1,0,1],triangles},
  {vertices:[0,0,1,1,0,1.0000000001,2,0,1,0,1,0],triangles}
 ];
 for(const part of cases){
  const result=inspectIndexed3mfMesh(part);
  assert.ok(result.error);
  assert.deepEqual(result.audit,inspectStlMesh(result.mesh));
 }
});

test('reused Bambu XML blocks match every ordered slot and index across ZIP boundaries',async t=>{
 const filamentOrder=Array.from({length:32},(_,i)=>'#'+(0xff0000+i).toString(16));
 const colors=[],indices=[],expected=[];
 for(let i=0;i<5200;i++){
  const a=i*2,b=a+1,c=a+2,p=i%32;
  indices.push(a,b,c);colors.push(filamentOrder[p]);
  expected.push('<triangle v1="'+a+'" v2="'+b+'" v3="'+c+'" pid="1" p1="'+p+'" p2="'+p+'" p3="'+p+'" paint_color="'+bambuPaintCode(p+1)+'"/>');
 }
 const parts=[{...body,vertices:Array.from({length:10401*3},(_,i)=>i%521),triangles:indices,colors}, {...body,color:filamentOrder[1]}];
 const options={bambuA1Mini:true,filamentOrder,assemblyName:'重ね合わせ'};
 const reference=unzipSync(packColor3mf(parts,options).data);
 const xml=strFromU8(reference[model]);
 assert.ok(xml.includes('<triangles>'+expected.join('')+'</triangles>'));
 assert.ok(xml.includes('<triangle v1="0" v2="2" v3="1" pid="1" p1="1" p2="1" p3="1"/>'));
 for(const fallback of [false,true]){
  if(fallback&&typeof CompressionStream==='function')t.mock.method(globalThis,'CompressionStream',function(){throw TypeError('unsupported');});
  const {data}=await packColor3mfAsync(parts,{...options,asBlob:true});
  assert.equal(data.type,'model/3mf');
  const actual=unzipSync(new Uint8Array(await data.arrayBuffer()));
  assert.deepEqual(Object.keys(actual),Object.keys(reference));
  for(const name of Object.keys(reference))assert.equal(Buffer.compare(actual[name],reference[name]),0,name);
 }
});
