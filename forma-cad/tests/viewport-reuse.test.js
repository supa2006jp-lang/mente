import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createBodyBatches} from '../src/body-batches.js';
import {fitCameraDepth} from '../src/viewport-grid.js';
import {createSolidMirrorPreview} from '../src/solid-mirror-preview.js';
import {reconcileSketchObjects,sketchLine} from '../src/sketch-line.js';
import {makeSketchGeometry,defaults} from '../src/geometry.js';
import {basisFor} from '../src/frames.js';
import {copyHistoryForEdit,captureHistory,restoreHistory} from '../src/document-history.js';
import {filletRadiusChange} from '../src/fillet-history.js';
import {replayHistory} from '../src/history-replay.js';
import {interactionTimes,viewportMotionMeter} from '../src/interaction-timings.js';

test('unmodified strokes, pick geometry and points survive cloning, selection and undo',()=>{
 const group=new THREE.Group(),released=[];
 let created=0;
 function build(f,color){
  created++;
  const g=makeSketchGeometry(f);
  return f.profile==='point'?new THREE.Points(g):sketchLine(g,{color,planeNormal:basisFor(f).n,construction:f.construction});
 }
 function dispose(object){
  released.push(object);
  object.removeFromParent();
  object.traverse(o=>{o.geometry.dispose();o.material.dispose();});
 }
 const sketch={...defaults,kind:'sketch',profile:'line',id:'edge'};
 const list=[sketch,{...sketch,id:'dot',profile:'point'},{...sketch,id:'curve',profile:'spline',points:[[0,0],[2,3],[4,0]]}];
 const draw=(features,selected)=>reconcileSketchObjects(group,features,selected,build,dispose);
 draw(list,null);
 const [line,dot,curve]=group.children;
 const geometry=line.geometry,stroke=line.children[1].geometry;
 curve.visible=false;draw(structuredClone(list),'edge');
 assert.equal(created,3);
 assert.equal(line.geometry,geometry);assert.equal(line.children[1].geometry,stroke);
 assert.equal(line.children[0].material.color.getHex(),0xffffff);
 assert.equal(line.children[1].material.color.getHex(),0x00799f);
 assert.equal(curve.visible,false);
 list[2].points[1][1]=6;draw(list,null);
 assert.equal(line.children[1].material.color.getHex(),0x245d99);
 assert.equal(created,4);assert.deepEqual(released,[curve]);
 assert.equal(group.children[1],dot);assert.equal(group.children[2].visible,true);
 list[2].tangents={start:20};draw(list);
 list[2].tangentLengths={end:5};draw(list);
 assert.equal(created,6);
 list[0].construction=true;draw(list,'edge');
 assert.equal(group.children[0].children[1].material.dashed,true);
 list[1].groupHidden=true;draw(list);
 assert.equal(dot.parent,null);assert.equal(group.children.length,2);
 list[1].groupHidden=false;draw([...list].reverse());
 assert.deepEqual(group.children.map(o=>o.userData.featureId),['curve','dot','edge']);
 list[0].frame={u:[0,1,0],v:[0,0,1],n:[1,0,0]};draw(list);
 assert.equal(created,9);draw([]);
 assert.equal(group.children.length,0);assert.equal(released.length,created);
});

test('preview reuses mirror meshes and outlines, updates placement and releases only owned materials',()=>{
 const host={dataset:{}},scene=new THREE.Scene(),group=new THREE.Group();
 const a=new THREE.Mesh(new THREE.BoxGeometry()),b=new THREE.Mesh(new THREE.SphereGeometry());
 const edges=new THREE.LineSegments(new THREE.EdgesGeometry(a.geometry));
 a.add(edges);group.add(a,b);scene.add(group);
 const preview=createSolidMirrorPreview({scene,meshes:new Map([['a',a],['b',b]]),host});
 const show=(ids,offset)=>preview.show(ids,{mirrorNormal:[1,0,0],mirrorOrigin:[2,0,0],offset});
 show(['a','b'],0);
 const first=preview.group,[copy,other]=first.children,outline=copy.children[0];
 let materials=0,geometry=0;
 for(const o of [copy,other,outline]){
  o.material.addEventListener('dispose',()=>materials++);
  o.geometry.addEventListener('dispose',()=>geometry++);
 }
 group.position.x=20;a.position.x=-3;edges.position.y=4;
 preview.setSnapped(true);assert.equal(copy.material.color.getHex(),0x28bd83);
 for(let i=1;i<=30;i++){
  show(['a','b'],i);scene.updateMatrixWorld(true);
  assert.equal(preview.group,first);assert.equal(first.children[0],copy);assert.equal(copy.children[0],outline);
  assert.equal(copy.matrixWorld.elements[12],2*(i+2)-17);
  assert.equal(outline.matrixWorld.elements[13],4);
 }
 assert.equal(copy.material.color.getHex(),0x18a9ca);assert.equal(materials,0);
 show(['b'],0);assert.equal(copy.geometry,b.geometry);assert.equal(copy.children.length,0);
 assert.equal(materials,2);assert.equal(host.dataset.solidMirrorPreview,'1');
 assert.throws(()=>show(['a'],Infinity),/基準面/);
 assert.throws(()=>show(['a'],NaN),/基準面/);
 preview.clear();assert.equal(materials,3);assert.equal(geometry,0);assert.equal(preview.group,null);
 assert.deepEqual(host.dataset,{});
});

test('unchanged instances do not upload again and moved or re-ordered members cannot keep an old transform',()=>{
 const parent=new THREE.Group(),list=Array.from({length:5},(_,i)=>new THREE.Mesh(
  new THREE.BoxGeometry(2,3,4).translate(i*10,0,0),new THREE.MeshStandardMaterial()));
 parent.add(...list);
 const batch=createBodyBatches(parent,{schedule:fn=>{fn();return ()=>{};}});
 batch.prepare(list);
 function render(indices){
  return batch.render(()=>{
   const proxy=parent.children.find(c=>c.isInstancedMesh);
   if(!indices.length){assert.ok(!proxy);return;}
   assert.equal(proxy.count,indices.length);
   for(const [index,id] of indices.entries()){
    const matrix=new THREE.Matrix4();proxy.getMatrixAt(index,matrix);
    const m=list[id];
    const point=new THREE.Vector3().fromBufferAttribute(m.geometry.attributes.position,0).applyMatrix4(m.matrix);
    assert.ok(point.distanceTo(new THREE.Vector3().fromBufferAttribute(proxy.geometry.attributes.position,0).applyMatrix4(matrix))<1e-5);
   }
   return proxy.instanceMatrix.version;
  });
 }
 const all=[0,1,2,3,4],v=render(all);
 assert.equal(render(all),v);parent.rotation.z=1;assert.equal(render(all),v);
 list[1].visible=false;
 const moved=render([0,2,3,4]);assert.ok(moved>v);
 list[3].position.set(2,-4,10);list[3].rotation.z=.25;
 const changed=render([0,2,3,4]);assert.ok(changed>moved);assert.equal(render([0,2,3,4]),changed);
 list[1].visible=true;assert.ok(render(all)>changed);
 for(const m of list.slice(0,-1))m.visible=false;
 list[4].position.z=11;render([]);
 for(const m of list)m.visible=true;
 render(all);list[2].scale.x=-1;render([0,1,3,4]);list[2].scale.x=1;render(all);
 batch.reset();
});

test('depth matches eight-corner projection after orbit, pan, zoom, changed bounds, transform and visibility',()=>{
 const root=new THREE.Group(),child=new THREE.Group(),g=new THREE.BoxGeometry(310,215,330);
 const mesh=new THREE.Mesh(g),other=new THREE.Mesh(new THREE.SphereGeometry(250));
 root.add(child,other);child.add(mesh);
 child.position.set(82,303,1357);child.rotation.set(.3,.4,.2);child.scale.set(-1,.1,2);
 mesh.rotation.set(.72,.2,.7);other.position.set(-300,-655,-2291);
 const camera=new THREE.OrthographicCamera(-1000,1000,500,-500,.01,1000);
 const target=new THREE.Vector3();
 function check(i){
  target.set(-i*30,i*10,-4);camera.position.set(80+11*i,-132+i,300);camera.zoom=1+i/4;
  root.updateMatrixWorld(true);
  const dir=camera.position.clone().sub(target).normalize(),corners=[];
  root.traverseVisible(o=>{
   if(!o.geometry)return;
   if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
   const {min,max}=o.geometry.boundingBox;
   for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z])
    corners.push(new THREE.Vector3(x,y,z).applyMatrix4(o.matrixWorld).sub(target).dot(dir));
  });
  const padding=Math.max(10,40/camera.zoom),distance=Math.max(180,Math.max(...corners)+padding);
  fitCameraDepth(camera,target,[root]);
  assert.ok(Math.abs(camera.position.distanceTo(target)-distance)<1e-6);
  assert.ok(Math.abs(camera.far-Math.max(1000,distance-Math.min(...corners)+padding))<1e-6);
 }
 for(let i=0;i<6;i++)check(i);
 child.visible=false;check(6);child.visible=true;other.visible=false;check(7);
 child.position.x+=320;mesh.rotation.z+=.6;check(8);
 g.boundingBox.max.y+=80;check(9);
 g.translate(120,-78,305);check(10);
 mesh.geometry=new THREE.BoxGeometry(40,80,15);check(11);
 const pos=mesh.geometry.attributes.position;pos.setZ(0,750);pos.needsUpdate=true;
 fitCameraDepth(camera,target,[root]);assert.equal(mesh.geometry.boundingBox.max.z,750);check(12);
});

test('edit plans share geometry only, including nested results, and snapshots stay independent',()=>{
 const vertices=Array.from({length:10000},(_,i)=>i/10),triangles=new Uint32Array(1024);
 const a={id:'a',kind:'extrusion',operation:'new',cadResult:{outputs:[{id:'a',vertices,triangles}],remove:[]}};
 const b={id:'b',kind:'cadop',spec:{type:'fillet',target:'a',radius:1},
  outputs:[{id:'a',vertices,triangles,faceGroups:[{id:1}],threadSource:{features:[a],spec:{pitch:1}}}],remove:[]};
 const before=[a,b],snapshot=captureHistory(before),plan=filletRadiusChange(before,'b',2).features;
 assert.equal(plan[1].spec.radius,2);assert.equal(before[1].spec.radius,1);
 const out=plan[1].outputs[0];assert.notEqual(out,b.outputs[0]);
 assert.equal(out.vertices,vertices);assert.equal(out.triangles,triangles);
 assert.equal(plan[0].cadResult.outputs[0].vertices,vertices);
 assert.equal(out.threadSource.features[0].cadResult.outputs[0].vertices,vertices);
 out.threadSource.spec.pitch=4;out.faceGroups[0].id=2;out.vertices=[1,2,3];
 assert.equal(b.outputs[0].faceGroups[0].id,1);assert.equal(b.outputs[0].threadSource.spec.pitch,1);
 assert.equal(b.outputs[0].vertices,vertices);assert.notEqual(snapshot[1].outputs[0].vertices,vertices);
 assert.deepEqual(snapshot,before);assert.deepEqual(restoreHistory(snapshot,plan),before);
 const next=copyHistoryForEdit(before);next[0].cadResult.outputs[0].triangles=new Uint32Array(2);
 assert.equal(before[0].cadResult.outputs[0].triangles,triangles);
});

test('replay compares real geometry without JSON text and still detects changes to the last vertex',()=>{
 const vertices=Array(2048).fill(0);
 const first={id:'a',kind:'extrusion',operation:'new',depth:1};
 const independent={id:'b',kind:'cadop',spec:{type:'shell',target:'other'},remove:[],
  outputs:[{id:'other',vertices,triangles:[1,2,3],threadSource:{features:[first]}}]};
 const input=[first,independent],plan=structuredClone(input);plan[0].depth=2;
 let calls=0;const run=()=>{calls++;return {outputs:[],remove:[]};};
 const result=replayHistory(input,plan,0,run);
 assert.equal(calls,0);assert.equal(result[1].outputs[0].vertices,vertices);
 assert.equal(result[1].outputs[0].threadSource.features[0].depth,1);
 plan[1].outputs[0].vertices[2047]=3;
 replayHistory(input,plan,0,run);assert.equal(calls,1);
});

test('movement samples coalesce per rendered frame and respect record, clear, pause and saved baselines',()=>{
 const log={enabled:true};let now=110,stored;
 const tracker=interactionTimes({storage:{setItem:(key,value)=>{stored=value;}},version:'test'});
 const meter=viewportMotionMeter(log,tracker,()=>100,()=>now);
 meter.input('zoom',80);meter.input('zoom',100);meter.present();meter.present();
 const [row]=tracker.rows();assert.equal(row.median,30);assert.equal(row.count,1);assert.equal(row.motion,true);
 meter.input('drag',105);meter.reset();meter.present();assert.equal(tracker.rows().length,1);
 meter.input('rotate',99);tracker.clear();meter.present();assert.deepEqual(tracker.rows(),[]);
 log.enabled=false;meter.input('zoom',90);meter.present();assert.deepEqual(tracker.rows(),[]);
 log.enabled=true;meter.input('zoom',91);tracker.invalidate();meter.present();assert.deepEqual(tracker.rows(),[]);
 for(const kind of ['zoom','rotate','drag'])for(let i=0;i<10;i++){now+=20;meter.input(kind,now-16);meter.present();}
 assert.equal(tracker.rows().length,3);assert.ok(tracker.save());
 assert.deepEqual(JSON.parse(stored).values,{'zoom-2':16,'rotate-2':16,'drag-2':16});
 tracker.clear();for(let i=0;i<10;i++){now+=50;meter.input('drag',now-42);meter.present();}
 assert.ok(tracker.rows()[0].slower);
});
