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
import {insertPlan} from '../src/embed-plan.js';
const cube=history({a:R.makeBox([-12,-12,0],[12,12,24])});
const p={id:'p',target:'a',type:'insertCavity',kind:'magnet',up:'z+',x:0,y:0,first:.3,pitch:.24,thickness:2,floor:1.2,size:6,gap:.2,topGap:.2,wall:1.2};
for(const up of ['z+','z-','x+','x-','y+','y-']){
 for(const kind of ['nut','magnet']){
  const op={...p,up,kind,x:up==='x+'?-12:up==='x-'?12:0,y:up==='y+'?-12:up==='y-'?12:0};
  const plan=insertPlan(op),result=runOperation(cube,op);
  const area=(kind==='nut'?Math.sqrt(3)/2:Math.PI/4)*plan.width**2;
  assert.equal(result.outputs[0].id,'a');
  assert(Math.abs(result.analysis.insert.removed-area*plan.height)<1e-4);
  assert(plan.topGap>=.2-1e-7&&Math.abs(plan.roof-(plan.pauseAfter-1)*.24-.3)<1e-6);
 }
}
for(const patch of [{x:10},{floor:23},{wall:3},{size:30}])assert.throws(()=>runOperation(cube,{...p,...patch}));
console.log('PASS fully internal round and hex inserts in 6 orientations plus 4 failure cases');

const wire={id:'route',type:'cablePath',start:[-27,0,12],end:[27,0,12],radius:8,diameter:4,clearance:1,wall:0,avoid:['a']};
for(const wall of [0,.8]){
 for(const end of [[27,0,12],[32,5,19],[27,35,32]]){
  const step={...wire,wall,end},r=runOperation(cube,step);
  assert.equal(r.outputs.length,1);
  assert(r.analysis.cable.bends>=2);
  const left=R.deserializeShape(r.outputs[0].brep),gap=R.makeBox([-12.96,-12.96,-.96],[12.96,12.96,24.96]);
  const overlap=left.intersect(gap);
  assert(Math.abs(R.measureVolume(overlap))<1e-6);
  left.delete();gap.delete();overlap.delete();
 }
}
const direct=runOperation([],{...wire,avoid:[]});
assert.equal(direct.analysis.cable.length,54);
assert.throws(()=>runOperation(cube,{...wire,start:[0,0,12]}));
console.log('PASS cable and tube clearances, bends on multiple axes, direct and blocked ends');

const selected=runOperation(cube,{type:'snapshotPart',target:'a',id:'outside',offset:[30,2,3]});
assert.equal(selected.outputs.length,1);
assert.equal(selected.outputs[0].id,'outside');
assert(selected.outputs[0].brep);
assert(Math.abs(selected.outputs[0].shapeMetrics.volume-24**3)<.000001);
assert(Math.abs(selected.outputs[0].shapeMetrics.bounds[0][0]-18)<.001);
assert.throws(()=>runOperation(cube,{type:'snapshotPart',target:'absent',id:'test',offset:[0,0,0]}));
const next={...p,up:'z+',target:'outside',x:30,y:2};
const original=[{...selected,kind:'cadop',id:'outside',name:'外部品'}];
const drilled=runOperation(original,next);
const edited=[...original,{...drilled,id:next.id,kind:'cadop',spec:next,name:'後の加工'}];
const bigger=history({a:R.makeBox([-13,-12,0],[13,12,24])});
const fresh=runOperation(bigger,{type:'snapshotPart',id:'outside',target:'a',offset:[30,2,3]});
const reapplied=runOperation([{...original[0],...fresh},edited[1]],{type:'replay',before:edited,start:0,forceFull:true});
assert(Math.abs(reapplied.features[1].outputs[0].shapeMetrics.volume-(26*24*24-drilled.analysis.insert.removed))<.001);
console.log('PASS external snapshot translation and downstream replay');
