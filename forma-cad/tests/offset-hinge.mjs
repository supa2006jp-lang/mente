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
 const {testRetention,...options}=settings;
 const {items,info}=makeOffsetHinge(bodies,{target:'left',other:'right',bodyMode:'keep',...options});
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
  if(settings.printPose!==false){
   assert.ok(info.aligned);
   const boxes=items.map(o=>o.shape.boundingBox);
   assert.ok(boxes.every(box=>Math.abs(box.bounds[0][2])<.005),'both parts touch print bed');
   boxes.forEach(box=>box.delete());
   if(info.foundation==='side'){
    assert.ok(Math.abs(info.axis[2])>.99999);assert.equal(info.printAngle,0);
    assert.equal(info.axisShift,0);
    assert.ok(Math.abs(info.pivot[2]-info.totalLength/2)<1e-5);
    const [x,y]=info.pivot;
    const pin=R.makeCylinder(.55,.15,[x,y,0]);
    const socket=R.makeCylinder(3.1,.15,[x,y,0]);
    const pinLayer=a.intersect(pin),socketLayer=b.intersect(socket);
    try{
     assert.ok(R.measureVolume(pinLayer)>.12,'pin reaches the bed');
     assert.ok(R.measureVolume(socketLayer)>.4,'sleeve reaches the bed');
    }finally{[pin,socket,pinLayer,socketLayer].forEach(o=>o.delete());}
    if(settings.extensionMode==='symmetric'){
     assert.equal(info.extensionMode,'symmetric');
     assert.ok(Math.abs(info.totalLength-info.length-2*info.extension)<1e-5);
     const probe=R.makeCylinder(info.thickness/2,.15,[x,y,info.totalLength-.15]);
     for(const shape of [a,b]){
      const tip=shape.intersect(probe);
      assert.ok(R.measureVolume(tip)>.4,'opposite end of both pin and sleeve');
      tip.delete();
     }
     probe.delete();
    }
   }
  }
  for(let angle=0;angle<=180;angle+=step){
   const turn=angle-info.printAngle;
   const rotated=turn?b.clone().rotate(turn,info.pivot,info.axis):b.clone();
   const contact=a.intersect(rotated);
   try{
    assert.ok(Math.abs(R.measureVolume(contact))<1e-6,name+' collision '+angle);
    const gap=R.measureDistanceBetween(a,rotated);
    assert.ok(gap>=info.clearance-.002,name+' gap '+angle+'° '+gap);
    if(testRetention&&angle%90===0){
     // Moving the lid axially must hit a stop in either direction.
     for(const sign of [-1,1]){
      const shift=info.axis.map(x=>x*sign*1.5);
      const moved=rotated.clone().translate(shift),blocked=a.intersect(moved);
      try{assert.ok(R.measureVolume(blocked)>.01,name+' axial retention '+sign+' at '+angle+'°');}
      finally{moved.delete();blocked.delete();}
     }
    }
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
assert.equal(basic.extensionMode,'single');
const both=testPair('symmetric circular',boxPair(),{extensionMode:'symmetric'},10);
assert.equal(both.totalLength,32);assert.equal(both.extension,basic.extension);
rejectPair(boxPair(),{extensionMode:'bad'},/延ばし方/);
testPair('symmetric polygon',boxPair(),{extensionMode:'symmetric',profile:'polygon',sides:6,bedEnd:'positive'},15);
rejectPair(boxPair().map(b=>b.scale(.3,[0,0,0])),{extensionMode:'symmetric',length:9.1},/対称/);
assert.ok(basic.aligned&&basic.thickness<6.5&&basic.projection<7&&basic.recess===0);
assert.equal(basic.foundation,'side');assert.equal(basic.printAngle,0);
assert.ok(Math.abs(basic.extension-7)<.001);
const uncut=testPair('no cuts',boxPair(),{recess:false},15);
assert.ok(uncut.recess===0&&uncut.projection-basic.projection>=1);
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
assert.ok(Math.abs(hollow.capacity-36*26*8)<1e-5);
assert.equal(hollow.thickness,basic.thickness);assert.equal(hollow.projection,basic.projection);
const flat=testPair('flat interior 2.5 mm',thick(),{bodyMode:'container',recess:false,bodyWall:2.5});
assert.ok(Math.abs(flat.capacity-35*25*7)<1e-5);
const hex=testPair('shared storage under polygon hinge',thick(),{profile:'polygon',sides:6,bodyMode:'container',bodyWall:1.8},10);
assert.ok(hex.capacity>hollow.capacity);
const disksOpen=testPair('cylindrical container',disks(),{bodyMode:'container',bodyWall:1.7,azimuth:45,printPose:true});
const twinDisks=testPair('symmetric circular container',disks(),{bodyMode:'container',bodyWall:1.7,azimuth:45,printPose:true,extensionMode:'symmetric'});
assert.ok(Math.abs(twinDisks.capacity-disksOpen.capacity)<1e-5);
assert.ok(Math.abs(disksOpen.capacity-Math.PI*18.3**2*5.6)<1e-4);
assert.equal(disksOpen.printAngle,0);
const tube=z=>{const stock=R.makeCylinder(20,9,[0,0,z]),bore=R.makeCylinder(19,11,[0,0,z-1]);
 try{return stock.cut(bore);}finally{stock.delete();bore.delete();}};
const tubes=[tube(0),tube(9)];
const onTubes=makeOffsetHinge(new Map([['a',tubes[0]],['b',tubes[1]]]),{target:'a',other:'b',bodyMode:'keep',length:22,printPose:false});
const lumen=R.makeCylinder(18.999,22,[0,0,-1]);
try{
 assert.equal(onTubes.info.foundation,'side');
 for(const item of onTubes.items){
  const intrudes=item.shape.intersect(lumen);
  try{assert.ok(Math.abs(R.measureVolume(intrudes))<1e-5,'preserve existing tube interior');}
  finally{intrudes.delete();}
 }
}finally{lumen.delete();tubes.forEach(o=>o.delete());onTubes.items.forEach(o=>o.shape.delete());}
// A hexagonal case with a shallow lid, mounted on the left flat. The
// exterior band turns along the two inclined faces up to their end points.
const hexCase=(z,h)=>R.draw([-16,-10]).lineTo([0,-20]).lineTo([16,-10])
 .lineTo([16,10]).lineTo([0,20]).lineTo([-16,10]).close().sketchOnPlane('XY',z).extrude(h);
const tall=()=>[hexCase(0,70),hexCase(70,13)];
const onEdge=testPair('sideways tall box',tall(),{bodyMode:'container',testRetention:true},10);
assert.equal(onEdge.foundation,'side');assert.ok(Math.abs(onEdge.totalLength-25)<1e-5);
const flipped=testPair('sideways at other end',tall(),{bodyMode:'container',bedEnd:'positive',position:-2});
assert.equal(flipped.bedEnd,'positive');assert.ok(Math.abs(flipped.totalLength-27)<1e-5);
assert.equal(testPair('near end',tall(),{bodyMode:'container',position:2}).bedEnd,'positive');
const mirrored=testPair('symmetric tall hex',tall(),{bodyMode:'container',extensionMode:'symmetric',testRetention:true},10);
assert.ok(Math.abs(mirrored.totalLength-32)<1e-5);
assert.ok(Math.abs(mirrored.capacity-onEdge.capacity)<1e-5);
const offCenter=testPair('symmetric at shifted position',tall(),{bodyMode:'container',extensionMode:'symmetric',position:-2});
assert.ok(Math.abs(offCenter.totalLength-28)<1e-5);
{
 const [a,b]=tall();
 const {items,info}=makeOffsetHinge(new Map([['a',a],['b',b]]),{target:'a',other:'b',extensionMode:'symmetric',printPose:false});
 try{
  assert.ok(Math.abs(info.pivot[2]-70.175)<.001&&Math.abs(info.pivot[0])<1e-5);
  for(const {shape} of items){
   const mirror=shape.clone().mirror('YZ'),extra=shape.cut(mirror);
   try{assert.ok(Math.abs(R.measureVolume(extra))<1e-5,'both hinge halves mirror exactly');}
   finally{mirror.delete();extra.delete();}
  }
 }finally{[a,b,...items.map(i=>i.shape)].forEach(o=>o.delete());}
}
{
 const [a,b]=tall();
 const {items,info}=makeOffsetHinge(new Map([['a',a],['b',b]]),{target:'a',other:'b',printPose:false});
 const lower=R.makeBox([-18,20.1,0],[18,27,60]);
 const strip=R.makeBox([15.6,20.01,65],[15.9,27,75]);
 const oldColumn=items[0].shape.intersect(lower),end=items[0].shape.intersect(strip);
 try{
  assert.ok(Math.abs(info.pivot[2]-70.175)<.001,'axis at the split');
  assert.ok(Math.abs(R.measureVolume(oldColumn))<1e-6,'no leg down the tall wall');
  assert.ok(R.measureVolume(end)>1,'extension follows the hinge axis');
 }finally{[a,b,lower,strip,oldColumn,end,...items.map(i=>i.shape)].forEach(o=>o.delete());}
}
// Explicit flat layout and old features still use the previous reference.
const band=testPair('hex case with side returns',[hexCase(0,16),hexCase(16,7)],{bodyMode:'container',azimuth:90,mount:'flat'},10);
const automatic=testPair('hex automatic flat',[hexCase(0,16),hexCase(16,7)],{bodyMode:'container',mount:'flat'});
assert.deepEqual(automatic.sideReturns,[true,true]);
assert.equal(band.printAngle,180);assert.equal(band.length,18);
assert.deepEqual(band.sideReturns,[true,true]);assert.equal(band.axisShift,-4.5);
assert.ok(band.footHeights.every(h=>h>6));
const swapped=testPair('reversed unequal lid',[hexCase(16,7),hexCase(0,16)],{bodyMode:'container',azimuth:-90,offset:1.5,printPose:false,mount:'flat'},15);
assert.equal(swapped.axisShift,4.5);assert.ok(Math.abs(swapped.capacity-band.capacity)<.001);
assert.ok(Math.abs(swapped.footWidth-band.footWidth-1.5)<1e-6);
const sample=()=>[R.makeBox([-18,-13,0],[18,13,16]),R.makeBox([-18,-13,16],[18,13,23])];
const arranged=testPair('unequal box at Z=0',sample(),{bodyMode:'container',length:18,mount:'flat'},10);
assert.equal(arranged.printAngle,180);
assert.ok(Math.abs(arranged.capacity-32*22*19)<1e-5);
assert.ok(Math.abs(arranged.pivot[2]-11.675)<.001);
// Measure the actual footprint at both backs and inside the two side
// returns. The arms must reach the bed and the cavity must remain empty.
{
 const pair=[hexCase(0,16),hexCase(16,7)];
 const {items}=makeOffsetHinge(new Map([['a',pair[0]],['b',pair[1]]]),{target:'a',other:'b',azimuth:90,printPose:false,mount:'flat'});
 try{
  for(const [i,item] of items.entries()){
   const solid=item.shape,at=i?23.35-.2:0;
   for(const [x,y] of [[-16.7,0],[-8.7,-15],[-8.7,15]]){
    const probe=R.makeBox([x-.1,y-.1,at],[x+.1,y+.1,at+.2]),cut=solid.intersect(probe);
    try{assert.ok(Math.abs(R.measureVolume(cut)-.008)<1e-6,'full strip on the reference face');}
    finally{cut.delete();probe.delete();}
   }
   const cavity=R.makeBox([-13.98,-7,2.1],[-12,7,21.2]),cut=solid.intersect(cavity);
   try{assert.ok(Math.abs(R.measureVolume(cut))<1e-6,'no support material in storage');}
   finally{cavity.delete();cut.delete();}
  }
 }finally{pair.forEach(b=>b.delete());items.forEach(o=>o.shape.delete());}
}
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
 const result=makeOffsetHinge(bodies,{target:'0',other:'1',bodyWall:w,printPose:false});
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
for(const [mode,extension] of [['keep'],['container'],['container','symmetric']]){
 const spec={...baseSpec,bodyMode:mode,bodyWall:2};
 if(extension)spec.extensionMode=extension;
 const initial=runOperation([ca,cb],spec);
 if(mode==='keep'){delete spec.bodyMode;delete spec.bodyWall;}
 const history=[ca,cb,{kind:'cadop',id:spec.id,name:'hinge',spec,...initial}];
 const replay=runOperation(history,{type:'replay',before:history,start:2,forceFull:true});
 const saved=replay.features.at(-1);
 assert.equal(saved.analysis.offsetHinge.bodyMode,mode);
 assert.equal(saved.analysis.offsetHinge.extensionMode,extension??'single');
 assert.equal(saved.analysis.offsetHinge.totalLength,initial.analysis.offsetHinge.totalLength);
 assert.deepEqual(saved.analysis.offsetHinge.capacity,initial.analysis.offsetHinge.capacity);
}
// A forced rebuild of an old, closed design must not silently move the
// lid into print position or change the reference faces of later steps.
{
 const spec={...baseSpec,bodyMode:'container',bodyWall:2};
 const initial=runOperation([ca,cb],{...spec,legacyHinge:true,printPose:false});
 delete initial.analysis.offsetHinge.foundation;
 const history=[ca,cb,{kind:'cadop',id:spec.id,name:'old hinge',spec,...initial}];
 const saved=runOperation(history,{type:'replay',before:history,start:2,forceFull:true}).features.at(-1);
 assert.equal(saved.analysis.offsetHinge.foundation,'legacy');
 assert.deepEqual(saved.analysis.offsetHinge.pivot,initial.analysis.offsetHinge.pivot);
 assert.equal(saved.analysis.offsetHinge.capacity,initial.analysis.offsetHinge.capacity);
 assert.equal(saved.spec.printPose,false);
}
console.log('offset hinge geometry OK');
