import {test,before} from 'node:test';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import * as R from 'replicad';
import * as THREE from 'three';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {runOperation} from '../src/kernel.js';
import {localKernelHistory} from '../src/kernel-scope.js';
import {bodyCacheStats,bodyScan,cachedBody,clearBodyCache} from '../src/body-cache.js';
import {defaults,rebuild,validateFeature} from '../src/geometry.js';
import {cadPosition} from '../src/cad-coordinates.js';
import {ownedProjectCopy} from '../src/document-history.js';
import {encodePreview,encodeCommit,acknowledgePreview,restorePreview,ownsPreview} from '../src/preview-transfer.js';
import {displayLanes,verifyDisplay} from '../src/display-repair-pool.js';
import {readDisplayCheck,expandRepairRecords,compactDisplayRequest} from '../src/display-repair-store.js';
import {displayRepairRequest,liveCadOutputs} from '../src/project-display-data.js';
import {verifiedCadMesh} from '../src/verified-cad-mesh.js';
import {solidMeshComplete} from '../src/solid-mesh.js';
import {cadPlanarFaceIds} from '../src/cad-topology.js';
import {repairProjectDisplay,displayMeasures} from '../src/project-display-repair.js';
import {accelerateMeshPicking} from '../src/mesh-picking.js';
import {analyzeViewport} from '../src/viewport-analysis-worker.js';
import {cachedViewport} from '../src/viewport-persistence.js';
import {viewportSnapshot} from '../src/viewport-details.js';
import {processDocument} from '../src/document-worker.js';
import {encodeProjectDocument} from '../src/project-codec.js';
import {transferDocument,restoreDocumentBuffers,restoreLoadedBuffers} from '../src/document-transfer.js';
import {startDrawingSession} from '../src/drawing-projection-store.js';
import {createProjectionMemo} from '../src/drawing-projection-groups.js';

before(async()=>R.setOC(await init({wasmBinary:await readFile(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url))})));
const part=(id,brep=id)=>({kind:'cadop',id:'f-'+id,outputs:[{id,brep}],remove:[]});
const print=target=>({type:'printLayoutInfo',targets:[target]});

test('local commands keep all ancestors, mates and target references in history order',()=>{
 const a=part('a'),b=part('b'),c=part('c'),d=part('d');
 const merged={...part('a'),remove:['b'],spec:{type:'join',target:'a',other:'b'}};
 const before=[a,b,c,d,merged],snapshot=structuredClone(before);
 const fillet={type:'fillet',target:'a',edges:[{bodyId:'c'}]};
 assert.deepEqual(localKernelHistory(before,{type:'preview',operation:fillet}),[a,b,c,merged]);
 assert.deepEqual(localKernelHistory(before,{type:'filletRadiusSearch',operation:fillet}),[a,b,c,merged]);
 const cut={kind:'extrusion',operation:'cut',target:'a',region:{cadFace:{bodyId:'d'}}};
 assert.deepEqual(localKernelHistory(before,{type:'extrusionBatch',features:[cut]}),[a,b,d,merged]);
 assert.deepEqual(localKernelHistory(before,{type:'extrusion',feature:{...cut,targetBodies:['c','a']}}),before);
 assert.deepEqual(localKernelHistory(before,{type:'snapLidRim',target:'d',lidTarget:'c'}),[c,d]);
 const bundle=[{kind:'cadop',id:'raw',remove:[],outputs:[...a.outputs,...b.outputs]}];
 assert.deepEqual(localKernelHistory(bundle,print('b'))[0].outputs,b.outputs);
 assert.equal(bundle[0].outputs.length,2);
 assert.deepEqual(before,snapshot);
});
test('real editor defaults keep hole batches and their previews local, with the original stock in scope',()=>{
 const a={...defaults,id:'a',kind:'extrusion',operation:'new'},b=part('b'),c=part('c');
 const bore={...defaults,id:'bore',kind:'extrusion',hole:true,operation:'cut',target:'a',profile:'circle',depth:-5};
 assert.equal(bore.thinSourceFill,true);
 const history=[a,b,c];
 for(const spec of [
  {type:'extrusionBatch',features:[bore]},
  {type:'exactExtrusionPreview',features:[bore]},
  {type:'extrusionToolPreview',feature:bore},
  {type:'preview',operation:{type:'extrusion',target:'a',feature:bore}}
 ])assert.deepEqual(localKernelHistory(history,spec),[a]);
 const multi={...bore,targetBodies:['a','c']};
 assert.deepEqual(localKernelHistory(history,{type:'extrusionBatch',features:[multi]}),[a,c]);
 const thin={...bore,operation:'join',mode:'thin',side:'outside',region:{bodyId:'c'}};
 assert.equal(localKernelHistory(history,{type:'extrusionBatch',features:[thin]}),history);
 assert.deepEqual(localKernelHistory([...history,bore],{type:'fillet',target:'a'}),[a,bore]);
});

test('global extents, unknown formats, links and successor replay keep the complete history',()=>{
 const history=[part('a'),part('b'),part('c')];
 for(const options of [{barrier:true},{untilSolid:true},{targetAllBodies:true},{cutAllBodies:true},{overlapOnly:true},{faceBatch:[1]},{region:{gapFill:{}}}]){
  const f={kind:'extrusion',operation:'cut',target:'b',...options};
  assert.equal(localKernelHistory(history,{type:'extrusionBatch',features:[f]}),history);
 }
 const linked=[...history,{...part('linked'),spec:{type:'linkedCopy',target:'a'}}];
 assert.equal(localKernelHistory(linked,print('b')),linked);
 for(const spec of [{type:'replay',start:1},{type:'exactExtrusionPreview',editingId:'a'},{type:'join',target:'b'},{type:'pull',faces:9},print('unknown')])
  assert.equal(localKernelHistory(history,spec),history);
});

test('fillet, through hole, and print bounds use their one native target, without changing input bodies',()=>{
 const a=R.makeBox([-15,-10,0],[15,10,10]),b=R.makeBox([40,0,0],[48,10,8]);
 const history=[part('a',a.serialize()),part('b',b.serialize())],before=structuredClone(history);
 a.delete();b.delete();
 try{
  const operations=[print('a'),{type:'fillet',target:'a',radius:1},
   {type:'extrusionBatch',features:[{...defaults,kind:'extrusion',id:'h',hole:true,profile:'circle',operation:'cut',target:'a',z:10,depth:-10,diameter:4}]}];
  for(const spec of operations){
   clearBodyCache();
   const result=runOperation(history,spec);
   // rememberBody also inserts the newly emitted output after a cut/fillet.
   const emitted=(result.features?.[0]?.cadResult??result).outputs?.length??0;
   assert.equal(bodyCacheStats.misses,1+emitted,spec.type);
   if(spec.type==='printLayoutInfo'){assert.deepEqual(result,runOperation([history[0]],spec));continue;}
   const out=(result.features?.[0].cadResult??result).outputs;
   assert.deepEqual(out.map(x=>x.id),['a']);
   const shape=R.deserializeShape(out[0].brep).asShape3D();
   try{
    const volume=R.measureVolume(shape);
    if(spec.type==='fillet')assert.ok(volume>5800&&volume<6000);
    else assert.ok(Math.abs(volume-(6000-40*Math.PI))<1e-5);
   }finally{shape.delete();}
  }
  assert.deepEqual(history,before);
 }finally{clearBodyCache();}
});

test('wide scans preserve upcoming cache hits and release entries exactly once',()=>{
 clearBodyCache();
 const alive=new Set(),disposed=[];
 function build(){
  const s={clone:()=>({delete(){}}),delete(){assert.ok(alive.delete(s));disposed.push(s);}};
  alive.add(s);return s;
 }
 const get=(id,scan)=>cachedBody('brep:'+id,build,scan).shape.delete();
 try{
  for(let i=0;i<6;i++)get('edited');
  for(let i=0;i<99;i++)get('new'+i);
  const nHits=bodyCacheStats.hits;
  get('edited');assert.equal(bodyCacheStats.hits,nHits+1);
  const list=Array.from({length:150},(_,i)=>part('x'+i)).concat(part('edited'));
  function process(){
   const reserved=bodyScan(list);
   for(const f of list)get(f.outputs[0].id,reserved);
  }
  process();const n=bodyCacheStats.hits;
  process();assert.ok(bodyCacheStats.hits-n>=32);
  const misses=bodyCacheStats.misses;
  get('edited');assert.equal(bodyCacheStats.misses,misses);
  assert.ok(alive.size<=96);
 }finally{clearBodyCache();}
 assert.equal(alive.size,0);assert.ok(disposed.length>100);
});

test('sparse preview patches preserve exact positions, BREP changes, reordering and immutable commits',()=>{
 const tx={},rx={},list=[part('a','a'.repeat(6000)),part('b','b'.repeat(7000))],op={type:'fillet',target:'b'};
 const a=list[0].outputs[0];
 a.vertices=Array.from({length:10000},(_,i)=>i*.1);a.triangles=new Uint32Array(4000);
 function send(id,history){
  const message=structuredClone({...encodePreview(tx,id,{features:history,spec:{type:'preview',operation:op}},list),id});
  restorePreview(rx,message);acknowledgePreview(tx,id);
  assert.deepEqual(message.features,history);return message;
 }
 const first=send(1,list);first.features[0].outputs[0].vertices[7]=99;
 a.vertices[504]=-.00000000001234;a.vertices[909]=-0;a.triangles[8]=77;
 a.brep=a.brep.slice(0,200)+'changed'+a.brep.slice(201);
 const second=send(2,[list[1],list[0]]);
 assert.ok(second.previewTransfer.deltaBytesSaved>100000);assert.equal(second.previewTransfer.reused,14000);
 assert.ok(ownsPreview(tx,list,op));
 const wire=structuredClone(encodeCommit(tx,{features:[list[0]],spec:op}));
 assert.ok(wire.commitInputs.reused>100000);
 assert.throws(()=>restorePreview({},wire),{code:'missing-preview-inputs'});
 restorePreview(rx,wire);assert.deepEqual(wire.features,[list[0]]);
 a.vertices.fill(999);
 assert.equal(send(3,list).previewTransfer.deltaBytesSaved,0);
});

function storeFixture(){
 const data=new Map();
 const clean=new Map();
 const state={enabled:true,revision:1,data,
  async read(key){if(this.enabled)return {data:structuredClone(data.get(key)),revision:this.revision};},
  async write(key,rev,value){if(this.enabled&&rev===this.revision)data.set(key,structuredClone(value));},
  async partHints(rev){if(this.enabled&&rev===this.revision)return new Set([...data.keys(),...clean.keys()]);},
  async readMany(keys,rev){
   if(this.enabled&&rev===this.revision)return new Map(keys.filter(k=>data.has(k)||clean.has(k))
    .map(k=>[k,structuredClone(data.get(k)??{mesh:null,check:clean.get(k)})]));
  },
  async writeMany(items,rev){
   if(rev!==this.revision||!this.enabled)return;
   for(const {key,data:value,clean:proofs} of items){
    data.set(key,structuredClone(value));
    for(const [id,check] of proofs||[])clean.set(id,check);
   }
   return true;
  }
 };
 return state;
}
function boxPart(i){
 const shape=R.makeBox([0,0,0],[10+i,5,4]);
 try{
  const f=part('b'+i,shape.serialize());
  const item=f.outputs[0];Object.assign(item,shape.mesh());
  if(i!==0)item.vertices=item.vertices.map((v,j)=>j%3===2?v*1.5:v);
  return f;
 }finally{shape.delete();}
}
test('one live CAD face list gives exact IDs and identical display and inspection measures',()=>{
 for(const shape of [R.makeBox([1234,3456,-600],[1242,3462,-590]),R.makeCylinder(5.2,9.5)]){
  try{
   const summary={},mesh=verifiedCadMesh(shape,undefined,{summary});
   assert.deepEqual(mesh.planarFaces,cadPlanarFaceIds(shape));
   assert.deepEqual(summary.measures,displayMeasures(mesh));
   assert.equal(solidMeshComplete(shape,mesh),true);
   const unordered={...mesh,faceGroups:mesh.faceGroups.slice().reverse()},extra={};
   assert.ok(solidMeshComplete(shape,unordered,{summary:extra}));
   assert.equal(extra.measures,null);
   const invalid={...mesh,faceGroups:mesh.faceGroups.slice(1)};
   assert.equal(solidMeshComplete(shape,invalid,{summary:{}}),false);
  }finally{shape.delete();}
 }
});
test('packed verification preserves native doubles and topology and reports separate phase timings',async()=>{
 for(const shape of [R.makeCylinder(5.123456789012,7.125),R.makeBox([1,3,7],[10,12,18])]){
  try{
   const options={tolerance:.035,angularTolerance:.12};
   const normal=verifiedCadMesh(shape,options),packed=verifiedCadMesh(shape,options,{packed:true});
   assert.ok(packed.vertices instanceof Float64Array);
   for(const k of ['vertices','normals','triangles'])assert.deepEqual(Array.from(packed[k]),normal[k]);
   assert.deepEqual(packed.faceGroups,normal.faceGroups);
   const features=[0,1].map(i=>{const f=part('body'+i,shape.serialize());Object.assign(f.outputs[0],normal,{displayMesh:options});return f;});
   const result=await verifyDisplay(liveCadOutputs(features),{},null);
   assert.equal(result.timings.parts,1);
   assert.equal(result.timings.sharedParts,1);
   assert.equal(result.warnings.length,0);
   for(const key of ['meshMs','restoreMs','inspectMs'])assert.ok(result.timings[key]>=0);
  }finally{shape.delete();}
 }
});

test('only one changed native part is transferred and a lost reference retries before any progress',async()=>{
 const store=storeFixture(),features=[0,1,2,3].map(boxPart);
 const ticket=i=>({key:'verified:v1:'+i,revision:1});
 const prepare=(id=2)=>compactDisplayRequest(displayRepairRequest(features),ticket(id),{store});
 const first=await prepare(1);
 assert.equal(first.transfer.length,8);
 await verifyDisplay(first.entries,{displayTicket:ticket(1)},null,{store});
 features.reverse();
 features[1].outputs[0].displayMesh={tolerance:.03,angularTolerance:.1};
 const delta=await prepare();
 assert.equal(delta.transfer.length,2);
 const packet=structuredClone(delta.entries,{transfer:delta.transfer});
 assert.deepEqual(packet.filter(e=>!e.reference).map(e=>e.featureIndex),[1]);
 for(const row of packet.filter(e=>e.reference))assert.deepEqual(Object.keys(row.output),['id']);
 assert.ok(features[1].outputs[0].vertices.length);
 const result=await verifyDisplay(packet,{displayTicket:ticket(2)},null,{store});
 assert.equal(result.reusedParts,3);assert.equal(result.checked,4);
 for(const row of expandRepairRecords(result.packed,features)){
  const fresh=repairProjectDisplay(features).records.find(r=>r.featureIndex===row.featureIndex);
  assert.deepEqual(row.mesh.vertices,fresh.mesh.vertices);
  assert.deepEqual(row.mesh.triangles,fresh.mesh.triangles);
 }
 const warm=await prepare(3);assert.equal(warm.transfer.length,0);
 const retry=async()=>assert.deepEqual(await verifyDisplay(warm.entries,{displayTicket:ticket(3),streamDisplay:true},
  ()=>assert.fail('no partial progress expected'),{store,ensureReady:()=>assert.fail('no work on missing inputs')}),{needDisplayGeometry:true});
 const corrupt=store.data.get(warm.entries[0].reference.key);
 corrupt.mesh.triangles[1]^=1;await retry();
 corrupt.mesh.triangles[1]^=1;store.revision++;await retry();
 assert.equal((await prepare()).transfer.length,8);
 store.enabled=false;
 assert.equal((await prepare()).transfer.length,8);
});
test('verified display meshes follow reordered parts and recover selectively from invalid or changed data',async()=>{
 const store=storeFixture(),input=[0,1,2,3].map(boxPart),progress=[];
 const ticket=id=>({key:'verified:?v=build:'+id,revision:1});
 const verify=(features,id)=>verifyDisplay(liveCadOutputs(features),{displayTicket:ticket(id),prepareSave:'early'},p=>progress.push(p),{store});
 const first=await verify(input,'1');
 assert.equal(first.reusedParts,0);assert.equal(first.checked,4);assert.equal(first.packed.slots.length,3);
 assert.deepEqual(progress[0].preparedSave instanceof Array,true);
 const file=await readDisplayCheck(ticket('1').key,store);
 assert.ok(file.verified);
 assert.deepEqual(expandRepairRecords(file.packed,input),expandRepairRecords(first.packed,input));
 const saved=structuredClone(input);
 for(const {featureIndex,outputIndex,mesh} of expandRepairRecords(file.packed,input))
  Object.assign(saved[featureIndex].outputs[outputIndex],mesh);
 const resaved=await verify(JSON.parse(JSON.stringify(saved)),'resaved');
 assert.equal(resaved.reusedParts,4);assert.equal(resaved.lanes,0);assert.deepEqual(resaved.records,[]);
 const changed=structuredClone(input).reverse();
 changed[1].outputs[0].vertices[0]+=.2;
 const second=await verify(changed,'2');
 assert.equal(second.reusedParts,3);
 const actual=expandRepairRecords(second.packed,changed),direct=repairProjectDisplay(changed);
 assert.deepEqual(actual.map(r=>r.featureIndex),direct.records.map(r=>r.featureIndex));
 for(const [i,record] of actual.entries()){
  assert.deepEqual(record.mesh.vertices,direct.records[i].mesh.vertices);
  assert.deepEqual(record.mesh.triangles,direct.records[i].mesh.triangles);
 }
 const third=await verify(changed,'3');assert.equal(third.reusedParts,4);assert.equal(third.lanes,0);
 const key=store.data.get(ticket('3').key).parts[0][2];
 store.data.get(key).mesh.vertices[0]+=1;
 assert.ok(!(await readDisplayCheck(ticket('3').key,store)).verified);
 assert.equal((await verify(changed,'4')).reusedParts,3);
 changed[0].outputs[0].displayMesh={tolerance:.05,angularTolerance:.15};
 assert.equal((await verify(changed,'5')).reusedParts,3);
 store.enabled=false;
 assert.equal((await verify(changed,'6')).reusedParts,0);
 assert.equal(store.data.has(ticket('6').key),false);
});

test('display lanes adapt to memory, fall back locally, and never cache a warning',async()=>{
 const history=[1,2,3].map(boxPart);
 const wire=displayRepairRequest(history);
 const {entries}=structuredClone(wire,{transfer:wire.transfer});
 assert.equal(wire.entries[0].output.vertices.byteLength,0);
 assert.ok(history[0].outputs[0].vertices.length>0);
 for(const entry of entries){
  const {triangles}=entry.output;
  entry.output.triangles=new Uint32Array(210000);
  entry.output.triangles.set(triangles);
 }
 const fast={hardwareConcurrency:12,deviceMemory:8};
 assert.equal(displayLanes(entries,fast),3);
 assert.equal(displayLanes(entries,{...fast,deviceMemory:2}),1);
 assert.equal(displayLanes(entries,{...fast,hardwareConcurrency:4}),2);
 let failed=0;
 const result=await verifyDisplay(entries,{prepareSave:'early'},null,{
  hardware:fast,delegate:async()=>{failed++;throw Error('unavailable');}
 });
 assert.equal(result.fallbacks,2);assert.equal(failed,2);
 assert.equal(result.packed.slots.length,3);assert.deepEqual(result.warnings,[]);
 const store=storeFixture();
 entries[2].output.brep='Invalid BREP';
 const warned=await verifyDisplay(entries,{displayTicket:{key:'verified:v:bad',revision:1}},null,{store});
 assert.equal(warned.warnings.length,1);assert.equal(store.data.size,0);
});

test('background picking index reuses its exact geometry, face numbering, and independent buffers',async()=>{
 const g=new THREE.TorusGeometry(5,2,48,60),source=g.index.array.slice(),snapshot=viewportSnapshot(g);
 const store=storeFixture();
 let created=0;
 const compute=()=>{created++;return analyzeViewport(structuredClone(snapshot));};
 snapshot.normals[0]=-0;
 const single=await cachedViewport(snapshot,'v1',compute,store);
 assert.ok(Object.is(snapshot.normals[0],-0));
 snapshot.normals[0]=0;
 const again=await cachedViewport(snapshot,'v1',compute,store);
 assert.ok(single.picking.indirectBuffer);assert.equal(again.reused,true);assert.equal(created,1);
 const mesh=new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide})),ray=new THREE.Raycaster();
 mesh.updateMatrixWorld();
 const collect=()=>Array.from({length:31},(_,i)=>{
  ray.set(new THREE.Vector3(-7+i*.45,1.25,10),new THREE.Vector3(0,0,-1));
  return ray.intersectObject(mesh,false).map(x=>[x.faceIndex,x.distance]);
 });
 const expected=collect();assert.ok(expected.some(row=>row.length));
 accelerateMeshPicking(mesh,again.picking);
 assert.equal(g.boundsTree._indirectBuffer,again.picking.indirectBuffer);
 assert.deepEqual(collect(),expected);assert.deepEqual(g.index.array,source);
 const bad=store.data.values().next().value;
 bad.value.picking.roots[0][5]^=128;
 const rebuilt=await cachedViewport(snapshot,'v1',compute,store);
 assert.equal(created,2);assert.ok(!rebuilt.reused);
 g.dispose();assert.equal(g.boundsTree,null);mesh.material.dispose();
});

test('large Blob and compressed project reads transfer fresh buffers and retain all values and byte limits',async()=>{
 const doc={format:'forma-cad',version:1,features:[part('one')],name:'立体🔧'.repeat(44000)};
 const mesh=doc.features[0].outputs[0];
 mesh.vertices=Array.from({length:9000},(_,i)=>i/9);
 mesh.triangles=Array.from({length:9000},(_,i)=>i%3000);
 for(const compress of [false,true]){
  const {text}=await encodeProjectDocument(doc,{compress});
  const blob=new Blob([text]),request={action:'decode',text:blob};
  const result=await processDocument(request,'v1');
  assert.equal(result.displayKey,(await processDocument({...request,text},'v1')).displayKey);
  const {payload,transfer}=transferDocument(result);
  assert.equal(transfer.length,2);
  const next=structuredClone(payload,{transfer});restoreDocumentBuffers(next.chunks);
  assert.deepEqual(next.document,doc);assert.deepEqual(result.document,doc);
  await assert.rejects(processDocument({...request,options:{maxBytes:blob.size-1}}),{code:'PROJECT_SIZE_LIMIT'});
  if(compress)await assert.rejects(processDocument({...request,options:{maxBytes:blob.size+1}}),{code:'PROJECT_SIZE_LIMIT'});
 }
});

test('large restored CAD meshes retain exact positions, normal fallback and the GPU index boundary',()=>{
 const f=part('large'),output=f.outputs[0],count=65537;
 const vertices=new Array(count*3).fill(0),normals=new Array(count*3).fill(0);
 vertices[0]=-0;vertices[3]=Math.PI;vertices[65534*3+1]=1;
 vertices[65535*3+1]=2;vertices[65536*3+1]=3;
 normals[0]=Math.PI/10;normals[5]=1;
 Object.assign(output,{vertices,normals,faceGroups:[{faceId:7,start:0,count:3}],planarFaces:[7],cadCoordinatePrecision:true});
 for(const high of [65534,65535,65536]){
  output.triangles=[0,1,high];
  const g=rebuild([f]).get('large').geometry;
  const reference=new THREE.BufferGeometry().setIndex(output.triangles);
  assert.equal(g.index.array.constructor,reference.index.array.constructor);
  assert.deepEqual(g.index.array,reference.index.array);
  assert.ok(g.attributes.position instanceof THREE.Float32BufferAttribute);
  assert.deepEqual(g.attributes.position.array,new Float32Array(vertices));
  assert.deepEqual(g.attributes.normal.array,new Float32Array(normals));
  assert.deepEqual(cadPosition(g).array,new Float64Array(vertices));
  assert.ok(Object.is(cadPosition(g).getX(0),-0));
  assert.deepEqual(g.userData.faceGroups,output.faceGroups);
  assert.deepEqual(g.userData.planarFaces,output.planarFaces);
  assert.equal(g.userData.cadCoordinatePrecision,true);
  const saved=vertices[3];vertices[3]=35;
  assert.equal(cadPosition(g).getX(1),saved);vertices[3]=saved;
  g.dispose();reference.dispose();
 }
 normals[5]=NaN;
 const g=rebuild([f]).get('large').geometry;
 assert.equal(g.userData.derivedCadNormals,true);
 assert.equal(g.attributes.normal.getZ(1),1);g.dispose();
 for(const bad of [1.1,-1,count,Infinity,'7']){
  output.triangles=[0,1,bad];assert.throws(()=>validateFeature(f),/立体データ/);
 }
 output.triangles=[0,1,2];delete output.triangles[1];
 assert.throws(()=>validateFeature(f),/立体データ/);
 output.triangles[1]=1;
 for(const bad of [NaN,-100001,100001,'2']){
  vertices[3]=bad;assert.throws(()=>validateFeature(f),/立体データ/);
 }
 delete vertices[3];assert.throws(()=>validateFeature(f),/立体データ/);
});

test('draft packing does not narrow mixed or sparse data or detach the history or the saved snapshot',()=>{
 const source={features:[part('one'),part('two')]};
 const o=source.features[0].outputs[0];
 const indices=Array.from({length:2200},(_,i)=>i%97);
 indices[777]=2**32-1;indices[1433]=-0;indices[1629]=Math.PI;indices[1777]=2**33;
 const vertices=new Array(3000).fill(Math.PI/3);vertices[829]=-0;
 const normals=new Array(3000).fill(0);delete normals[990];normals[2010]={bad:true};
 Object.assign(o,{vertices,triangles:indices,normals});
 source.features[1].outputs[0].vertices=vertices;
 const copy=ownedProjectCopy(source);
 const {payload,transfer}=transferDocument({action:'draft',document:copy});
 assert.equal(transfer.length,2);
 const clone=structuredClone(payload,{transfer});restoreDocumentBuffers(clone.chunks);
 assert.deepEqual(clone.document,source);
 assert.equal(clone.document.features[0].outputs[0].vertices,clone.document.features[1].outputs[0].vertices);
 assert.equal(990 in clone.document.features[0].outputs[0].normals,false);
 assert.deepEqual(copy,source);
 copy.features[0].outputs[0].normals[2010].bad=false;vertices[0]=55;
 assert.equal(o.normals[2010].bad,true);
 assert.equal(clone.document.features[0].outputs[0].vertices[0],Math.PI/3);
});

test('incoming buffers are consumed in blocks and preserve aliases and signed zero',async()=>{
 const data=new Float64Array(600000);
 data[4]=-0;data[373331]=Math.PI;data[599999]=1e-100;
 const a={},b={},chunks=[[a,'p',data],[b,'q',data]];
 await restoreLoadedBuffers(chunks);
 assert.equal(a.p,b.q);assert.ok(Object.is(a.p[4],-0));
 assert.equal(a.p[373331],Math.PI);assert.equal(a.p[599999],1e-100);
 assert.deepEqual(chunks,[null,null]);
});

test('persistent drawing paths distinguish direction, engine, model, simplified threads, fallback and refresh',async()=>{
 const store=storeFixture(),f=[part('private-project-body','private-shape')],body={id:f[0].outputs[0].id,bounds:[[0,0,0],[1,2,3]],key:null};
 const spec={type:'orthographic',targets:[body.id],threadDisplay:{mode:'simple'}};
 let calls=0;
 async function draw({version='v1',features=f,mode=true,options={}}={}){
  const s=await startDrawingSession(features,{...spec,...options},version,store);
  const info=createProjectionMemo().project([body],'front',null,()=>{
   calls++;return {visible:['M 3 1 L 4 6'],hidden:['M 0 0 L 0 1'],viewBox:[0,0,4,6]};
  },!!options.refreshProjection,s?.variant(mode?new Map([[body.id,{}]]):null));
  await s?.finish();return info;
 }
 assert.equal((await draw()).rebuilt,1);assert.equal((await draw()).stored,1);
 assert.equal(calls,1);
 assert.equal((await draw({mode:false})).rebuilt,1);
 assert.equal((await draw({mode:false})).stored,1);
 assert.equal((await draw({options:{refreshProjection:true}})).rebuilt,1);
 assert.equal((await draw({version:'v2'})).rebuilt,1);
 assert.equal((await draw({options:{frontFrame:{origin:[0,1,0]}}})).rebuilt,1);
 assert.equal((await draw({features:[part(body.id,'different')]})).rebuilt,1);
 assert.equal((await draw({options:{threadDisplay:{mode:'exact'}}})).rebuilt,1);
 assert.doesNotMatch(JSON.stringify([...store.data]),/private-/);
 store.data.values().next().value.rows[0][1].visible[0]='M 9 9';
 assert.equal((await draw()).rebuilt,1);
 store.enabled=false;assert.equal((await draw()).rebuilt,1);
});
