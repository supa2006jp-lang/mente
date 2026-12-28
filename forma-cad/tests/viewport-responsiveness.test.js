import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {rebuild,cadGeometry} from '../src/geometry.js';
import {cadPosition} from '../src/cad-coordinates.js';
import {preparedBodies} from '../src/body-rebuild.js';
import {captureBodyRenderSource} from '../src/body-render-reuse.js';
import {createBodyBatches} from '../src/body-batches.js';
import {runDetailQueue} from '../src/detail-queue.js';
import {prepareSmallDetails,smallOutlineBytes} from '../src/viewport-details.js';
import {analyzeViewport} from '../src/viewport-analysis-worker.js';
import {bodyEdges} from '../src/body-edges.js';
import {facePaintReference,samePaintedFace,trianglePaintColors} from '../src/body-face-paint.js';
import {planPaintEdit,syncBodyPaintRender} from '../src/body-paint-render.js';
import {applyBodyMeshPaint,setBodyFaceColor} from '../src/body-appearance.js';

function box(id='a'){
 const g=new THREE.BoxGeometry(4,5,6);
 const data={id,vertices:[...g.attributes.position.array],normals:[...g.attributes.normal.array],
  triangles:[...g.index.array],cadCoordinatePrecision:true};
 data.vertices[0]+=1e-7;
 g.dispose();
 return data;
}
const feature=o=>({kind:'cadop',name:'box',id:'source',remove:[],outputs:[o]});
function drawn(o){
 const g=cadGeometry(o),mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial());
 mesh.add(new THREE.LineSegments(bodyEdges(g),new THREE.LineBasicMaterial()));
 Object.assign(mesh.userData,{bodyId:o.id,renderDetailReady:true,renderSource:captureBodyRenderSource(g,{})});
 return mesh;
}
test('retaining a solid compares native coordinates and indices during validation, once',()=>{
 const o=box(),mesh=drawn(o),plan=preparedBodies(new Map([['a',mesh]]),()=>({}));
 const checked=data=>rebuild([feature(data)],plan).get('a');
 const touches={vertices:0,triangles:0};
 const watched={...o};
 for(const key of Object.keys(touches)){
  watched[key]=new Proxy(o[key],{get(a,k){
   if(typeof k==='string'&&/^\d+$/.test(k))touches[key]++;
   return a[k];
  }});
 }
 assert.ok(checked(watched).retained);
 assert.equal(touches.vertices,o.vertices.length);
 assert.equal(touches.triangles,o.triangles.length);
 const clone=structuredClone(o);clone.vertices[0]+=1e-10;
 assert.ok(checked(clone).geometry);
 clone.triangles[clone.triangles.length-1]=-1;
 assert.throws(()=>checked(clone),/立体データ/);
 for(const fault of [v=>delete v.vertices[5],v=>v.triangles[0]+=0.01,v=>v.vertices[0]=Infinity]){
  const copy=structuredClone(o);fault(copy);
  assert.throws(()=>checked(copy),/立体データ/);
 }
 const minus=structuredClone(o);minus.triangles[0]=-0;
 assert.ok(checked(minus).geometry);
 cadPosition(mesh.geometry).array[0]=1;
 assert.ok(checked(o).geometry);
});
test('small outlines stay bounded, prioritise selection, and a worker failure affects just one group',async()=>{
 const ctrl=new AbortController(),seen=[],errors=[],progress=[],groups=[];
 const list=Array.from({length:30},(_,i)=>{
  const g=cadGeometry(box('b'+i)),id=i;
  return {mesh:{geometry:g},priority:i===0?-1:1,cached:()=>false,smallBytes:smallOutlineBytes(g),run(_,outline){
   if(outline){
    const local=bodyEdges(g);assert.deepEqual(outline.positions,local.attributes.position.array);
    assert.deepEqual(outline.native,cadPosition(local).array);
    local.dispose();
   }
   seen.push([id,!!outline]);
  }};
 });
 const worker={run(fn){
  const {smallOutlines:rows}=fn().payload;
  groups.push(rows.length);
  if(groups.length===2)throw Error('worker unavailable');
  return Promise.resolve({smallOutlines:rows.map(analyzeViewport)});
 }};
 const onError=e=>errors.push(e.message);
 await runDetailQueue(list,{signal:ctrl.signal,order(){},progress:n=>progress.push(n),onError,now:()=>0,lanes:2,
  smallGroup:(tasks,lane)=>prepareSmallDetails(tasks,ctrl.signal,lane,onError,worker)});
 assert.deepEqual(groups,[1,8,8,8,5]);assert.deepEqual(errors,[]);
 assert.equal(seen.filter(([,remote])=>!remote).length,8);
 assert.equal(progress.at(-1),list.length);
 assert.equal(new Set(seen.map(([id])=>id)).size,list.length);
});
test('a cancelled outline group cannot install data on the following file or a replacement mesh',async()=>{
 const ctrl=new AbortController(),g=cadGeometry(box()),mesh={geometry:g};
 let installed=0;
 const task={cached:()=>false,mesh,run(){installed++;}};
 for(const ab of [false,true]){
  await prepareSmallDetails([task],ctrl.signal,0,assert.fail,{run:async fn=>{
   const {payload}=fn();
   if(ab)ctrl.abort();else mesh.geometry=cadGeometry(box('b'));
   return {smallOutlines:payload.smallOutlines.map(analyzeViewport)};
  }});
 }
 assert.equal(installed,0);
});
test('replacing one live body invalidates its instance group only',()=>{
 const parent=new THREE.Group();
 const items=[4,4,4,7,7,7].map((w,i)=>{
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,5,6).translate(i*10,0,0),new THREE.MeshStandardMaterial());
  parent.add(mesh);return mesh;
 });
 const batches=createBodyBatches(parent,{schedule(fn){fn();}});
 batches.prepare(items);assert.equal(batches.groups,2);
 const instances=()=>{
  let saved;
  batches.render(()=>{saved=parent.children.filter(c=>c.isInstancedMesh);});
  return saved;
 };
 const preserved=instances().find(x=>x.geometry===items[3].geometry);
 assert.ok(preserved);
 batches.invalidate(items[1]);
 assert.equal(batches.groups,1);
 assert.equal(instances()[0],preserved);
 items[1].geometry=new THREE.BoxGeometry(8,6,5);
 batches.prepare(items);
 assert.equal(batches.preserved,1);assert.equal(batches.groups,2);
 assert.ok(instances().includes(preserved));
});
test('a face tint and reset retain outlines, triangle order and precision, including mixed alpha',()=>{
 const o=box(),mesh=drawn(o),edge=mesh.children[0],meshes=new Map([['a',mesh]]);
 let f=[feature(o)];
 const ref=facePaintReference(mesh.geometry,[{start:0,count:6}]);
 const paint=color=>{
  const next=setBodyFaceColor(f,'a',ref,color,samePaintedFace);
  const [change]=planPaintEdit(f,next,meshes);
  const original=mesh.geometry;
  mesh.geometry=change.plan.apply();
  mesh.material.setValues(applyBodyMeshPaint(mesh.geometry));
  syncBodyPaintRender(mesh);
  if(original!==mesh.geometry)original.dispose();
  assert.equal(mesh.children[0],edge);
  for(const [i,index] of o.triangles.entries()){
   assert.equal(cadPosition(mesh.geometry).getX(i),o.vertices[3*index]);
  }
  f=next;
  return trianglePaintColors(mesh.geometry,'default');
 };
 assert.deepEqual(paint('#ff0000').slice(0,3),['#ff0000','#ff0000','default']);
 const geo=mesh.geometry,attr=geo.attributes.color;
 assert.equal(paint('transparent')[1],'transparent');
 assert.equal(mesh.geometry,geo);assert.equal(geo.attributes.color,attr);
 assert.equal(mesh.material.transparent,true);assert.equal(mesh.children[1].visible,true);
 assert.equal(paint(null),null);assert.equal(mesh.geometry,geo);
 assert.equal(geo.attributes.color,undefined);assert.equal(mesh.children[1].visible,false);
 assert.equal(mesh.material.transparent,false);
});
test('geometric brushes, topology edits and stale references always use the regular rebuild',()=>{
 const o=box(),mesh=drawn(o),m=new Map([['a',mesh]]),f=[feature(o)];
 const ref={...facePaintReference(mesh.geometry,[{start:0,count:6}]),color:'#00ff00'};
 for(const item of [{...ref,fingerprint:'stale'},{...ref,brushSubdivision:[{}]},{...ref,unresolved:true}]){
  assert.equal(planPaintEdit(f,[{...f[0],bodyFaceColors:{a:[item]}}],m),undefined);
 }
 assert.equal(planPaintEdit(f,[{...f[0],outputs:[{...o,vertices:[]}],bodyFaceColors:{a:[ref]}}],m),undefined);
 assert.equal(mesh.geometry.attributes.color,undefined);
});