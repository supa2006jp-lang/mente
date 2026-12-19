import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createProjectCompactor} from '../src/project-compact.js';
import {encodeProjectDocument} from '../src/project-codec.js';
import {projectLibraryEntry} from '../src/project-library-store.js';

const clean='\nCASCADE Topology V3, (c) Open Cascade\nPolygon3D 0\nPolygonOnTriangulations 0\nTriangulations 0\n';
const raw=clean.replace('Triangulations 0\n','Triangulations 6\n');
function fakeKernel(){
 const calls=[];
 return {calls,async run(features,spec){
  assert.deepEqual(spec,{type:'compactProject'});
  calls.push(features);
  const records=[];
  for(const [featureIndex,feature] of features.entries()){
   for(const [outputIndex,output] of feature.outputs.entries()){
    if(output.brep)records.push({featureIndex,outputIndex,brep:output.brep.slice(-3)});
   }
  }
  return {records};
 }};
}

test('only exact shapes needing cleanup cross the worker boundary, preserving both kinds of output index',async()=>{
 const kernel=fakeKernel(),saver=createProjectCompactor(kernel);
 const solid={id:'body1',brep:raw+'abc',triangles:[0,1,2],vertices:[1,2,3],colors:[0,1,0]};
 const sketch={kind:'sketch'},mesh={id:'mesh',vertices:[1,2,3]},ready={id:'body2',brep:clean};
 const features=[sketch,{kind:'extrusion',cadResult:{outputs:[mesh,solid]}},
  {kind:'cadop',outputs:[ready,{...solid,id:'body3',brep:'another format xyz'}]}];
 const before=structuredClone(features),saved=await saver.compact(features);
 assert.deepEqual(kernel.calls,[[{kind:'cadop',outputs:[]},{kind:'cadop',outputs:[{},{brep:solid.brep}]},
  {kind:'cadop',outputs:[{},{brep:'another format xyz'}]}]]);
 assert.deepEqual(features,before);
 assert.equal(saved[0],sketch);
 assert.equal(saved[1].cadResult.outputs[0],mesh);
 assert.equal(saved[1].cadResult.outputs[1].brep,'abc');
 assert.equal(saved[1].cadResult.outputs[1].vertices,solid.vertices);
 assert.equal(saved[2].outputs[0],ready);
 assert.equal(saved[2].outputs[1].brep,'xyz');
 assert.deepEqual(await saver.compact(features),saved);
 assert.equal(kernel.calls.length,1);
 solid.brep=raw+'def';
 const updated=await saver.compact(features);
 assert.equal(updated[1].cadResult.outputs[1].brep,'def');
 assert.equal(updated[2].outputs[1].brep,'xyz');
 assert.deepEqual(kernel.calls[1][2].outputs,[{},{}]);
 saver.clear();
 await saver.compact(features);
 assert.equal(kernel.calls[2][2].outputs[1].brep,'another format xyz');
});

test('an already clean project needs no kernel, and each nonempty mesh section requires cleanup',async()=>{
 const kernel=fakeKernel(),saver=createProjectCompactor(kernel);
 const wrap=brep=>[{kind:'cadop',outputs:[{brep}]}];
 const source=wrap(clean);
 assert.equal(await saver.compact(source),source);
 assert.equal(kernel.calls.length,0);
 for(const key of ['Polygon3D','PolygonOnTriangulations','Triangulations']){
  await saver.compact(wrap(clean.replace('\n'+key+' 0','\n'+key+' 4')));
 }
 assert.equal(kernel.calls.length,3);
});

test('cache budget, cancellation and idle cleanup during a save cannot leave stale results',async()=>{
 const kernel=fakeKernel(),source=[{kind:'cadop',outputs:[{brep:raw+'123'}]}];
 const saver=createProjectCompactor(kernel,{maxCachedChars:2});
 await saver.compact(source);
 await saver.compact(source);
 assert.equal(kernel.calls.length,2);
 const normal=createProjectCompactor(kernel),run=kernel.run;
 kernel.run=async()=>{throw Object.assign(Error('cancelled'),{code:'cancelled'});};
 await assert.rejects(normal.compact(source),{code:'cancelled'});
 kernel.run=run;
 const pending=normal.compact(source);
 normal.clear();
 await pending;
 await normal.compact(source);
 assert.equal(kernel.calls.length,4);
});

test('Save As preserves byte limits, exact JSON, UTF-8 names and existing gallery IDs',async()=>{
 const model={format:'forma-cad',version:1,features:[{name:'角丸🎨',brep:'A'.repeat(2_000_000)}]};
 const name='テスト.forma.json',text=JSON.stringify(model),size=Buffer.byteLength(text);
 const saved=await encodeProjectDocument(model,{download:true,maxBytes:size});
 assert.equal(saved.text,text);
 assert.equal(saved.bytes,size);
 assert.equal(saved.originalBytes,size);
 assert.equal(saved.blob.type,'application/json');
 assert.equal(await saved.blob.text(),text);
 const entry=await projectLibraryEntry({name,...saved});
 assert.equal(entry.bytes,size);
 assert.equal(entry.id,createHash('sha256').update(name+'\0'+text).digest('hex'));
 assert.equal(entry.id,(await projectLibraryEntry({name,text})).id);
 await assert.rejects(encodeProjectDocument(model,{download:true,maxBytes:size-1}),{code:'PROJECT_SIZE_LIMIT'});
 assert.deepEqual(await encodeProjectDocument(model,{download:true,documentOnly:true}),{document:model});
});

test('restoring rib settings does not start an automatic draft, but later changes do',async t=>{
 const events=new EventTarget(),restores=[],memory=new Map();
 const browser={window:events,addEventListener:events.addEventListener.bind(events),
  dispatchEvent:events.dispatchEvent.bind(events),
  localStorage:{getItem:key=>memory.get(key)??null,setItem:(key,value)=>memory.set(key,value)}};
 for(const [name,value] of Object.entries(browser)){
  const old=Object.getOwnPropertyDescriptor(globalThis,name);
  Object.defineProperty(globalThis,name,{configurable:true,value});
  t.after(()=>{if(old)Object.defineProperty(globalThis,name,old);else delete globalThis[name];});
 }
 const {restoreProjectSession}=await import('../src/project-session.js');
 events.addEventListener('forma-project-settings',e=>restores.push(e.detail.restoring));
 restoreProjectSession({ribCalibrations:[],ribPresets:[],ribTrials:[]});
 assert.deepEqual(restores,[true]);
 for(const name of ['forma-rib-calibration','forma-rib-presets','forma-rib-trials']){
  events.dispatchEvent(new CustomEvent(name));
 }
 assert.deepEqual(restores,[true,false,false,false]);
});
