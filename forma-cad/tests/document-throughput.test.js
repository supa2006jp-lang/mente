import {test} from 'node:test';
import assert from 'node:assert/strict';
import {captureDraft,plainDraft,snapshotChanges} from '../src/draft-index.js';
import {restoreDraft} from '../src/document-jobs.js';
import {mergeDraft,checkDraftSize} from '../src/draft-changes.js';
import {describeDraftSource,draftSource,planSeededDraft,encodeSeededDraft} from '../src/draft-seed.js';
import {transferDocument,restoreLoadedBuffers} from '../src/document-transfer.js';
import {encodeProjectDocument,decodeProjectDocument} from '../src/project-codec.js';
import {fingerprint} from '../src/display-store.js';
import {processDocument} from '../src/document-worker.js';
import {create3mfReuse} from '../src/color-3mf-reuse.js';
import {packColor3mf,packWorker3mf} from '../src/color-3mf.js';
import {unzipSync} from 'three/addons/libs/fflate.module.js';

const numbers=n=>Array.from({length:603},(_,i)=>Math.sin(i+n)+n);
const part=n=>({id:'part'+n,vertices:numbers(n),triangles:numbers(n).map((_,i)=>i%201),normals:numbers(n+10),
 brep:'CAD '+n+' \n'+('ABCDEF'.repeat(500)),faceGroups:[{faceId:3,start:0,count:603}],planarFaces:[3]});
const model=()=>({format:'forma-cad',version:1,units:'mm',features:[
 {id:'a',name:'ケース',kind:'cadop',outputs:[part(1),part(2)],remove:[]},
 {id:'b',name:'蓋',kind:'extrusion',cadResult:{outputs:[part(3)],remove:[]}}
],drawing:{label:'図面'}});
const snap=(doc,prev)=>captureDraft(doc,prev,{minimum:1});
const load=async(compress=true)=>{
 const saved=model(),{text}=await encodeProjectDocument(saved,{compress});
 const decoded=await decodeProjectDocument(text);
 decoded.draftSource={file:new Blob([text]),hash:await fingerprint(text)};
 const {payload,transfer}=transferDocument(decoded);
 const descriptor=await describeDraftSource(payload,payload.chunks);
 const packet=structuredClone(payload,{transfer});
 await restoreLoadedBuffers(packet.chunks);
 return {source:draftSource(descriptor,packet.document.features),document:packet.document};
};
test('an unchanged source remains self-contained after reordering, naming and closing the file',async()=>{
 for(const compress of [false,true]){
  const {document,source}=await load(compress);
  document.features.reverse();document.features[0].name='改訂②';
  const index=snap(document),plan=await planSeededDraft(source,index,'first');
  assert.equal(plan.seed.raw,0);
  assert.ok(!plan.template.features[0].cadResult.outputs[0].brep);
  const {text,seed}=await encodeSeededDraft(plan.template,plan.seed);
  source.index.clear();
  const entry={seeded:true,base:'first',featureCount:2};
  const restored=await mergeDraft({text,seed:structuredClone(seed),entry});
  assert.deepEqual(JSON.parse(restored),document);
  await assert.rejects(mergeDraft({text,seed:{...seed,file:new Blob(['wrong'])},entry}));
  await assert.rejects(mergeDraft({text,seed,entry:{...entry,base:'wrong'}}));
  await assert.rejects(mergeDraft({text,entry}));
 }
});
test('repaired data including unaligned binary arrays survives a cold restore plus cumulative edits and undo',async()=>{
 const {document,source}=await load();
 const [a,b]=document.features[0].outputs;
 a.triangles[11]=99;a.normals[2]=Math.PI;b.vertices[18]=1.0012345678901234;
 a.faceGroups[0].faceId=17;b.brep+='copy';document.features[1].name='changed';
 const original=structuredClone(document);
 const index=snap(document);
 const plan=await planSeededDraft(source,index,'base');
 assert.equal(plan.seed.raw,603*(4+8+8));
 const {text,seed}=await encodeSeededDraft(plan.template,plan.seed);
 const entry={seeded:true,base:'base',featureCount:2};
 assert.deepEqual(JSON.parse(await mergeDraft({text,seed,entry})),original);
 await assert.rejects(mergeDraft({text,entry,seed:{...seed,compressed:new Blob(['changed'])}}));
 const prior={token:'base',count:0,index};
 for(let i=0;i<4;i++){
  if(i===0)document.features[0].name='new label';
  if(i===1){a.vertices[321]+=0.00000001;document.features[0].outputs.reverse();}
  if(i===2){document.features.pop();document.features.push({id:'new',name:'追加'});delete document.drawing;}
  if(i===3)Object.assign(document,structuredClone(original));
  const latest=snap(document,index);
  const changes=snapshotChanges(prior,latest);
  if(i===0||i===3)assert.equal(transferDocument({document:changes}).payload.chunks,undefined);
  else{
   // Only the changed vertex array is sent, despite sharing the operation.
   const transfer=transferDocument({document:changes});
   assert.deepEqual(transfer.payload.chunks.map(([,k])=>k),['vertices']);
   assert.doesNotMatch(JSON.stringify(changes),/ABCDEF/);
  }
  const encoded=await processDocument({action:'draft',document:changes,options:{prepared:true}});
  assert.ok(encoded.delta);
  const snapshot={text,seed,changes:encoded.text,entry:{...entry,patch:'p'+i}};
  const restored=await mergeDraft(snapshot);
  const raw=await processDocument({action:'restoreDraft',options:snapshot});
  assert.equal(typeof raw.document,'object');
  assert.deepEqual(raw.document,document);
  const wire=transferDocument(raw);
  assert.ok(wire.transfer.length>=6);
  const response=structuredClone(wire.payload,{transfer:wire.transfer});
  await restoreLoadedBuffers(response.chunks);
  assert.deepEqual(response.document,document);
  assert.deepEqual(await restoreDraft(snapshot),document);
  assert.deepEqual(JSON.parse(restored),document);
 }
 assert.deepEqual(plainDraft(index.document),original);
 assert.equal(snapshotChanges({...prior,count:8},index),undefined);
});
test('restored draft limits use combined UTF-8 size, including escaped BREP, pairs and array chunk boundaries',async()=>{
 const value=model();
 const a=value.features[0].outputs[0];
 a.brep='雪'.repeat(65534)+'\ud800🧊'+'雪'.repeat(65534)+'🧊'+'\\"\n'.repeat(8700)+'\udc00';
 a.vertices=Array.from({length:32770},(_,i)=>i%2?Number.MIN_VALUE:-1.1234567890123456e-6);
 a.triangles[14]=1000001;
 const size=Buffer.byteLength(JSON.stringify(value));
 assert.doesNotThrow(()=>checkDraftSize(value,size));
 assert.throws(()=>checkDraftSize(value,size-1));
 assert.throws(()=>checkDraftSize(value,65536));
 const legacy={text:JSON.stringify(value),entry:{}};
 assert.equal(await restoreDraft(legacy),legacy.text);
});
test('source capture never aliases edits or coerces sparse arrays and invalid references',async()=>{
 const doc=model();
 assert.equal(captureDraft(doc,null,{minimum:0,limit:10}),undefined);
 const original=snap(doc),b=doc.features[0].outputs[0];
 b.vertices[0]=100;assert.notEqual(original.rows.get(b.id).vertices[0],100);
 b.triangles[0]=.25;assert.equal(snap(doc),undefined);
 b.triangles[0]=0;delete b.vertices[5];assert.equal(snap(doc),undefined);
 const {source,document}=await load();
 for(const feature of document.features)for(const item of (feature.outputs??feature.cadResult.outputs))item.brep+='v2';
 assert.equal(await planSeededDraft(source,snap(document),'new'),undefined);
});
test('only untouched fields within a multi-output feature are inherited, including after reordering',async()=>{
 const doc=model(),base=await encodeProjectDocument(doc),index=snap(doc);
 doc.features.reverse();doc.features[1].outputs.reverse();
 doc.features[1].outputs[0].triangles[0]=133;
 const delta=snapshotChanges({token:'x',index,count:1},snap(doc,index));
 const recover=async data=>mergeDraft({text:base.text,changes:JSON.stringify(data),entry:{base:'x',patch:'y',featureCount:2}});
 assert.deepEqual(JSON.parse(await recover(delta)),doc);
 const bad=structuredClone(delta);
 bad.draftChanges.parts[0][4]=999;await assert.rejects(recover(bad));
 const altered=structuredClone(delta);altered.draftChanges.parts[0][5].push('id');await assert.rejects(recover(altered));
});

const colors=['#aa1122','#00bb33','#2211cc','#112233'];
const triangle=(n,paint)=>({name:'試験'+n,color:colors[0],vertices:[n,0,0,n+1,0,0,n,2,0,n,0,1],
 triangles:[0,2,1,0,1,3,1,2,3,0,3,2],colors:paint?[...colors]:undefined});
async function files(result){
 const bytes=result.data instanceof Blob?new Uint8Array(await result.data.arrayBuffer()):result.data;
 return unzipSync(bytes);
}
test('3MF cache reuses only unchanged XML and keeps names, colour, placement and settings current',async()=>{
 for(const bambuA1Mini of [false,true]){
  const prepare=create3mfReuse();
  const options={bambuA1Mini,asBlob:bambuA1Mini,assemblyName:'case',filamentOrder:colors};
  const parts=[triangle(0,true),triangle(4,false)];
  const compare=async()=>{
   const result=await packWorker3mf(structuredClone(parts),structuredClone(options),prepare);
   const expected=packColor3mf(parts,options);
   assert.equal(result.colorCount,expected.colorCount);
   assert.deepEqual(await files(result),await files(expected));
   if(!options.asBlob)structuredClone(result.data,{transfer:[result.data.buffer]});
   return result.reuse;
  };
  assert.equal((await compare()).archive,false);assert.ok((await compare()).archive);
  options.placement={scale:1.3,offset:[1,2,3]};parts[1].name='side & lid';
  assert.deepEqual(await compare(),{vertices:2,triangles:2,archive:false});
  parts[0].colors[2]=colors[1];
  assert.equal((await compare()).vertices,2);
  parts[1].vertices[0]+=.000001;
  assert.deepEqual(await compare(),{vertices:1,triangles:2,archive:false});
  parts[0].triangles.reverse();
  assert.deepEqual(await compare(),{vertices:2,triangles:1,archive:false});
  options.printProfile={material:'PETG',nozzle:.6};
  assert.equal((await compare()).archive,false);
  parts[0].brimWidth=5;
  const again=await compare();
  if(bambuA1Mini)assert.equal(again.archive,false);
  assert.equal((await compare()).archive,true);
 }
});
test('3MF cache has a hard byte ceiling and never reuses an interrupted or invalid block',async()=>{
 const prepare=create3mfReuse({limit:2,archiveLimit:0}),parts=[triangle(10,true)];
 const options={bambuA1Mini:true};
 for(let i=0;i<2;i++){
  const result=await packWorker3mf(parts,options,prepare);
  assert.deepEqual(result.reuse,{vertices:0,triangles:0,archive:false});
  assert.deepEqual(await files(result),await files(packColor3mf(parts,options)));
 }
 parts[0].triangles[0]=1.1;
 await assert.rejects(packWorker3mf(parts,options,prepare));
});
