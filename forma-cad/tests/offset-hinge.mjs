import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {makeOffsetHinge} from '../src/offset-hinge.js';
import {hingeDimensions,hingeSizes,legacyHingeSize} from '../src/offset-hinge-section.js';
import {measureHingePrint,rankHingePrint} from '../src/offset-hinge-print.js';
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
    const socket=R.makeCylinder(info.pinDiameter/2+1.8,.15,[x,y,0]);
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
    const minGap=info.foundation==='side'?Math.min(info.clearance,info.axialClearance/Math.SQRT2):Math.min(info.clearance,info.axialClearance);
    assert.ok(gap>=minGap-.002,name+' gap '+angle+'° '+gap);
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
assert.equal(basic.overlap,.32);
assert.equal(basic.reinforced,false);
assert.equal(basic.latch,null);
assert.throws(()=>hingeDimensions({retention:'unavailable'}),/抜け止め/);
assert.throws(()=>hingeDimensions({latch:true,bodyMode:'keep'}),/入れ物/);
assert.throws(()=>hingeDimensions({latch:true,latchMode:'invalid'}),/ロックの配置/);
assert.throws(()=>hingeDimensions({latch:true,latchMode:'symmetric',latchWidth:4}),/爪の幅/);
assert.throws(()=>hingeDimensions({latch:true,latchArmThickness:.9}),/腕厚/);
assert.throws(()=>hingeDimensions({axialClearance:.15}),/軸方向/);
assert.throws(()=>hingeDimensions({reinforce:1}),/補強/);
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
const covered={...hingeSizes.large,bodyMode:'container',cover:true};
assert.equal(basic.cover,undefined);
assert.throws(()=>hingeDimensions({cover:true,bodyMode:'keep'}),/入れ物/);
rejectPair(sample(),{...covered,coverClearance:.4},/山の高さ/);
rejectPair(sample(),{...covered,coverBodyWall:3},/肉厚/);
rejectPair(sample(),{...covered,coverInsertion:6},/高さ/);
rejectPair(sample(),{...covered,openAngle:3},/被せ蓋.*干渉/);
rejectPair(tall(),{...covered,mount:'flat'},/横倒し/);
rejectPair([R.makeBox([-18,-13,0],[18,13,16]),R.makeBox([-17,-13,16],[17,13,23])],covered,/輪郭/);
{
 const [a,b]=sample();
 const {items,info}=makeOffsetHinge(new Map([['a',a],['b',b]]),{target:'a',other:'b',...covered,printPose:false});
 const [body,lid]=items.map(item=>item.shape);
 const at=(shape,y,z)=>{
  const box=R.makeBox([-.1,y-.01,z-.01],[.1,y+.01,z+.01]),hit=shape.intersect(box);
  try{return R.measureVolume(hit)>1e-5;}finally{box.delete();hit.delete();}
 };
 try{
  assert.equal(info.latch,null);assert.equal(info.bodyWall,4.2);
  assert.ok(Math.abs(info.cover.neckWall-1.55)<1e-6&&Math.abs(info.cover.retention-.15)<1e-6);
  assert.ok(info.poseGap>.2);
  // Like the regular snap-on lid, the bead and recess are halfway into
  // the lid. The hinge gap must not eat into the requested insertion.
  const y=-13+2.32,z=16+.35+2;
  assert.ok(at(body,y,z)&&!at(lid,y,z));
  assert.ok(!at(body,y,z+1)&&at(lid,y,z+1));
  assert.ok(at(body,-10,z+1.95)&&!at(body,-10,z+2.05));
  assert.ok(!at(body,0,16)&&!at(lid,0,16.35));
  assert.ok(at(body,0,2.35)&&!at(body,0,2.45));
  assert.ok(at(lid,0,21)&&!at(lid,0,20.9));
 }finally{[a,b,body,lid].forEach(o=>o.delete());}
}
for(const bedEnd of ['positive','negative'])for(const full of [true,false]){
 const pair=tall().map(body=>body.scale(2,[0,0,0]));
 const {items,info}=makeOffsetHinge(new Map([['a',pair[0]],['b',pair[1]]]),{target:'a',other:'b',...covered,coverSupportless:false,
  ...(full?{coverRidgeLayout:'all'}:{coverRidgeLayout:'face',coverRidgeDirection:-90}),
  extensionMode:'symmetric',bedEnd,reinforce:true,latch:bedEnd==='positive',latchMode:'symmetric',openAngle:bedEnd==='positive'?90:0});
 try{
  assert.ok(info.onBed&&info.cover&&info.poseGap>.2);
  assert.equal(!!info.latch,bedEnd==='positive');
  const meshes=items.map(i=>i.shape.mesh({tolerance:.04,angularTolerance:.15}));
  const report=measureHingePrint(meshes);
  assert.equal(report.parts[1].floating,0);
  // Without ribs a full bead retains the low edge. Flag this
  // extra island separately from the latch, on either bed orientation.
  assert.equal(report.parts[0].floating,Number(!!info.latch)+Number(full),'unsupported areas at '+bedEnd);
 }finally{items.forEach(i=>i.shape.delete());pair.forEach(o=>o.delete());}
}
testPair('circular snap-on lid',[R.makeCylinder(18,16),R.makeCylinder(18,7,[0,0,16])],{...covered,azimuth:35});
const flatCover=testPair('flat snap-on lid',[R.makeBox([-18,-13,0],[18,13,9]),R.makeBox([-18,-13,9],[18,13,18])],
 {...covered,mount:'flat',coverRidge:.45,coverClearance:.35});
assert.ok(Math.abs(flatCover.cover.retention-.1)<1e-6);
assert.equal(flatCover.cover.supportless,undefined);
for(const angle of [-1,181,NaN,Infinity,'45'])assert.throws(()=>hingeDimensions({openAngle:angle}),/ふたの角度/);
rejectPair(sample(),{...hingeSizes.large,bodyMode:'container',latch:true,openAngle:3},/干渉/);
// A saved opening must rotate the B-rep itself. Compare against an
// independent rotation of the auto pose, including the flat 180° pose.
for(const [mount,printPose,bedEnd,openAngle] of [
 ['side',true,'positive',72.5],['side',true,'negative',180],['side',false,'negative',90],
 ['flat',true,'nearest',65],['flat',true,'nearest',0],['flat',false,'nearest',120]
]){
 const [a,b]=sample(),inputs=new Map([['a',a],['b',b]]);
 const p={target:'a',other:'b',...hingeSizes.large,mount,printPose,bedEnd,bodyMode:'container',latch:true,reinforce:true};
 const original=makeOffsetHinge(inputs,p),made=makeOffsetHinge(inputs,{...p,openAngle});
 const {info,items}=made;
 const expected=original.items[1].shape.clone().rotate(openAngle-original.info.printAngle,info.pivot,info.axis);
 try{
  assert.equal(info.printAngle,openAngle);assert.equal(info.autoAngle,original.info.printAngle);
  assert.equal(info.onBed,printPose&&mount==='side');
  for(const [i,correct] of [original.items[0].shape,expected].entries()){
   const cut=correct.intersect(items[i].shape);
   try{assert.ok(Math.abs(R.measureVolume(cut)-R.measureVolume(correct))<1e-4,mount+' lid pose '+openAngle);}
   finally{cut.delete();}
  }
 }finally{[a,b,expected,...items.map(o=>o.shape),...original.items.map(o=>o.shape)].forEach(o=>o.delete());}
}
for(const [retention,overlap,extensionMode] of [['standard',.32,'single'],['firm',.48,'single'],['strong',.64,'symmetric']]){
 const spec={retention,extensionMode,reinforce:true,bodyMode:'container'};
 const info=testPair(retention+' reinforced',sample(),{...spec,testRetention:true},15);
 assert.ok(info.reinforced);assert.equal(info.overlap,overlap);
 assert.equal(info.clearance,.35);
 const [a,b]=sample(),{items}=makeOffsetHinge(new Map([['a',a],['b',b]]),{target:'a',other:'b',...spec});
 const [x,y]=info.pivot;
 // Measure the head itself and then the cylindrical journal. The pin
 // and bore running radii stay the same across all retention settings.
 for(const [i,z,r,inside] of [[0,.26,1.65+overlap,true],[0,2.8,1.3,true],[1,2.8,1.65,false]]){
  const probe=R.makeCylinder(2.6,.2,[x,y,z]),cut=items[i].shape.intersect(probe);
  const expected=Math.PI*.2*(inside?r*r:2.6**2-r*r);
  try{assert.ok(Math.abs(R.measureVolume(cut)-expected)<1e-4,retention+' pin section at '+z);}
  finally{probe.delete();cut.delete();}
 }
 [a,b,...items.map(o=>o.shape)].forEach(shape=>shape.delete());
}
// Check the journal, retaining foot and sleeve in actual cross sections.
// A larger shaft should not consume the print gap or the shared cavity.
for(const [extensionMode,retention,extra,diameter] of [['single','firm',.48,12.90],['symmetric','strong',.64,12.92]]){
 const [a,b]=sample(),inputs=new Map([['a',a],['b',b]]);
 const spec={target:'a',other:'b',extensionMode,retention,bodyMode:'container',reinforce:true,latch:true};
 const old=makeOffsetHinge(inputs,{...spec,...legacyHingeSize});
 const {items,info}=makeOffsetHinge(inputs,{...spec,...hingeSizes.large});
 const [x,y]=info.pivot;
 try{
  assert.equal(info.pinDiameter,5.2);assert.equal(old.info.pinDiameter,2.6);
  assert.ok(Math.abs(info.outerDiameter-diameter)<1e-5);
  assert.ok(Math.abs(info.capacity-old.info.capacity)<1e-4);
  assert.equal(info.clearance,.35);assert.equal(info.overlap,extra);
  assert.ok(Math.abs(info.latch.toothDepth-2.41)<1e-6);
  for(const [i,z,r,inside] of [[0,.26,2.95+extra,true],[0,4.2,2.6,true],[1,4.2,2.95,false]]){
   const probe=R.makeCylinder(4.5,.2,[x,y,z]),cut=items[i].shape.intersect(probe);
   const expected=Math.PI*.2*(inside?r*r:4.5**2-r*r);
   try{assert.ok(Math.abs(R.measureVolume(cut)-expected)<1e-4,'large hinge section at '+z);}
   finally{probe.delete();cut.delete();}
  }
  for(const angle of [0,10,45,90,135,180]){
   const turn=items[1].shape.clone().rotate(angle,info.pivot,info.axis);
   try{
    assert.equal(info.axialClearance,.3);
    assert.ok(Math.abs(R.measureDistanceBetween(items[0].shape,turn)-.30/Math.SQRT2)<.001,'seat at '+angle);
    // Both directions are limited by the two pin shoulders, including
    // the upper head of a one-sided hinge. Check at several lid angles.
    if(angle%90===0)for(const sign of [-1,1]){
     const shift=dz=>turn.clone().translate(info.axis.map(v=>v*sign*dz));
     const free=shift(.29),stop=shift(.31);
     const hit=items[0].shape.intersect(stop);
     try{
      assert.ok(R.measureDistanceBetween(items[0].shape,free)>.005,'free before stop');
      assert.ok(R.measureVolume(hit)>.001,'axial stop at '+angle+'° '+sign);
     }finally{free.delete();stop.delete();hit.delete();}
    }
   }
   finally{turn.delete();}
  }
 }finally{[a,b,...items.map(o=>o.shape),...old.items.map(o=>o.shape)].forEach(shape=>shape.delete());}
}
testPair('reinforced flat foot',sample(),{bodyMode:'container',mount:'flat',reinforce:true});
rejectPair([R.makeBox([-8,-7,0],[0,7,12]),R.makeBox([0,-7,0],[8,7,12])],{bodyMode:'container',latch:true},/ロック/);
for(const clearance of [.2,.65]){
 const [a,b]=sample();
 const {items,info}=makeOffsetHinge(new Map([['a',a],['b',b]]),{target:'a',other:'b',bodyMode:'container',latch:true,pinDiameter:3.5,clearance});
 try{
  const l=info.latch;
  assert.ok(Math.abs(l.reach-l.armThickness-l.toothDepth-clearance-.1)<1e-6,'nose clears the lid wall');
  assert.ok(Math.abs(l.overlap-1.96)<1e-6,'clearance does not change engagement');
  assert.ok(R.measureDistanceBetween(items[0].shape,items[1].shape)>Math.min(clearance,.30/Math.SQRT2)-.002);
 }finally{[a,b,...items.map(o=>o.shape)].forEach(o=>o.delete());}
}
for(const [pair,bedEnd,extensionMode,mount='side',reverse=false] of [
 [sample(),'positive','symmetric'],[tall(),'negative','single'],[disks(),'negative','symmetric'],
 [[hexCase(0,70),hexCase(70,13)],'nearest','single','flat'],
 [[hexCase(70,13),hexCase(0,70)],'nearest','single','flat',true]
]){
 const [a,b]=pair;
 const op={target:'a',other:'b',bodyMode:'container',retention:'firm',reinforce:true,bedEnd,extensionMode,mount,printPose:mount!=='flat'};
 const inputs=new Map([['a',a],['b',b]]),base=makeOffsetHinge(inputs,op);
 const {items,info}=makeOffsetHinge(inputs,{...op,latch:true});
 assert.equal(info.latch.mode,'single');assert.equal(info.latch.count,1);
 assert.equal(info.latch.mounting,'wall');
 assert.equal(info.latch.hookIndex,reverse?1:0);
 const [fixed,moving]=[items[info.latch.hookIndex].shape,items[1-info.latch.hookIndex].shape];
 const {point,outward,release}=info.latch;
 const clip=R.makeBox(point.map(x=>x-8),point.map(x=>x+8)),hook=fixed.intersect(clip);
 const lifted=hook.clone().translate(outward.map(n=>n*release));
 try{
  assert.equal(info.latch.tipLength,2.05);
  assert.equal(info.latch.armThickness,3.3);
  assert.equal(info.latch.flexThickness,1.8);
  if(mount==='side'){
   // Measure the inward tooth, the bare backing and the spring. The
   // previous extension along the tab must be absent in both orientations.
   assert.ok(Math.abs(info.latch.toothDepth-2.41)<1e-6);
   assert.ok(Math.abs(info.latch.overlap-1.96)<1e-6);
   assert.ok(Math.abs(release-2.31)<1e-6);
   const [x,y,z]=point,dir=-Math.sign(info.axis[2]);
   for(const [dx,dz,depth] of [[.25,0,5.71],[1.7,0,3.3],[-5.7,-5.8,1.8],[2.1,0,0]]){
    const cx=x+dir*dx,cz=z+dz;
    const probe=R.makeBox([cx-.03,y-5.95,cz-.1],[cx+.03,y+.1,cz+.1]);
    const cut=fixed.intersect(probe);
    try{assert.ok(Math.abs(R.measureVolume(cut)/(.06*.2)-depth)<1e-4,'latch section at '+dx);}
    finally{cut.delete();probe.delete();}
   }
  }
  assert.ok(Math.abs(info.capacity-base.info.capacity)<1e-4,'lock is outside the storage space');
  for(const [i,item] of items.entries()){
   const old=base.items[i].shape;
   assert.ok(R.measureVolume(item.shape)>R.measureVolume(old));
   if(mount==='side'){
    const added=item.shape.cut(old),bounds=added.boundingBox;
    try{
     const [lo,hi]=bounds.bounds;
     assert.ok(lo[2]>1,'single latch stays off the bed');
     assert.ok(hi[2]-lo[2]<(i===0?15.2:3.8),'only the spring and local keeper remain');
    }finally{bounds.delete();added.delete();}
   }
  }
  assert.ok(R.measureDistanceBetween(fixed,moving)>info.minGap-.002,'no welding at rest');
  let catches=false;
  for(const angle of [1,1.5,2,2.5,3,4,5,8,12,20,45,90,180]){
   const turn=moving.clone().rotate(reverse?-angle:angle,info.pivot,info.axis);
   const held=hook.intersect(turn),released=lifted.intersect(turn);
   try{
    if(angle<12&&R.measureVolume(held)>.01)catches=true;
    assert.ok(Math.abs(R.measureVolume(released))<1e-5,'release clears catch at '+angle);
    if(angle>=20)assert.ok(R.measureDistanceBetween(fixed,turn)>info.minGap-.002,'free swing at '+angle);
   }finally{[turn,held,released].forEach(o=>o.delete());}
  }
  assert.ok(catches,'the rigid hook must actually retain the lid');
 }finally{[a,b,clip,hook,lifted,...items.map(o=>o.shape),...base.items.map(o=>o.shape)].forEach(o=>o.delete());}
}
// The whole central span must have a continuous tooth and keeper. A
// common bar connecting two separate teeth would fail the volume probes.
const wideLock={bodyMode:'container',latch:true,latchMode:'symmetric'};
rejectPair(sample(),{...wideLock,latchWidth:15},/爪の幅/);
rejectPair([R.makeBox([-15,-13,0],[15,13,16]),R.makeBox([-15,-13,16],[15,13,23])],wideLock,/幅32/);
for(const [make,extensionMode,bedEnd,latchWidth,width] of [
 [sample,'single','positive',9,36],[tall,'single','negative',0,32],[disks,'symmetric','negative',0,40]
]){
 const [a,b]=make(),spec={target:'a',other:'b',...wideLock,extensionMode,bedEnd,latchWidth};
 const {items,info}=makeOffsetHinge(new Map([['a',a],['b',b]]),spec);
 const [fixed,moving]=items.map(item=>item.shape),l=info.latch;
 try{
  assert.equal(info.extensionMode,extensionMode);assert.equal(l.count,1);
  assert.equal(l.mounting,'wall');
  assert.equal(l.spring,make===disks?'transverse':'central');
  assert.ok(Math.abs(l.keeperWidth-l.width-2*info.axialClearance-.1)<1e-6);
  assert.equal(l.mode,'symmetric');assert.deepEqual(l.points,[l.point]);
  assert.ok(Math.abs(l.point[2]-width/2)<.001);
  assert.equal(l.width,latchWidth||width-26);
  assert.ok(R.measureDistanceBetween(fixed,moving)>.30/Math.SQRT2-.002);
  // Measure the added material, not the bounding box of the whole case.
  // Neither the spring nor the keeper may acquire extensions to the bed.
  const plain=makeOffsetHinge(new Map([['a',a],['b',b]]),{...spec,latch:false});
  try{
   assert.ok(Math.abs(plain.info.capacity-info.capacity)<1e-5);
   for(const [i,part] of [fixed,moving].entries()){
    const extra=part.cut(plain.items[i].shape),box=extra.boundingBox;
    try{
     const [lo,hi]=box.bounds;
     assert.ok(lo[2]>1&&hi[2]<width-1,'both side edges remain clear');
     const span=hi[2]-lo[2];
     if(i===1||l.spring==='central')assert.ok(Math.abs(span-(i?l.keeperWidth:l.width))<.001,'no skirt past the working width');
    }finally{box.delete();extra.delete();}
   }
  }finally{plain.items.forEach(o=>o.shape.delete());}
  const [cx,cy,cz]=l.point,dir=-Math.sign(info.axis[2]);
  const length=l.width-.1;
  for(const [part,dx,offset] of [[fixed,.25,-5.45],[fixed,1.7,-2],[moving,-2.5,-4.1]]){
   const x=cx+dir*dx,y=cy+offset;
   const probe=R.makeBox([x-.04,y-.04,cz-length/2],[x+.04,y+.04,cz+length/2]);
   const strip=part.intersect(probe);
   try{assert.ok(Math.abs(R.measureVolume(strip)-.08*.08*length)<.00001,'continuous through centre');}
   finally{strip.delete();probe.delete();}
  }
  const volumes=[];
  for(const dz of [-l.width/2+.6,0,l.width/2-.6]){
   const x=cx,y=cy,z=cz+dz;
   const clip=R.makeBox([x-7,y-l.reach,z-.5],[x+7,y+.1,z+.5]);
   const hook=fixed.intersect(clip),keeper=moving.intersect(clip);
   const lifted=hook.clone().translate(l.outward.map(n=>n*l.release));
   try{
    volumes.push([R.measureVolume(hook),R.measureVolume(keeper)]);
    let held=false;
    for(const angle of [1,2,3,4,5,6,8,10]){
     const turn=moving.clone().rotate(angle,info.pivot,info.axis);
     const hit=hook.intersect(turn),free=lifted.intersect(turn);
     try{
      if(R.measureVolume(hit)>.01)held=true;
      assert.ok(Math.abs(R.measureVolume(free))<1e-5,'lifted tooth clears keeper');
     }finally{turn.delete();hit.delete();free.delete();}
    }
    assert.ok(held,'full width of the tooth retains the lid');
   }finally{[lifted,hook,keeper,clip].forEach(o=>o.delete());}
  }
  for(const i of [0,1])assert.ok(volumes[0][i]>.5&&Math.abs(volumes[0][i]-volumes[2][i])<.0001,'mirrored latch sections');
 }finally{[a,b,fixed,moving].forEach(o=>o.delete());}
}
{
 const blocks=[R.makeBox([0,0,0],[3,10,5]),R.makeBox([13,0,0],[16,10,5]),R.makeBox([0,0,5],[16,10,7])];
 const beam=blocks[0].fuse(blocks[1]),joined=beam.fuse(blocks[2]);
 const raised=R.makeBox([18,0,2],[22,3,4]);
 try{
  const clear=measureHingePrint([joined.mesh()]);
  assert.ok(Math.abs(clear.bed-60)<.01);assert.equal(clear.floating,0);assert.ok(Math.abs(clear.bridge-10)<.3);
  const floating=measureHingePrint([joined.mesh(),raised.mesh()]);
  assert.equal(floating.floating,1);
  assert.equal(rankHingePrint([{key:'bad',...floating},{key:'ok',...clear},{key:'failed',error:'invalid'}]),'ok');
 }finally{[...blocks,beam,joined,raised].forEach(o=>o.delete());}
}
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
// Compare material and the actual stops, not just the dialog values.
for(const value of [.59,3.01,NaN])assert.throws(()=>hingeDimensions({latch:true,latchEngagement:value}),/掛かり/);
for(const value of [.19,.51,Infinity])assert.throws(()=>hingeDimensions({lidGuide:true,guideClearance:value}),/位置決め/);
assert.throws(()=>hingeDimensions({bodyMode:'keep',lidGuide:true}),/入れ物/);
for(const [make,mode,amount,extra] of [
 [sample,'single',1.46,{bedEnd:'positive'}],
 [tall,'symmetric',2.46,{extensionMode:'symmetric'}],
 [disks,'symmetric',1.77,{profile:'polygon'}]
]){
 const [a,b]=make(),inputs=new Map([['a',a],['b',b]]);
 const p={target:'a',other:'b',latch:true,latchMode:mode,latchEngagement:amount,...extra};
 const own=[a,b],makeParts=spec=>{
  const value=makeOffsetHinge(inputs,spec);
  own.push(...value.items.map(o=>o.shape));return value;
 };
 try{
  const plain=makeParts(p),grip=makeParts({...p,latchGrip:true}),reinforced=makeParts({...p,latchReinforce:true});
  const volume=o=>R.measureVolume(o.items[0].shape);
  assert.ok(volume(grip)>volume(plain)+8,'pull lip adds solid material');
  assert.ok(volume(reinforced)>volume(plain)+.2,'root gusset adds material');
  const finished=makeParts({...p,roundEdges:true});
  assert.ok(volume(finished)<volume(plain)-.05,'outside corner rounded');
  const built=makeParts({...p,latchGrip:true,latchReinforce:true,roundEdges:true,lidGuide:true});
  const {info,items}=built,l=info.latch;
  assert.equal(l.overlap,amount);assert.equal(l.rootRadius,1.4);assert.equal(l.gripLength,2.4);
  assert.ok(Math.abs(l.toothDepth-amount-.45)<1e-6&&l.wallGap>.449);
  assert.ok(Math.abs(info.capacity-plain.info.capacity)<1e-4);
  assert.equal(info.guide.closedPlay,.22);assert.deepEqual(plain.info.pivot,info.pivot);
  // At 0.25 mm of axial shift the 0.30 mm pivot is free but the
  // guide must already stop the lid, on either side.
  for(const distance of [-.25,-.19,.19,.25]){
   const moved=items[1].shape.clone().translate(info.axis.map(v=>v*distance));
   const cut=items[0].shape.intersect(moved);
   try{assert.equal(R.measureVolume(cut)>.001,Math.abs(distance)>.22,'lateral stop '+distance);}
   finally{cut.delete();moved.delete();}
  }
 }finally{own.forEach(o=>o.delete());}
}
for(const mount of ['side','flat']){
 const [a,b]=sample(),inputs=new Map([['a',a],['b',b]]);
 const {info,items}=makeOffsetHinge(inputs,{target:'a',other:'b',mount,printPose:false,lidGuide:true,roundEdges:true});
 try{
  for(const angle of [0,.5,1,1.5,2,3,4,5,10,45,90,180]){
   const moved=items[1].shape.clone().rotate(angle,info.pivot,info.axis);
   try{assert.ok(R.measureDistanceBetween(items[0].shape,moved)>.05,'guide binds at '+angle);}
   finally{moved.delete();}
  }
 }finally{[a,b,...items.map(o=>o.shape)].forEach(o=>o.delete());}
}
console.log('hinge options geometry OK');
const ca={...defaults,id:'a',kind:'extrusion',name:'left',depth:12,width:20,height:30,x:-10},cb={...ca,id:'b',name:'right',x:10};
const baseSpec={type:'offsetHinge',id:'hinge',target:'a',other:'b'};
{
 const bodies=[{...ca,x:0,width:40,depth:16},{...cb,x:0,width:40,depth:7,z:16}];
 const spec={...baseSpec,...wideLock,bodyWall:2,latchWidth:12,latchArmThickness:1.9,axialClearance:.32,openAngle:90};
 const initial=runOperation(bodies,spec);
 const history=[...bodies,{kind:'cadop',id:spec.id,name:'double lock',spec,...initial}];
 const saved=runOperation(history,{type:'replay',before:history,start:2,forceFull:true}).features.at(-1);
 assert.equal(saved.analysis.offsetHinge.latch.width,12);
 assert.equal(saved.analysis.offsetHinge.latch.flexThickness,1.9);
 assert.equal(saved.analysis.offsetHinge.axialClearance,.32);
 assert.equal(saved.analysis.offsetHinge.printAngle,90);
 assert.deepEqual(saved.analysis.offsetHinge.latch,initial.analysis.offsetHinge.latch);
}
// A deliberately shallow user setting is not the legacy short tooth.
{
 const bodies=[{...ca,x:0,width:40,depth:16},{...cb,x:0,width:40,depth:7,z:16}];
 const spec={...baseSpec,...wideLock,latchWidth:11,latchEngagement:.96,lidGuide:true,guideClearance:.21,latchGrip:true,latchReinforce:true,roundEdges:true};
 const initial=runOperation(bodies,spec);
 const history=[...bodies,{kind:'cadop',id:spec.id,name:'custom lock',spec,...initial}];
 const saved=runOperation(history,{type:'replay',before:history,start:2,forceFull:true}).features.at(-1);
 assert.equal(saved.spec.legacyShortTooth,undefined);
 assert.equal(saved.analysis.offsetHinge.latch.overlap,.96);
 assert.deepEqual(saved.analysis.offsetHinge.guide,initial.analysis.offsetHinge.guide);
 assert.deepEqual(saved.analysis.offsetHinge.latch,initial.analysis.offsetHinge.latch);
}
// Existing bed-based locks retain their original topology on replay. An
// explicit edit drops the legacy flag and builds the compact wall mount.
{
 const bodies=[{...ca,x:0,width:40,depth:30},{...cb,x:0,width:40,depth:7,z:30}];
 const spec={...baseSpec,...wideLock,latchWidth:12,axialClearance:.3};
 const before=runOperation(bodies,{...spec,legacyLatchBase:true});
 const history=[...bodies,{kind:'cadop',id:spec.id,name:'old base',spec,...before}];
 const same=runOperation(history,{type:'replay',before:history,start:2,forceFull:true}).features.at(-1);
 assert.equal(same.spec.legacyLatchBase,true);
 assert.deepEqual(same.outputs.map(o=>o.vertices),before.outputs.map(o=>o.vertices));
 const after=runOperation(bodies,spec);
 assert.equal(after.analysis.offsetHinge.latch.mounting,'wall');
 assert.deepEqual(after.analysis.offsetHinge.pivot,before.analysis.offsetHinge.pivot);
 for(const key of ['flexThickness','armThickness','width','tipLength'])
  assert.equal(after.analysis.offsetHinge.latch[key],before.analysis.offsetHinge.latch[key]);
 for(const key of ['toothDepth','overlap','release'])
  assert.ok(Math.abs(after.analysis.offsetHinge.latch[key]-before.analysis.offsetHinge.latch[key]-1)<1e-6);
}
// A saved wall-mounted latch had no inward field. Rebuild the same
// solids until explicitly edited, then deepen only the retaining profile.
for(const latchMode of ['single','symmetric']){
 const bodies=[{...ca,x:0,width:40,depth:30},{...cb,x:0,width:40,depth:7,z:30}];
 const spec={...baseSpec,...wideLock,latchMode,axialClearance:.3};
 const old=runOperation(bodies,{...spec,legacyShortTooth:true});
 delete old.analysis.offsetHinge.latch.inward;
 const history=[...bodies,{kind:'cadop',id:spec.id,name:'wall latch',spec,...old}];
 const same=runOperation(history,{type:'replay',before:history,start:2,forceFull:true}).features.at(-1);
 assert.equal(same.spec.legacyShortTooth,true);
 assert.deepEqual(same.outputs.map(o=>o.vertices),old.outputs.map(o=>o.vertices));
 const current=runOperation(bodies,spec).analysis.offsetHinge.latch;
 const prior=old.analysis.offsetHinge.latch;
 for(const key of ['toothDepth','overlap','release'])assert.ok(Math.abs(current[key]-prior[key]-1)<1e-6);
 for(const key of ['mounting','spring','width','keeperWidth','armThickness','flexThickness','tipLength'])
  assert.equal(current[key],prior[key]);
}
// An automatic rebuild keeps the old paired catches and shaft profile.
// Reapplying the current workshop settings switches both to the new fit.
{
 const bodies=[{...ca,x:0,width:40,depth:16},{...cb,x:0,width:40,depth:7,z:16}];
 const spec={...baseSpec,...wideLock,bodyWall:2,latchSpacing:14,extensionMode:'symmetric'};
 const initial=runOperation(bodies,{...spec,legacyTwinLatch:true,legacyHingeFit:true});
 const history=[...bodies,{kind:'cadop',id:spec.id,name:'twin latch',spec,...initial}];
 const saved=runOperation(history,{type:'replay',before:history,start:2,forceFull:true}).features.at(-1);
 assert.equal(saved.analysis.offsetHinge.latch.count,2);
 assert.equal(saved.analysis.offsetHinge.latch.spacing,14);
 assert.equal(saved.analysis.offsetHinge.latch.flexThickness,1.35);
 assert.deepEqual(saved.outputs.map(o=>o.vertices),initial.outputs.map(o=>o.vertices));
}
{
 const spec={...baseSpec,...hingeSizes.large,bodyMode:'container',bodyWall:2,openAngle:67.5,reinforce:true};
 const initial=runOperation([ca,cb],spec);
 const history=[ca,cb,{kind:'cadop',id:spec.id,name:'opened hinge',spec,...initial}];
 const saved=runOperation(history,{type:'replay',before:history,start:2,forceFull:true}).features.at(-1);
 assert.equal(saved.spec.openAngle,67.5);assert.equal(saved.analysis.offsetHinge.printAngle,67.5);
 assert.deepEqual(saved.outputs[1].vertices,initial.outputs[1].vertices);
}
for(const [mode,extension] of [['keep'],['container'],['container','symmetric']]){
 const spec={...baseSpec,bodyMode:mode,bodyWall:2};
 if(extension)Object.assign(spec,{extensionMode:extension,retention:'strong',reinforce:true,latch:true});
 const initial=runOperation([ca,cb],spec);
 if(mode==='keep'){delete spec.bodyMode;delete spec.bodyWall;}
 const history=[ca,cb,{kind:'cadop',id:spec.id,name:'hinge',spec,...initial}];
 const replay=runOperation(history,{type:'replay',before:history,start:2,forceFull:true});
 const saved=replay.features.at(-1);
 assert.equal(saved.analysis.offsetHinge.bodyMode,mode);
 assert.equal(saved.analysis.offsetHinge.extensionMode,extension??'single');
 assert.equal(saved.analysis.offsetHinge.reinforced,!!extension);
 assert.equal(saved.analysis.offsetHinge.overlap,extension ? .64 : .32);
 assert.deepEqual(saved.analysis.offsetHinge.latch,initial.analysis.offsetHinge.latch);
 assert.equal(saved.analysis.offsetHinge.totalLength,initial.analysis.offsetHinge.totalLength);
 assert.deepEqual(saved.analysis.offsetHinge.capacity,initial.analysis.offsetHinge.capacity);
}
// Rebuilding either previous design preserves its tab and shallow tooth.
for(const long of [false,true]){
 const spec={...baseSpec,bodyMode:'container',latch:true};
 const initial=runOperation([ca,cb],{...spec,legacyLatch:!long,legacyLongTab:long});
 delete initial.analysis.offsetHinge.latch.toothDepth;
 if(!long)delete initial.analysis.offsetHinge.latch.tipLength;
 const history=[ca,cb,{kind:'cadop',id:spec.id,name:'old latch',spec,...initial}];
 const saved=runOperation(history,{type:'replay',before:history,start:2,forceFull:true}).features.at(-1);
 assert.equal(saved.analysis.offsetHinge.latch.tipLength,long?4.05:2.05);
 assert.equal(saved.analysis.offsetHinge.latch.armThickness,long?2.85:1.35);
 assert.ok(Math.abs(saved.analysis.offsetHinge.latch.toothDepth-.91)<1e-6);
 assert.deepEqual(saved.analysis.offsetHinge.latch.point,initial.analysis.offsetHinge.latch.point);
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
