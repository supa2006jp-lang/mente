import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {displayWorkCosts,partitionDisplay,scheduleDisplay} from '../src/display-schedule.js';
import {displayView,watchDisplayView} from '../src/viewport-priority.js';
import {displayPrefetch,processDocument} from '../src/document-worker.js';
import {createDisplayMemory,omitResidentMeshes} from '../src/display-memory.js';
import {compactDisplayRequest,prepareDisplayInputs,matchDisplayParts} from '../src/display-repair-store.js';
import {bindDisplayInputs,takeDisplayInput} from '../src/display-input.js';
import {displayRepairRequest,openingDisplayMeshes,applyProjectDisplayRepairs} from '../src/project-display-data.js';
import {ownedProjectCopy,captureHistory} from '../src/document-history.js';
import {offerMeshBuffer,takeMeshBuffer} from '../src/received-mesh.js';
import {transferDocument,restoreLoadedBuffers} from '../src/document-transfer.js';
import {captureBodyRenderSource,canReuseBodyRender} from '../src/body-render-reuse.js';
import {bodyCandidates,indexBodyCollection,invalidateBodyIndex,pickBodies} from '../src/body-picking.js';
import {sketchMeshStamp,createSketchReuse} from '../src/sketch-reuse.js';
import {createSketchAnalysisEngine,sketchAnalysisBodies,analyzeSketchRegions} from '../src/sketch-region-analysis.js';
import {findRegions} from '../src/regions.js';
import {createSketchRegionClient} from '../src/sketch-region-client.js';
import {colorRuns,countPaintedFaces,createPaintTracker} from '../src/paint-ranges.js';
import {paintedRegionFaces} from '../src/four-color-regions.js';
import {fillFaceColors} from '../src/face-paint-buffer.js';
import {decodeProjectDocument,encodeProjectParts,encodeProjectDocument} from '../src/project-codec.js';

const ticket={key:'verified:v1:first',revision:7};
const sample=(i,n=600)=>({
 id:'f'+i,kind:'cadop',remove:[],outputs:[{
  id:'b'+i,brep:'BREP-'+i,displayMesh:{precision:.2},
  vertices:Array.from({length:n},(_,k)=>k/17+i),triangles:Array.from({length:n},(_,k)=>k%(n/3))
 }]
});
const sampleFile=()=>({format:'forma-cad',version:1,units:'mm',features:[sample(0),sample(1),sample(2,12)]});

test('learn elapsed costs per native source and precision, never by body or filename',async()=>{
 const doc=sampleFile(),request=displayRepairRequest(doc.features);
 const plan=await matchDisplayParts(request.entries,ticket,{readMany:async()=>new Map()});
 const estimates=displayWorkCosts(request.entries,plan);
 const history=estimates.observations([{costs:[[0,0,8],[1,0,120],[2,0,30],[0,0,-1],[99,0,1]]}]);
 assert.equal(history.length,3);
 doc.features[0].outputs[0].displayMesh.precision=.1;
 doc.features[1].outputs[0].vertices[0]++;
 doc.features[2].outputs[0].brep='changed';
 const {entries}=displayRepairRequest(doc.features);
 const next=await matchDisplayParts(entries,{...ticket,key:'verified:v1:second'},{readMany:async()=>new Map()});
 const costs=displayWorkCosts(entries,next,[...history,null,['bad',NaN]]);
 assert.equal(costs.cost(entries[1]),120);
 assert.equal(partitionDisplay(entries,2,costs.cost)[0][0],entries[1]);
 assert.equal(costs.learned(),1);
 assert.notEqual(plan.keys[1],next.keys[1]);
});

test('camera and selection reprioritize only work still in the queue, without dropping hidden copies',()=>{
 const entries=displayRepairRequest([0,1,2,3,4,5].map(i=>sample(i))).entries;
 entries[5].output.brep=entries[0].output.brep;
 let view={selected:['b3'],hidden:['b1','b2','b5'],outside:['b4']};
 const plan=scheduleDisplay(entries,2,()=>1,()=>view,true);
 assert.equal(plan.deferred,3);
 assert.deepEqual(plan.batches.map(a=>a[0].output.id),['b3','b0','b4','b1','b2']);
 assert.equal(plan.batches[1].length,2);
 view={...view,selected:['b2']};
 plan.refresh(1);
 assert.deepEqual(plan.batches.slice(0,2).map(a=>a[0].output.id),['b3','b2']);
 assert.deepEqual(plan.batches.flat().map(e=>e.featureIndex).sort(),[0,1,2,3,4,5]);
 const camera=new THREE.OrthographicCamera(-5,5,5,-5,.1,100);
 camera.position.z=20;
 const meshes=new Map([0,1,2].map(i=>{
  const m=new THREE.Mesh(new THREE.BoxGeometry(12,2,2));
  m.position.x=[9,15,0][i];m.geometry.computeBoundingBox();
  return ['b'+i,m];
 }));
 assert.deepEqual(displayView(camera,meshes,['b1'],new Set(['b2'])),{selected:['b1'],outside:['b1'],hidden:['b2']});
 camera.position.x=15;
 assert.deepEqual(displayView(camera,meshes).outside,['b2']);
});

test('continuous view changes send just the latest priorities and stop on close',t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const controls=new EventTarget(),events=new EventTarget(),sent=[];
 let selected=[];
 const watch=watchDisplayView(controls,()=>({selected}),view=>sent.push(view),events);
 assert.deepEqual(watch.initial.selected,[]);
 selected=['A'];controls.dispatchEvent(new Event('change'));
 selected=['B'];events.dispatchEvent(new Event('click'));
 t.mock.timers.tick(95);
 assert.deepEqual(sent,[{selected:['B']}]);
 events.dispatchEvent(new Event('keyup'));
 t.mock.timers.tick(95);
 assert.equal(sent.length,1);
 selected=['C'];controls.dispatchEvent(new Event('change'));
 watch.close();
 events.dispatchEvent(new Event('change'));t.mock.timers.tick(200);
 assert.equal(sent.length,1);
});

function packet(){
 return {vertices:new Float64Array([0,0,0,1,0,0,0,1,0]),triangles:new Uint32Array([0,1,2]),
  normals:new Float32Array(9),faceGroups:[{start:0,count:3}],planarFaces:[0]};
}
test('a verified resident reply sends only misses and stays independent of renderer edits',()=>{
 let now=0;
 const cache=createDisplayMemory({clock:()=>now,ttl:10000,maxCount:2,limit:2048});
 const [a,b,c]=['a','b','c'].map(s=>s.repeat(64));
 const original=packet(),mesh=packet();
 cache.capture(original,{});
 const held=original.vertices;
 delete original.vertices;
 cache.remember({checks:[a],partKeys:['part:a'],meshes:[original]});
 assert.equal(cache.parts().get('part:a'),a);
 const input={packed:{checks:[a,b],slots:[[0,0,0],[1,0,1]],meshes:[packet(),mesh]}};
 const result=omitResidentMeshes(input,cache.keys());
 assert.equal(result.packed.meshes.length,1);
 assert.equal(result.residentParts,1);
 const wrong=structuredClone(result);
 wrong.packed.checks[0]=c;
 assert.equal(cache.restore(wrong),false);
 assert.equal(cache.restore(result),true);
 assert.equal(result.packed.meshes[0].vertices,held);
 assert.equal(result.packed.meshes[1],mesh);
 result.packed.meshes[0].faceGroups[0].count=12;
 assert.equal(cache.get(a).faceGroups[0].count,3);
 const long=packet();long.vertices=new Float64Array(144);
 cache.remember({checks:[b],meshes:[long]});
 const values=Array.from(long.vertices);
 offerMeshBuffer(values,long.vertices);
 const renderer=takeMeshBuffer(values);
 assert.notEqual(renderer,long.vertices);
 renderer[0]=88;
 assert.equal(cache.get(b).vertices[0],0);
 const expired=omitResidentMeshes(input,cache.keys());
 now+=10001;
 assert.equal(cache.restore(expired),false);
 assert.deepEqual(cache.keys(),[]);
 assert.equal(cache.bytes(),0);
 cache.remember({checks:[a,b,c],meshes:[packet(),packet(),packet()]});
 assert.deepEqual(cache.keys(),[b,c]);
 cache.clear();
 assert.deepEqual(cache.keys(),[]);
});

test('retained render data requires exact words, unaligned bytes, tails and appearance',()=>{
 const g=new THREE.BufferGeometry(),ctx={style:{color:'red'}};
 const position=new THREE.BufferAttribute(new Float32Array(300),3);
 g.setAttribute('position',position);
 for(const offset of [0,1]){
  const a=new THREE.BufferAttribute(new Uint8Array(new ArrayBuffer(304),offset,303),3);
  g.setAttribute('color',a);
  const snapshot=captureBodyRenderSource(g,ctx);
  assert.equal(canReuseBodyRender(snapshot,g,ctx),true);
  assert.equal(canReuseBodyRender(snapshot,g,{style:{color:'blue'}}),false);
  for(const i of [0,127,301,302]){
   a.array[i]=1;
   assert.equal(canReuseBodyRender(snapshot,g,ctx),false);
   a.array[i]=0;
  }
  position.array[112]=-0;
  assert.equal(canReuseBodyRender(snapshot,g,ctx),false);
  position.array[112]=0;
 }
});

test('only private repair arrays can pass once to the editor; input, drafts and history stay independent',()=>{
 const source=sampleFile().features,mesh=structuredClone(source[0].outputs[0]);
 const records=[{featureIndex:0,outputIndex:0,mesh}];
 const next=applyProjectDisplayRepairs(source,records);
 const plan=openingDisplayMeshes(next,records),live=ownedProjectCopy(next,plan);
 assert.deepEqual([...plan.ids],['b0']);
 assert.equal(live[0].outputs[0].vertices,mesh.vertices);
 assert.notEqual(live[1].outputs[0].vertices,source[1].outputs[0].vertices);
 assert.notEqual(live[0].outputs[0].displayMesh,mesh.displayMesh);
 const history=captureHistory(live),draft=ownedProjectCopy(live),again=ownedProjectCopy(next,plan);
 live[0].outputs[0].vertices[0]=810;
 for(const doc of [source,history,draft,again])assert.equal(doc[0].outputs[0].vertices[0],0);
 assert.equal(openingDisplayMeshes(source,records).ids.size,0);
});

test('decode witnesses avoid outbound copies and reject in-place edits, changed precision and stale generations',async()=>{
 const hints=new Set(),doc=sampleFile();
 const initial=await compactDisplayRequest(displayRepairRequest(doc.features),ticket,{
  store:{partHints:async()=>({size:3,has(k){hints.add(k);return true;}})}
 });
 assert.equal(initial.transfer.length,0);
 let ready;
 async function open(){
  const {payload,transfer}=transferDocument({document:structuredClone(doc)});
  const plan=await prepareDisplayInputs(payload,ticket,hints);
  assert.equal(plan.rows.length,3);
  const received=structuredClone({...payload,displayInputs:plan.rows},{transfer});
  assert.equal(transfer.every(b=>b.byteLength===0),true);
  await restoreLoadedBuffers(received.chunks);
  bindDisplayInputs(received.displayInputs);
  ready={...ticket,inputKeys:await plan.inputKeys()};
  return received.document.features;
 }
 const features=await open();
 assert.equal(takeDisplayInput(features[0].outputs[0],ready,{peek:true}).key,initial.entries[0].reference.key);
 features[1].outputs[0].vertices[5]+=.05;
 const wire=displayRepairRequest(features,ready);
 assert.deepEqual(wire.entries.map(e=>!!e.reference),[true,false,true]);
 assert.equal(wire.transfer.length,2);
 assert.equal(wire.entries[1].output.vertices[5],features[1].outputs[0].vertices[5]);
 assert.equal(displayRepairRequest(features,ready).transfer.length,6);
 const edits=await open();
 edits[0].outputs[0].triangles[1]=2;
 edits[1].outputs[0].brep+='x';
 edits[2].outputs[0].displayMesh.precision=.04;
 assert.equal(displayRepairRequest(edits,ready).transfer.length,6);
 assert.equal(displayRepairRequest(await open(),{...ready,revision:8}).transfer.length,6);
 assert.equal(displayRepairRequest(await open(),{...ready,key:'verified:v2:other'}).transfer.length,6);
 assert.equal(displayRepairRequest(await open(),{...ready,key:ticket.key+'1'}).transfer.length,6);
 assert.equal(displayRepairRequest(await open(),ticket).transfer.length,6);
});

test('the bounded file snapshot keeps UTF-8, BOM, legacy replacement and limits identical to text decoding',async()=>{
 const doc=sampleFile();
 doc.title='計測部品🧰'+'x'.repeat(530000);
 const json=JSON.stringify(doc),options={draftSource:true};
 for(const blob of [new Blob([json]),new Blob(['\ufeff',json]),new Blob([json.slice(0,-2),new Uint8Array([255]),json.slice(-2)])]){
  assert.ok(blob.size>512*1024);
  const text=await blob.text();
  const asFile=await processDocument({action:'decode',text:blob,options},'snapshot');
  const asText=await processDocument({action:'decode',text,options},'snapshot');
  assert.equal(asFile.displayKey,asText.displayKey);
  assert.deepEqual(asFile.document,asText.document);
  assert.equal(await asFile.draftSource.file.text(),text);
  assert.equal(asFile.sourceBytes,asText.sourceBytes);
  await assert.rejects(processDocument({action:'decode',text:blob,options:{...options,maxBytes:blob.size-1}},'snapshot'),{code:'PROJECT_SIZE_LIMIT'});
 }
});

test('speculative lookups run before open and are single use, version and revision checked',async()=>{
 let revision=4,reads=0;
 const store={revision:async()=>revision,partHints:async()=>new Set(['p'])};
 const look=displayPrefetch(store,async key=>({ticket:{key,revision},seq:++reads}));
 const file=JSON.stringify(sampleFile());
 let opening;
 const decoded=await processDocument({action:'decode',text:file,options:{draftSource:true}},'build1',{start(k){opening=look.start(k);}});
 assert.equal(opening.key,decoded.displayKey);
 assert.equal((await opening.hints).size,1);
 opening.inputKeys=Promise.resolve([{key:'hit'}]);
 const match=await look.take(opening.key);
 assert.equal(match.seq,1);
 assert.deepEqual(match.ticket.inputKeys,[{key:'hit'}]);
 assert.equal((await look.take(opening.key)).seq,2);
 await look.start('x').result;revision++;
 assert.equal((await look.take('x')).seq,4);
 await look.start('y').result;
 assert.equal((await look.take('z')).seq,6);
});

const rectangle=(id,x,z=0,width=20,height=16)=>({
 id,kind:'sketch',plane:'XY',profile:'rect',x,y:0,z,width,height,angle:0
});
test('local bands keep hole, text, crossing and island results identical to a full solve, even after undo',()=>{
 const cache=createSketchReuse(),outer=rectangle('A',0),hole=rectangle('hole',0,0,4,6),other=rectangle('B',51);
 const original=[other,outer,hole,rectangle('aux',12,8)];
 const cases=[
  original,[{...other,x:57},...original.slice(1)],original,
  [...original,{...hole,id:'C',angle:28,x:-1}],
  [outer,{...hole,textOutline:{id:'counter',hole:true}},other],
  [...original,rectangle('join',26,0,56,4)],
  [...original,{...hole,id:'ell',profile:'ellipse',x:27,width:9,angle:12}]
 ];
 for(const features of cases){
  const expected=findRegions(features);
  const groups=findRegions(features,cache);
  assert.deepEqual(groups,expected);
  groups[0].outer[0][0]+=100;
  assert.deepEqual(findRegions(features,cache),expected);
 }
 assert.ok(cache.stats().hits.band>8);
 assert.ok(cache.stats().bytes>0);
 const tiny=createSketchReuse({budget:16});
 assert.deepEqual(findRegions(original,tiny),findRegions(original));
 assert.equal(tiny.stats().count,0);
});

test('incremental sections retain only intersecting solid snapshots and recompute moved or replaced geometry',()=>{
 const meshes=new Map();
 for(const [id,x,z] of [['left',0,0],['right',40,0],['upper',0,10]]){
  const m=new THREE.Mesh(new THREE.BoxGeometry(6,7,4));
  m.position.set(x,0,z);m.userData.bodyId=id;
  meshes.set(id,m);
 }
 const run=createSketchAnalysisEngine(),features=[rectangle('base',0),rectangle('other',40),rectangle('cap',0,10)];
 let kept=new Set();
 function update(features){
  const full=sketchAnalysisBodies(meshes,features);
  const bodies=full.map(b=>{
   const key=sketchMeshStamp(meshes.get(b.id));
   return kept.has(key)?{key,id:b.id,reference:true}:{...b,key};
  });
  const {storedBodies,reuse,...result}=run({features,bodies});
  assert.deepEqual(result,analyzeSketchRegions({features,bodies:full}));
  kept=new Set(storedBodies);
  return {reuse,refs:bodies.filter(b=>b.reference).length};
 }
 assert.equal(update(features).refs,0);
 features[1].width=21;
 const delta=update(features);
 assert.equal(delta.refs,3);
 for(const kind of ['band','union','partition','face'])assert.ok(delta.reuse.hits[kind]>0,kind);
 const left=meshes.get('left');
 left.position.x+=2;
 const moved=update(features);
 assert.equal(moved.refs,2);
 assert.ok(moved.reuse.hits.section>0);
 left.geometry.attributes.position.needsUpdate=true;
 assert.equal(update(features).refs,2);
 left.geometry.setAttribute('position',left.geometry.attributes.position.clone());
 assert.equal(update(features).refs,2);
 left.visible=false;
 assert.equal(update(features).refs,2);
 left.visible=true;
 assert.equal(update(features).refs,2);
 assert.equal(run({features,bodies:[{reference:true,key:'evicted'}]}).needBodies,true);
 assert.deepEqual(createSketchAnalysisEngine({capacity:1})({features,bodies:sketchAnalysisBodies(meshes).map(b=>({...b,key:b.id}))}).storedBodies,[]);
 for(const mesh of meshes.values()){mesh.geometry.dispose();mesh.material.dispose();}
});

test('sketch worker sends only edits, and recreates transferred buffers after a lost snapshot or restart',async()=>{
 const messages=[];
 let lose=true,restart=true;
 const client=createSketchRegionClient(()=>{
  let run=createSketchAnalysisEngine();
  return {
   postMessage(message,transfer){
    const {spec,id}=structuredClone(message,{transfer});
    messages.push(spec.bodies.map(b=>b.reference?'ref':'full'));
    if(restart){
     restart=false;
     queueMicrotask(()=>this.onmessage({data:{id,error:'RuntimeError'}}));
     return;
    }
    if(lose&&spec.bodies.some(b=>b.reference)){
     lose=false;run=createSketchAnalysisEngine();
    }
    const result=structuredClone(run(spec));
    queueMicrotask(()=>this.onmessage({data:{id,result}}));
   },
   terminate(){}
  };
 });
 const models=new Map(['A','B'].map((id,i)=>{
  const m=new THREE.Mesh(new THREE.BoxGeometry(2,2,4));
  m.userData.bodyId=id;m.position.x=i*12;
  return [id,m];
 }));
 for(let i=0;i<4;i++){
  if(i===3)models.get('B').position.y+=2;
  const features=[rectangle('s',0,0,30+i)];
  const {regions,overlap,faces}=await client.run(features,models);
  const bodies=sketchAnalysisBodies(models,features);
  assert.deepEqual({regions,overlap,faces},analyzeSketchRegions({features,bodies}));
  assert.deepEqual(client.read(features,models).regions,regions);
  assert.ok([...models.values()].every(m=>m.geometry.attributes.position.array.byteLength>0));
 }
 assert.deepEqual(messages,[['full','full'],['full','full'],['ref','ref'],['full','full'],['ref','ref'],['ref','full']]);
 for(const mesh of models.values()){mesh.geometry.dispose();mesh.material.dispose();}
});

test('hierarchical picking keeps exact triangle order, visibility and dynamic fallbacks',()=>{
 const bodies=new Map(),geometry=new THREE.BoxGeometry(),material=new THREE.MeshBasicMaterial();
 for(let i=0;i<1024;i++){
  const mesh=new THREE.Mesh(geometry,material);
  mesh.position.x=(i%32)*3;mesh.position.y=Math.floor(i/32)*3;
  mesh.updateMatrixWorld();
  bodies.set(i,mesh);
 }
 const ray=new THREE.Raycaster(new THREE.Vector3(9,15,10),new THREE.Vector3(0,0,-1));
 const same=bodies.get(163).clone();same.updateMatrixWorld();bodies.set('same',same);
 let stable=true;
 indexBodyCollection(bodies,()=>stable);
 const stats={};
 assert.deepEqual(bodyCandidates(ray.ray,bodies,{stats}),[bodies.get(163),same]);
 assert.ok(stats.bodies<24&&stats.boxes<90);
 const baseline=()=>ray.intersectObjects([...bodies.values()].filter(m=>m.visible),false);
 const summary=hits=>hits.map(h=>[h.object.id,h.faceIndex,h.distance]);
 assert.deepEqual(summary(pickBodies(ray,bodies)),summary(baseline()));
 same.visible=false;
 assert.deepEqual(summary(pickBodies(ray,bodies)),summary(baseline()));
 stable=false;
 const moving=bodies.get(0);moving.position.set(9,15,2);moving.updateMatrixWorld();
 assert.deepEqual(summary(pickBodies(ray,bodies)),summary(baseline()));
 invalidateBodyIndex(bodies);
 assert.deepEqual(summary(pickBodies(ray,bodies)),summary(baseline()));
 indexBodyCollection(bodies);
 assert.equal(pickBodies(ray,bodies)[0].object,moving);
 bodies.delete(0);
 assert.deepEqual(summary(pickBodies(ray,bodies)),summary(baseline()));
 geometry.dispose();material.dispose();
});

const palette=['#111111','#eeeeee','#777777','#ffcc00'];
test('sparse brush edits, erasures, undo and spool changes agree with a full replay',()=>{
 const tracker=createPaintTracker(),settings={palette:new Map([[palette[0],0],[palette[1],1]]),regionSlots:new Map(),bodySlots:new Map()};
 const parts=[{id:'A',triangles:new Uint16Array(900),color:palette[0],faceColors:Array.from({length:300},(_,i)=>palette[i%2])},
  {id:'B',triangles:new Uint16Array(900),color:palette[1]}];
 const counts=new Map();
 let seed=203,previous;
 const rnd=max=>{seed=(seed*16807)%2147483647;return seed%max;};
 for(let pass=0;pass<125;pass++){
  const index=rnd(2),part=parts[index],start=rnd(275);
  if(pass===60)settings.palette=new Map(settings.palette);
  if(pass===90)settings.bodySlots.set('B',3);
  if(pass&&pass%7===0)settings.regionSlots.delete([...settings.regionSlots.keys()].at(-1));
  else if(pass&&pass%11===0)settings.regionSlots.delete([...settings.regionSlots.keys()][0]);
  else if(pass)settings.regionSlots.set({id:part.id,tool:['brush','erase','region'][rnd(3)],
   runs:[{index,start,count:1+rnd(24)},{index,start:rnd(280),count:1+rnd(19)}]},rnd(4));
  const plan=tracker(parts,settings);
  if([0,60,90].includes(pass))assert.equal(plan.ranges.size,0);
  const paint=paintedRegionFaces(parts,settings.regionSlots,4,undefined,plan);
  const full=paintedRegionFaces(parts,settings.regionSlots,4);
  for(const key of Object.keys(full))assert.deepEqual(paint[key],full[key],key+' at '+pass);
  for(const [i,p] of parts.entries()){
   const args=[p,paint.faceSlots.get(i),settings.bodySlots.get(p.id),settings.palette,palette];
   const partial=countPaintedFaces(...args,counts.get(i),plan.ranges.get(i));
   assert.deepEqual(partial,countPaintedFaces(...args));
   counts.set(i,partial);
   if(plan.ranges.has(i))assert.equal(paint.faceChanges.get(i).from,previous.faceSlots.get(i));
  }
  previous=paint;
 }
 const limit=countPaintedFaces(parts[0],undefined,1,settings.palette,palette.slice(0,2));
 const more=countPaintedFaces(parts[0],undefined,3,settings.palette,palette,limit,[]);
 assert.deepEqual(more.counts,[0,0,0,300]);
 const tracker2=createPaintTracker(),base=parts[0];
 parts[0]={...base,brushParents:[0,1,2],brushBaseCount:297};
 settings.regionSlots.clear();
 paintedRegionFaces(parts,settings.regionSlots,4,undefined,tracker2(parts,settings));
 settings.regionSlots.set({id:'A',tool:'brush',runs:[{index:0,start:0,count:1,limit:297}]},3);
 const plan=tracker2(parts,settings);
 assert.equal(plan.ranges.has(0),false);
 const after=paintedRegionFaces(parts,settings.regionSlots,4,undefined,plan);
 assert.equal(after.faceSlots.get(0)[297],3);
});

test('a three-face edit visits only its own range for print runs and GPU upload, stale deltas cannot hide edits',()=>{
 const length=100000,old=new Int8Array(length).fill(-1),slots=old.slice();
 slots.fill(2,70,73);
 const ranges=[[70,73]];
 let reads=0;
 assert.deepEqual(colorRuns(length,i=>{reads++;return slots[i];},[],ranges),[{start:70,count:3,value:2}]);
 assert.equal(reads,3);
 const attr=new THREE.BufferAttribute(new Float32Array(length*9),3);
 const set=(a,options)=>fillFaceColors(attr,null,null,palette[0],null,a,palette,options);
 set(old);attr.onUploadCallback();
 const stats={},changes={from:old,to:slots,ranges};
 assert.equal(set(slots,{partial:true,previous:old,changes,stats}),3);
 assert.equal(stats.visited,3);
 assert.deepEqual(attr.updateRanges,[{start:630,count:27}]);
 const edit=slots.slice();edit[89]=1;
 const stale={};
 assert.equal(set(edit,{partial:true,previous:slots,changes,stats:stale}),1);
 assert.equal(stale.visited,length);
});

test('streamed lightweight files preserve UTF-8 boundaries, exact bytes and the expanded limit',async()=>{
 const prefix='{"format":"forma-cad","version":1,"name":"';
 const text=prefix+'x'.repeat(262143-prefix.length)+'🔩台座'+Array.from({length:52000},(_,i)=>Math.sin(i)).join(',')+'","features":[]}';
 const parts=[text.slice(0,262144),text.slice(262144,524288),text.slice(524288)];
 parts.join=()=>assert.fail('compressed path must not join the complete source');
 const size=Buffer.byteLength(text);
 const zipped=await encodeProjectParts(parts,{compress:true,maxBytes:size});
 assert.equal(zipped.compressed,true);
 assert.equal(zipped.originalBytes,size);
 assert.equal(zipped.bytes,Buffer.byteLength(zipped.text));
 assert.ok(JSON.stringify((await decodeProjectDocument(zipped.text)).document)===text);
 await assert.rejects(encodeProjectParts(parts,{compress:true,maxBytes:size-1}),{code:'PROJECT_SIZE_LIMIT'});
 await assert.rejects(decodeProjectDocument(zipped.text,{maxBytes:size-1}),{code:'PROJECT_SIZE_LIMIT'});
});

test('large lightweight saves consume transferred arrays as ordinary JSON and remain portable',async()=>{
 const doc=sampleFile(),o=doc.features[0].outputs[0];
 doc.features[2]={id:'nested',kind:'cadop',cadResult:{outputs:[{...sample(6).outputs[0],threadSource:{features:[sample(7)]}}]}};
 o.normals=Array.from({length:17000},(_,i)=>i===900?NaN:i%4);
 o.vertices[103]=-0;
 o.brep='日本語🔩'.repeat(450000);
 doc.preview={caption:'テスト',data:'a'.repeat(1000)};
 doc.optional=undefined;
 const raw=JSON.stringify(doc),limit=Buffer.byteLength(raw);
 const {payload}=transferDocument({action:'encode',document:doc,options:{compress:true,allowBlobOnly:true,maxBytes:limit}});
 assert.ok(payload.chunks.length>4);
 const result=await processDocument(payload);
 assert.ok(result.blob&&result.text===undefined&&result.compressed);
 assert.equal(result.blob.size,result.bytes);
 assert.equal(result.blob.type,'application/json');
 assert.equal(result.originalBytes,limit);
 assert.ok(JSON.stringify((await decodeProjectDocument(await result.blob.text())).document)===raw);
 assert.ok(JSON.stringify(doc)===raw);
 assert.equal(payload.chunks[0][0][payload.chunks[0][1]],undefined);
 await assert.rejects(processDocument({...payload,options:{...payload.options,maxBytes:limit-1}}),{code:'PROJECT_SIZE_LIMIT'});
 const tiny=await processDocument({action:'encode',document:{version:1},options:{compress:true}});
 assert.equal(tiny.text,'{"version":1}');
 const circular=sampleFile();
 circular.features[0].outputs.push(circular);
 await assert.rejects(encodeProjectDocument(circular,{compress:true}),/circular/i);
});
