import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {curvedProjectionTarget,projectSurfaceSketch} from '../src/sketch-surface-projection.js';
import {projectionSketchEntity,projectionSketchRegion} from '../src/sketch-projection.js';
import {projectedPipePaths,surfaceSketchRecord} from '../src/surface-sketch-data.js';
import {defaults,rebuild,validateProject} from '../src/geometry.js';
import {findRegions} from '../src/regions.js';

const tube={...defaults,kind:'extrusion',name:'円柱',profile:'circle',diameter:40,depth:30,id:'tube'};
const rect={...defaults,id:'rect',name:'長方形',plane:'XZ',kind:'sketch',y:-33,z:15,width:22,height:12,groupId:'base',groupNumber:1};
const from=f=>projectionSketchEntity({...rect,...f});
const mesh=new THREE.Mesh(rebuild([tube]).get('tube').geometry);
const hit=(m,eye=[1,-50,15],dir=[0,1,0])=>{
 const ray=new THREE.Raycaster(new THREE.Vector3(...eye),new THREE.Vector3(...dir));
 return curvedProjectionTarget(m,ray.intersectObject(m)[0].faceIndex);
};
const front=hit(mesh);
const near=(x,y,tol=1e-7)=>assert.ok(Math.abs(x-y)<tol,x+' vs '+y);
const stroke=(...points)=>({kind:'sketch',normal:[0,1,0],paths:[{points}]});

test('only the chosen cylinder side receives the closed contour, with controlled chord error',()=>{
 assert.equal(front.label,'円筒面');
 for(const sign of [1,-1]){
  const target=hit(mesh,[1,sign*50,15],[0,-sign,0]);
  const {paths,partial}=projectSurfaceSketch([from()],target);
  assert.equal(partial,false);
  assert.equal(paths.length,1);
  const [path]=paths;
  assert.deepEqual(path.at(-1),path[0]);
  path.forEach(([x,y,z],i)=>{
   near(Math.hypot(x,y),20);
   assert.ok(y*sign>0);
   assert.ok(Math.abs(Math.abs(x)-11)<1e-6||Math.abs(Math.abs(z-15)-6)<1e-6);
   if(i)near(Math.hypot(x+path[i-1][0],y+path[i-1][1])/2,20,.00201);
  });
 }
 assert.equal(hit(mesh,[2,0,60],[0,0,-1]),null);
});

test('partial lines, isolated points, missing targets and normal parallel to a cylinder wall',()=>{
 const clipped=projectSurfaceSketch([stroke([-35,-33,12],[35,-33,12])],front);
 assert.ok(clipped.partial);
 const [outline]=clipped.paths;
 near(outline[0][0],-20);near(outline.at(-1)[0],20);
 const point=from({profile:'point'});
 const {paths}=projectSurfaceSketch([point],front);
 assert.equal(paths[0].length,1);
 near(paths[0][0][1],-20);
 assert.deepEqual(projectedPipePaths([surfaceSketchRecord({paths,partial:false})]),[]);
 assert.throws(()=>projectSurfaceSketch([from({x:50})],front),/当たる/);
 assert.throws(()=>projectSurfaceSketch([from({plane:'XY',y:0})],front),/当たる/);
 assert.throws(()=>projectSurfaceSketch([{kind:'edge'}],front),/スケッチ/);
});

test('a hole in the target interrupts a crossing line without a false connecting edge',()=>{
 const target={...front,triangles:front.triangles.filter(t=>t.every(p=>Math.abs(p.x)>3))};
 const result=projectSurfaceSketch([stroke([-10,-33,8],[10,-33,8])],target);
 assert.equal(result.partial,true);
 assert.equal(result.paths.length,2);
 assert.ok(result.paths[0].every(p=>p[0]<-3));
 assert.ok(result.paths[1].every(p=>p[0]>3));
});

test('blue region with an inner ring, plus a rotated elliptical sketch on a sphere',()=>{
 const inner={...rect,profile:'circle',id:'hole',diameter:5};
 const region=findRegions([rect,inner]).find(r=>r.holes.length);
 const selection=projectionSketchRegion(region,new Map([[rect.id,rect],[inner.id,inner]]));
 const result=projectSurfaceSketch([selection],front);
 assert.equal(result.paths.length,2);
 for(const path of result.paths)assert.deepEqual(path[0],path.at(-1));
 const sphere=hit(new THREE.Mesh(new THREE.SphereGeometry(20,48,24)),[1,-50,2]);
 assert.equal(sphere.label,'球面');
 const {paths,partial}=projectSurfaceSketch([from({profile:'ellipse',z:0,width:12,height:6,angle:30})],sphere);
 assert.equal(partial,false);assert.equal(paths.length,1);
 for(const [x,y,z] of paths[0]){
  assert.ok(y<0);near(Math.hypot(x,y,z),20,2e-5);
 }
});

test('a frustum with two circular rims is not a sphere, arbitrary CAD triangles stay on the selected side',()=>{
 const g=new THREE.CylinderGeometry(20,15,30,60,1,true).rotateX(Math.PI/2);
 g.userData.faceGroups=[{start:0,count:g.index.count,faceId:1}];
 g.userData.planarFaces=[];
 const target=hit(new THREE.Mesh(g),[1,-50,2]);
 assert.equal(target.label,'曲面');
 const {paths}=projectSurfaceSketch([from({z:0,profile:'circle',diameter:10})],target);
 assert.equal(paths.length,1);
 for(const [x,y,z] of paths[0]){
  assert.ok(y<0);near(Math.hypot(x,y),17.5+z/6,.03);
 }
});

test('saved projection has no solid edits or source dependencies, and invalid coordinates are rejected',()=>{
 const curve=surfaceSketchRecord(projectSurfaceSketch([from()],front));
 const project=JSON.parse(JSON.stringify({format:'forma-cad',version:1,units:'mm',features:[tube,rect,curve]}));
 validateProject(project);
 assert.equal(rebuild(project.features).size,1);
 const [path]=projectedPipePaths([project.features.at(-1)]);
 assert.deepEqual(path.points3D,curve.surfaceProjection.paths[0]);
 assert.equal(path.id,curve.id+'-0');
 project.features.splice(0,2);validateProject(project);
 project.features[0].surfaceProjection.paths[0][0][0]=Infinity;
 assert.throws(()=>validateProject(project),/座標/);
});
