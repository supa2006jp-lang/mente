import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {detailConcurrency,runDetailQueue} from '../src/detail-queue.js';
import {displayIndex} from '../src/viewport-simplify.js';
import {adaptiveDisplay} from '../src/viewport-resolution.js';
import {viewportSnapshot} from '../src/viewport-details.js';
import {replayHistory} from '../src/history-replay.js';
import {ownedProjectCopy} from '../src/document-history.js';
import {transferDocument,restoreDocumentBuffers} from '../src/document-transfer.js';

test('copied and transferred CAD buffers are independently owned, including nested thread history',()=>{
 const vertices=Array(3000).fill(.12345678901234567),triangles=Array(1500).fill(3);
 const target={kind:'cadop',id:'one',outputs:[{vertices,triangles,brep:'x'.repeat(2048)}]};
 const document={features:[target,{id:'two',cadResult:{outputs:[{triangles,vertices,threadSource:{features:[target]}}]}}]};
 const original=structuredClone(document),copy=ownedProjectCopy(document),history=ownedProjectCopy(document.features);
 assert.deepEqual(copy,document);assert.deepEqual(history,document.features);
 assert.equal(copy.features[0].outputs[0].vertices,copy.features[1].cadResult.outputs[0].vertices);
 copy.features[0].outputs[0].vertices[1]=19;history[0].outputs[0].triangles[3]=5;
 assert.deepEqual(document,original);
 const {payload,transfer}=transferDocument({action:'draft',document});
 assert.equal(transfer.length,2);
 const reply=structuredClone(payload,{transfer});
 restoreDocumentBuffers(reply.chunks);
 assert.equal(transfer[0].byteLength,0);assert.deepEqual(reply.document,original);
 assert.deepEqual(document,original);
 assert.equal(reply.document.features[1].cadResult.outputs[0].threadSource.features[0],reply.document.features[0]);
 // A broken index cannot round into an apparently valid one on the wire.
 for(const value of [-1,1.5,2**32+1,'3',null,NaN]){
  triangles[600]=value;
  const {payload,transfer}=transferDocument({document});
  const data=structuredClone(payload,{transfer});restoreDocumentBuffers(data.chunks);
  assert.deepEqual(data.document,document);
 }
});

test('detail lanes progress independently, honor a byte limit, continue after errors and stop on abort',async()=>{
 assert.equal(detailConcurrency({hardwareConcurrency:16,deviceMemory:1}),1);
 assert.equal(detailConcurrency({hardwareConcurrency:4,deviceMemory:4}),2);
 assert.equal(detailConcurrency({hardwareConcurrency:16,deviceMemory:8}),3);
 const run=async(cancel=false)=>{
  const controller=new AbortController(),running=new Set(),items=[],done=[],errors=[];
  let peak=0,active=0;
  const list=[4,5,7,8,35,4,3].map((size,id)=>({bytes:size*1024*1024,async run(lane){
   if(running.has(lane))throw Error('lane overlap');
   running.add(lane);peak=Math.max(peak,running.size);active+=size;
   if(active>Math.max(32,size))throw Error('budget exceeded');
   items.push(id);
   await new Promise(resolve=>setTimeout(resolve,id===0?10:1));
   active-=size;running.delete(lane);
   if(cancel)controller.abort();
   if(id===3)throw Error('fallback');
  }}));
  await runDetailQueue(list,{signal:controller.signal,lanes:3,order(){},progress:n=>done.push(n),onError:e=>errors.push(e.message),now:()=>0});
  assert.equal(peak,3);
  if(cancel){assert.deepEqual(items,[0,1,2]);return;}
  assert.deepEqual(items,[0,1,2,3,4,5,6]);assert.equal(done.at(-1),7);
  assert.deepEqual(errors,['fallback']);
 };
 await run();await run(true);
});

test('only distant unselected geometry is reduced, even across renderer exceptions, while native vertices stay exact',async()=>{
 const geo=new THREE.SphereGeometry(10,180,96);geo.clearGroups();
 const pos=geo.attributes.position,ix=geo.index,copy=ix.array.slice(),level=await displayIndex(viewportSnapshot(geo));
 assert.ok(level.index.length<ix.count*.8);
 const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial());mesh.userData.bodyId='part';
 const camera=new THREE.OrthographicCamera(-100,100,100,-100,.1,1000);
 const view=adaptiveDisplay();view.install(mesh,level);view.prepare([mesh]);
 const render=(selected,callback)=>view.render(camera,900,new Set(selected),callback);
 const original=()=>assert.equal(mesh.geometry,geo);
 render(['part'],original);assert.equal(view.reduced,0);
 const ray=new THREE.Raycaster(new THREE.Vector3(0,0,40),new THREE.Vector3(0,0,-1));
 const face=ray.intersectObject(mesh,false)[0].faceIndex;
 assert.throws(()=>render([],()=>{
  assert.notEqual(mesh.geometry,geo);assert.equal(mesh.geometry.attributes.position,pos);
  assert.equal(mesh.geometry.index.array,level.index);throw Error('renderer');
 }),/renderer/);
 original();assert.equal(view.reduced,1);assert.ok(view.saved>0);
 assert.equal(ray.intersectObject(mesh,false)[0].faceIndex,face);
 camera.zoom=20;camera.updateProjectionMatrix();render([],original);
 camera.zoom=1;camera.updateProjectionMatrix();
 geo.setAttribute('color',new THREE.BufferAttribute(pos.array.slice(),3));render([],original);
 geo.deleteAttribute('color');
 mesh.material.transparent=true;render([],original);mesh.material.transparent=false;
 ix.needsUpdate=true;render([],original);assert.deepEqual(ix.array,copy);
 geo.dispose();render([],original);mesh.material.dispose();
});

function operation(id,target,value,type='shell'){
 return {kind:'cadop',id,name:id,spec:{id,type,target,value},remove:[],outputs:[{id:target,brep:String(value)}]};
}
function runPlan(before,next,start,force=false){
 const calls=[],statuses=[];
 const run=(prefix,spec)=>{
  calls.push(spec.id);
  const previous=[...prefix].reverse().flatMap(f=>f.outputs||[]).find(o=>o.id===spec.target);
  return {remove:[],outputs:[{id:spec.target,brep:String(Number(previous?.brep||0)+spec.value)}]};
 };
 const features=replayHistory(before,next,start,run,undefined,undefined,s=>statuses.push(s),false,force);
 return {features,calls,stats:statuses.at(-1)};
}
test('insertion and deletion reuse independent history branches, and recompute every dependent write',()=>{
 const a=operation('a','left',2),b=operation('b','right',8),c=operation('c','left',3),d=operation('d','right',4);
 c.outputs[0].brep='5';d.outputs[0].brep='12';
 const before=[a,b,c,d],inserted=[a,operation('insert','left',7),b,c,d];
 const add=runPlan(before,inserted,1);
 assert.deepEqual(add.features,runPlan(before,inserted,1,true).features);
 assert.deepEqual(add.calls,['insert','c']);assert.equal(add.stats.reused,2);
 assert.equal(add.features[3].outputs[0].brep,'12');
 const cut=runPlan(add.features,[a,b,add.features[3],d],1);
 assert.deepEqual(cut.features,runPlan(add.features,[a,b,add.features[3],d],1,true).features);
 assert.deepEqual(cut.calls,['c']);assert.equal(cut.stats.reused,2);
 assert.equal(cut.features[2].outputs[0].brep,'5');
 assert.deepEqual(runPlan(before,[b,a,c,d],0).calls,['b','a','c','d']);
 const global=operation('global','other',1,'join');
 assert.ok(runPlan([...before,global],[...inserted,global],1).calls.includes('global'));
});
test('a deleted source invalidates readers on different IDs and downstream references',()=>{
 const gone=operation('gone','one',1),first=operation('first','two',2),next=operation('next','three',3);
 first.spec.other='one';next.spec.other='two';
 const untouched=operation('keep','four',4);
 const plan=runPlan([gone,untouched,first,next],[untouched,first,next],0);
 assert.deepEqual(plan.calls,['first','next']);assert.equal(plan.stats.reused,1);
});
