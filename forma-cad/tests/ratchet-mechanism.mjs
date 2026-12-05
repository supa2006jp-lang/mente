import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {makeRatchetMechanism} from '../src/ratchet-mechanism.js';
import {ratchetDimensions} from '../src/ratchet-settings.js';
import {solidMeshComplete} from '../src/solid-mesh.js';
import {runOperation} from '../src/kernel.js';
import {validateProject} from '../src/geometry.js';

R.setOC(await init({wasmBinary:await fs.readFile(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url))}));
function solid(shape){
 const check=new (R.getOC().BRepCheck_Analyzer)(shape.wrapped,true,false),solids=shape.solids;
 try{assert.ok(check.IsValid());assert.equal(solids.length,1);assert.ok(solidMeshComplete(shape));}
 finally{check.delete();solids.forEach(s=>s.delete());}
}
function overlap(a,b){
 const common=a.intersect(b);
 try{return Math.abs(R.measureVolume(common));}finally{common.delete();}
}
function turned(wheel,frame,degrees){
 const rotated=wheel.clone().rotate(degrees,[0,0,0],[0,0,1]);
 try{return overlap(rotated,frame);}finally{rotated.delete();}
}
function bounds(s){const b=s.boundingBox;try{return b.bounds;}finally{b.delete();}}

for(const spec of [{mode:'ratchet',direction:'cw'},{mode:'ratchet',direction:'ccw'},{mode:'detent'}]){
 const {wheel,frame,info}=makeRatchetMechanism(spec),pitch=info.pitchDegrees;
 try{
  solid(wheel);solid(frame);
  assert.ok(overlap(wheel,frame)<1e-6,'the pawl seats in a valley without material overlap');
  assert.ok(turned(wheel,frame,pitch)<1e-6,'the next indexed position seats');
  assert.ok(turned(wheel,frame,pitch/2)>.1,'the pawl must lift to pass a crest');
  if(spec.mode==='ratchet'){
   const free=spec.direction==='cw'?-1:1;
   assert.ok(turned(wheel,frame,pitch*.12*free)<1e-6,'forward ramp has lead-in');
   assert.ok(turned(wheel,frame,-pitch*.12*free)>1,'reverse flank catches the pawl early');
  }else{
   for(const fraction of [.17,.3,.48]){
    const cw=turned(wheel,frame,-pitch*fraction),ccw=turned(wheel,frame,pitch*fraction);
    assert.ok(cw>.1&&Math.abs(cw-ccw)<1e-4,'the click ramps engage equally in either direction');
   }
  }
 }finally{wheel.delete();frame.delete();}
}
for(const spec of [{},{teeth:6,wheelDiameter:24,toothDepth:1},{teeth:60,wheelDiameter:120,direction:'ccw'},{teeth:10,mode:'detent',shaftDiameter:16}]){
 const {wheel,frame}=makeRatchetMechanism({...spec,layout:'print'});
 try{
  solid(wheel);solid(frame);
  const [w0,w1]=bounds(wheel),[f0,f1]=bounds(frame);
  assert.ok(Math.abs(w0[2])+Math.abs(f0[2])<1e-5);
  assert.ok(w0[0]-f1[0]>=4.99,'separated on the plate');
  if(!Object.keys(spec).length)assert.ok(w1[0]-f0[0]<180&&f1[1]-f0[1]<180,'default fits A1 mini');
 }finally{wheel.delete();frame.delete();}
}
for(const input of [{mode:'unknown'},{layout:'missing'},{direction:'up'},{teeth:10.5},{wheelDiameter:NaN},
 {teeth:60,wheelDiameter:24},{clearance:.8,toothDepth:.8},{shaftDiameter:22,wheelDiameter:24}]){
 assert.throws(()=>ratchetDimensions(input));
}
const spec={type:'ratchet',id:'click',mode:'detent',layout:'print',teeth:20};
const built=runOperation([],spec);
assert.deepEqual(built.outputs.map(body=>body.id),['click','click-frame']);
assert.ok(built.outputs.every(o=>o.shapeMetrics.solids===1&&o.brep&&o.triangles.length));
const project={format:'forma-cad',version:1,features:[{kind:'cadop',id:spec.id,name:'クリック機構',spec,...built}]};
validateProject(JSON.parse(JSON.stringify(project)));
assert.throws(()=>runOperation(project.features,spec),/作成先/);
console.log('PASS ratchet directions, symmetric detent, indexed seating, independent printable solids, dimensions and native history');
