import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {bodyEdges} from '../src/body-edges.js';
import {planarFace} from '../src/frames.js';
import {faceEdgeGroups,matchingEdges,edgeRoutes} from '../src/selection-edge-groups.js';

function part(geometry){
 const mesh=new THREE.Mesh(geometry);
 mesh.userData.bodyId='a';
 mesh.add(new THREE.LineSegments(bodyEdges(geometry)));
 return mesh;
}
const pick=(a,b)=>({bodyId:'a',a,b});
function plate(){
 const path=new THREE.Shape();
 path.moveTo(-20,-10);path.lineTo(20,-10);path.lineTo(20,10);path.lineTo(-20,10);path.closePath();
 for(const x of [-10,10]){
  const hole=new THREE.Path();hole.absarc(x,0,3,0,Math.PI*2,true);
  path.holes.push(hole);
 }
 return new THREE.ExtrudeGeometry(path,{depth:4,bevelEnabled:false,curveSegments:40});
}
function top(mesh,normal){
 const pos=mesh.geometry.attributes.normal;
 for(let i=0;i<pos.count;i+=3)if(new THREE.Vector3().fromBufferAttribute(pos,i).dot(normal)>.999999)
  return planarFace(mesh.geometry,i/3);
 throw Error('no top');
}
test('outer and inner contours use only the clicked side, each hole once',()=>{
 for(const angle of [0,.65]){
  const mesh=part(plate().rotateX(angle)),n=new THREE.Vector3(0,-Math.sin(angle),Math.cos(angle));
  const face=top(mesh,n);
  const groups=faceEdgeGroups(mesh,face);
  assert.equal(groups.outer.length,4);
  assert.equal(groups.inner.length,2);
  assert.equal(groups.both.length,6);
  assert.ok(groups.inner.every(h=>Math.abs(h.circle.radius-3)<1e-4));
  assert.ok(groups.both.every(h=>Math.abs(h.point.dot(n)-4)<1e-4));
  assert.equal(matchingEdges(mesh,groups.inner[0]).length,4);
 }
});
test('match straight edges by actual size and do not include arcs, bevels or hidden bodies',()=>{
 const box=part(new THREE.BoxGeometry(20,12,3)),e=pick([-10,-6,1.5],[10,-6,1.5]);
 assert.equal(matchingEdges(box,e).length,4);
 assert.equal(matchingEdges(box,pick([-10,-6,1.5],[10.002,-6,1.5])).length,0);
 assert.equal(matchingEdges(box,{...e,curve:{}}).length,0);
 box.visible=false;
 assert.deepEqual(matchingEdges(box,e),[]);
});
test('arc matching keeps the fitted arcs together and uses the radius, not chord length',()=>{
 const g=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([
  0,0,0,1,1,0, 1,1,0,2,0,0, 3,0,0,4,1,0, 6,0,0,7,1,0, 8,0,0,9,1,0],3));
 const arc={radius:1,points:[[0,0,0],[1,1,0],[2,0,0]]};
 g.userData.arcEdges=new Map([[0,arc],[2,arc],[4,{radius:1,points:[[3,0,0],[4,1,0]]}],[6,{radius:2,points:[[6,0,0],[7,1,0]]}]]);
 const m=new THREE.Mesh();m.add(new THREE.LineSegments(g));
 assert.equal(matchingEdges(m,{arc}).length,2);
});
test('connected routes include both end edges, offer both sides, never bridge gaps',()=>{
 const m=part(new THREE.BoxGeometry(20,12,3)),a=pick([-10,-6,1.5],[10,-6,1.5]),b=pick([10,6,1.5],[-10,6,1.5]);
 const paths=edgeRoutes(m,a,b);
 assert.equal(paths.length,2);
 assert.ok(paths.every(p=>p.hits.length===3&&p.length===52));
 assert.notEqual(paths[0].hits[1].point.x,paths[1].hits[1].point.x);
 assert.equal(edgeRoutes(m,a,{...b,bodyId:'other'}).length,0);
 const g=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([...a.a,...a.b,...b.a,...b.b],3));
 m.children[0].geometry=g;
 assert.deepEqual(edgeRoutes(m,a,b),[]);
});
