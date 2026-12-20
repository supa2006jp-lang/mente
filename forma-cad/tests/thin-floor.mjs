import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {defaults,makeGeometry,validateFeature} from '../src/geometry.js';
import {runOperation,kernelBodies} from '../src/kernel.js';
import {createFastExtrusionPreview} from '../src/fast-extrusion-preview.js';
import {inspectCadStl} from '../src/stl-cad-inspection.js';

R.setOC(await init({wasmBinary:await readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
const base={...defaults,kind:'extrusion',id:'wall',mode:'thin',width:40,height:30,wall:2,depth:20};
const rectangle={plane:'XY',offset:0,outer:[[-20,-15],[20,-15],[20,15],[-20,15]],holes:[]};
const near=(x,y,tol=1e-5)=>assert.ok(Math.abs(x-y)<tol,x+' vs '+y);
function volume(g){
 const p=g.attributes.position,[a,b,c]=[0,1,2].map(()=>new THREE.Vector3());
 let result=0;
 for(let i=0;i<p.count;i+=3)result+=a.fromBufferAttribute(p,i).dot(b.fromBufferAttribute(p,i+1).cross(c.fromBufferAttribute(p,i+2)))/6;
 return result;
}
function check(options,expected,tolerance=1e-4){
 const f={...base,thinFloor:3,...options};
 const preview=makeGeometry(f);
 const {outputs}=runOperation([],{type:'extrusion',feature:f});
 const shape=R.deserializeShape(outputs[0].brep).asShape3D(),parts=shape.solids;
 try{
  const v=R.measureVolume(shape);
  assert.equal(parts.length,1);
  if(expected!=null)near(v,expected);
  near(volume(preview),v,tolerance);
  assert.ok(inspectCadStl(outputs[0]).report.ok);
 }finally{preview.dispose();parts.forEach(p=>p.delete());shape.delete();}
}
const inside=36*26,area=40*30,wallArea=area-inside;
check({thinFloor:undefined},wallArea*20);
check({profile:'region',region:rectangle},wallArea*20+inside*3);
check({depth:-20,side:'outside',thinFloor:1.25},(44*34-area)*20+area*1.25);
check({side:'center',plane:'YZ',z:17,x:5},(42*32-38*28)*20+38*28*3);
check({symmetric:true,thinFloor:3},wallArea*40+inside*3);
check({profile:'circle',depth:-20,diameter:30},Math.PI*(15**2*20-13**2*17),2.2);
check({profile:'ellipse'},null,2);
const inset={...rectangle,holes:[[[-5,-5],[-5,5],[5,5],[5,-5]]]};
check({profile:'region',region:inset},area*3+(wallArea+14*14-100)*17);
check({profile:'region',region:inset,skipHoleWalls:true},wallArea*20+inside*3);
for(const taperMode of ['all','inner','outer','oneSide'])check({taperMode,taperAngle:2},null,.005);
const cache=createFastExtrusionPreview();
for(const [depth,thinFloor] of [[20,3],[10,3],[10,1.25],[-7,1.25]]){
 const group=cache.create([{...base,depth,thinFloor}]);
 near(volume(group.children[0].geometry),wallArea*Math.abs(depth)+inside*thinFloor);
 group.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});
}
cache.clear();
const plate={...base,id:'plate',mode:'solid',depth:-2};
const join={...base,operation:'join',target:'plate',thinFloor:1.5};
const bodies=kernelBodies([plate,join]);
try{near(R.measureVolume(bodies.get('plate')),area*2+wallArea*20+inside*1.5);}finally{bodies.forEach(s=>s.delete());}
const stop=z=>({...defaults,kind:'extrusion',id:'stop',depth:2,width:80,height:80,z});
const until={type:'extrusion',feature:{...base,thinFloor:3,untilSolid:true}};
assert.throws(()=>runOperation([stop(2)],until),/底の厚さ/);
near(runOperation([stop(12)],until).outputs[0].shapeMetrics.volume,wallArea*12+inside*3);
for(const thickness of [-1,0,.01,20,30,'3',null,NaN])assert.throws(()=>validateFeature({...base,thinFloor:thickness}),/底/);
for(const option of [{profile:'line'},{mode:'solid'},{operation:'cut'}])assert.throws(()=>validateFeature({...base,...option,thinFloor:2}),/底/);
console.log('Passed bottom thickness, CAD and preview volumes, closed meshes, cached depth changes, join, and validation');
