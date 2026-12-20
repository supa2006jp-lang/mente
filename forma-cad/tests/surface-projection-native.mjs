import {runOperation} from '../src/kernel.js';
import * as THREE from 'three';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {measureVolume,setOC,Solid} from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {makePipe} from '../src/pipe.js';
import {defaults,rebuild} from '../src/geometry.js';
import {curvedProjectionTarget,projectSurfaceSketch} from '../src/sketch-surface-projection.js';
import {projectionSketchEntity} from '../src/sketch-projection.js';
import {projectedPipePaths,surfaceSketchRecord} from '../src/surface-sketch-data.js';

setOC(await init({wasmBinary:await readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
const tube={...defaults,kind:'extrusion',profile:'circle',diameter:40,depth:30,id:'tube'};
const mesh=new THREE.Mesh(rebuild([tube]).get('tube').geometry);
const ray=new THREE.Raycaster(new THREE.Vector3(1,-50,15),new THREE.Vector3(0,1,0));
const face=curvedProjectionTarget(mesh,ray.intersectObject(mesh)[0].faceIndex);
const rectangle=projectionSketchEntity({...defaults,kind:'sketch',plane:'XZ',y:-33,z:15,width:22,height:12});
const arc={kind:'sketch',normal:[0,1,0],paths:[{points:[[-11,-33,15],[11,-33,15]]}]};
const length=40*Math.asin(11/20);
for(const [source,total] of [[arc,length],[rectangle,2*length+24]]){
 const record=surfaceSketchRecord(projectSurfaceSketch([source],face));
 const [path]=projectedPipePaths([record]);
 const pipe=makePipe(path,1.5);
 try{
  const actual=measureVolume(pipe),expected=Math.PI*.75**2*total;
  assert.ok(Math.abs(actual-expected)<expected*.001,actual+' vs '+expected);
 }finally{pipe.delete();}
}
console.log('Native pipe volumes on an open projected arc and a closed projected rectangle verified.');

// Use the actual native sphere tessellation including CAD face groups.
const generated=runOperation([],{id:'ball',type:'sphere',x:0,y:0,z:15,radius:20});
const sphere=new THREE.Mesh(rebuild([{...generated,kind:'cadop',name:'球体',id:'sphere'}]).get('ball').geometry);
const hit=ray.intersectObject(sphere)[0];
const target=curvedProjectionTarget(sphere,hit.faceIndex);
assert.equal(target.label,'球面');
const result=projectSurfaceSketch([rectangle],target);
assert.equal(result.paths.length,1);
let totalLength=0;
for(const [i,p] of result.paths[0].entries()){
 const [x,y,z]=p;
 assert.ok(y<0&&Math.abs(Math.hypot(x,y,z-15)-20)<1e-6);
 if(i)totalLength+=Math.hypot(...p.map((v,k)=>v-result.paths[0][i-1][k]));
}
const pipe=makePipe(projectedPipePaths([surfaceSketchRecord(result)])[0],1.5);
try{
 assert.ok(pipe instanceof Solid);
 const expected=Math.PI*.75**2*totalLength;
 assert.ok(Math.abs(measureVolume(pipe)-expected)<.005*expected);
}finally{pipe.delete();}
console.log('Native sphere projection and closed solid pipe verified.');
