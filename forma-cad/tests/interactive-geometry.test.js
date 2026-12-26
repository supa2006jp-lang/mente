import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {nearbyBounds} from '../src/nearby-bounds.js';
import {bodyEdges} from '../src/body-edges.js';
import {cadPosition,contourRestorer,restoreContourPoint,retainCadCoordinates} from '../src/cad-coordinates.js';
import {meshCylinderGroup} from '../src/faceted-cylinder-faces.js';
import {planarFace} from '../src/frames.js';
import {screenEdgeCandidates,screenMidpointCandidates} from '../src/selection-candidates.js';

test('neighbourhood tests are inclusive, nested and leave source ordering intact',()=>{
 const boxes=Array.from({length:187},(_,i)=>{
  const x=i%11,y=Math.floor(i/11),z=(i*23)%3;
  return [x,y,z,x+.7,y+.4,z+.3];
 });
 const near=nearbyBounds(boxes.length,i=>boxes[i]);
 for(const [x,y,z,tol] of [[1,1,0,0],[6,4,1,.6],[8,10,2,1.5],[-2,-2,0,1]]){
  const seen=[];
  near(x,y,z,tol,i=>{
   const [a,b,c]=boxes[i];
   assert.ok(near(a,b,c,0,k=>k===i));
   seen.push(i);
  });
  assert.deepEqual(seen.sort((a,b)=>a-b),boxes.flatMap(([a,b,c,d,e,f],i)=>
   x>=a-tol&&y>=b-tol&&z>=c-tol&&x<=d+tol&&y<=e+tol&&z<=f+tol?[i]:[]));
 }
 assert.equal(nearbyBounds(0,()=>{})(0,0,0,1,()=>true),false);
});

test('indexed contour recovery agrees with exhaustive double precision, including ties and long edges',()=>{
 const parts=Array.from({length:200},(_,i)=>[[i+1.0000001,2.0000003],[i+1.74321,2.9527]]);
 parts.splice(120,0,[[-10000,0],[10000,0]],[[.000001,0],[1,0]],[[0,.000001],[0,1]]);
 const restore=contourRestorer(parts);
 for(const point of [[0,0],[0,.001],[12.25,0],[250,.000006],[1.2,1.2],
   ...parts.flatMap(([a,b])=>[a,b,[(a[0]+b[0])/2,(a[1]+b[1])/2+.000001]])]){
  assert.deepEqual(restore(point),restoreContourPoint(point,parts));
 }
});

test('CSG T junctions are not selectable seams and real gaps are preserved',()=>{
 function sheet(gap){
  const g=new THREE.BufferGeometry();
  const tris=[
   [0,0, 1,0, 1,2],[0,0, 1,2, 0,2],
   [1+gap,0, 2,0, 2,1],[1+gap,0, 2,1, 1+gap,1],
   [1+gap,1, 2,1, 2,2],[1+gap,1, 2,2, 1+gap,2],
  ];
  g.setAttribute('position',new THREE.Float32BufferAttribute(tris.flatMap(t=>t.flatMap((x,i)=>i%2?[x,0]:[x])),3));
  return g;
 }
 const edges=gap=>{
  const p=bodyEdges(sheet(gap)).attributes.position,inside=[];
  for(let i=0;i<p.count;i+=2){
   if(p.getX(i)===p.getX(i+1)&&Math.abs(p.getX(i)-1)<.05)inside.push(i);
  }
  return inside;
 };
 assert.deepEqual(edges(0),[]);
 assert.equal(edges(.01).length,3);
});

test('planar selection separates islands, survives edits, and returns independent contours and triangle ranges',()=>{
 const g=mergeGeometries([-8,8].map(x=>new THREE.PlaneGeometry(4,4,10,10).translate(x,0,0)));
 const first=planarFace(g,0,{includeTriangles:true});
 const {id,area}=first;
 assert.equal(area,16);assert.deepEqual(first.triangleRanges,[{start:0,count:600}]);
 first.outer[0][0]=100;first.triangleRanges[0].count=0;
 const next=planarFace(g,12,{includeTriangles:true});
 assert.notEqual(next.id,id);assert.ok(next.outer.every(([x])=>x<0));
 assert.deepEqual(next.triangleRanges,[{start:0,count:600}]);
 assert.equal(planarFace(g,12).triangleRanges,undefined);
 assert.ok(planarFace(g,204).outer.every(([x])=>x>0));
 g.translate(35,0,0);
 assert.ok(planarFace(g,2).outer.every(([x])=>x>20));
 const values=Float64Array.from(cadPosition(g).array,(x,i)=>i%3?x:x+.00000031);
 retainCadCoordinates(g,values);
 const restored=planarFace(g,0);
 assert.ok(restored.outer.some(([x])=>Math.abs(x-25.00000031)<1e-12));
 const ix=g.index,other=ix.array.slice();
 for(let i=0;i<600;i++){ix.array[i]=other[i+600];ix.array[i+600]=other[i];}
 ix.needsUpdate=true;
 assert.ok(planarFace(g,0).outer.every(([x])=>x>40));
});

test('edge hover follows camera, pose, viewport and attribute updates without stale hits',()=>{
 const camera=new THREE.OrthographicCamera(-5,5,5,-5,.1,50);
 camera.position.set(0,0,10);camera.updateMatrixWorld(true);
 const mesh=new THREE.Mesh(new THREE.BoxGeometry());
 const positions=Array.from({length:90},(_,i)=>[i,-1,0,i,1,0]).flat();
 const wire=new THREE.BufferGeometry();
 wire.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 mesh.userData.bodyId='base';
 mesh.add(new THREE.LineSegments(wire));
 const at=(x,width=100,tol=1)=>screenEdgeCandidates([mesh],camera,width,100,x,50,tol);
 assert.equal(at(50).length,1);assert.equal(at(50).length,1);
 assert.equal(at(55).length,0);assert.equal(at(55,100,6).length,2);
 mesh.position.x=2;assert.equal(at(50).length,0);assert.equal(at(70).length,1);
 camera.position.x=2;assert.equal(at(50).length,1);
 camera.zoom=2;camera.updateProjectionMatrix();assert.equal(at(60).length,0);
 assert.equal(at(100,200).length,1);
 wire.attributes.position.setX(0,-1);wire.attributes.position.setX(1,-1);
 wire.attributes.position.needsUpdate=true;
 assert.equal(at(100,200).length,0);assert.equal(at(60,200).length,1);
 const selected=at(60,200)[0];
 mesh.userData.references=[{kind:'midpoint',point:[-1,0,0],normal:[0,0,1]}];
 const mids=screenMidpointCandidates([mesh],camera,200,100,14,50,[selected],2);
 assert.equal(mids.length,1);
 assert.deepEqual(mids[0].point.toArray(),[1,0,0]);
});

test('a dense cylindrical selection grows only across two shared vertices and refreshes on edits',()=>{
 const cylinder=(height,y)=>new THREE.CylinderGeometry(10,10,height,64,6,true).translate(0,y,0);
 const g=mergeGeometries([cylinder(8,0),cylinder(4,10)]);
 const wall={origin:new THREE.Vector3(),radius:10,axis:new THREE.Vector3(0,1,0),min:-4,max:12,tolerance:1e-4};
 g.userData.circularWalls=[wall];
 const count=64*6*2,first=meshCylinderGroup(g,128),other=meshCylinderGroup(g,count+2);
 assert.equal(first.parts.length,count);
 assert.deepEqual(first.parts.map(p=>p.start),Array.from({length:count},(_,i)=>i*3));
 assert.equal(other.parts.length,count);
 assert.notEqual(first,other);
 assert.equal(first,meshCylinderGroup(g,21));
 const p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  p.setX(i,p.getX(i)*2);
  p.setZ(i,p.getZ(i)*2);
 }
 p.needsUpdate=true;
 g.userData.circularWalls=[{...wall,radius:20}];
 assert.equal(meshCylinderGroup(g,128).cylinder.radius,20);
 g.dispose();
 const sector=(start,y)=>new THREE.CylinderGeometry(10,10,4,32,1,true,start,Math.PI/2).translate(0,y,0);
 const touching=mergeGeometries([sector(0,0),sector(Math.PI/2,4)]);
 touching.userData.circularWalls=[wall];
 assert.equal(meshCylinderGroup(touching,21).parts.length,64);
 assert.equal(meshCylinderGroup(touching,86).parts.length,64);
 touching.dispose();
});
