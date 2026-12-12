import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {makeOffsetHinge} from '../src/offset-hinge.js';
import {hingeDimensions} from '../src/offset-hinge-section.js';

R.setOC(await init({wasmBinary:await readFile(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url))}));
const boxPair=()=>[R.makeBox([-22,-16,0],[0,16,4]),R.makeBox([0,-16,0],[22,16,4])];
function testPair(name,pair,settings={},step=45){
 const bodies=new Map([['left',pair[0]],['right',pair[1]]]);
 const before=pair.map(x=>R.measureVolume(x));
 const {items,info}=makeOffsetHinge(bodies,{target:'left',other:'right',...settings});
 try{
  assert.deepEqual(items.map(x=>x.id),['left','right']);
  const [a,b]=items.map(x=>x.shape);
  for(const [i,shape] of [a,b].entries()){
   const solids=shape.solids;
   assert.equal(solids.length,1);solids.forEach(x=>x.delete());
   assert.ok(R.measureVolume(shape)>before[i]);
   assert.ok(Math.abs(R.measureVolume(pair[i])-before[i])<1e-5);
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
 try{assert.throws(()=>makeOffsetHinge(new Map([['a',pair[0]],['b',pair[1]]]),{target:'a',other:'b',...settings}),reason);}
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
console.log('offset hinge geometry OK');
