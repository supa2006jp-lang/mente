import {assemblyParts,inspectMotion,motionFrame} from '../src/organic-kit-motion.js';
import {BoxGeometry,Box3} from 'three';
import test,{before} from 'node:test';
import assert from 'node:assert/strict';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {readFile} from 'node:fs/promises';
import {organicPreset} from '../src/organic-profile.js';
import {makeOrganic} from '../src/organic-tooling.js';
import {validCadShape} from '../src/cad-shape-check.js';
import {cadMesh} from '../src/cad-mesh.js';
import {setOption} from '../src/organic-wardrobe.js';
import {kitPlan} from '../src/organic-kit-plan.js';
import {fitSteps} from '../src/organic-kit-fit.js';
import {packSections} from '../src/organic-packing.js';

before(async()=>{
 const wasmBinary=await readFile(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url));
 R.setOC(await init({wasmBinary}));
});
const trial={pin:3,depth:3,gap:.2};
function model(){
 const s={...organicPreset('cat'),id:'pet',type:'organic',detail:'draft'};
 setOption(s,'hat','cap');setOption(s,'prop','flower');
 s.kit={...trial,parts:['hat','ears','tail','prop'],inlays:[1,2,3],layout:'color',
  fits:{earL:{pin:2.9,depth:2.95,gap:.18},prop:{pin:2.8,depth:3.1,gap:.22},ink1:{gap:.16}}};
 return s;
}
function generate(s){
 const outputs=[];
 const organic=makeOrganic({},s,(id,shape,_,color)=>{
  assert.ok(validCadShape(shape)&&R.measureVolume(shape)>0,id);
  const box=shape.boundingBox;
  try{outputs.push({id,...cadMesh(shape),bounds:box.bounds,materialColor:{color}});}finally{box.delete();}
 });
 return {outputs,analysis:{organic}};
}
test('D-shaped trials have a single peg, five keyed blind holes and distinct steps at both ends',()=>{
 for(const gap of [.05,.12,.2,.48,.59,.6]){
  const f={...trial,gap},v=fitSteps(f);
  assert.ok(v[0]>=.05&&v[4]<=.6&&new Set(v).size===5);
  if(gap===.2)assert.deepEqual(v,[.1,.15,.2,.25,.3]);
 }
 const {outputs}=generate({id:'keys',type:'organic',mode:'fit',keyTrial:trial});
 assert.equal(outputs.length,6);
 outputs.forEach(({bounds:[a,b]},i)=>{
  assert.ok(Math.abs(a[2])<.0001);
  assert.ok(Math.abs(b[2]-5-(i?fitSteps(trial)[i-1]:0))<.0001);
 });
});
test('a separate setting only affects the matching ear, ornament or socket',()=>{
 const s=model(),frames=kitPlan(s);
 for(const f of frames){
  assert.deepEqual(f.fit,{...trial,...s.kit.fits[f.id.split('_')[0]]});
 }
 for(const bad of [{earL:{pin:1}},{hat:{depth:8}},{ink3:{pin:2}},{ink7:{gap:.1}},{earR:{gap:NaN}}]){
  s.kit.fits=bad;assert.throws(()=>kitPlan(s));
 }
});
test('sorting by filament reduces four mixed-plate jobs to two without reducing clearance',()=>{
 const items=['#000000','#EEEEEE','#eeeeee','#000000'].map((color,id)=>({id:'p'+id,color,min:[0,0,0],max:[164,80,40]}));
 const info={partNames:items.map(({id})=>({id,section:'kit-'+id,name:id}))};
 const plan=packSections({kit:{layout:'color'}},info,items);
 assert.equal(plan.beforeCount,4);assert.equal(plan.plates.length,2);
 for(const plate of plan.plates){
  assert.equal(plate.placements.length,2);
  for(const p of plate.placements)assert.equal(plate.color,items.find(x=>x.id===p.members[0]).color.toLowerCase());
 }
});
test('a ten-part real kit is printable on four 180 mm beds and stored fits reach the CAD kernel',async()=>{
 const s=model(),data=generate(s),{outputs,analysis:{organic:info}}=data;
 assert.equal(outputs.length,10);assert.equal(info.packing.plates.length,4);
 for(const [i,plate] of info.packing.plates.entries()){
  assert.deepEqual(plate.bed,[180,180,180]);
  for(const plan of plate.placements){
   const {bounds:[a,b],materialColor}=outputs.find(p=>p.id===plan.members[0]);
   assert.equal(plate.color,materialColor.color.toLowerCase());
   assert.ok(Math.abs(a[2])<.001&&b[2]<=180);
   assert.ok(a[0]-i*200>=-86.01&&b[0]-i*200<=86.01&&a[1]>=-86.01&&b[1]<=86.01);
  }
 }

 const parts=assemblyParts(data);
 // The projection of the flat keys lies at the mounting plane (or below it on inserts).
 for(const p of parts.filter(p=>p.normal)){
  let min=Infinity;
  for(let i=0;i<p.vertices.length;i+=3)min=Math.min(min,p.normal.reduce((sum,n,k)=>sum+n*(p.vertices[i+k]-p.origin[k]),0));
  assert.ok(Math.abs(min-(p.pin?0:-info.kit.find(f=>f.id===p.key).depth))<.01,p.name+' plane '+min);
 }
 const scene=await inspectMotion(parts);
 assert.deepEqual(scene.alerts.map(h=>[h.part.name,h.other.name,h.d]),[]);
 assert.equal(scene.order.length,9);
 assert.ok(motionFrame(scene,1).shifts.flat().every(x=>x===0));
});
function cube(i,z,main=false){
 const g=new BoxGeometry(4,4,2).translate(0,0,z);
 const vertices=g.getAttribute('position').array;
 return {i,main,normal:[0,0,1],vertices,triangles:g.index.array,box:new Box3().setFromArray(vertices),shift:[0,0,10],distance:10};
}
test('mesh paths detect a fixed obstruction and avoid a removable one by reversing the order',async()=>{
 const a=cube(0,0,true),b=cube(1,3),c=cube(2,7);
 let scene=await inspectMotion([a,b,c]);
 assert.equal(scene.alerts.length,0);assert.deepEqual(scene.order.map(p=>p.i),[1,2]);
 assert.equal(scene.waits.length,1);
 assert.equal(motionFrame(scene,.3,1).hits[0].other,c);
 assert.equal(motionFrame(scene,.5).active,c);
 scene=await inspectMotion([cube(0,7,true),b]);
 assert.equal(scene.alerts.length,1);assert.ok(scene.alerts[0].d>=2&&scene.alerts[0].d<2.5);
 await assert.rejects(inspectMotion([a,b,c],{current:()=>false}),/中止/);
});

import {captureAccessory,dressWith} from '../src/organic-accessory.js';
import {plateBytes,printRows} from '../src/organic-kit-bundle.js';
test('copying a box onto head and hand generates independent parts with sockets',async()=>{
 const s=model(),g=new BoxGeometry(14,10,9),asset=captureAccessory(g.attributes.position.array,g.index.array,'自作の箱');
 dressWith(s,asset,'hat',80,10);dressWith(s,asset,'prop',75,-8);
 s.kit={parts:['hat','prop'],inlays:[],...trial,layout:'color'};
 const data=generate(s);assert.equal(data.outputs.length,3);
 const scene=await inspectMotion(assemblyParts(data));
 assert.deepEqual(scene.alerts.map(h=>[h.part.name,h.other.name]),[]);
 assert.equal(scene.order[1].name,asset.label);
 scene.order[0].name='=1+1';
 const file=printRows(scene);
 assert.ok(file.includes("'=1+1")&&file.includes('自作の箱'));
});
test('return each checked plate to its own origin without changing the cached triangles',()=>{
 const v=new DataView(new ArrayBuffer(134));v.setUint32(80,1,true);
 for(const [i,n] of [1,0,0,400,3,1,405,2,1,408,2,3].entries())v.setFloat32(84+4*i,n,true);
 const a=plateBytes(v,400),r=new DataView(a.buffer,a.byteOffset,a.byteLength);
 assert.equal(r.getFloat32(84,true),1);assert.equal(r.getFloat32(96,true),0);
 assert.equal(r.getFloat32(108,true),5);assert.equal(r.getFloat32(120,true),8);assert.equal(v.getFloat32(96,true),400);
});
