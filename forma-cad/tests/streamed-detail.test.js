import {test} from 'node:test';
import * as THREE from 'three';
import {viewportSnapshot} from '../src/viewport-details.js';
import {analyzeViewport} from '../src/viewport-analysis-worker.js';
import {cachedViewport} from '../src/viewport-persistence.js';
import assert from 'node:assert/strict';
import {createDraftEncoder,mergeDraft} from '../src/draft-changes.js';
import {decodeProjectDocument} from '../src/project-codec.js';
import {exportPacket,readExportPacket,inspectionPacket,readInspectionPacket} from '../src/export-transfer.js';
import {binaryTriangles} from '../src/stl-binary.js';
import {exportLookup} from '../src/export-repair-cache.js';
import {createDisplayStream} from '../src/display-stream.js';
import {computationKeys} from '../scripts/bundle-application.mjs';
import {startDrawingSession} from '../src/drawing-projection-store.js';
import {createProjectionMemo} from '../src/drawing-projection-groups.js';

const numeric=n=>Array.from({length:n},(_,i)=>Math.cos(i*2.7));
const body=id=>({id,brep:'model-'+id,vertices:numeric(3000),triangles:Array.from({length:1800},(_,i)=>i%1000),
 normals:numeric(3000),colors:Array.from({length:600},(_,i)=>['#005577','#112233','#000000','#777777'][i%4])});
const doc=()=>({format:'forma-cad',version:1,units:'mm',features:[
 {id:'A',name:'部品',kind:'cadop',outputs:[body('a')],remove:[],spec:{type:'example',pitch:1}},
 {id:'B',kind:'extrusion',cadResult:{outputs:[body('b')],remove:[]}},
 {id:'C',kind:'cadop',outputs:[body('c')],remove:[],spec:{linked:'a'}}],drawing:{revision:3}});
const send=({payload,transfer})=>readExportPacket(structuredClone(payload,{transfer}));

test('large drafts retain compact per-field checks after worker expiry, reorder, edits and undo',async()=>{
 const base=doc();
 base.features[0].outputs[0].brep='large surface '.repeat(84000)+'A';
 const full=await createDraftEncoder({maxResidentBytes:1})(base,{token:'r1'});
 assert.ok(full.receipt?.manifest);assert.equal(full.receipt.document,undefined);
 assert.ok(JSON.stringify(full.receipt).length<2500);
 assert.doesNotMatch(JSON.stringify(full.receipt),/large surface/);
 const latest=structuredClone(base);
 latest.features.reverse();
 latest.features[2].name='改訂②';latest.features[0].spec.linked='b';
 latest.features[1].cadResult.outputs[0].vertices[188]=1.2345678901234567;
 latest.features.splice(1,0,{id:'extra',name:'追加'});
 delete latest.drawing;latest.measurements=['点'];
 for(const step of [0,1,2]){
  if(step===1)latest.features[2]=structuredClone(base.features[1]);
  if(step===2){
   latest.features[3].outputs[0].brep=base.features[0].outputs[0].brep.slice(0,-1)+'B';
   latest.features[3].outputs[0].normals[499]=.5;
   latest.features[3].outputs[0].triangles[633]=5;
  }
  const diff=await createDraftEncoder({maxResidentBytes:1})(structuredClone(latest),
   {receipt:structuredClone(full.receipt),base:'r1',count:step,token:'next'});
  assert.equal(diff.delta,true);
  const {document:patch}=await decodeProjectDocument(diff.text);
  if(step===0)assert.ok(patch.draftChanges.retained.some(([,i,keys])=>i===0&&keys.includes('outputs')));
  const merged=await mergeDraft({text:full.text,changes:diff.text,entry:{featureCount:latest.features.length,patch:'next',base:'r1'}});
  assert.deepEqual(JSON.parse(merged),JSON.parse(JSON.stringify(latest)));
 }
 const wrong=await createDraftEncoder({maxResidentBytes:1})(base,{receipt:full.receipt,base:'other',token:'r2'});
 assert.equal(wrong.delta,undefined);
 const limit=await createDraftEncoder({maxResidentBytes:1})(base,{receipt:full.receipt,base:'r1',token:'r2',count:8});
 assert.equal(limit.delta,undefined);
});
test('a large sparse or invalid comparison falls back to a complete snapshot',async()=>{
 const data=doc(),encode=createDraftEncoder({maxResidentBytes:10});
 const base=await encode(data,{token:'first'});
 assert.ok(base.receipt);
 const edited=structuredClone(data);delete edited.features[0].outputs[0].vertices[984];
 const result=await encode(edited,{base:'first',token:'second'});
 assert.ok(!result.delta);
 assert.deepEqual((await decodeProjectDocument(result.text)).document,JSON.parse(JSON.stringify(edited)));
});
test('binary STL, colour slots and repair checks survive independent worker transfers without detaching history',async()=>{
 const mesh=body('x'),b=body('y');
 mesh.vertices[0]=-0;mesh.vertices[11]=Math.PI;
 b.vertices=new Float32Array(mesh.vertices);
 b.triangles=new Uint16Array(mesh.triangles);
 const input=[mesh,b,mesh],unchanged=structuredClone(input);
 for(const action of ['stl','index','3mf','keys']){
  const wire=exportPacket({action,parts:input,options:{print:1}});
  assert.ok(wire.transfer.length>=6);
  assert.equal(new Set(wire.transfer).size,wire.transfer.length);
  const {parts}=send(wire);
  assert.ok(wire.transfer.every(b=>b.byteLength===0));
  assert.deepEqual(input,unchanged);
  assert.deepEqual(binaryTriangles(parts),binaryTriangles(input));
  for(const [i,part] of parts.entries()){
   assert.deepEqual([...part.vertices],[...input[i].vertices]);
   assert.deepEqual([...part.triangles],[...input[i].triangles]);
   assert.deepEqual(part.colors,input[i].colors);
   if(action==='keys')assert.deepEqual(await exportLookup(part),await exportLookup(input[i]));
  }
  assert.equal(parts[0].vertices,parts[2].vertices);
  assert.notEqual(parts[1].vertices.buffer,b.vertices.buffer);
 }
 const cached={results:[{mesh},{error:{message:'error'}}],proofs:[]};
 const reply=inspectionPacket(cached);
 assert.ok(reply.transfer.length>=3);
 const received=await readInspectionPacket(structuredClone(reply.result,{transfer:reply.transfer}));
 assert.deepEqual(received,cached);assert.deepEqual(mesh,unchanged[0]);
});
test('worker packets choose the field type even if vertices and indices share an array',()=>{
 const values=Array.from({length:600},(_,i)=>i%200);
 const input={action:'stl',parts:[{vertices:values,triangles:values}]};
 const {parts:[part]}=send(exportPacket(input));
 assert.ok(part.vertices instanceof Float64Array);
 assert.ok(part.triangles instanceof Uint32Array);
 assert.deepEqual([...part.vertices],values);
 assert.deepEqual([...part.triangles],values);
});
test('transfer does not sanitise a bad index, sparse colour, mixed data or an unknown action',()=>{
 const bad=body('bad');bad.triangles[1199]=-.25;delete bad.colors[201];bad.vertices[256]='3';
 const input={parts:[bad],action:'index'};
 assert.deepEqual(send(exportPacket(input)),input);
 assert.equal(exportPacket({...input,action:'plate-zip'}).transfer,undefined);
});
test('menu updates keep computation keys while native, drawing and viewport upgrades invalidate their own cache',()=>{
 const entries=new Map(['app','kernel-worker','document-worker','viewport-analysis-worker','model-rebuild-worker']
  .map(name=>[name+'.js',Buffer.from(name)]));
 const binaries=[Buffer.from('kernel'),Buffer.from('mesh')];
 const original=computationKeys(entries,binaries);
 entries.set('app.js',Buffer.from('rearranged commands'));
 assert.deepEqual(computationKeys(entries,binaries),original);
 const changed=(files,bins)=>[...computationKeys(files,bins)].filter(([k,v])=>original.get(k)!==v).map(([k])=>k);
 const withUpdate=k=>new Map([...entries,[k,Buffer.from('new')]]);
 const geometry=['kernel-worker.js','document-worker.js'];
 assert.deepEqual(changed(entries,[Buffer.from('WASM')]),geometry);
 assert.deepEqual(changed(withUpdate('kernel-worker.js'),binaries),geometry);
 for(const file of ['model-rebuild-worker.js','viewport-analysis-worker.js','document-worker.js']){
  assert.deepEqual(changed(withUpdate(file),binaries),[file]);
 }
});

test('streaming checks live slots, suppresses duplicate packets, releases clean parts and ignores late replies',async()=>{
 const model=doc(),controller=new AbortController(),stream=createDisplayStream(model.features);
 const prepared=[],installed=[];
 let resolve,entered;
 const gate=new Promise(done=>{resolve=done;}),started=new Promise(done=>{entered=done;});
 const packet=i=>({featureIndex:i,outputIndex:0,mesh:{
  vertices:new Float64Array([1,2.34,3]),triangles:new Uint32Array([0,0,0]),normals:new Float32Array([0,0,1]),
  faceGroups:[],planarFaces:[]}});
 for(const id of ['a','b','c']){
  stream.register(id,{mesh:id,bytes:10,run(){prepared.push(id);}},async(data,lane,adopt)=>{
   assert.deepEqual(data.vertices,[1,2.34,3]);
   if(id==='c'){entered();await gate;}
   return adopt(()=>{installed.push(id);return true;});
  });
 }
 stream.bind({signal:controller.signal,apply:(record,commit)=>commit()});
 stream.accept(packet(1));stream.accept(packet(1));stream.accept(packet(3));stream.accept({featureIndex:0,outputIndex:0});
 await stream.settle();
 assert.deepEqual(prepared,['a']);assert.deepEqual(installed,['b']);
 stream.accept(packet(2));await started;controller.abort();resolve();
 const result=await stream.settle({fallback:true});
 assert.equal(result.shown,1);assert.equal(result.held,3);
 assert.deepEqual(installed,['b']);stream.close();
});
test('a failed stream falls back to missing original detail tasks once',async()=>{
 const stream=createDisplayStream(doc().features),prepared=[];
 const signal=new AbortController().signal;
 for(const id of ['a','b','c'])
  stream.register(id,{bytes:5,run(){prepared.push(id);}},()=>false);
 stream.bind({signal,apply:()=>false});
 stream.accept({featureIndex:0,outputIndex:0,mesh:{}});
 await stream.settle({fallback:true});await stream.settle({fallback:true});stream.close();
 assert.deepEqual(prepared.sort(),['a','b','c']);
});
test('a copied outline reuses a previously verified full picking index and rejects stale or damaged entries',async()=>{
 const g=new THREE.TorusGeometry(5,2,48,60);
 try{
  const data=new Map(),store={
   read:async key=>({revision:1,data:structuredClone(data.get(key))}),
   write:async(key,revision,value)=>data.set(key,structuredClone(value))
  };
  const source=viewportSnapshot(g);
  const request={...source,drawOnly:true,indexFromDetail:true};
  const first=await cachedViewport(source,'index',analyzeViewport,store);
  const unexpected=()=>assert.fail('a saved index should be available');
  const reused=await cachedViewport(structuredClone(request),'index',unexpected,store);
  assert.ok(first.picking.indirectBuffer.length);
  assert.ok(reused.reused);
  assert.deepEqual(reused.picking,first.picking);
  assert.notEqual(reused.picking.indirectBuffer.buffer,first.picking.indirectBuffer.buffer);
  assert.equal(reused.positions,undefined);
  assert.equal(data.size,1);
  let built=0;
  const build=input=>{
   assert.deepEqual(Object.keys(input),['drawOnly','picking','positions','indices','normals']);
   built++;
   return analyzeViewport(input);
  };
  const changed=structuredClone(request);
  changed.positions[0]+=1;
  assert.ok(!(await cachedViewport(changed,'index',build,store)).reused);
  const bad=data.values().next().value;
  bad.value.picking.indirectBuffer[0]^=1;
  assert.ok(!(await cachedViewport(request,'index',build,store)).reused);
  const draw=await cachedViewport(request,'index',unexpected,store);
  assert.deepEqual(draw.picking,first.picking);
  assert.ok(draw.reused);assert.equal(built,2);
 }finally{g.dispose();}
});

test('a new worker reuses only independent projection groups including through an occlusion change',async()=>{
 const data=new Map(),store={read:async k=>({revision:2,data:structuredClone(data.get(k))}),
  write:async(k,rev,value)=>{assert.equal(rev,2);data.set(k,structuredClone(value));}};
 const parts=[{id:'private A',key:1,bounds:[[0,0,0],[2,2,2]]},
  {id:'private B',key:2,bounds:[[5,0,0],[6,2,2]]},
  {id:'private C',key:3,bounds:[[12,9,0],[14,10,2]]}];
 const settings={type:'orthographic',targets:parts.map(p=>p.id)};
 let definition='initial',mode='exact',frame=null;
 async function draw(refreshProjection=false){
  const bodies=new Map(parts.map((p,i)=>[p.id,{serialize:()=>p.id+(i===0?definition:'')}]));
  const simplified=mode==='exact'?null:new Map([[parts[0].id,{serialize:()=>mode}]]);
  const session=await startDrawingSession([],{...settings,frontFrame:frame,refreshProjection},'engine1',store,{bodies,simplified});
  const source=session.variant(simplified),memo=createProjectionMemo(),results=[];
  for(const dir of ['top','right'])results.push(memo.project(parts,dir,frame,
   group=>({viewBox:[0,0,1,1],visible:['M0 0L'+group.length+' 1'],hidden:[]}),false,source));
  await session.finish();
  return results.map(({stored,rebuilt})=>[stored,rebuilt]);
 }
 assert.deepEqual(await draw(),[[0,3],[0,3]]);
 assert.deepEqual(await draw(),[[3,0],[3,0]]);
 definition='same bounds, new hole';
 assert.deepEqual(await draw(),[[2,1],[1,2]]);
 mode='simplified thread';
 assert.deepEqual(await draw(),[[2,1],[1,2]]);
 assert.deepEqual(await draw(true),[[0,3],[0,3]]);
 mode='changed thread';
 assert.deepEqual(await draw(),[[2,1],[1,2]]);
 mode='exact';
 assert.deepEqual(await draw(),[[3,0],[3,0]]);
 parts[0].bounds=[[5,0,3],[6,2,5]];definition='moved above B';
 assert.deepEqual(await draw(),[[1,2],[1,2]]);
 assert.doesNotMatch(JSON.stringify([...data]),/private|same bounds|new hole|changed thread/);
});
