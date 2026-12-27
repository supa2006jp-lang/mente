import test from 'node:test';
import assert from 'node:assert/strict';
import {displayLanes} from '../src/display-repair-pool.js';
import {scheduleDisplay} from '../src/display-schedule.js';
import {prepareOpeningBodies,cadGeometry,rebuild} from '../src/geometry.js';
import {viewportSnapshot} from '../src/viewport-details.js';
import {forwardDisplayMesh,receiveDisplayMesh,verifiedViewportInput} from '../src/display-routing.js';
import {canKeepDisplayEngine,cancelDisplayVerification} from '../src/display-engine.js';
import {decodedFileCache} from '../src/decoded-file.js';
import {processDocument} from '../src/document-worker.js';
import {transferDocument,restoreLoadedBuffers} from '../src/document-transfer.js';
import {createSavePlanner,createSaveFragments} from '../src/save-fragments.js';
import {decodeProjectDocument} from '../src/project-codec.js';
import {bambuA1MiniProject} from '../src/bambu-a1-mini-project.js';
import {checkColorParts} from '../src/export-mesh-check.js';

function sample(i=0){
 return {kind:'cadop',id:'f'+i,remove:[],outputs:[{
  id:'b'+i,brep:'shape'+i,
  vertices:[i,0,0,i+1,0,0,i,1,0,i,0,1],
  triangles:[0,2,1,0,1,3,0,3,2,1,2,3]
 }]};
}
const file=features=>({format:'forma-cad',version:1,units:'mm',features});
test('streaming prioritizes visible small batches while large work and changing selections still make progress',()=>{
 const entries=Array.from({length:45},(_,i)=>({featureIndex:i,outputIndex:0,output:sample(i).outputs[0]}));
 entries.push({...entries[0],featureIndex:45,output:{...entries[0].output,id:'same'}});
 let view={hidden:['b42'],outside:['b43']};
 const plan=scheduleDisplay(entries,3,e=>100-e.featureIndex*2,()=>view,true);
 const {batches,refresh}=plan;
 assert.deepEqual(batches[0].map(e=>e.output.id),['b0','same']);
 const running=batches.slice(0,3);
 refresh(3,false);
 assert.equal(plan.quickBatches(),1);
 assert.ok(batches[3][0].featureIndex>=40);
 assert.ok(!['b42','b43'].includes(batches[3][0].output.id));
 view={...view,selected:['b42']};
 refresh(4,true);
 assert.deepEqual(batches.slice(0,3),running);
 assert.equal(batches[4][0].output.id,'b42');
 for(let i=5;i<batches.length;i++)refresh(i,false);
 assert.equal(batches.at(-1)[0].output.id,'b43');
 assert.equal(batches.flat().length,entries.length);
 assert.equal(new Set(batches.flat()).size,entries.length);
 assert.equal(scheduleDisplay(entries,1,()=>1,()=>view,false).quickBatches(),0);
});
test('sliced opening yields, validates, transfers once and discards cancelled or superseded previews',async()=>{
 const source=[sample(1),sample(2),sample(3)],copy=structuredClone(source);
 let pauses=0;
 const controller=new AbortController(),opts={budget:0,pause:async()=>{pauses++;}};
 const stage=await prepareOpeningBodies(source,controller.signal,opts);
 assert.equal(stage.turns,3);assert.equal(pauses,3);
 const bodies=stage.take(source.slice()),expected=rebuild(source);
 assert.equal(stage.take(source),undefined);
 stage.dispose();
 for(const [id,b] of bodies){
  assert.ok(b.geometry.boundingBox&&b.geometry.boundingSphere);
  assert.deepEqual(b.geometry.attributes.position.array,expected.get(id).geometry.attributes.position.array);
  b.geometry.dispose();expected.get(id).geometry.dispose();
 }
 const grouped=[{...sample(0),outputs:source.flatMap(f=>f.outputs)}];
 const groupedStage=await prepareOpeningBodies(grouped,controller.signal,opts);
 assert.equal(groupedStage.turns,3);groupedStage.dispose();
 const stale=await prepareOpeningBodies(source,controller.signal,opts);
 assert.equal(stale.take(copy),undefined);
 assert.equal(stale.take(source),undefined);
 await assert.rejects(prepareOpeningBodies(source,controller.signal,{budget:0,pause:()=>controller.abort()}),{name:'AbortError'});
 assert.deepEqual(source,copy);
 copy[1].outputs[0].triangles[0]=-1;
 await assert.rejects(prepareOpeningBodies(copy,new AbortController().signal,opts),/立体データ/);
 assert.equal(await prepareOpeningBodies([{kind:'extrusion'}],controller.signal),undefined);
});
test('direct analysis receives an independent mesh and matches the normal viewport input at both index widths',async()=>{
 for(const n of [4,65536]){
  const vertices=new Float64Array(n*3),triangles=new Uint32Array(2048*3),normals=new Float32Array(vertices.length);
  vertices[3]=Math.PI;vertices[7]=.1;normals[0]=.125;
  for(let i=0;i<triangles.length;i+=3)triangles.set([0,1,n-1],i);
  const mesh={vertices,triangles,normals,faceGroups:[{start:0,count:triangles.length,faceId:7}],planarFaces:[7]};
  let reply;
  assert.ok(forwardDisplayMesh({mesh,receipt:'test',featureIndex:3},(packet,transfer)=>{
   assert.equal(packet.mesh,undefined);assert.equal(packet.featureIndex,3);
   assert.equal(transfer[0],packet.port);
   reply=receiveDisplayMesh(packet.port);
  }));
  const delivered=await reply,g=cadGeometry({...mesh,vertices:[...vertices],triangles:[...triangles],normals:[...normals]});
  assert.deepEqual(verifiedViewportInput(delivered),viewportSnapshot(g));
  delivered.vertices[3]=100;
  assert.equal(vertices[3],Math.PI);
  assert.equal(forwardDisplayMesh({mesh},()=>assert.fail('missing receipt')),false);
  assert.equal(forwardDisplayMesh({mesh,receipt:'test'},()=>{throw Error('closed');}),false);
  g.dispose();
 }
});
test('warm verification engines respect hardware, failures, visibility and cancellation',()=>{
 const device={deviceMemory:8,hardwareConcurrency:8},ok={engineBytes:192*1024*1024,warnings:[]};
 assert.equal(canKeepDisplayEngine(ok,device,false),true);
 for(const packet of [{...ok,engineBytes:500*1024*1024},{warnings:['invalid']},{fallbacks:1},null])
  assert.equal(canKeepDisplayEngine(packet,device,false),false);
 assert.equal(canKeepDisplayEngine(ok,device,true),false);
 assert.equal(canKeepDisplayEngine(ok,{...device,deviceMemory:2},false),false);
 const client={active:null,pending:new Map(),resets:0,reset(){this.resets++;}};
 cancelDisplayVerification(client);assert.equal(client.resets,0);
 client.active=0;cancelDisplayVerification(client);
 client.active=null;client.pending.set(1,{});cancelDisplayVerification(client);
 assert.equal(client.resets,2);
});
test('the private decoded packet requires exact valid bytes, version, size, expiry and expansion limits',async()=>{
 const doc=file([sample()]),o=doc.features[0].outputs[0];
 o.brep='A'.repeat(540000);
 o.triangles=Array(200).fill(o.triangles).flat();
 const text=JSON.stringify(doc),cache=decodedFileCache({memory:8});
 let eligible;
 const decode=(text,version='one')=>processDocument({action:'decode',text,options:{draftSource:true}},version,{
  files:cache,start(key,valid){eligible=valid;}
 });
 const initial=await decode(new Blob([text]));
 assert.equal(eligible,true);
 const {payload:packet,transfer:buffers}=transferDocument(initial);
 packet.draftSource.rows=[['fake',0]];
 assert.equal(decodedFileCache({memory:2}).remember(packet),false);
 assert.equal(decodedFileCache({limit:100}).remember(packet),false);
 const short=decodedFileCache({lifetime:1});
 assert.ok(short.remember(packet));
 assert.ok(cache.remember(packet));
 // First delivery and each subsequent delivery detach only the recipient's
 // snapshot. The private cache must remain usable by the next load.
 structuredClone(packet,{transfer:buffers});
 assert.ok(packet.chunks.every(([,,a])=>a.byteLength===0));
 const hit=await decode(new Blob(['\ufeff',text]));
 assert.equal(hit.decodedReuse,true);
 assert.equal(await hit.draftSource.file.text(),text);
 const copy=structuredClone(hit,{transfer:[...new Set(hit.chunks.map(([,,a])=>a.buffer))]});
 await restoreLoadedBuffers(copy.chunks);
 assert.deepEqual(copy.document,doc);
 copy.document.features[0].outputs[0].triangles.fill(8);
 const again=structuredClone(await decode(new Blob([text])));
 await restoreLoadedBuffers(again.chunks);
 assert.deepEqual(again.document,doc);
 assert.ok(!(await decode(new Blob([text.replace('AAAA','BAAA')]))).decodedReuse);
 assert.ok(!(await decode(new Blob([text]),'two')).decodedReuse);
 await decode(text);assert.equal(eligible,false);
 const bad=new TextEncoder().encode(text);
 bad[text.indexOf('AAAA')]=255;
 await decode(new Blob([bad]));assert.equal(eligible,false);
 assert.throws(()=>cache.get(packet.displayKey,text.length,100),{code:'PROJECT_SIZE_LIMIT'});
 await new Promise(r=>setTimeout(r,8));
 assert.equal(short.possible(text.length),false);
 cache.clear();assert.equal(cache.get(packet.displayKey,text.length),undefined);
});

async function encoded(planner,document,options={}){
 const pending=planner.prepare(document);
 const {payload}=transferDocument({action:'encode',...pending.job,options:{
  compress:true,allowBlobOnly:true,download:true,...options
 }});
 const result=await processDocument(structuredClone(payload));
 pending.commit(result);
 return result;
}
async function checkArchive(doc,result){
 const raw=result.blob?await result.blob.text():result.text;
 const decoded=await decodeProjectDocument(raw);
 assert.deepEqual(decoded.document,JSON.parse(JSON.stringify(doc)));
 assert.equal(result.originalBytes,new TextEncoder().encode(JSON.stringify(doc)).length);
}
test('plain and lightweight saves share only exact fragments and invalidate on edits, metadata, order or limited output',async()=>{
 const planner=createSavePlanner(),doc=file([sample(3),sample(4)]);
 doc.features[0].cadResult={outputs:doc.features[0].outputs,remove:[]};
 delete doc.features[0].outputs;
 doc.features[0].cadResult.outputs[0].triangles=Array(1600).fill([0,2,1]).flat();
 doc.features[1].outputs[0].brep='A'.repeat(4250000);
 const plain=await encoded(planner,doc,{compress:false});await checkArchive(doc,plain);
 const first=await encoded(planner,doc);
 assert.equal(first.reusedFeatures,2);assert.ok(first.blob&&first.compressed);
 await checkArchive(doc,first);
 const repeat=await encoded(planner,doc);
 assert.equal(repeat.reusedArchive,true);await checkArchive(doc,repeat);
 doc.features[0].cadResult.outputs[0].vertices[3]+=.0000001;
 const edit=await encoded(planner,doc);
 assert.ok(!edit.reusedArchive);assert.equal(edit.reusedFeatures,1);await checkArchive(doc,edit);
 doc.features[1].name='ねじ穴';
 const rename=await encoded(planner,doc);
 assert.equal(rename.reusedFields,1);await checkArchive(doc,rename);
 doc.preview={dataUrl:'image'};
 const preview=await encoded(planner,doc);assert.ok(!preview.reusedArchive);await checkArchive(doc,preview);
 doc.features.reverse();
 const swap=await encoded(planner,doc);assert.ok(!swap.reusedArchive);
 await checkArchive(doc,swap);
 await assert.rejects(encoded(planner,doc,{maxBytes:300000}),{code:'PROJECT_SIZE_LIMIT'});
 const after=await encoded(planner,doc,{compress:false});
 await checkArchive(doc,after);
 const job=planner.prepare(doc).job;
 assert.equal(createSaveFragments()(job.document,job.parts,{stream:true}),undefined);
});
test('a single uncached row larger than the retained budget is checked in blocks, including the last byte',async()=>{
 const planner=createSavePlanner({capacity:8000}),doc=file([sample(5),sample(6)]);
 doc.features[0].outputs[0].brep='A'.repeat(17000000)+'🛠';
 const first=await encoded(planner,doc);assert.equal(first.reusedFeatures,0);
 const repeat=await encoded(planner,doc);
 assert.equal(repeat.reusedArchive,true);assert.equal(repeat.reusedFeatures,2);
 doc.features[0].outputs[0].brep='A'.repeat(17000000)+'🔩';
 const change=await encoded(planner,doc);
 assert.ok(!change.reusedArchive);assert.equal(change.reusedFeatures,1);
 await checkArchive(doc,change);
});
test('3MF recolouring reuses geometry but follows new face colours, skipped degenerates and changed topology',async()=>{
 const {vertices,triangles}=sample(9).outputs[0];
 triangles.splice(3,0,0,0,0,2,2,2);
 const a={vertices,triangles,colors:[1,2,3,4,5,6]};
 const first=await checkColorParts([a],true);
 assert.deepEqual(first.results[0].mesh.colors,[1,4,5,6]);
 first.results[0].mesh.vertices.fill(0);
 a.colors=[6,5,4,3,2,1];
 const changed=await checkColorParts([a],true);
 assert.equal(changed.geometryReused,1);assert.equal(changed.reused,0);
 assert.deepEqual(changed.results[0].mesh.colors,[6,3,2,1]);
 assert.deepEqual(changed.results,(await checkColorParts([a],false)).results);
 const bare=await checkColorParts([{vertices,triangles}],true);
 assert.equal(bare.geometryReused,1);assert.ok(!('colors' in bare.results[0].mesh));
 const broken=await checkColorParts([{vertices,triangles:triangles.slice(3)}],true);
 assert.equal(broken.geometryReused,0);assert.ok(broken.results[0].error);
 const same=await checkColorParts([{vertices,triangles:triangles.slice(3)}],true);
 assert.equal(same.geometryReused,0);assert.ok(same.results[0].error);
 vertices[0]+=.00000001;
 assert.equal((await checkColorParts([a],true)).geometryReused,0);
});

test('recoloured A1 mini files reference stock processes and the matching filament ID with separate overrides',()=>{
 const colors=['#113355','#AA8855','#22AAFF','#FAF3DF'];
 for(const material of ['PETG','PLA'])for(const nozzleDiameter of [.4,.6]){
  const settings={material,nozzleDiameter,layerHeight:.16,minWall:1.7};
  const project=bambuA1MiniProject(colors,settings);
  assert.equal(project.print_settings_id,nozzleDiameter===.4?'0.20mm Standard @BBL A1M':'0.24mm Optimal @BBL A1M 0.6 nozzle');
  assert.deepEqual(project.filament_ids,Array(4).fill(material==='PLA'?'GFL99':'GFG99'));
  assert.deepEqual(project.filament_colour,colors);
  assert.deepEqual(project.inherits_group,Array(6).fill(''));
  assert.equal(project.wall_loops,String(Math.ceil(settings.minWall/nozzleDiameter)));
  assert.equal(project.layer_height,'0.16');
  assert.equal(project.different_settings_to_system[0],'layer_height;wall_loops');
  assert.equal(project.different_settings_to_system[4],material==='PETG'?'textured_plate_temp;textured_plate_temp_initial_layer':'');
 }
});

test('a fourth native engine is reserved for substantial bounded workloads on high-memory desktops',()=>{
 const pc={hardwareConcurrency:12,deviceMemory:16};
 const workload=(n,size,count)=>Array.from({length:n},()=>({output:{brep:{length:size},triangles:{length:3*count}}}));
 const big=workload(50,700000,8000);
 assert.equal(displayLanes(big,pc),4);
 assert.equal(displayLanes(big,{...pc,deviceMemory:8}),3);
 assert.equal(displayLanes(big,{...pc,hardwareConcurrency:8}),3);
 assert.equal(displayLanes(workload(32,700000,8000),pc),3);
 assert.equal(displayLanes(workload(100,800000,6000),pc),3);
 assert.equal(displayLanes(workload(60,40000,20000),pc),3);
 assert.equal(displayLanes(workload(80,5000,50),pc),1);
});
