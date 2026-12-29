import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {runOperation} from '../src/kernel.js';
import {serializeCadShape} from '../src/cad-serialization.js';
import {reversePass} from '../src/pinch-motion.js';
import {gasketPlan} from '../src/gasket-plan.js';
import {measureSpan,solveTarget} from '../src/size-target.js';
import {defaults,validateProject} from '../src/geometry.js';
import {organicPreset} from '../src/organic-profile.js';
import {ballJointDefaults} from '../src/ball-joint.js';
import {matePlan,jointSizes,editableFields} from '../src/mate-dimensions.js';
import {thickenStroke} from '../src/stroke-repair.js';
import {BoxGeometry} from 'three';

R.setOC(await init({wasmBinary:await fs.readFile(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url))}));
const history=entries=>Object.entries(entries).map(([id,s])=>{
 try{return {id,kind:'cadop',name:id,spec:{type:'import',id},remove:[],outputs:[{id,brep:serializeCadShape(s)}]};}
 finally{s.delete();}
});
const near=(a,b,tol=1e-5)=>assert(Math.abs(a-b)<tol,a+' ≠ '+b);
const parts=rows=>runOperation(rows,{type:'trialParts',precise:true}).parts;
const next=(rows,spec,result)=>[...rows,{name:spec.type,id:spec.id,kind:'cadop',spec,...result}];

const blank=history({a:R.makeBox([-25,-20,0],[25,20,8])});
const seal={type:'gasketGroove',shape:'ring',id:'seal',target:'a',normal:[0,0,1],center:[0,0,8],span:32,rise:25,cord:2,width:2.5,corner:5,floor:1,squeeze:20,turn:0,dx:0,dy:0};
for(const spec of [seal,{...seal,shape:'roundBox',turn:9},{...seal,normal:[0,0,-1],center:[0,0,0]}]){
 const result=runOperation(blank,spec);
 near(result.analysis.gasket.removed,gasketPlan(spec).volume);
 assert.equal(result.outputs[0].id,'a');
}
assert.throws(()=>runOperation(blank,{...seal,dx:10}),/底厚|面の外/);
assert.throws(()=>runOperation(blank,{...seal,floor:7}),/底厚/);
assert.throws(()=>runOperation(blank,{...seal,width:1.2}),/溝幅/);
const wall=history({a:R.makeBox([-16,-20,-20],[8,20,20])});
const side={...seal,normal:[1,0,0],center:[8,0,0],turn:35,span:25};
near(runOperation(wall,side).analysis.gasket.removed,gasketPlan(side).volume);
console.log('PASS groove volume, bottom, side and rotated rounded corner, floor and perimeter guards');

for(const mode of ['slide','rotate']){
 const rotation=mode==='rotate';
 const stock=rotation?history({a:R.makeBox([2,-3,-1.8],[12,3,1.8]),b:R.makeCylinder(.9,16,[-1.6,-8,9],[0,1,0])}):
  history({a:R.makeBox([-6,-3,4],[6,3,7]),b:R.makeCylinder(1.5,24,[0,-12,0],[0,1,0])});
 const spec={type:'cablePinch',moving:'a',wire:'b',motion:mode,amount:rotation?-90:-4,pivot:[0,0,0],gap:.2,samples:7,axisVector:rotation?[0,1,0]:[0,0,1]};
 const result=runOperation(stock,spec);
 assert.equal(result.rows[0].value,0);assert.equal(result.rows.at(-1).value,spec.amount);
 assert(result.rows.some(r=>r.highlight?.triangles.length));assert(result.rows.some(r=>r.status==='interference'));
 const op=reversePass(spec,'escape'),cut=runOperation(stock,op);
 assert.equal(cut.outputs.length,1);assert.equal(cut.outputs[0].id,'a');assert(cut.analysis.motionRelief.removed>0);
 const after=runOperation(next(stock,op,cut),{...spec,samples:17});
 assert(!after.rows.some(r=>!r.complete||r.status==='interference'||r.distance<.19));
 console.log('PASS',mode,'clearance after relief',Math.min(...after.rows.map(r=>r.distance)));
}

for(const axis of ['Z','X','Y']){
 const spec={type:'spurGears',id:'ga',axis,center:[2,3,5],teethA:18,teethB:axis==='Z'?27:20,boreA:4,boreB:0,
  module:1.25,thickness:5,backlash:.2};
 const data=runOperation([],spec),{a,b,spacing}=data.analysis.gears;
 const u='XYZ'.indexOf(axis),dir=[0,1,2].map(i=>Number(i===u));
 near(spacing,1.25*(spec.teethA+spec.teethB)/2);
 assert.deepEqual(data.outputs.map(r=>r.id),['ga','ga-gear-b']);
 for(const [i,gear] of [a,b].entries()){
  const shape=R.deserializeShape(data.outputs[i].brep).asShape3D();
  const tool=R.makeCylinder(1.99,7,gear.center.map((v,k)=>v-dir[k]),dir);
  const hole=shape.intersect(tool);
  try{
   near(R.measureVolume(hole),i?Math.PI*1.99**2*5:0);
   const v=R.measureVolume(shape);
   assert(v>Math.PI*(gear.root**2-(gear.bore/2)**2)*5&&v<Math.PI*gear.tip**2*5);
   const [lo,hi]=shape.boundingBox.bounds;near(lo[u],gear.center[u],.001);near(hi[u]-lo[u],5,.001);
  }finally{shape.delete();hole.delete();tool.delete();}
 }
 console.log('PASS involute pair and actual shaft bores',axis);
}

const outer={...defaults,kind:'extrusion',id:'s',profile:'rect',width:60,height:44,depth:24,name:'箱'};
const hollow={...outer,id:'c',operation:'cut',target:'s',width:54,height:38,z:3,depth:24,name:'内側'};
const model=[outer,hollow];
const measure=values=>measureSpan(parts(values)[0],0,'inside');
const initial=measure(model);near(initial.value,54);
const solved=await solveTarget(54,49.5,initial.value,async v=>{
 const next=runOperation([outer,{...hollow,width:v}],{type:'replay',before:model,start:1}).features;
 return measure(next);
});
near(solved.trial,49.5,.002);
console.log('PASS box internal width from a real cut');

const hole={...hollow,profile:'circle',diameter:10.2,z:-1,depth:26};
const shaft={...outer,profile:'circle',id:'shaft',x:46,diameter:10,name:'軸'};
const stock=[outer,hole,shaft],fields=editableFields(stock).filter(r=>r.key==='diameter');
const plan=matePlan(stock,fields[1].tag,12,[{tag:fields[0].tag,gap:.15,sides:2}]);
const coupled=runOperation(plan.next,{type:'replay',before:stock,start:plan.start}).features;
near(coupled[1].diameter,12.3);
const modified=runOperation(coupled.map(f=>f.id==='shaft'?{...f,diameter:16}:f),{type:'replay',before:coupled,start:2}).features;
near(modified[1].diameter,16.3);
near(measure(modified).value,16.3,.02);
near(modified[1].cadResult.outputs[0].shapeMetrics.volume,(60*44-Math.PI*8.15**2)*24,.01);
console.log('PASS downstream master updates earlier hole geometry');

function box(id,x=0,w=6){
 const g=new BoxGeometry(w,8,5).translate(x,0,2.5);
 const shape={id,vertices:g.attributes.position.array,triangles:g.index.array};g.dispose();return shape;
}
const sample=box('s'),lines=[{x:3,y:-2,a:3,b:2,low:0,high:.2,owner:0,layer:1}];
const params={parts:[sample],owner:0,lines,radius:.4};
const reinforced=await thickenStroke(params);
assert(reinforced.delta>0);
assert.equal(reinforced.part.id,'s');assert(reinforced.part.triangles.length>sample.triangles.length);
await assert.rejects(thickenStroke({...params,parts:[sample,box('t',4.15,2)]}),/重なり/);
await assert.rejects(thickenStroke({...params,lines:[{...lines[0],x:7,a:7}]}),/浮き/);
console.log('PASS reinforced mesh, isolated patch and neighboring body safeguards');

{
 // Measure the materialized sphere and socket before and after history replay.
 const base={...defaults,id:'base',kind:'extrusion',name:'円柱',profile:'circle',diameter:24,depth:40};
 const info=runOperation([base],{type:'ballJointInfo',target:'base'}).analysis;
 const spec={...ballJointDefaults(info),id:'ball',type:'ballJoint',target:'base',pose:'assembled',
  ballDiameter:10,neckDiameter:4,clearance:.25,socketInset:.1,socketEntryFillet:0};
 const check=(rows,diameter)=>{
  validateProject({format:'forma-cad',version:1,features:rows});
  const f=rows[1],d=f.analysis;
  const center=R.makeVertex(d.origin.map((x,i)=>x+d.axis[i]*d.splitPosition));
  try{
   const measured=f.outputs.slice(0,2).map(output=>{
    const body=R.deserializeShape(output.brep).asShape3D(),faces=body.faces;
    try{
     const diameters=faces.filter(a=>a.geomType==='SPHERE').map(a=>2*R.measureDistanceBetween(a,center));
     assert(diameters.length);return Math.min(...diameters);
    }finally{faces.forEach(face=>face.delete());body.delete();}
   });
   near(measured[0],diameter);near(measured[1],diameter+.3);
   near(jointSizes(f.spec).inner,measured[1]);
  }finally{center.delete();}
 };
 const rows=next([base],spec,runOperation([base],spec));
 check(rows,10);
 const source=editableFields(rows).find(f=>f.key==='ballDiameter');
 const trial=matePlan(rows,source.tag,12,[]);
 check(runOperation(trial.next,{type:'replay',before:rows,start:trial.start}).features,12);
 console.log('PASS ball and socket diameters after replay, constant 0.30 mm difference');
}

{
 const spec={...organicPreset('coral'),id:'coral'};
 const result=runOperation([],spec);
 validateProject({format:'forma-cad',version:1,features:next([],spec,result)});
 assert.equal(result.outputs.length,1);
 const solid=R.deserializeShape(result.outputs[0].brep).asShape3D();
 try{
  const [lo,hi]=solid.boundingBox.bounds;
  assert(lo[0]<-35&&hi[0]>35&&hi[2]>61);
  near(lo[2],0,.001);
  assert(R.measureVolume(solid)>0);
 }finally{solid.delete();}
 console.log('PASS connected coral with two levels of branches and a planar base');
}
