import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {defaults} from '../src/geometry.js';
import {createSketchSnapIndex} from '../src/sketch-snap-index.js';
import {closestBoundaryPoint} from '../src/sketch-boundary-snap.js';
import {gridBoundaryIntersections} from '../src/grid-boundary-snap.js';
import {affectedConstraints,addSketchConstraint,assertSketchConstraints,moveConstraintVertex,sketchConstraints,solveSketchConstraints} from '../src/sketch-constraints.js';
import {encodePreview,restorePreview} from '../src/preview-transfer.js';
import {KernelClient} from '../src/kernel-client.js';

const v=(x,y)=>new THREE.Vector3(x,y,0);
test('spatial lookup keeps grid order, exact points, through edges and near cell boundaries across views',()=>{
 const lookup=createSketchSnapIndex();
 const segments=Array.from({length:200},(_,i)=>[v(i-100,-80),v(i-100,130)]);
 segments.push([v(-1e5,-4),v(1e5,5)]);
 const lines=Array.from({length:80},(_,i)=>[v(-150,i-40),v(150,i-40)]);
 const points=segments.map(([point])=>({point}));
 for(const [zoom,angle] of [[1,0],[.25,.1],[4,.68],[47,1.57]]){
  const project=p=>({x:zoom*(p.x*Math.cos(angle)-p.y*Math.sin(angle))-48,y:zoom*(p.y*Math.cos(angle)+p.x*Math.sin(angle))+96});
  for(const hit of [v(0,0),v(-4.01,3),v(48,-81),v(12,12)]){
   const cursor=project(hit),near=lookup({stamp:zoom,cursor,project,tolerance:8});
   const close=p=>Math.hypot(project(p).x-cursor.x,project(p).y-cursor.y)<=8;
   assert.deepEqual(near(points).filter(p=>close(p.point)),points.filter(p=>close(p.point)));
   const edges=near(segments,'segment'),grid=near(lines,'segment');
   assert.deepEqual(closestBoundaryPoint(edges,hit,project),closestBoundaryPoint(segments,hit,project));
   assert.deepEqual(gridBoundaryIntersections(edges,grid,hit,project),gridBoundaryIntersections(segments,lines,hit,project));
  }
 }
});
test('queries reuse projected coordinates and preserve order on coincident points',()=>{
 const lookup=createSketchSnapIndex(),points=Array.from({length:4096},(_,i)=>v((i%64)*24,Math.floor(i/64)*24));
 points.push(v(48,48));let calls=0;
 const opts={stamp:1,project:p=>{calls++;return p;},tolerance:12,cursor:v(48,48)};
 lookup(opts)(points);calls=0;
 const result=lookup(opts)(points);
 assert.ok(result.length<32);assert.equal(calls,0);assert.equal(result.at(-1),points.at(-1));
 assert.ok(result.includes(points[130]));
 lookup({...opts,stamp:2})(points);assert.ok(calls>=points.length);
 const uv=points.map(p=>({a:[p.x-3,p.y],b:[p.x+2,p.y]}));
 assert.ok(lookup({...opts,uvToWorld:([x,y])=>v(x,y)})(uv,'line').includes(uv[130]));
});

const line=(id,y)=>({...defaults,id,kind:'sketch',name:id,profile:'polyline',mode:'thin',
 points:[[0,y],[10,y]],closed:false,groupId:'s',groupNumber:1});
const ref=(featureId,index=0)=>({featureId,index});
test('moving an endpoint solves only its transitive constraint component',()=>{
 const before=Array.from({length:20},(_,i)=>({...line('s'+i,i*5),
  sketchConstraints:[{id:'horizontal'+i,type:'horizontal',first:ref('s'+i)}]}));
 const next=before.map((f,i)=>i===0?{...f,points:[[0,1],[10,0]]}:f);
 const active=affectedConstraints(next,sketchConstraints(next),{before});
 assert.deepEqual(active.map(c=>c.id),['horizontal0']);
 const solved=solveSketchConstraints(next,{before});assertSketchConstraints(solved);
 assert.equal(solved[18],before[18]);assert.equal(solved[0].points[0][1],solved[0].points[1][1]);
 const records=[...sketchConstraints(next),{first:ref('s2'),second:ref('s0')},{first:ref('s5'),second:ref('s2')},
  {first:ref('s3'),second:ref('s4'),axis:ref('s5')}];
 assert.equal(affectedConstraints(next,records,{before}).length,8);
 const bad=[...next];bad[3]={...bad[3],points:[[0,15],[10,22]]};
 const alsoBad=[...before];alsoBad[3]=bad[3];
 assertSketchConstraints(solveSketchConstraints(bad,{before:alsoBad}));
 const locked=addSketchConstraint(before,'fixed',ref('s13'));
 assert.throws(()=>moveConstraintVertex(locked,ref('s13'),[20,33]));
});
function source(){
 return {features:[{id:'i',kind:'cadop',outputs:[{id:'p',brep:'abc'.repeat(8192),
  vertices:Array.from({length:9000},(_,i)=>i*.01),triangles:new Uint32Array(3000)}]}],
  spec:{type:'preview',operation:{type:'move',distance:4}}};
}
test('preview input reuse is worker-local, lossless after in-place changes and isolated from a previous job',()=>{
 const tx={},rx={},payload=source();
 function exchange(id){
  const wire=structuredClone({...encodePreview(tx,id,payload),id});
  restorePreview(rx,wire);assert.deepEqual(wire.features,payload.features);return wire;
 }
 const first=exchange(1);assert.equal(first.previewTransfer.reused,0);
 first.features[0].outputs[0].vertices[1]=1000;payload.spec.operation.distance=7;
 const second=exchange(2);assert.ok(second.previewTransfer.reused>90000);assert.equal(second.spec.operation.distance,7);
 payload.features[0].outputs[0].vertices[77]=.12345678912345;
 payload.features[0].outputs[0].triangles[88]=20;
 assert.equal(exchange(3).previewTransfer.reused,49152);
 const fresh=encodePreview({},4,payload);assert.equal(fresh.previewTransfer.base,null);
 assert.throws(()=>restorePreview({},encodePreview(tx,5,payload)),/再送/);
});
test('cancelling a live worker resends the model, and the final operation always has full geometry',async()=>{
 const sent=[],client=new KernelClient(()=>({terminate(){},postMessage(data){sent.push(data);}}));
 const {features,spec}=source();
 const finish=()=>client.worker.onmessage({data:{id:sent.at(-1).id,result:{}}});
 const first=client.run(features,spec);finish();await first;
 const next=client.run(features,spec);assert.ok(sent.at(-1).previewTransfer.reused>0);
 client.cancelPreviews();await assert.rejects(next);
 const fresh=client.run(features,spec);
 assert.equal(sent.at(-1).previewTransfer.base,null);finish();await fresh;
 const final=client.run(features,spec.operation);assert.equal(sent.at(-1).previewTransfer,undefined);
 assert.deepEqual(sent.at(-1).features,features);finish();await final;client.reset();
});
