import assert from 'node:assert/strict';
import fs from 'node:fs';
import {surfaceContour} from '../src/surface-contour.js';
import * as THREE from 'three';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {defaults,rebuild} from '../src/geometry.js';
import {runOperation,kernelBodies} from '../src/kernel.js';
import {selectedCadFaces} from '../src/face-pull.js';
import {curvedProjectionTarget,projectSurfaceSketch} from '../src/sketch-surface-projection.js';
import {projectionSketchEntity} from '../src/sketch-projection.js';
const oc=await init({wasmBinary:fs.readFileSync('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')});
R.setOC(oc);
const tube={...defaults,id:'tube',name:'円柱',kind:'extrusion',profile:'circle',diameter:40,depth:30};
const sphere={kind:'cadop',name:'球体',id:'ball',...runOperation([],{id:'ball',type:'sphere',x:0,y:0,z:15,radius:20})};
const rect={...defaults,id:'rect',kind:'sketch',plane:'XZ',y:-33,z:15,width:22,height:12};
const target=f=>{
 const m=new THREE.Mesh(rebuild([f]).get(f.id).geometry);
 const ray=new THREE.Raycaster(new THREE.Vector3(3,-50,13),new THREE.Vector3(0,1,0));
 const t=curvedProjectionTarget(m,ray.intersectObject(m)[0].faceIndex);
 return {...t,bodyId:f.id};
};
const proj=(f,sk=rect)=>projectSurfaceSketch([projectionSketchEntity(sk)],target(f));
const ring=(radius,offset)=>({plane:'XY',offset,outer:Array.from({length:128},(_,i)=>[radius*Math.cos(Math.PI*i/64),radius*Math.sin(Math.PI*i/64)]),holes:[]});
const cone={kind:'cadop',name:'円すい台',id:'cone',...runOperation([],{id:'cone',type:'loft',sections:[ring(20,0),ring(15,30)]})};
function processSurface(f,projection,operation,distance=2){
 const contour=surfaceContour(projection,0);
 const result=runOperation([f],{type:'surfaceRelief',target:f.id,id:'tool',operation,contour,distance});
 const m=result.outputs[0].shapeMetrics;
 assert.equal(m.solids,1);
 assert.equal(result.outputs[0].id,operation==='new'?'tool':f.id);
 return m;
}
for(const f of [tube,sphere,cone]){
 const body=kernelBodies([f]).get(f.id),before=R.measureVolume(body);body.delete();
 const data=proj(f),join=processSurface(f,data,'join'),cut=processSurface(f,data,'cut'),tool=processSurface(f,data,'new');
 assert.ok(join.volume>before&&cut.volume<before);
 assert.ok(Math.abs(join.volume-before-tool.volume)<.01);
 assert.ok(tool.bounds[1][1]<-1);
 assert.ok(Math.abs(join.bounds[1][1]-20)<.001);
 assert.ok(Math.abs(join.bounds[0][1]-(f===cone?-20.5275875:-22))<.001);
 if(f===tube){
  const legacy={paths:data.paths,partial:false};
  assert.ok(Math.abs(processSurface(tube,legacy,'cut').volume-cut.volume)<.001);
  assert.throws(()=>processSurface(f,data,'cut',21),/半径/);
 }
}
const circle={...rect,profile:'circle',diameter:10};
const nested=projectSurfaceSketch([projectionSketchEntity(rect),projectionSketchEntity(circle)],target(sphere));
assert.equal(surfaceContour(nested,0).holes.length,1);
const annulus=processSurface(sphere,nested,'new');
assert.ok(Math.abs(annulus.volume+processSurface(sphere,proj(sphere,circle),'new').volume-processSurface(sphere,proj(sphere),'new').volume)<.01);
const side=projectSurfaceSketch([projectionSketchEntity({...rect,plane:'YZ',x:33,y:0,width:14,height:16})],{...target(tube),normal:new THREE.Vector3(1,0,0)});
assert.ok(processSurface(tube,side,'new').bounds[0][0]>10);
const paths=proj(tube).paths;
assert.throws(()=>surfaceContour({paths:[paths[0].slice(1)]},0),/閉じた/);
console.log('Surface machining on cylinder, sphere, cone, seam, nested profiles and legacy projection verified.');
