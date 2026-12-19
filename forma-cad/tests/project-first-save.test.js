import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {cadMesh} from '../src/cad-mesh.js';
import {compactBrep} from '../src/cad-serialization.js';
import {runOperation} from '../src/kernel.js';
import {compactProjectFeatures,createProjectCompactor} from '../src/project-compact.js';
import {encodeProjectDocument,decodeProjectDocument} from '../src/project-codec.js';

R.setOC(await init({wasmBinary:await fs.readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
const shape=R.makeBox([0,0,0],[42,22,15]).fillet(2);
const mesh=cadMesh(shape),brep=shape.serialize(),reduced=compactBrep(brep);
shape.delete();
const features=[{kind:'cadop',id:'feature',remove:[],outputs:[{id:'body',...mesh,brep,cadCoordinatePrecision:true}]}];
const original=JSON.stringify(features);
const expected=compactProjectFeatures(features,runOperation(features,{type:'compactProject'}).records);
const kernel={run(){throw Error('First save restarted the kernel');}};

for(const mode of ['early','reuse']){
 test('prepared '+mode+' save is byte-identical after idle and an unrelated edit',async()=>{
  let records;
  const checked=runOperation(features,{type:'repairProjectDisplay',prepareSave:mode},event=>{
   if(event.preparedSave)records=event.preparedSave;
  });
  records??=checked.compacted;
  assert.deepEqual(checked.warnings,[]);
  assert.deepEqual(checked.records,[]);
  assert.equal(records.length,1);
  assert.ok(records[0].brep===reduced);
  const saver=createProjectCompactor(kernel),loaded=structuredClone(features);
  saver.prepare(loaded,records,features);
  saver.clear();
  const edited=structuredClone(loaded);
  edited[0].name='変更した名前';
  const saved=await saver.compact(edited);
  assert.ok(JSON.stringify(saved)===JSON.stringify([{...expected[0],name:edited[0].name}]));
  assert.equal(saved[0].outputs[0].vertices,edited[0].outputs[0].vertices);
  assert.ok(JSON.stringify(features)===original);
  assert.equal(edited[0].outputs[0].brep,brep);
  assert.ok(JSON.stringify(await saver.compact(edited))===JSON.stringify(saved));
 });
}

test('stale, missing and over-budget preparations run the normal worker on the current exact shape',async()=>{
 let calls=0;
 const saver=createProjectCompactor({run(request){
  calls++;assert.ok(request[0].outputs[0].brep===brep);
  return {records:[{featureIndex:0,outputIndex:0,brep:reduced}]};
 }});
 const records=[{featureIndex:0,outputIndex:0,brep:'stale'}];
 for(const source of [undefined,[{...features[0],outputs:[{id:'body',brep:'different'}]}]]){
  saver.clear();
  saver.prepare(features,source?records:undefined,source);
  const saved=await saver.compact(features);
  assert.ok(saved[0].outputs[0].brep===reduced);
 }
 const changed=structuredClone(features),out=changed[0].outputs[0];
 out.brep='before';
 saver.prepare(changed,records);out.brep=brep;
 await saver.compact(changed);
 assert.equal(calls,3);
 const small=createProjectCompactor(kernel,{maxCachedChars:2});
 small.prepare(features,records);
 await assert.rejects(small.compact(features),/restarted/);
});

test('healthy compact files need no preparation and broken displays are still repaired',()=>{
 for(const prepareSave of ['early','reuse']){
  let early;
  const clean=runOperation(expected,{type:'repairProjectDisplay',prepareSave},e=>{if(e.preparedSave)early=e.preparedSave;});
  assert.deepEqual(early,prepareSave==='early'?[]:undefined);assert.equal(clean.compacted?.length??0,0);
  const broken=structuredClone(features);
  broken[0].outputs[0].triangles.splice(-6);
  const updated=runOperation(broken,{type:'repairProjectDisplay',prepareSave});
  assert.equal(updated.records.length,1);
  assert.equal(updated.records[0].mesh.triangles.length,mesh.triangles.length);
  assert.ok(broken[0].outputs[0].brep===brep);
 }
});

test('a pending thumbnail preserves exact JSON, byte limit, ordinary, compressed and document-only saves',async()=>{
 const document={format:'forma-cad',version:1,units:'mm',features:expected,name:'工具箱🎨'};
 const preview={version:1,width:640,height:480,dataUrl:'data:image/jpeg;base64,YWJj'};
 for(const image of [preview,null]){
  const pendingPreview=Promise.resolve(image);
  const target=image?{...document,preview:image}:document;
  const text=JSON.stringify(target),maxBytes=Buffer.byteLength(text);
  const encoded=await encodeProjectDocument(document,{download:true,pendingPreview,maxBytes});
  assert.ok(encoded.text===text&&await encoded.blob.text()===text);
  assert.equal(encoded.bytes,maxBytes);
  await assert.rejects(encodeProjectDocument(document,{download:true,pendingPreview,maxBytes:maxBytes-1}),{code:'PROJECT_SIZE_LIMIT'});
  const zipped=await encodeProjectDocument(document,{download:true,pendingPreview,compress:true});
  assert.ok(JSON.stringify((await decodeProjectDocument(zipped.text)).document)===text);
  const plain=await encodeProjectDocument(document,{documentOnly:true,pendingPreview});
  assert.ok(JSON.stringify(plain.document)===text);
  assert.equal(document.preview,undefined);
 }
});

test('multi-part download splits neither Japanese text nor a surrogate pair and counts the final preview',async()=>{
 const prefix='{"title":"',title='x'.repeat(4*1024*1024-prefix.length-1)+'📎工具';
 const document={title},preview={dataUrl:'data:image/jpeg;base64,YWJj'};
 const text=JSON.stringify({title,preview}),size=Buffer.byteLength(text);
 const pendingPreview=Promise.resolve(preview);
 const encoded=await encodeProjectDocument(document,{download:true,pendingPreview,maxBytes:size});
 assert.equal(encoded.bytes,size);
 assert.ok(encoded.text===text);
 assert.ok(await encoded.blob.text()===text);
 await assert.rejects(encodeProjectDocument(document,{download:true,pendingPreview,maxBytes:size-1}),{code:'PROJECT_SIZE_LIMIT'});
});

test('an immediate save joins preparation only for that file and never waits for the full mesh check',async()=>{
 const saver=createProjectCompactor(kernel);
 const finishOld=saver.beginPreparation([]),finish=saver.beginPreparation(features);
 const pending=saver.compact(features);
 finishOld();
 await Promise.resolve();
 saver.prepare(features,[{featureIndex:0,outputIndex:0,brep:reduced}]);
 finish();
 assert.ok(JSON.stringify(await pending)===JSON.stringify(expected));
});

test('a cancelled load releases a waiting save to run the independent fallback',async()=>{
 let calls=0;
 const saver=createProjectCompactor({run(){calls++;return {records:[]};}});
 const finish=saver.beginPreparation(features);
 const pending=saver.compact(features);
 assert.equal(calls,0);
 finish();
 assert.equal(await pending,features);
 assert.equal(calls,1);
});
