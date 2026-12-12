import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {makeOffsetHinge} from '../src/offset-hinge.js';
import {hingeDimensions} from '../src/offset-hinge-section.js';
import {defaults} from '../src/geometry.js';
import {runOperation} from '../src/kernel.js';

R.setOC(await init({wasmBinary:await readFile(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url))}));
const boxPair=()=>[R.makeBox([-22,-16,0],[0,16,4]),R.makeBox([0,-16,0],[22,16,4])];
function testPair(name,pair,settings={},step=45){
 const bodies=new Map([['left',pair[0]],['right',pair[1]]]);
 const before=pair.map(x=>R.measureVolume(x));
 const {items,info}=makeOffsetHinge(bodies,{target:'left',other:'right',bodyMode:'keep',...settings});
 try{
  assert.deepEqual(items.map(x=>x.id),['left','right']);
  const [a,b]=items.map(x=>x.shape);
  for(const [i,shape] of [a,b].entries()){
   const solids=shape.solids;
   assert.equal(solids.length,1);solids.forEach(x=>x.delete());
   if(info.bodyMode==='keep')assert.ok(R.measureVolume(shape)>before[i]);
   assert.ok(Math.abs(R.measureVolume(pair[i])-before[i])<1e-5);
  }
  if(info.bodyMode==='container'){
   assert.ok(info.capacity>0);
   assert.ok(R.measureVolume(a)+R.measureVolume(b)+info.capacity>before[0]+before[1]);
  }
  if(settings.printPose){
   assert.ok(info.aligned);
   const boxes=items.map(o=>o.shape.boundingBox);
   assert.ok(Math.abs(Math.min(...boxes.map(box=>box.bounds[0][2])))<.005);
   boxes.forEach(box=>box.delete());
  }
  for(let angle=0;angle<=180;angle+=step){
   const rotated=angle?b.clone().rotate(angle,info.pivot,info.axis):b.clone();
   const contact=a.intersect(rotated);
   try{
    assert.ok(Math.abs(R.measureVolume(contact))<1e-6,name+' collision '+angle);
    const gap=R.measureDistanceBetween(a,rotated);
    assert.ok(gap>=info.clearance-.002,name+' gap '+angle+'° '+gap);
   }finally{rotated.delete();contact.delete();}
  }
  console.log(name,info.contact,info.thickness.toFixed(2),info.projection.toFixed(2));
  return info;
 }finally{items.forEach(o=>o.shape.delete());pair.forEach(o=>o.delete());}
}
function rejectPair(pair,settings,reason){
 try{assert.throws(()=>makeOffsetHinge(new Map([['a',pair[0]],['b',pair[1]]]),{target:'a',other:'b',bodyMode:'keep',...settings}),reason);}
 finally{pair.forEach(shape=>shape.delete());}
}
const basic=testPair('round',boxPair(),{},10);
assert.ok(basic.aligned&&basic.thickness<5.4&&basic.projection<5.7&&basic.recess>1);
const uncut=testPair('no cuts',boxPair(),{recess:false},15);
assert.ok(uncut.recess===0&&Math.abs(uncut.projection-basic.projection-basic.recess)<1e-6);
assert.equal(testPair('thin stock',boxPair().map(b=>b.scale(.3,[0,0,0])),{length:9.1}).recess,0);
for(const sides of [4,6,8,10,12])testPair('polygon '+sides,boxPair(),{profile:'polygon',sides,position:1,length:14},sides===6?10:90);
const extra=testPair('offset',boxPair(),{offset:1.5,position:-3});
assert.ok(Math.abs(extra.projection-basic.projection-1.5)<1e-6);
testPair('oblique',boxPair().map(o=>o.rotate(29,[0,0,0],[0,0,1]).translate([50,30,5])),{azimuth:180,printPose:true});
const disks=()=>[R.makeCylinder(20,5),R.makeCylinder(20,4,[0,0,5])];
testPair('flat ends of cylinders',disks(),{azimuth:30,printPose:true});
const cylinders=()=>[R.makeCylinder(18,6,[-18,0,0]),R.makeCylinder(24,6,[24,0,0])];
assert.equal(testPair('tangent cylinders',cylinders()).contact,'tangent');
testPair('cylinder and panel',[R.makeCylinder(18,6,[-18,0,0]),R.makeBox([0,-25,0],[20,25,6])]);
testPair('panel and cylinder',[R.makeBox([-20,-25,0],[0,25,6]),R.makeCylinder(18,6,[18,0,0])],{profile:'polygon',length:12});
rejectPair(boxPair(),{other:'a'},/別々/);
rejectPair(boxPair(),{length:3},/長さ/);
rejectPair(boxPair(),{position:14},/配置/);
rejectPair(boxPair(),{wall:.4},/肉厚/);
rejectPair(boxPair(),{profile:'polygon',sides:5},/辺数/);
rejectPair(boxPair().map((o,i)=>i?o.translate([.01,0,0]):o),{},/接触/);
rejectPair(cylinders().map((o,i)=>i?o.translate([-.1,0,0]):o),{},/接触/);
assert.throws(()=>hingeDimensions({pinDiameter:2.2,clearance:.6}),/抜け/);
const thick=()=>[R.makeBox([-20,-15,0],[0,15,12]),R.makeBox([0,-15,0],[20,15,12])];
const hollow=testPair('shared container 2 mm',thick(),{bodyMode:'container'},10);
assert.equal(hollow.bodyWall,2);
assert.ok(hollow.capacity>7400&&hollow.capacity<=36*26*8);
assert.equal(hollow.thickness,basic.thickness);assert.equal(hollow.projection,basic.projection);
const flat=testPair('flat interior 2.5 mm',thick(),{bodyMode:'container',recess:false,bodyWall:2.5});
assert.ok(Math.abs(flat.capacity-35*25*7)<1e-5);
const hex=testPair('shared storage under polygon hinge',thick(),{profile:'polygon',sides:6,bodyMode:'container',bodyWall:1.8},10);
assert.ok(hex.capacity>hollow.capacity);
const disksOpen=testPair('cylindrical container',disks(),{bodyMode:'container',bodyWall:1.7,azimuth:45,printPose:true});
assert.ok(Math.abs(disksOpen.capacity-Math.PI*18.3**2*5.6)<1e-4);
rejectPair(cylinders(),{bodyMode:'container'},/円柱/);
const hexagon=x=>R.draw([x-12,-7]).lineTo([x,-14]).lineTo([x+12,-7]).lineTo([x+12,7])
 .lineTo([x,14]).lineTo([x-12,7]).close().sketchOnPlane('XY').extrude(11);
const polygon=testPair('polygon bodies',[hexagon(-12),hexagon(12)],{bodyMode:'container',bodyWall:2,length:11});
assert.ok(polygon.capacity>4000&&polygon.capacity<6000);
testPair('flat lid',[R.makeBox([-20,-15,0],[0,15,12]),R.makeBox([0,-15,0],[2,15,12])],{bodyMode:'container'});
testPair('unequal contact',[R.makeBox([-20,-15,0],[0,15,12]),R.makeBox([0,-11,0],[14,13,12])],{bodyMode:'container'});
rejectPair(boxPair(),{bodyMode:'container'},/開口が残りません/);
rejectPair(thick(),{bodyMode:'container',bodyWall:0},/壁厚/);
rejectPair(thick(),{bodyMode:'other'},/本体の加工/);
// Prove that a long object can cross the split. Two sealed voids of the
// correct total volume would still fail this test. Measure actual floor and
// outer wall material on both halves as well as the opening.
for(const w of [1.2,2,2.5]){
 const bodies=new Map(thick().map((o,i)=>[String(i),o]));
 const result=makeOffsetHinge(bodies,{target:'0',other:'1',bodyWall:w});
 const {clearance,capacity}=result.info;
 const probe=R.makeBox([-17,-10,3],[17,10,7]);
 try{
  assert.equal(result.info.bodyMode,'container');
  assert.ok(capacity>0);
  for(const [i,{shape}] of result.items.entries()){
   const surfaces=Array.from(R.iterTopo(shape.wrapped,'shell'),item=>R.cast(item));
   const inside=shape.intersect(probe);
   const x=i?10+clearance:-10;
   const floor=R.makeBox([x-1,-1,-1],[x+1,1,5]);
   const outside=R.makeBox([x-1,10,4],[x+1,16,6]);
   const bottom=shape.intersect(floor),wall=shape.intersect(outside);
   try{
    assert.equal(surfaces.length,1,'no sealed cavity');
    assert.ok(Math.abs(R.measureVolume(inside))<.0001,'no central partition');
    assert.ok(Math.abs(R.measureVolume(bottom)-4*w)<.0001);
    assert.ok(Math.abs(R.measureVolume(wall)-4*w)<.0001);
   }finally{[...surfaces,inside,floor,outside,bottom,wall].forEach(o=>o.delete());}
  }
 }finally{probe.delete();bodies.forEach(o=>o.delete());result.items.forEach(o=>o.shape.delete());}
}
const ca={...defaults,id:'a',kind:'extrusion',name:'left',depth:12,width:20,height:30,x:-10},cb={...ca,id:'b',name:'right',x:10};
const baseSpec={type:'offsetHinge',id:'hinge',target:'a',other:'b'};
for(const mode of ['keep','container']){
 const spec={...baseSpec,bodyMode:mode,bodyWall:2};
 const initial=runOperation([ca,cb],spec);
 if(mode==='keep'){delete spec.bodyMode;delete spec.bodyWall;}
 const history=[ca,cb,{kind:'cadop',id:spec.id,name:'hinge',spec,...initial}];
 const replay=runOperation(history,{type:'replay',before:history,start:2,forceFull:true});
 const saved=replay.features.at(-1);
 assert.equal(saved.analysis.offsetHinge.bodyMode,mode);
 assert.deepEqual(saved.analysis.offsetHinge.capacity,initial.analysis.offsetHinge.capacity);
}
console.log('offset hinge geometry OK');
