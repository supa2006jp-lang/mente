import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {STLExporter} from 'three/examples/jsm/exporters/STLExporter.js';
import {manuals} from '../src/manual-catalog.js';
import {manualTitles} from '../src/manual-links.js';
import {deferredTool} from '../src/deferred-tool.js';
import {afterPaint} from '../src/after-paint.js';
import {assetUrl,releaseSearch} from '../src/asset-url.js';
import {workTimings} from '../src/work-timings.js';
import {jobWorker} from '../src/job-worker.js';
import {nearAttribute,nearbyPoints} from '../src/screen-locality.js';
import {analyzeViewport} from '../src/viewport-analysis-worker.js';
import {denseBody,viewportSnapshot,restoreOutline} from '../src/viewport-details.js';
import {bodyEdges} from '../src/body-edges.js';
import {solidReferencePoints} from '../src/reference-points.js';
import {cadPosition,retainCadCoordinates} from '../src/cad-coordinates.js';
import {installPatches,planarFace} from '../src/frames.js';
import {defaults} from '../src/geometry.js';
import {legacyDisplayRecords} from '../src/legacy-display-records.js';
import {persistedJob} from '../src/legacy-persistence.js';
import {processDocument} from '../src/document-worker.js';
import {optionalStore} from '../src/display-store.js';
import {binaryTriangles} from '../src/stl-binary.js';
import {exportGeometryKey,ExportRepairCache} from '../src/export-repair-cache.js';
import {checkColorParts} from '../src/export-mesh-check.js';
import {createPreciseStl} from '../src/stl-export-mesh.js';
import {inspectStlMesh,stlInspectionSummary} from '../src/stl-mesh-health.js';
import {relatedSnapshot,restoreRelated,analyzeRelated} from '../src/related-analysis.js';
import {parallelEdges,coplanarFaces} from '../src/solid-selection-info.js';

test('manual buttons keep all page titles before the reader has loaded',()=>{
 assert.deepEqual(manualTitles,{...Object.fromEntries(Object.entries(manuals).map(([k,p])=>[k,p.title]))});
});
test('late commands share their load and only execute with the current project',async()=>{
 let loads=0,installs=0,context=0;
 const calls=[];
 const tool=deferredTool('test',()=>{loads++;return {open:n=>calls.push(n)};},
  module=>{installs++;return module;},{context:()=>context});
 const first=tool.run('open',1);
 tool.cancel();await first;
 assert.equal(tool.pending,false);
 const second=tool.run('open',2);
 context++;await second;
 assert.deepEqual(calls,[]);
 assert.equal(installs,0);
 await Promise.all([tool.run('open',3),tool.run('open',4)]);
 tool.run('open',5);
 assert.equal(loads,1);assert.equal(installs,1);assert.deepEqual(calls,[4,5]);
});
test('failed lazy commands can retry and versioned assets stay in the same folder',async()=>{
 let calls=0;
 const messages=[],tool=deferredTool('P',()=>{if(!calls++)throw Error('net');return {open:()=>12};},m=>m,{notify:s=>messages.push(s)});
 await tool.run('open');assert.match(messages[0],/net/);
 assert.equal(await tool.run('open'),12);
 assert.equal(releaseSearch('https://site/x/lazy-abc.js',{querySelector:()=>({src:'https://site/x/app.js?v=release'})}),'?v=release');
 assert.equal(assetUrl('x.js','https://site/x/app.js?v=123').href,'https://site/x/x.js?v=123');
});
test('optional selection work yields to paint and can be cancelled after the frame',()=>{
 let frame,idle,ran=0;
 const view={requestAnimationFrame:f=>{frame=f;return 1;},requestIdleCallback:f=>{idle=f;return 2;}};
 const cancel=afterPaint(()=>ran++,view);
 assert.equal(idle,undefined);frame();assert.equal(ran,0);cancel();idle();assert.equal(ran,0);
 afterPaint(()=>ran++,view);frame();idle();idle();assert.equal(ran,1);
});
test('timings are bounded, idempotent and discarded by clear or stop even in flight',()=>{
 let ms=0,n=0;
 const log=workTimings({now:()=>ms,limit:2}),off=log.subscribe(()=>n++);
 const first=log.begin('calc');ms=200;first();first();
 assert.equal(log.list()[0].slow,true);assert.equal(n,1);
 log.record('tiny',5);log.record('normal',50);log.record('error',1,'error');
 assert.deepEqual(log.list().map(x=>x.label),['error','normal']);
 const old=log.begin('old');log.clear();ms+=20;old();
 const pending=log.begin('off');log.setEnabled(false);log.setEnabled(true);ms+=100;pending();
 assert.equal(log.list().length,0);off();const saved=n;log.record('new',50);assert.equal(n,saved);
});
test('cancelling a worker cannot complete or detach the next request',async()=>{
 const made=[];
 const client=jobWorker(()=>{const w={terminate(){this.stopped=true;},postMessage(m){this.sent=m;}};
  made.push(w);return w;},{idle:1,timeout:1000});
 const active=new AbortController(),waiting=new AbortController();
 const a=client.run(()=>({payload:'old'}),{signal:active.signal});
 let prepared=false;
 const b=client.run(()=>{prepared=true;return {payload:1};},{signal:waiting.signal});
 const c=client.run(()=>({payload:'fresh'}));
 waiting.abort();active.abort();await assert.rejects(a,{name:'AbortError'});await assert.rejects(b,{name:'AbortError'});
 assert.ok(made[0].stopped);assert.equal(prepared,false);
 const id=made[1].sent.id;
 made[0].onmessage({data:{id,result:0}});made[1].onmessage({data:{id:id+1,result:1}});
 made[1].onmessage({data:{id,result:2}});assert.equal(await c,2);
 const invalid=client.run(()=>({payload:'bad'}));
 made[1].onmessage({data:{id:made[1].sent.id,error:'invalid',code:'mesh'}});
 await assert.rejects(invalid,{code:'mesh',workerResponse:true});
});
function camera(){
 const c=new THREE.OrthographicCamera(-100,100,100,-100,.5,100);
 c.position.z=50;c.updateMatrixWorld();return c;
}
test('screen bounds include long edges and refresh after every world, projection, vertex and view change',()=>{
 const c=camera(),m=new THREE.Matrix4(),attr=new THREE.Float32BufferAttribute([-30,0,0,30,0,0],3);
 const near=(x,y)=>nearAttribute(attr,m,c,200,200,x,y,2);
 assert.equal(near(100,100),true);assert.equal(near(100,106),false);
 m.makeTranslation(0,40,0);assert.equal(near(100,60),true);assert.equal(near(100,100),false);
 c.zoom=2;c.updateProjectionMatrix();assert.equal(near(100,20),true);
 c.position.y=20;c.updateMatrixWorld();assert.equal(near(100,60),true);
 attr.setY(1,20);attr.needsUpdate=true;assert.equal(near(160,20),true);
 const persp=new THREE.PerspectiveCamera(70,1,.1,100);
 assert.ok(nearAttribute(attr,m,persp,200,200,5,5,1));
});
test('locality preserves all exact point hits in the original priority order',()=>{
 const c=camera(),m=new THREE.Matrix4();
 const points=Array.from({length:400},(_,i)=>({point:[(i%20-10)*9,(Math.floor(i/20)-10)*9,0]}));
 for(const [w,h,x,y,z] of [[200,200,96,93,1],[300,600,85,205,1.5],[1000,830,495,433,3]]){
  c.zoom=z;c.updateProjectionMatrix();m.makeRotationZ(z).setPosition(z,2*z,0);
  const candidates=nearbyPoints(points,c,w,h,x,y,24,m);
  const hit=item=>{
   const p=new THREE.Vector3(...item.point).applyMatrix4(m).project(c);
   return Math.hypot((1+p.x)*w/2-x,(1-p.y)*h/2-y)<=24;
  };
  assert.deepEqual(candidates.filter(hit),points.filter(hit));assert.ok(candidates.length<points.length);
 }
});
test('worker edges and reference points exactly match the normal double-precision path',()=>{
 const g=new THREE.CylinderGeometry(6,6,20,96,15);
 const p=g.attributes.position;
 retainCadCoordinates(g,Float64Array.from(p.array,(v,i)=>v+(i%3===0?.00000003:0)));
 assert.equal(denseBody(g),true);
 const expected=bodyEdges(g,28);
 const prepared=structuredClone(analyzeViewport(structuredClone(viewportSnapshot(g))));
 const actual=restoreOutline(prepared);
 assert.deepEqual(cadPosition(actual).array,cadPosition(expected).array);
 assert.deepEqual(actual.userData.circularEdges,expected.userData.circularEdges);
 assert.deepEqual(prepared.refs,solidReferencePoints(g,expected));
 assert.ok(p.array.byteLength>0);
 g.dispose();actual.dispose();expected.dispose();
});
test('precomputed plane boundaries include the same triangle selection as on-demand picking',()=>{
 const g=new THREE.PlaneGeometry(40,20,12,9);
 const expected=planarFace(g.clone(),1,{includeTriangles:true});
 const result=structuredClone(analyzeViewport(viewportSnapshot(g,{warmOnly:true})));
 assert.ok(result.patches.length);installPatches(g,result.patches);
 const actual=planarFace(g,1,{includeTriangles:true});
 assert.notEqual(actual.id,expected.id); // every sketch gets its own identifier
 assert.deepEqual({...actual,id:expected.id},expected);
});
test('persistent geometry reuses matching input only and ignores damaged or incomplete records',async()=>{
 const box={...defaults,id:'box',kind:'extrusion',width:60,height:32,depth:10,name:'private name'};
 const hole={...box,id:'hole',profile:'circle',diameter:5,z:10,depth:-6,operation:'cut',target:box.id,hole:true};
 const features=[box,hole];
 const items=new Map(),store={read:async k=>({revision:2,data:structuredClone(items.get(k))}),
  write:async(k,revision,data)=>{assert.equal(revision,2);items.set(k,structuredClone(data));return true;}};
 const records=legacyDisplayRecords({features}),job=await persistedJob(features,'r1',store);
 assert.ok(await job.save(records));
 const next=await persistedJob([{...box,name:'renamed'},hole],'r1',store);
 assert.deepEqual((await next.restore()).at(-1).output,records.at(-1).output);
 assert.equal((await (await persistedJob(features,'r2',store)).restore()),undefined);
 assert.equal(await (await persistedJob([box,{...hole,depth:-5}],'r1',store)).restore(),undefined);
 const [key,data]=[...items][0];assert.ok(!key.includes('private name'));
 data.items[0].vertices[0]+=1;
 assert.equal(await (await persistedJob(features,'r1',store)).restore(),undefined);
 assert.equal(await optionalStore(()=>{throw Error('quota');}),undefined);
 assert.equal(await optionalStore(()=>new Promise(()=>{}),2),undefined);
});
test('compressed worker drafts round trip exactly and display checks are tied to every file byte and build',async()=>{
 const document={format:'forma-cad',version:1,features:[{outputs:[{brep:'shape'.repeat(2000)}]}],drawing:{name:'テスト'}};
 const saved=await processDocument({action:'encode',document,options:{compress:true}});
 assert.equal(saved.compressed,true);
 const data=await processDocument({action:'decode',text:saved.text},'?v=1');
 assert.deepEqual(data.document,document);
 assert.notEqual(data.displayKey,(await processDocument({action:'decode',text:saved.text},'?v=2')).displayKey);
 assert.notEqual(data.displayKey,(await processDocument({action:'decode',text:saved.text+' '},'?v=1')).displayKey);
 await assert.rejects(processDocument({action:'decode',text:'{'},'?v=1'));
});
test('direct STL is byte-identical to the indexed and nonindexed display exporter',()=>{
 const group=new THREE.Group(),parts=[];
 for(const geometry of [new THREE.TorusGeometry(50,11,64,167),new THREE.BoxGeometry(14,10,6),new THREE.SphereGeometry(8,64,60).toNonIndexed()]){
  const a=geometry.attributes.position;parts.push({vertices:Float64Array.from(a.array),triangles:geometry.index?.array??Uint32Array.from({length:a.count},(_,i)=>i)});
  group.add(new THREE.Mesh(geometry));
 }
 const a=new STLExporter().parse(group,{binary:true}),b=binaryTriangles(parts);
 assert.equal(a.byteLength,b.byteLength);

 assert.deepEqual(new Uint8Array(b.buffer),new Uint8Array(a.buffer));
});
test('repeated 3MF checks retain paint order and do not cache bad topology',async()=>{
 const g=new THREE.BoxGeometry(5,4,3);
 const part={vertices:Array.from(g.attributes.position.array),triangles:Array.from(g.index.array),colors:Array.from({length:12},(_,i)=>i%4)};
 const a=await checkColorParts([part],true);assert.equal(a.reused,0);
 assert.deepEqual(a.results[0].mesh.colors,part.colors);a.results[0].mesh.colors[0]=99;
 const b=await checkColorParts([part],true);assert.equal(b.reused,1);assert.equal(b.results[0].mesh.colors[0],0);
 part.colors[0]=3;assert.equal((await checkColorParts([part],true)).reused,0);
 const bad={...part,triangles:part.triangles.slice(0,-3)};
 const r=await checkColorParts([bad,bad],true);
 assert.equal(r.reused,0);assert.ok(r.results.every(p=>p.error));g.dispose();
});
test('export cache keys include exact doubles, slices and settings',async()=>{
 const array=new Float64Array(1024),part={id:'plate',vertices:array.subarray(1,320),triangles:[0,1,2]};
 const key=await exportGeometryKey(part);
 array[0]=3;assert.equal(await exportGeometryKey(part),key);
 array[1]=1e-13;assert.notEqual(await exportGeometryKey(part),key);
 assert.notEqual(await exportGeometryKey(part,{policy:'strict'}),await exportGeometryKey(part));
 const c=new ExportRepairCache(2000);c.set('a',new DataView(new ArrayBuffer(100)));assert.ok(c.get('a'));
 c.set('large',new Uint8Array(4000));assert.equal(c.get('large'),null);
});

test('background coplanar searches retain hit order, native precision and hidden/locked exclusions',()=>{
 const meshes=new Map();
 for(let i=0;i<4;i++){
  const geometry=new THREE.BoxGeometry(11,16,4).translate(15*i,0,0);
  const mesh=new THREE.Mesh(geometry);mesh.userData.bodyId='id'+i;
  retainCadCoordinates(geometry,Float64Array.from(geometry.attributes.position.array));
  mesh.visible=i!==1;meshes.set(mesh.userData.bodyId,mesh);
 }
 const ctx={meshes,face:{plane:'XY',offset:2,outer:true},available:['id0','id1','id2'],ids:['id0']};
 const records=analyzeRelated(structuredClone(relatedSnapshot(ctx,'coplanar')));
 const hits=restoreRelated(ctx,'coplanar',structuredClone(records));
 const plain=h=>({id:h.object.userData.bodyId,p:h.point.toArray(),normal:h.face.normal.toArray(),index:h.faceIndex});
 assert.deepEqual(hits.map(plain),coplanarFaces(ctx).map(plain));
 assert.deepEqual(hits.map(h=>h.object.userData.bodyId),['id0','id2']);
});
test('background parallel search retains world coordinates, parent mesh and curve exclusions',()=>{
 const mesh=new THREE.Mesh(new THREE.BoxGeometry(20,40,10));
 mesh.position.set(10,-5,33);mesh.rotation.z=Math.PI/2;
 const outline=bodyEdges(mesh.geometry,28);
 mesh.add(new THREE.LineSegments(outline));
 const edge={a:[0,0,0],b:[0,1,0]};
 const ctx={meshes:new Map([['b',mesh]]),ids:['b'],edges:[edge]};
 const rows=analyzeRelated(structuredClone(relatedSnapshot(ctx,'parallel')));
 const hits=restoreRelated(ctx,'parallel',structuredClone(rows));
 const plain=h=>[h.a.toArray(),h.b.toArray(),h.point.toArray()];
 assert.deepEqual(hits.map(plain),parallelEdges(mesh,edge).map(plain));
 assert.equal(hits.length,4);assert.ok(hits.every(h=>h.mesh===mesh));
});
test('STL byte cache only serves verified outputs and cannot leak a modified result',async()=>{
 const cache=new ExportRepairCache();
 let calls=0;
 const a={id:'a',vertices:[0,0,0,2,0,0,0,2,0,0,0,2],triangles:[0,2,1,0,1,3,1,2,3,2,0,3]};
 const b={...a,id:'b',vertices:a.vertices.map((v,i)=>v+(i%3?0:10))};
 const run=async(_,spec)=>{
  calls++;
  assert.equal(spec.type,'stlMeshes');
  return {outputs:structuredClone(spec.bodies),
   inspection:stlInspectionSummary(spec.bodies.map(o=>({id:o.id,...inspectStlMesh(o)})))};
 };
 const first=await createPreciseStl([a,b],run,{cache});first.setUint8(84,190);
 assert.ok([...cache.entries.keys()].some(k=>k.startsWith('stl:')));
 const second=await createPreciseStl([a,b],run,{cache});
 assert.deepEqual(new Uint8Array(second.buffer),new Uint8Array(binaryTriangles([a,b]).buffer));
 assert.equal(calls,1);
 const reverse=await createPreciseStl([b,a],run,{cache});
 assert.deepEqual(new Uint8Array(reverse.buffer),new Uint8Array(binaryTriangles([b,a]).buffer));
 assert.equal(calls,1);
 await assert.rejects(createPreciseStl([a,b],run,{cache,isCurrent:()=>false}),{code:'cancelled'});
 b.vertices[3]+=1;
 const changed=await createPreciseStl([a,b],run,{cache});assert.equal(calls,2);
 assert.deepEqual(new Uint8Array(changed.buffer),new Uint8Array(binaryTriangles([a,b]).buffer));
});
