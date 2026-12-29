import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {runOperation} from '../src/kernel.js';
import {serializeCadShape} from '../src/cad-serialization.js';
R.setOC(await init({wasmBinary:await fs.readFile(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url))}));
const box=(x,w)=>R.makeBox([x,-10,0],[x+w,10,10]);
function hole(x){
 const a=box(-10,20),b=R.makeCylinder(2,20,[x,0,-4]);
 try{return a.cut(b);}finally{a.delete();b.delete();}
}
const history=entries=>Object.entries(entries).map(([id,s])=>{
 try{return {id,kind:'cadop',name:id,spec:{type:'import',id},remove:[],outputs:[{id,brep:serializeCadShape(s)}]};}
 finally{s.delete();}
});
const base=history({a:hole(0),b:box(10.2,4)});
const prev=history({a:hole(3),b:box(10.3,3)});
const previous=history({a:hole(2),b:box(10.6,3)});
const editions=[{source:prev,ids:['a']},{source:previous,ids:['b']}];
const fit=runOperation(base,{type:'trialFit',editions,targets:['a'],partners:['b']});
assert(Math.abs(fit.rows[0].distance-.6)<.00001);
const mixed=runOperation(base,{type:'trialSample',editions,retained:['b'],targets:['a','b'],center:[8,0,5],size:[18,20,6]});
assert.equal(mixed.parts.length,2);
assert(Math.abs(Math.min(...mixed.parts[1].vertices.filter((_,i)=>i%3===0))-10.6)<.0001);
assert.throws(()=>runOperation(base,{type:'trialSample',editions,retained:['bad']}),/旧部品/);
console.log('PASS mixed editions');
const face={point:[2,0,5],normal:[-1,0,0],bodyId:'a'};
const spec={type:'trialSample',targets:['a'],center:[0,0,5],size:[16,16,6],series:{centerValue:0,step:.1,count:5,mode:'inside',face,mark:true}};
const cut=runOperation(base,spec);
assert.deepEqual(cut.parts.map(p=>p.code),['A','B','C','D','E']);
const diam=p=>{
 const shape=R.deserializeShape(p.brep).asShape3D();
 try{
  const faces=shape.faces;
  try{
   const cyl=faces.find(f=>f.geomType==='CYLINDRE').surface,a=cyl.wrapped.Cylinder();
   try{return a.Radius()*2;}finally{a.delete();cyl.delete();}
  }finally{faces.forEach(f=>f.delete());}
 }finally{shape.delete();}
};
for(const [i,p] of cut.parts.entries()){
 assert(p.marked);
 assert(Math.abs(diam(p)-(3.8+i*.1))<.0001);
}
const op=runOperation(base,{type:'pull',trialFit:{mode:'inside'},target:'a',faces:[face],distance:-.05,id:'t'});
assert(Math.abs(diam(op.outputs[0])-4.1)<1e-5);
assert.throws(()=>runOperation(base,{...spec,series:{...spec.series,mode:'outside'}}),/内向き/);
console.log('PASS A–E marked bore sizes and actual part');
const uncut=runOperation(base,{...spec,size:[20,20,10],series:{...spec.series,count:3}});
assert(uncut.parts.every(p=>!p.marked),'do not stamp original faces');
const away=runOperation(base,{...spec,targets:['a','b'],series:{...spec.series,mark:false,count:3}});
assert.deepEqual(away.skipped,['b']);assert.equal(away.parts.length,3);
const block=R.makeBox([-9,-9,-10],[9,9,2]),sphere=R.makeSphere(5);
const socket=block.cut(sphere),leg=R.makeCylinder(2,11,[0,0,-12]);
const balls=history({socket,ball:sphere.clone(),stud:sphere.fuse(leg)});sphere.delete();leg.delete();block.delete();
for(const [id,mode,n] of [['socket','inside',-1],['ball','outside',1],['stud','outside',1]]){
 const f={point:[4,0,-3],normal:[n*.8,0,n*-.6],bodyId:id};
 const shape={type:'trialSample',targets:[id],center:[0,0,0],size:[14,14,14],series:{centerValue:0,step:.1,count:3,mode,face:f,mark:false}};
 const out=runOperation(balls,shape);
 const test=runOperation(balls,{type:'pull',id:'change',trialFit:{mode},target:id,faces:[f],distance:.05*n});
 const radii=[...out.parts,test.outputs.find(p=>p.id===id)].map(p=>{
  const s=R.deserializeShape(p.brep).asShape3D(),faces=s.faces;
  try{const surface=faces.find(f=>f.geomType==='SPHERE').surface,ball=surface.wrapped.Sphere();
   try{return Math.round(ball.Radius()*1000)/1000;}finally{ball.delete();surface.delete();}
  }finally{s.delete();faces.forEach(f=>f.delete());}
 });
 assert.deepEqual(radii,[4.95,5,5.05,5.05]);
 console.log('PASS spherical trial and application',id,radii);
}
const gap={type:'trialGap',faceA:{bodyId:'a',point:[10,0,4],normal:[1,0,0]},faceB:{bodyId:'b',point:[10.2,0,4],normal:[-1,0,0]}};
const map=runOperation(base,gap);
assert(Math.abs(map.nearest.distance-.2)<1e-6);
assert(map.values.every(n=>Math.abs(n-.2)<1e-6));
const overlap=runOperation(history({a:box(-10,20),b:box(9.8,4)}),{...gap,faceB:{...gap.faceB,point:[9.8,0,4]}});
assert(overlap.high<0,'overlap should be negative: '+overlap.high);
const shaft=history({a:hole(0),b:R.makeCylinder(1.8,10)});
const gap2=runOperation(shaft,{type:'trialGap',faceA:face,faceB:{bodyId:'b',point:[1.8,0,5],normal:[1,0,0]}});
assert(gap2.values.every(n=>Math.abs(n-.2)<.0001));
console.log('PASS signed local gaps and cylinder projection',map.values.length,gap2.values.length);
const relief={type:'motionRelief',sourceBody:'arm',target:'stock',id:'relief',axisVector:[0,0,1],motion:'rotate',origin:[0,0,0],angle:90,clearance:.25};
const sweepModel=()=>history({stock:R.makeBox([-20,-20,0],[20,20,6]),arm:R.makeBox([3,-1,4],[14,1,10])});
for(const angle of [90,-60,360]){
 const cut=runOperation(sweepModel(),{...relief,angle});
 assert.deepEqual(cut.remove,[]);
 assert.deepEqual(cut.outputs.map(p=>p.id),['stock']);
 const report=cut.analysis.motionRelief;
 assert((report.gap??report.verified)>=.249-1e-5);
 console.log('PASS rotating relief',angle,report);
}
for(const arm of [R.makeBox([3,-1,4],[7,1,10]),R.makeCylinder(2,6,[2,0,4])]){
 const model=history({stock:R.makeBox([-20,-20,0],[20,20,6]),arm});
 const result=runOperation(model,{...relief,axisVector:[0,1,0],motion:'slide',travel:8});
 assert((result.analysis.motionRelief.gap??result.analysis.motionRelief.verified)>=.249-.0001);
 console.log('PASS linear relief',result.analysis.motionRelief);
}
