import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DISPLAY_BYTES,displayBudget,retainedDisplayRows} from '../src/display-store.js';
import {encodeProjectDocument,decodeProjectDocument} from '../src/project-codec.js';
import {prepareRepairTransfer,expandRepairRecords,readDisplayCheck,repairBuffers} from '../src/display-repair-store.js';
import {applyProjectDisplayRepairs} from '../src/project-display-data.js';
import {createSavePlanner,createSaveFragments} from '../src/save-fragments.js';
import {processDocument} from '../src/document-worker.js';
import {createProjectFileTarget} from '../src/project-file-target.js';

const mb=1024*1024;
test('display budgets grow for many dense bodies, shrink under quota pressure and retain hit priority',()=>{
 const roomy=displayBudget({quota:10000*mb,usage:300*mb},8);
 assert.ok(roomy.entries>=144&&roomy.bytes>=144*mb);
 assert.deepEqual(displayBudget(null,8),{bytes:DISPLAY_BYTES,entries:48});
 assert.equal(displayBudget({quota:101*mb,usage:99*mb},8).bytes,0);
 assert.ok(displayBudget({quota:10000*mb,usage:300*mb},2).bytes<roomy.bytes);
 const rows=Array.from({length:144},(_,i)=>({id:i,bytes:mb,time:i,hits:i===0?2:0}));
 assert.equal(retainedDisplayRows(rows,'next',mb,150,roomy).size,144);
 const small=displayBudget({quota:1024*mb,usage:750*mb},4);
 const keep=retainedDisplayRows(rows,'next',mb,150,small);
 assert.ok(keep.has(0)&&keep.has(143)&&!keep.has(1));
 assert.ok(keep.size<small.entries&&(keep.size+1)*mb<=small.bytes);
});

test('compressed documents use the native byte conversion or an exact loop, with unchanged validation and size limits',async()=>{
 const doc={format:'forma-cad',version:1,features:[],title:'abc ねじ 🛠'.repeat(5000)};
 const saved=await encodeProjectDocument(doc,{compress:true});
 assert.equal(saved.compressed,true);
 const restore=Object.getOwnPropertyDescriptor(Uint8Array,'fromBase64');
 let calls=0;
 try{
  Object.defineProperty(Uint8Array,'fromBase64',{configurable:true,value:text=>{
   calls++;return new Uint8Array(Buffer.from(text,'base64'));
  }});
  assert.deepEqual((await decodeProjectDocument(saved.text)).document,doc);
  assert.equal(calls,1);
  Object.defineProperty(Uint8Array,'fromBase64',{configurable:true,value:undefined});
  assert.deepEqual((await decodeProjectDocument(saved.text)).document,doc);
  await assert.rejects(decodeProjectDocument(saved.text,{maxBytes:saved.originalBytes-1}),{code:'PROJECT_SIZE_LIMIT'});
  await assert.rejects(decodeProjectDocument(JSON.stringify({...JSON.parse(saved.text),data:'A==A'})),/壊れ/);
 }finally{
  if(restore)Object.defineProperty(Uint8Array,'fromBase64',restore);else delete Uint8Array.fromBase64;
 }
});

function sample(){
 const mesh={vertices:[.1234567890123,0,0,1,0,0,0,1,0],triangles:[0,1,2],
  normals:[.123456789012345,0,1,0,0,1,0,0,1],faceGroups:[{start:0,count:3,faceId:8}],planarFaces:[8]};
 const features=[{kind:'cadop',id:'private',outputs:[{id:'a',brep:'sensitive'},{id:'b',brep:'sensitive'}],remove:[]}];
 const result={checked:2,records:[0,1].map(outputIndex=>({featureIndex:0,outputIndex,mesh})),warnings:[]};
 return {features,result};
}
test('a verified repair restores the original doubles, indices and face IDs with no BREP, project or path stored',async()=>{
 let data,hits=0;
 const store={read:async key=>({revision:2,data:structuredClone(data),reused(){hits++;}}),
  write:async(key,revision,entry)=>{assert.equal(revision,2);data=structuredClone(entry);}};
 const {result,features}=sample(),key='verified:v1:hash';
 const miss=await readDisplayCheck(key,store);
 const transfer=await prepareRepairTransfer(result,miss.ticket,store);
 assert.equal(repairBuffers(transfer.packed).length,3);
 const sent=structuredClone(transfer,{transfer:repairBuffers(transfer.packed)});
 assert.deepEqual(expandRepairRecords(sent.packed,features),result.records);
 assert.equal(transfer.packed.meshes[0].vertices.byteLength,0);
 assert.doesNotMatch(JSON.stringify(data),/private|sensitive|brep/i);
 const hit=await readDisplayCheck(key,store);
 assert.equal(hit.verified,true);
 assert.deepEqual(applyProjectDisplayRepairs(features,expandRepairRecords(hit.packed,features)),
  applyProjectDisplayRepairs(features,result.records));
 assert.equal(expandRepairRecords(hit.packed,[]),undefined);
 for(const other of ['verified:v2:hash','verified:v1:other'])assert.ok(!(await readDisplayCheck(other,store)).verified);
 const good=structuredClone(data);
 for(const damage of [p=>p.meshes[0].vertices[0]+=.000000001,p=>p.meshes[0].triangles[2]=8,
    p=>p.meshes[0].normals[0]=NaN,p=>p.slots.reverse(),p=>p.meshes[0].faceGroups[0].faceId++,
    p=>p.meshes[0].planarFaces.pop(),p=>p.checked++]){
  data=structuredClone(good);damage(data.packed);
  assert.ok(!(await readDisplayCheck(key,store)).verified);
 }
 assert.equal(hits,1);
 data=null;
 await prepareRepairTransfer({...result,warnings:[{message:'failed'}]},miss.ticket,store);assert.equal(data,null);
 const failed=await prepareRepairTransfer(result,miss.ticket,{write(){throw Error('quota');}});
 assert.deepEqual(expandRepairRecords(failed.packed,features),result.records);
});

function saveSample(){
 return {format:'forma-cad',version:1,units:'mm',features:[
  {kind:'cadop',id:'first',name:'甲',spec:{type:'sphere'},outputs:[{id:'A',vertices:Array(512).fill(.25),triangles:[0,1,2],brep:'shape'}],remove:[]},
  {kind:'extrusion',id:'second',operation:'new',cadResult:{outputs:[{id:'B',vertices:[1,2,3]}],remove:[]},depth:3}
 ],drawing:{note:'\u2606',ignored:undefined},preview:{url:'abc'}};
}
test('ordinary saves send only edits and remain complete, byte-identical version 1 files',async()=>{
 const doc=saveSample(),plan=createSavePlanner();
 async function save(reused,fields,download=false){
  const candidate=plan.prepare(doc);
  const result=await processDocument({action:'encode',...structuredClone(candidate.job),options:{download}});
  candidate.commit(result);
  assert.equal(result.reusedFeatures,reused);assert.equal(result.reusedFields,fields);
  assert.equal(result.text,JSON.stringify(doc));
  assert.equal(result.bytes,Buffer.byteLength(result.text));
  if(download)assert.equal(await result.blob.text(),result.text);
  return candidate.job;
 }
 await save(0,0);
 doc.drawing.note='ねじ🔩';delete doc.preview;
 assert.deepEqual((await save(2,0,true)).document.features,[null,null]);
 doc.features[0].name='renamed';
 assert.equal((await save(1,2)).document.features[0].outputs,undefined);
 doc.features.reverse();await save(2,0);
 doc.features[1].outputs[0].vertices[511]=.25000000000001;
 doc.features[0].cadResult.outputs[0].vertices[0]=0;
 await save(0,1,true);
 doc.features.splice(0,1,{id:'added',kind:'sketch',values:new Uint16Array([2])});
 await save(1,0);
 doc.features[0].values[0]++;await save(1,0);
 doc.features.shift();await save(1,0);
 const candidate=plan.prepare(doc);
 await assert.rejects(processDocument({action:'encode',...candidate.job,options:{maxBytes:128}}),{code:'PROJECT_SIZE_LIMIT'});
 // A restarted worker has no base. The caller must retry with full data.
 const empty=createSaveFragments();
 assert.equal(empty(candidate.job.document,candidate.job.parts),undefined);
 plan.clear();await save(0,0);
});
test('ordinary save scratch memory is bounded and a duplicate ID never aliases another record',()=>{
 const doc=saveSample(),plan=createSavePlanner({capacity:8}),encode=createSaveFragments();
 for(let i=0;i<3;i++){
  const {job,commit}=plan.prepare(doc),result=encode(job.document,job.parts);
  commit(result);assert.equal(result.reusedFeatures,0);assert.equal(result.text,JSON.stringify(doc));
 }
 doc.features[0].id='second';assert.equal(plan.prepare(doc),undefined);
});

test('large plain saves keep UTF-8 bytes, property order and edited fields in one portable Blob',async()=>{
 const doc=saveSample(),planner=createSavePlanner();
 doc.features[1].cadResult.outputs[0].brep='b'.repeat(4*mb)+'台座🔩';
 const send=async options=>{
  const plan=planner.prepare(doc);
  const saved=await processDocument({action:'encode',...structuredClone(plan.job),options:{allowBlobOnly:true,...options}});
  plan.commit(saved);
  const plain=JSON.stringify(doc);
  assert.equal(saved.text,undefined);
  assert.equal(saved.blob.type,'application/json');
  assert.equal(saved.bytes,Buffer.byteLength(plain));
  assert.equal(await saved.blob.text(),plain);
  return saved;
 };
 await send({download:true});
 doc.features[0].outputs[0].vertices[511]=.75;
 doc.drawing.note='改訂版';
 const changed=await send({});
 assert.equal(changed.reusedFeatures,1);
 await assert.rejects(send({maxBytes:changed.bytes-1}),{code:'PROJECT_SIZE_LIMIT'});
});

test('one uncached feature larger than the budget does not discard reusable rows',()=>{
 const doc=saveSample(),plan=createSavePlanner({capacity:8192}),assemble=createSaveFragments({maxChars:5000});
 doc.features[1].name='x'.repeat(12000);
 for(let i=0;i<3;i++){
  doc.features[1].depth++;
  const {job,commit}=plan.prepare(doc),result=assemble(job.document,job.parts,{split:true});
  assert.equal(result.pieces.join(''),JSON.stringify(doc));
  assert.equal(result.reusedFeatures,i===0?0:1);
  commit(result);
 }
 const tiny=createSaveFragments({maxChars:32});
 plan.clear();
 const {job}=plan.prepare(doc);
 assert.equal(tiny(job.document,job.parts).savedToken,undefined);
});

test('direct overwrite writes and verifies the same bytes for Blob-only snapshots',async()=>{
 let file=new File(['original'],'ねじ.forma.json'),writes=0;
 const target={name:file.name,async getFile(){return file;},async createWritable(){
  let content;
  return {async write(value){content=value;writes++;},async close(){file=new File([content],target.name);},async abort(){}};
 }};
 const destination=createProjectFileTarget({host:{}});
 destination.attach(target,{file});
 for(const k of [1,2]){
  const source=JSON.stringify({name:'ねじ🔩',k});
  const blob=new Blob([source],{type:'application/json'});
  const saved=await destination.save(async()=>({blob}));
  assert.equal(saved.blob,blob);assert.equal(await file.text(),source);
 }
 assert.equal(writes,2);
});
