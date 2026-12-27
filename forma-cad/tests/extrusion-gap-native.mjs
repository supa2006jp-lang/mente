// Pick two actual face meshes, fuse the cap, then check the saved B-rep.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {kernelBodies,runOperation} from '../src/kernel.js';
import {defaults,validateProject} from '../src/geometry.js';
import {planarFace} from '../src/frames.js';
import {fillRectangleGap} from '../src/extrusion-gap.js';
import {faceExtrusionRegions,regionExtrusions} from '../src/region-extrusions.js';

R.setOC(await init({wasmBinary:await fs.readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));

function entry({id,vertices,triangles},normal){
 const g=new THREE.BufferGeometry();
 const pos=new THREE.BufferAttribute(new Float64Array(vertices),3);
 g.setAttribute('position',pos);g.setIndex(triangles);
 try{
  for(let i=0;i<triangles.length;i+=3){
   const face=new THREE.Triangle(...[0,1,2].map(j=>new THREE.Vector3().fromBufferAttribute(pos,triangles[i+j])));
   if(face.getNormal(new THREE.Vector3()).distanceTo(normal)>1e-5)continue;
   const point=face.getMidpoint(new THREE.Vector3()).toArray();
   const plane={...planarFace(g,i/3),bodyId:id,cadFace:{bodyId:id,point,normal:normal.toArray()}};
   return {bodyId:id,plane};
  }
  throw Error('Top face missing');
 }finally{g.dispose();}
}
function check(features,expected,faceCount){
 const bodies=kernelBodies(features);
 try{
  assert.equal(bodies.size,1);
  const body=bodies.values().next().value,solids=body.solids,faces=body.faces;
  const validator=new (R.getOC().BRepCheck_Analyzer)(body.wrapped,true,false);
  try{
   assert.ok(validator.IsValid(),'invalid solid');
   assert.equal(solids.length,1);
   assert.equal(faces.length,faceCount,'no slivers around the two seams');
   const actual=R.measureVolume(body);
   assert.ok(Math.abs(actual-expected)<1e-5,'volume '+actual+' vs '+expected);
  }finally{validator.delete();solids.forEach(s=>s.delete());faces.forEach(f=>f.delete());}
 }finally{for(const b of bodies.values())b.delete();}
}
for(const [angle,tilt,stagger] of [[0,0,0],[2.127,0,0],[4.254,27,0],[47.09,0,0],[31,40,0],[68.064,57,0],[90,90,10],[0,180,12]]){
 const normal=new THREE.Vector3(0,0,1).applyAxisAngle(new THREE.Vector3(1,0,0),tilt*Math.PI/180);
 const outputs=[-5,1].map((x,i)=>{
  const shape=R.makeBox([x,-30+stagger*i,0],[x+4,30+stagger*i,20])
   .rotate(angle,[0,0,0],[0,0,1]).translate([125,36,0]).rotate(tilt,[0,0,0],[1,0,0]);
  try{return {id:'rail'+i,brep:shape.serialize(),...shape.mesh()};}finally{shape.delete();}
 });
 const base=[{id:'source',name:'レール',kind:'cadop',outputs,remove:[]}];
 const regions=faceExtrusionRegions(outputs.map(o=>entry(o,normal)));
 const region=fillRectangleGap(regions);
 assert.ok(region,'angle '+angle+', tilt '+tilt);
 const area=480+2*(60-stagger);
 assert.ok(Math.abs(region.area-area)<.003);
 const f={...defaults,kind:'extrusion',name:'押し出し',id:'cap',operation:'join',target:'rail1',targetAllBodies:true,
  profile:'region',region,plane:region.plane,frame:region.frame,depth:5};
 const batch=regionExtrusions(f,regions);
 const result=runOperation(base,{type:'extrusionBatch',features:batch}).features;
 assert.equal(result.length,1);
 const saved=JSON.parse(JSON.stringify([...base,...result]));
 validateProject({format:'forma-cad',version:1,features:saved});
 check(saved,9600+area*5,stagger?12:10);
 const edit=structuredClone(saved);edit[1].depth=7;
 const replay=runOperation(edit,{type:'replay',before:saved,start:1}).features;
 check(replay,9600+area*7,stagger?12:10);
 console.log('PASS solid, slot, save and replay',angle,tilt,stagger);
}
