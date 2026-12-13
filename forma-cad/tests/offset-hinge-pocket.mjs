import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {makeOffsetHinge} from '../src/offset-hinge.js';
import {hingeDimensions,hingeSizes} from '../src/offset-hinge-section.js';
import {defaults} from '../src/geometry.js';
import {runOperation} from '../src/kernel.js';

R.setOC(await init({wasmBinary:await readFile(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url))}));
const settings={target:'base',other:'lid',reinforce:true,roundEdges:true,...hingeSizes.large};
const box=()=>[R.makeBox([-56,-27,0],[56,27,38]),R.makeBox([-56,-27,38],[56,27,52])];
const poly=(h,z)=>R.draw([-32,-20]).lineTo([0,-40]).lineTo([32,-20]).lineTo([32,20])
 .lineTo([0,40]).lineTo([-32,20]).close().sketchOnPlane('XY',z).extrude(h);
function build(parts,spec,check){
 const original=parts.map(p=>R.measureVolume(p));
 let result;
 try{
  result=makeOffsetHinge(new Map([['base',parts[0]],['lid',parts[1]]]),{...settings,...spec});
  assert.deepEqual(original,parts.map(p=>R.measureVolume(p)));
  assert.deepEqual(result.items.map(o=>o.id),['base','lid']);
  const h=result.info,[a,b]=result.items.map(o=>o.shape);
  if(spec.printPose!==false)assert.ok(h.onBed);
  for(const part of [a,b]){
   const solids=part.solids;assert.equal(solids.length,1);solids.forEach(s=>s.delete());
  }
  if(spec.embedPercent){
   assert.equal(h.embedding.percent,spec.embedPercent);
   assert.ok(h.embedding.depth>0);
   assert.ok(Math.abs(h.projection+h.embedding.travel-h.embedding.originalProjection)<1e-6);
   assert.ok(h.poseGap>.19);
   if(!spec.latch&&!spec.cover)for(const angle of h.detent?.angles??[0,5,15,30,45,60,90,120,145,160,175,180]){
    const posed=b.clone().rotate(angle-h.printAngle,h.pivot,h.axis);
    try{assert.ok(R.measureDistanceBetween(a,posed)>.19,'clearance at '+angle);}
    finally{posed.delete();}
   }
  }
  check?.(a,b,h);
  return h;
 }finally{result?.items.forEach(o=>o.shape.delete());parts.forEach(p=>p.delete());}
}

for(const value of [-1,50.1,Infinity,'25',NaN])assert.throws(()=>hingeDimensions({embedPercent:value}),/埋め込み/);
const normal=build(box(),{}),zero=build(box(),{embedPercent:0});
assert.deepEqual(zero,normal);
assert.equal(normal.embedding,undefined);
const mid=build(box(),{embedPercent:25});
const deep=build(box(),{embedPercent:50,printPose:false},(a,b,h)=>{
 // Probe both walls just below and above the split. The original wall
 // was 2 mm. The inset leaves the same solid thickness around the seat,
 // then opens into the single common cavity.
 const [x,y,z]=h.pivot,r=h.outerDiameter/2+h.clearance+.025;
 for(const [body,sign] of [[a,-1],[b,1]]){
  const height=z+sign*(h.clearance/2+.25);
  const sample=offset=>{
   const block=R.makeBox([x+10,y-r+offset,height],[x+11,y-r+offset+.1,height+.1]);
   const common=body.intersect(block);
   try{return R.measureVolume(common);}
   finally{common.delete();block.delete();}
  };
  assert.ok(sample(-1.98)>.0099&&sample(-.12)>.0099);
  assert.ok(Math.abs(sample(-2.25))<1e-7);
 }
});
assert.ok(normal.capacity>mid.capacity&&mid.capacity>deep.capacity);
for(const h of [mid,deep]){
 assert.equal(h.outerDiameter,normal.outerDiameter);
 assert.equal(h.pinDiameter,normal.pinDiameter);
 assert.ok(Math.abs(normal.projection-h.projection-normal.outerDiameter*h.embedding.percent/100)<1e-6);
}
build([poly(70,0),poly(13,70)],{embedPercent:37.5,hingeCount:2,hingeDetent:true,bedEnd:'positive'});
build([poly(70,0),poly(13,70)],{embedPercent:50,latch:true,lidGuide:true,latchMode:'symmetric'});
build([R.makeCylinder(25,36),R.makeCylinder(25,12,[0,0,36])],{embedPercent:50});
build(box(),{embedPercent:50,extensionMode:'symmetric',profile:'polygon',sides:6});
build(box(),{embedPercent:50,mount:'flat',hingeCount:2});
build(box(),{embedPercent:25,cover:true});
build(box(),{embedPercent:50,bodyMode:'keep',...hingeSizes.compact});
build([R.makeCylinder(18,8,[-18,0,0]),R.makeCylinder(24,8,[24,0,0])],
 {embedPercent:25,bodyMode:'keep',mount:'flat',...hingeSizes.compact});
const tube=z=>{
 const stock=R.makeCylinder(20,10,[0,0,z]),hole=R.makeCylinder(19,12,[0,0,z-1]);
 try{return stock.cut(hole);}finally{stock.delete();hole.delete();}
};
assert.throws(()=>build([tube(0),tube(10)],{embedPercent:50,bodyMode:'keep'}),/貫通/);
assert.throws(()=>build([R.makeBox([-40,0,0],[40,9,25]),R.makeBox([-40,0,25],[40,9,40])],{embedPercent:50}),/埋め込み/);
const base={...defaults,kind:'extrusion',id:'base',width:86,height:40,depth:32,x:0,y:0,z:0};
const lid={...base,id:'lid',depth:12,z:32};
const spec={...settings,id:'joint',type:'offsetHinge',embedPercent:37.5,openAngle:90};
const history=[base,lid,{id:'joint',kind:'cadop',name:'ヒンジ接合',spec,...runOperation([base,lid],spec)}];
const saved=runOperation(history,{type:'replay',before:history,start:2,forceFull:true}).features.at(-1);
assert.deepEqual(saved.analysis.offsetHinge,history.at(-1).analysis.offsetHinge);
console.log('Recessed hinge wall, swing, detent, cover and replay checks passed');
