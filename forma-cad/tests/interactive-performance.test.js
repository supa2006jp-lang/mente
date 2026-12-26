import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createBodyBatches} from '../src/body-batches.js';
import {prioritizeDetails,detailOrder} from '../src/viewport-priority.js';
import {adaptiveViewport} from '../src/viewport-quality.js';
import {probeRect,invalidateHoverRects} from '../src/hover-layout.js';
import {cancelEditorOpen,lazyEditor} from '../src/deferred-tool.js';

import {highlightMaterials} from '../src/highlight-materials.js';

test('hovering reuses highlight programs without sharing foreground and background styles',()=>{
 const palette=highlightMaterials(),front=palette.get('face'),edge=palette.get('edge'),back=palette.get('behind');
 assert.equal(front,palette.get('face'));
 assert.equal(edge,palette.get('edge'));
 assert.equal(front.depthTest,true);assert.equal(back.depthTest,false);
 assert.notEqual(back,front);
 assert.ok(edge.isLineBasicMaterial);
 let n=0;
 for(const mat of [front,edge,back])mat.addEventListener('dispose',()=>n++);
 palette.dispose();palette.dispose();assert.equal(n,3);
 assert.notEqual(palette.get('face'),front);
 palette.dispose();
});

const immediate=fn=>{fn();return ()=>{};};
function block(i){
 const g=new THREE.BoxGeometry(2,3,4).rotateZ(i*Math.PI/2).translate(6*i,0,0);
 const mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial());
 mesh.userData.bodyId=String(i);
 const line=new THREE.LineSegments(new THREE.EdgesGeometry(g),new THREE.LineBasicMaterial());
 mesh.add(line);
 return mesh;
}
test('instances match every transformed vertex and edge without modifying pickable objects',()=>{
 const parent=new THREE.Group(),items=Array.from({length:12},(_,i)=>block(i));
 parent.add(...items);
 const batches=createBodyBatches(parent,{schedule:immediate});
 batches.prepare(items);
 assert.equal(batches.groups,1);
 const ray=new THREE.Raycaster(new THREE.Vector3(18,0,10),new THREE.Vector3(0,0,-1));
 const picked=()=>ray.intersectObjects(items,false).map(hit=>hit.object.userData.bodyId);
 const before=picked();
 assert.ok(before.includes('3'));
 batches.render(()=>{
  assert.equal(batches.count,12);
  const proxy=parent.children.find(c=>c.isInstancedMesh);
  const edges=parent.children.find(c=>c.isLineSegments);
  assert.equal(edges.geometry.attributes.position.count,items[0].children[0].geometry.attributes.position.count*12);
  const p=proxy.geometry.attributes.position,matrix=new THREE.Matrix4();
  for(const [i,mesh] of items.entries()){
   assert.equal(mesh.layers.mask,0);assert.equal(mesh.children[0].layers.mask,0);
   proxy.getMatrixAt(i,matrix);
   for(let j=0;j<p.count;j++){
    const a=new THREE.Vector3().fromBufferAttribute(p,j).applyMatrix4(matrix);
    const b=new THREE.Vector3().fromBufferAttribute(mesh.geometry.attributes.position,j);
    assert.ok(a.distanceTo(b)<1e-5);
   }
  }
 });
 assert.deepEqual(picked(),before);assert.deepEqual(parent.children,items);
 assert.throws(()=>batches.render(()=>{throw Error('interrupted');}),/interrupted/);
 assert.ok(items.every(m=>m.layers.mask===1&&m.children[0].layers.mask===1));
 items[1].children[0].position.x=4;
 batches.render(()=>assert.equal(parent.children.filter(c=>c.isLineSegments).length,0));
 items[2].material.color.set('red');
 items[3].visible=false;
 items[4].material.transparent=true;
 items[5].geometry.attributes.position.needsUpdate=true;
 items[6].geometry.index.needsUpdate=true;
 items[7].geometry.attributes.normal.needsUpdate=true;
 batches.render(()=>{
  assert.equal(batches.count,6);
  assert.ok(items.slice(2,8).every(m=>m.layers.mask===1));
 });
 batches.reset();assert.equal(batches.groups,0);
});
test('partly matching geometry, decals and cancelled idle work are not drawn as copies',()=>{
 const parent=new THREE.Group(),items=[block(0),block(1),block(2),block(3)];
 parent.add(...items);
 items[1].geometry.attributes.position.setZ(13,.4);
 items[2].geometry.attributes.normal.setXYZ(7,0,0,1);
 items[3].userData.qrColors=true;
 let job;
 const batches=createBodyBatches(parent,{schedule:fn=>{job=fn;return ()=>{job=null;};}});
 batches.prepare(items);assert.ok(job);
 batches.reset();assert.equal(job,null);
 batches.prepare(items);job();assert.equal(batches.groups,0);
});
test('detail scheduling preserves finished work, starts with selected and near centre, hidden last',()=>{
 const camera=new THREE.OrthographicCamera(-50,50,50,-50,1,300);
 camera.position.set(0,0,100);camera.lookAt(0,0,0);
 const meshes=Array.from({length:7},(_,i)=>block(i));
 meshes[1].visible=false;
 meshes[2].position.x=140;
 meshes[3].position.x=-18;
 meshes[4].position.x=-24;meshes[4].position.z=50;
 meshes[5].position.x=14;
 const queue=meshes.map(mesh=>({mesh})),order=()=>queue.map(o=>o.mesh.userData.bodyId);
 const prior=detailOrder(camera,['6']);
 prioritizeDetails(queue,1,camera,['6']);
 assert.deepEqual(order(),['0','6','4','3','5','2','1']);
 camera.position.x=30;
 assert.notEqual(prior,detailOrder(camera,['6']));
 prioritizeDetails(queue,2,camera,['5']);assert.equal(order()[2],'5');
});
test('navigation uses lower resolution only while busy and restores the exact initial DPI',()=>{
 let time=0,enabled=true,requests=0;
 const changes=[],canvas={dataset:{},width:400,height:300};
 const renderer={domElement:canvas,getPixelRatio:()=>1.75,setPixelRatio:n=>changes.push(n),
  info:{render:{calls:12,triangles:500}}};
 const q=adaptiveViewport(renderer,{enabled:()=>enabled,request:()=>requests++,now:()=>time});
 const frame=dt=>{time+=dt;q.motion();q.frame();};
 for(let i=0;i<8;i++)frame(10);
 assert.equal(q.level,0);
 renderer.info.render.triangles=70000;frame(10);assert.equal(q.level,1);
 for(let i=0;i<9;i++)frame(42);
 assert.equal(q.level,2);
 enabled=false;frame(42);assert.equal(q.level,0);
 assert.equal(canvas.dataset.motionResolution,undefined);
 assert.deepEqual(changes,[.8*1.75,.62*1.75,1.75]);
 assert.equal(requests,1);assert.equal(q.moving,false);
});
test('only hover reuses layout within one frame, clicks, drag and invalidation have fresh coordinates',t=>{
 let n=0,flush;
 const before=globalThis.requestAnimationFrame;
 globalThis.requestAnimationFrame=f=>{flush=f;return 1;};
 t.after(()=>{if(before)globalThis.requestAnimationFrame=before;else delete globalThis.requestAnimationFrame;flush?.();});
 const el={getBoundingClientRect:()=>({x:++n})},event={type:'pointermove',buttons:0};
 assert.equal(probeRect(el,event),probeRect(el,event));
 assert.equal(probeRect(el,{type:'click'}).x,2);
 assert.equal(probeRect(el,{...event,buttons:1}).x,3);
 assert.equal(probeRect(el,{...event,pointerType:'touch'}).x,4);
 flush();assert.equal(probeRect(el,event).x,5);
 invalidateHoverRects();assert.equal(probeRect(el,event).x,6);
});
test('cold editors cannot open over another command or file, including an aborted first load',async()=>{
 let calls=[],owner={},imports=0;
 const lazy=name=>lazyEditor(name,async()=>{imports++;return name;},m=>({open:arg=>calls.push(m+arg)}),{context:()=>owner});
 const a=lazy('A'),b=lazy('B');
 const first=a.open(1);assert.ok(cancelEditorOpen());await first;
 assert.deepEqual(calls,[]);
 await Promise.all([a.open(2),b.open(3)]);assert.deepEqual(calls,['B3']);
 const late=a.open(4);owner={};await late;
 assert.deepEqual(calls,['B3']);
 await a.open(5);a.open(6);
 assert.deepEqual(calls,['B3','A5','A6']);assert.equal(imports,2);
});
