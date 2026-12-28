import {test} from 'node:test';
import assert from 'node:assert/strict';
import {canPrepareArchive,createIdleCompression,runIdleSteps} from '../src/idle-compression.js';
import {createSavePlanner} from '../src/save-fragments.js';
import {createProjectCompactor} from '../src/project-compact.js';
import {processDocument} from '../src/document-worker.js';
import {transferSteps,transferDocument} from '../src/document-transfer.js';
import {decodeProjectDocument} from '../src/project-codec.js';

const fixture=()=>({format:'forma-cad',version:1,units:'mm',features:[
 {id:'a',kind:'cadop',outputs:[{id:'x',vertices:Array.from({length:33000},(_,i)=>i*0.0001),
 triangles:Array.from({length:16411},(_,i)=>i%46),normals:Array(8300).fill(-0),brep:'試験🔩'}]},
 {id:'b',cadResult:{outputs:[{id:'y',vertices:Array(900).fill(1.4),threadSource:{
  features:[{id:'c',outputs:[{id:'z',triangles:Array(1800).fill(420)}]}]}}]}}
],drawing:{note:'台座🧰',omitted:undefined}});
const signal=()=>new AbortController().signal;
test('ordinary file writes consume transferred numbers in order without rebuilding boxed meshes',async()=>{
 const file=fixture(),saves=createSavePlanner();
 file.features[0].outputs[0].triangles[514]=1.25;
 file.features[0].outputs[0].vertices[5]=NaN;
 const plain=JSON.stringify(file);
 for(const planned of [false,true]){
  const plan=planned?saves.prepare(file):null;
  const {payload,transfer}=transferDocument({action:'encode',...plan?.job,document:plan?.job.document||file,options:{allowBlobOnly:true,download:true}});
  assert.ok(transfer.length>=5);
  const request=structuredClone(payload,{transfer});
  const result=await processDocument(request);
  assert.equal(await result.blob.text(),plain);
  for(const [obj,k,buf] of request.chunks){
   assert.equal(obj[k],undefined);
   assert.ok(buf.byteLength);
  }
  plan?.commit(result);
  assert.equal(JSON.stringify(file),plain);
 }
 assert.equal(saves.prepare(file).job.document.features[0],null);
});
test('idle snapshots reuse only an exact archive across metadata, preview, order and in-place changes',async()=>{
 const file=fixture(),planner=createSavePlanner();
 file.features[0].outputs[0].brep='abc'.repeat(1450000);
 async function save(idle=false){
  const plan=idle?await runIdleSteps(planner.prepareSteps(file),signal()):planner.prepare(file);
  const job={action:'encode',...plan.job,options:{allowBlobOnly:true,download:true,compress:true}};
  const {payload,transfer}=idle?await runIdleSteps(transferSteps(job),signal()):transferDocument(job);
  const result=await processDocument(structuredClone(payload,{transfer:transfer||[]}));
  plan.commit(result);
  const decoded=await decodeProjectDocument(await result.blob.text());
  assert.equal(JSON.stringify(decoded.document),JSON.stringify(file));
  return !!result.reusedArchive;
 }
 assert.equal(await save(true),false);
 assert.equal(await save(),true);
 file.features[1].cadResult.outputs[0].threadSource.features[0].outputs[0].triangles[525]=32;
 assert.equal(await save(),false);
 file.features[0].outputs[0].vertices[500]=-.123;
 assert.equal(await save(),false);
 file.drawing.note='次の版';
 assert.equal(await save(),false);
 file.preview={image:'abc'};
 assert.equal(await save(),false);
 file.features.reverse();
 assert.equal(await save(),false);
 assert.equal(await save(),true);
});
test('lightweight, plain, lightweight retains one archive and rechecks all uncached rows',async()=>{
 for(const capacity of [128*1024**2,180000,1]){
  const file=fixture(),planner=createSavePlanner({capacity});
  file.features[0].outputs[0].brep='台座'.repeat(750000);
  async function save(compress){
   const plan=planner.prepare(file);
   const job={action:'encode',...plan.job,options:{allowBlobOnly:true,download:true,compress}};
   const {payload,transfer}=transferDocument(job);
   const result=await processDocument(structuredClone(payload,{transfer:transfer||[]}));
   plan.commit(result);
   const decoded=await decodeProjectDocument(await result.blob.text());
   assert.equal(JSON.stringify(decoded.document),JSON.stringify(file));
   assert.equal(decoded.compressed,compress);
   return !!result.reusedArchive;
  }
  assert.equal(await save(true),false);
  await save(false);await save(false);
  assert.equal(await save(true),true);
  file.features[0].outputs[0].vertices[32999]=-.623;
  await save(false);
  assert.equal(await save(true),false);
  file.preview={image:'changed'};await save(false);
  assert.equal(await save(true),false);
  await save(false);assert.equal(await save(true),true);
  file.features.reverse();
  await save(false);assert.equal(await save(true),false);
 }
});
test('idle steps yield cancellable snapshots without changing the last committed plan',async()=>{
 const file=fixture(),planner=createSavePlanner(),abort=new AbortController();
 const first=planner.prepare(file);
 first.commit({savedToken:first.job.parts.token});
 const it=planner.prepareSteps(file);
 assert.equal(it.next().done,false);
 abort.abort();
 await assert.rejects(runIdleSteps(it,abort.signal),{name:'AbortError'});
 assert.deepEqual(planner.prepare(file).job.document.features,[null,null]);
});
test('idle archive preparation observes hardware limits and never starts a native job',async()=>{
 const features=fixture().features,device={hardwareConcurrency:6,deviceMemory:8};
 assert.equal(canPrepareArchive(features,device),false);
 features[0].outputs[0].brep='a'.repeat(5*1024*1024);
 assert.ok(canPrepareArchive(features,device));
 for(const options of [{deviceMemory:4},{hardwareConcurrency:2},{connection:{saveData:true}}]){
  assert.equal(canPrepareArchive(features,{...device,...options}),false);
 }
 const compact=createProjectCompactor({run:()=>assert.fail('no native calculation while idle')});
 assert.equal(await compact.compact(features,{preparedOnly:true}),undefined);
 const end=compact.beginPreparation(features);
 assert.equal(await compact.compact(features,{preparedOnly:true}),undefined);
 end();compact.prepare(features,[{featureIndex:0,outputIndex:0,brep:'native'}]);
 assert.equal((await compact.compact(features,{preparedOnly:true}))[0].outputs[0].brep,'native');
 assert.equal((await compact.compact(features))[0].outputs[0].brep,'native');
 assert.equal(features[0].outputs[0].brep.length,5*1024*1024);
});
test('typing defers work, foreground saves preempt or join it and stale completions stay silent',async t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const status=[],work=[];
 let ready=false;
 const archive=createIdleCompression({delay:10,target:{},ready:()=>ready,report:state=>status.push(state),
  prepare:signal=>new Promise(resolve=>work.push({resolve,signal}))});
 const tick=async ms=>{t.mock.timers.tick(ms);await Promise.resolve();};
 archive.schedule(1);
 await tick(10);ready=true;
 await tick(8);archive.touch();await tick(8);
 assert.equal(work.length,0);
 await tick(2);
 assert.equal(work.length,1);
 archive.schedule(1);
 assert.equal(work[0].signal.aborted,false);
 archive.schedule(2);
 assert.ok(work[0].signal.aborted);
 await tick(10);
 work[0].resolve(true);
 archive.foreground(false);
 assert.ok(work[1].signal.aborted);
 archive.schedule(3);
 await tick(10);
 work[1].resolve(true);
 const pending=archive.foreground(true);
 assert.ok(pending);
 assert.equal(work[2].signal.aborted,false);
 work[2].resolve(true);
 await pending;
 assert.equal(status.filter(s=>s==='ready').length,1);
 assert.equal(status.at(-1),'ready');
 archive.cancel();
 assert.equal(status.at(-1),'');
});

test('the same private numeric packets go to the encoder and return to the comparison snapshot',async()=>{
 const file=fixture(),saves=createSavePlanner({roundTrip:true});
 const live=file.features[0].outputs[0].vertices;
 async function attempt(drop=false){
  const plan=saves.prepare(file);
  const {payload,transfer}=transferDocument({action:'encode',...plan.job,options:{}});
  const packets=payload.parts.buffers||[];
  for(const data of packets){
   assert.ok(transfer.includes(data.buffer));
   assert.ok(payload.chunks.some(chunk=>chunk[2]===data));
  }
  const wire=structuredClone(payload,{transfer:transfer||[]});
  assert.ok(packets.every(a=>!a.byteLength));
  const result=await processDocument(wire);
  assert.equal(result.text,JSON.stringify(file));
  const back=drop?[]:wire.parts.buffers||[];
  const response=structuredClone({...result,snapshotBuffers:back},{transfer:back.map(a=>a.buffer)});
  plan.commit(response);
  assert.equal(live.length,33000);
  return {count:packets.length,reused:result.reusedFeatures};
 }
 const first=await attempt();
 assert.ok(first.count>=5);
 assert.deepEqual(await attempt(),{count:0,reused:2});
 live[999]=Math.PI;
 assert.equal((await attempt()).reused,1);
 file.features[1].cadResult.outputs[0].threadSource.features[0].outputs[0].triangles[1600]=75;
 assert.equal((await attempt(true)).reused,1);
 assert.deepEqual(await attempt(),first);
 file.features[0].outputs[0].triangles[1]=-0;
 assert.equal((await attempt()).reused,1);
 file.features[0].outputs[0].triangles[1]=0;
 assert.equal((await attempt()).reused,1);
 file.features[0].outputs[0].vertices=new Float64Array(live);
 assert.equal((await attempt()).reused,1);
 assert.equal((await attempt()).reused,2);
});

test('a low cache budget cannot transfer partial snapshots or discard the live model on cancellation',async()=>{
 const file=fixture(),saves=createSavePlanner({roundTrip:true,capacity:300000});
 const plan=saves.prepare(file),original=JSON.stringify(file);
 const packet=transferDocument({action:'encode',...plan.job,options:{}});
 assert.ok(plan.job.parts.buffers.length);
 const wire=structuredClone(packet.payload,{transfer:packet.transfer});
 const missing=new Set(wire.parts.buffers);
 for(const [,,values] of wire.chunks)missing.delete(values);
 assert.equal(missing.size,0);
 plan.commit(null);
 assert.equal(JSON.stringify(file),original);
 assert.ok(saves.prepare(file).job.parts.rows.every(row=>row.before===-1));
});
