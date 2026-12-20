import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as THREE from 'three';
import {strFromU8,unzipSync} from 'three/addons/libs/fflate.module.js';
import {pack3mf,pack3mfAsync} from '../src/pack-3mf.js';
import {colorMeshSnapshot,prepareColor3mfParts,packColor3mf,packColor3mfAsync} from '../src/color-3mf.js';
import {retainCadCoordinates} from '../src/cad-coordinates.js';
import {inspectIndexed3mfMesh} from '../src/print-support-3mf-mesh.js';
import {inspectStlMesh} from '../src/stl-mesh-health.js';
import {printSupport3mf} from '../src/print-support-3mf.js';

const vertices=[0,0,0,1.0000000001,0,0,0,1,0,0,0,1];
const triangles=[0,2,1,0,1,3,0,3,2,1,2,3];
const model='3D/3dmodel.model';
function sameFiles(a,b){
 const files=unzipSync(a),expected=unzipSync(b);
 assert.deepEqual(Object.keys(files),Object.keys(expected));
 for(const name of Object.keys(files))assert.equal(Buffer.compare(files[name],expected[name]),0,name);
}

test('ordinary and streamed ZIP entries match with Unicode across the UTF-8 buffer boundary',async()=>{
 const blocks=['a'.repeat(256*1024-1)+'🟨部品','輪郭と寸法'.repeat(32000),'z'.repeat(256*1024),'終'];
 const parts=function*(){yield* blocks;};
 const config={'Metadata/設定.config':'青 & 赤'};
 const expected=pack3mf(blocks.join(''),config);
 sameFiles(pack3mf(parts,config),expected);
 sameFiles(await pack3mfAsync(parts,config),expected);
});

test('repeated native colors preserve ordered filament slots, paint and original doubles',async()=>{
 const part={id:'ring',name:'部品 & 🟦',vertices,triangles,color:'#123456',colors:['#123456','#123456','#aabbcc','#123456'],faceFilamentSlots:[0,2,1,0]};
 const options={bambuA1Mini:true,filamentOrder:['#123456','#aabbcc','#123456'],assemblyName:'印刷'};
 const sync=packColor3mf([part],options),native=await packColor3mfAsync([part],options);
 sameFiles(native.data,sync.data);
 const xml=strFromU8(unzipSync(native.data)[model]);
 assert.match(xml,/x="1\.0000000001"/);
 assert.deepEqual(Array.from(xml.matchAll(/p1="(\d+)"/g),m=>m[1]),['0','2','1','0']);
 assert.ok(xml.includes('部品 &amp; 🟦'));
});

test('read-only geometry is independently indexed and the source is never rounded or overwritten',async()=>{
 const geometry=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
 geometry.setIndex(triangles);
 retainCadCoordinates(geometry,vertices);
 const mesh=new THREE.Mesh(geometry);
 try{
  const part=colorMeshSnapshot(mesh,'body',null,{readOnly:true});
  assert.ok(part.vertices instanceof Float64Array);
  assert.equal(part.triangles,geometry.index.array);
  const original=colorMeshSnapshot(mesh,'body');
  const [ready]=await prepareColor3mfParts([part]);
  assert.deepEqual(ready.vertices,vertices);
  assert.deepEqual(ready.triangles,triangles);
  ready.vertices[0]=7;ready.triangles[0]=2;
  assert.deepEqual(Array.from(part.vertices),vertices);
  assert.deepEqual(Array.from(part.triangles),triangles);
  assert.deepEqual(original.vertices,vertices);
  assert.deepEqual(original.triangles,triangles);
 }finally{geometry.dispose();mesh.material.dispose();}
});

test('reused edge storage still detects a collapse at slicer precision and keeps colors aligned',()=>{
 const thin={vertices:[1,0,0,1.0000000001,0,0,1,1,0,1,0,1],triangles};
 const bad=inspectIndexed3mfMesh(thin);
 assert.ok(bad.error);
 assert.deepEqual(bad.audit,inspectStlMesh(thin));
 const result=inspectIndexed3mfMesh({vertices,triangles:[0,0,0,...triangles],colors:['x','a','b','c','d']});
 assert.equal(result.error,undefined);
 assert.deepEqual(result.mesh.colors,['a','b','c','d']);
});

test('cancellation or a generator error never returns a partial ZIP',async()=>{
 let keep=true;
 const changing=function*(){yield 'a'.repeat(280000);keep=false;yield 'end';};
 await assert.rejects(pack3mfAsync(changing,{},()=>keep),/変更/);
 const invalid=function*(){yield 'a'.repeat(280000);throw Error('broken mesh');};
 await assert.rejects(pack3mfAsync(invalid),/broken mesh/);
 assert.throws(()=>pack3mf(invalid),/broken mesh/);
});

test('support blockers are still separate objects in the streamed model',()=>{
 const shape={vertices,triangles};
 const zip=unzipSync(printSupport3mf({complete:true,layerHeight:.16,bodies:[{id:'main',...shape}],blockers:[shape]}));
 assert.equal(strFromU8(zip[model]).match(/<mesh>/g).length,2);
 assert.match(strFromU8(zip['Metadata/model_settings.config']),/subtype="support_blocker"/);
});
test('environments without native raw compression retain the streamed fallback',async t=>{
 const tags=function*(){yield 'x'.repeat(290000);yield '色付き';};
 const reference=pack3mf(tags);
 if(typeof CompressionStream==='function')t.mock.method(globalThis,'CompressionStream',function(){throw TypeError('unsupported');});
 sameFiles(await pack3mfAsync(tags),reference);
});
