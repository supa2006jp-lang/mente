import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {makeOffsetHinge} from '../src/offset-hinge.js';
import {hingeDimensions,hingeSizes,legacyHingeSize} from '../src/offset-hinge-section.js';
import {hollowHingeBodies,trimHingeBacks} from '../src/offset-hinge-hollow.js';
import {inspectHinge} from '../src/offset-hinge-sweep.js';
import {defaults} from '../src/geometry.js';
import {runOperation} from '../src/kernel.js';

R.setOC(await init({wasmBinary:await readFile(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url))}));
const polygon=(h,z)=>R.draw([-32,-20]).lineTo([0,-40]).lineTo([32,-20]).lineTo([32,20]).lineTo([0,40]).lineTo([-32,20]).close().sketchOnPlane('XY',z).extrude(h);

const spec={target:'case',other:'lid',polygonMount:'edge',...hingeSizes.standard,rootFillet:2,reinforce:true,roundEdges:true};
function build(parts,settings,check){
 let joint;
 try{
  const original=parts.map(s=>R.measureVolume(s));
  joint=makeOffsetHinge(new Map([['case',parts[0]],['lid',parts[1]]]),{...spec,...settings});
  const [base,lid]=joint.items.map(i=>i.shape),h=joint.info;
  for(const shape of [base,lid]){
   const solids=shape.solids;assert.equal(solids.length,1);solids.forEach(s=>s.delete());
  }
  assert.deepEqual(parts.map(s=>R.measureVolume(s)),original);
  const distance=angle=>{
   const b=lid.clone().rotate(angle-h.printAngle,h.pivot,h.axis);
   try{return R.measureDistanceBetween(base,b);}finally{b.delete();}
  };
  check?.(h,distance);
  return {h,volume:[base,lid].map(s=>R.measureVolume(s))};
 }finally{
  parts.forEach(p=>p.delete());joint?.items.forEach(o=>o.shape.delete());
 }
}

const hex=()=>[polygon(70,0),polygon(13,70)];
const raw=build(hex(),{cover:true,coverAutoFit:false,checkSwing:true},(h,distance)=>{
 assert.ok(h.swing.samples>=181);
 assert.ok(h.swing.rigid.some(r=>r.from<=10&&r.to>=10));
 assert.ok(distance(10)<1e-6);
});
const legacy=build(hex(),{cover:true,coverAutoFit:false});
assert.equal(legacy.h.swing,undefined);
assert.deepEqual(legacy.volume,raw.volume);
const tuned=build(hex(),{cover:true,autoRelief:true,openAngle:10},(h,distance)=>{
 assert.equal(h.printAngle,10);assert.equal(h.swing.rigid.length,0);
 assert.ok(h.swing.flex.length>0&&distance(1)<1e-5,'keep the front snap');
 for(const angle of [4,6,10,12,15,30,90,180])assert.ok(distance(angle)>.05,'gap at '+angle);
 assert.ok(h.swing.relief.depth<=h.cover.ridge);
 assert.deepEqual(h.swing.relief.before,raw.h.swing.rigid);
 assert.equal(h.cover.retention,raw.h.cover.retention);
 assert.equal(h.capacity,raw.h.capacity);
});
assert.ok(Math.abs(tuned.volume[0]-raw.volume[0])<1e-4);
assert.ok(tuned.volume[1]<raw.volume[1]);
assert.ok(Math.abs(raw.volume[1]-tuned.volume[1]-tuned.h.swing.relief.removed)<1e-4);
console.log('Opening track, bead retention and analytic solids verified');
const optimum=build(hex(),{autoRelief:true,autoEmbed:true,cover:true,printPose:false,bedEnd:'positive'});
assert.equal(optimum.h.optimisation.percent,100);assert.equal(optimum.h.projection,0);
assert.equal(optimum.h.swing.rigid.length,0);assert.ok(optimum.h.swing.relief.removed>0);
const thin=()=>[R.makeBox([-32,-5,0],[32,5,33]),R.makeBox([-32,-5,33],[32,5,44])];
const reduced=build(thin(),{...legacyHingeSize,polygonMount:'auto',autoEmbed:true});
const {percent,step,rejected}=reduced.h.optimisation;
assert.ok(percent<100&&percent>0);assert.equal(rejected.percent,percent+step);
assert.equal(reduced.h.bodyWall,2);
assert.throws(()=>build(thin(),{...legacyHingeSize,polygonMount:'auto',embedPercent:rejected.percent}),/壁厚|埋め込み/);
const manual=build(thin(),{...legacyHingeSize,polygonMount:'auto',embedPercent:percent});
assert.deepEqual(manual.volume,reduced.volume);
console.log('Depth constrained by the wall',percent);
for(const opt of [{latch:true,lidGuide:true,latchMode:'symmetric'},{hingeDetent:true}]){
 const {h}=build(hex(),{...opt,autoRelief:true});
 assert.ok(h.swing.flex.length);assert.equal(h.swing.rigid.length,0);
 assert.equal(h.swing.relief,undefined);
}
for(const key of ['autoEmbed','autoRelief'])assert.throws(()=>hingeDimensions({[key]:1}),/自動/);
console.log('Latch and detent contacts left intact');

// Exercise a rear interference independent of the built-in pocket that
// normally removes this overlap before a standard hinge is constructed.
{
 const holdAll=[],hold=o=>(holdAll.push(o),o);
 const valid=shape=>{
  const test=new (R.getOC().BRepCheck_Analyzer)(shape.wrapped,true,false);
  try{assert.ok(test.IsValid());}finally{test.delete();}
 };
 try{
  const s=hingeDimensions(spec),pos={height:-1};
  const parents=[hold(R.makeBox([-16.175,-25,-15],[-.175,0,15])),hold(R.makeBox([.175,-25,-15],[16.175,0,15]))];
  const container=hollowHingeBodies(parents,parents,s,pos,hold,valid);
  const limits={height:pos.height,axisX:0};
  const scan=inspectHinge(container,limits,{...s,autoRelief:true},null,tracks=>
   trimHingeBacks(tracks,parents,parents,parents,s,pos,hold,valid));
  assert.ok(scan.relief?.removed>0&&scan.relief.surface==='背面');
  assert.equal(scan.rigid.length,0);
  const [a,b]=container.shapes;
  const opened=hold(b.clone().rotate(180,[0,-1,0],[0,0,1]));
  assert.ok(R.measureDistanceBetween(a,opened)>.2);
  assert.ok(container.capacity>0);
  console.log('Swept back clearance and hollow bodies passed');
 }finally{holdAll.reverse().forEach(o=>o.delete());}
}

const base={...defaults,kind:'extrusion',id:'case',width:80,height:54,depth:38,x:0,y:0,z:0};
const lid={...base,id:'lid',depth:14,z:38};
const op={...spec,polygonMount:'auto',id:'joint',type:'offsetHinge',autoEmbed:true,autoRelief:true,cover:true};
const history=[base,lid,{id:'joint',kind:'cadop',name:'ヒンジ接合',spec:op,...runOperation([base,lid],op)}];
const saved=runOperation(history,{type:'replay',before:history,start:2,forceFull:true}).features.at(-1);
assert.equal(saved.spec.coverAutoFit,false);
assert.deepEqual(saved.analysis.offsetHinge,history.at(-1).analysis.offsetHinge);
console.log('Replay of automatic depth and machining passed');
