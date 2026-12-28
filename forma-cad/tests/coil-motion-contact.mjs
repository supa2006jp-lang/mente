import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {coilOverlapVolume,coilMotionContact,coilMotionOverlap} from '../src/coil-collision.js';
import {makeCoilJoint,screwLidPose} from '../src/coil-joint.js';

R.setOC(await init({wasmBinary:await fs.readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
let count=0;
function compare(a,b,label){
 const expected=coilOverlapVolume(a,b),before=[a.serialize(),b.serialize()],actual=coilMotionContact(a,b);
 const reduced=coilMotionOverlap(a,b);
 assert.ok(Math.abs(reduced-expected)<=Math.max(1e-9,expected*1e-6),label+' contact region only');
 assert.ok(Math.abs(actual.overlap-expected)<=Math.max(1e-9,expected*1e-6),label+' volume');
 for(const limit of [1e-7,.001])assert.equal(actual.overlap>limit,expected>limit,label+' rejection threshold');
 assert.ok(Number.isFinite(actual.distance)&&actual.distance>=0,label+' finite native distance');
 assert.ok(a.serialize()===before[0]&&b.serialize()===before[1],label+' inputs unchanged');
 count++;return actual;
}
const a=R.makeBox([0,0,0],[10,10,10]);
for(const [label,lo,hi] of [
 ['overlap',[5,5,5],[15,15,15]],['touch',[10,0,0],[20,10,10]],
 ['contained',[2,2,2],[4,4,4]],['contains',[-1,-1,-1],[11,11,11]],
 ['separated',[12,0,0],[15,10,10]],['near tolerance',[10.0000005,0,0],[12,10,10]],
]){
 const b=R.makeBox(lo,hi);try{compare(a,b,label);}finally{b.delete();}
}
for(const volume of [.5e-7,2e-7,.0005,.002]){
 const size=Math.cbrt(volume),b=R.makeBox([2,2,2],[2+size,2+size,2+size]);
 try{compare(a,b,'tiny contained '+volume);}finally{b.delete();}
}
const inside=R.makeBox([2,2,2],[3,3,3]),outside=R.makeBox([10.01,0,0],[11,1,1]),far=R.makeBox([20,20,20],[22,22,22]);
const compound=R.makeCompound([outside.clone(),inside.clone()]),separate=R.makeCompound([outside.clone(),far.clone()]);
try{
 assert.ok(compare(a,compound,'compound hidden containment').overlap>.9);
 assert.ok(compare(compound,a,'reversed compound containment').overlap>.9);
 assert.equal(compare(a,separate,'separate compound').overlap,0);
 compare(compound,separate,'compound pair with overlap');
}finally{[a,inside,outside,far,compound,separate].forEach(s=>s.delete());}

const base=R.makeCylinder(5,7),p={verifyMotion:true,wire:.4,pitch:1,turns:1,wall:.6,jointGap:.05,jointSeam:.1,jointSplit:2,hand:'右ねじ',autoAdjust:true,jointPose:'閉じた状態'};
const preview=makeCoilJoint(base,p,undefined,{preview:true});
assert.equal(preview.analysis.motion.status,'pending');
const pair=makeCoilJoint(base,p);assert.equal(pair.analysis.motion.status,'clear');
try{
 for(const hand of [1,-1]){
  const parts=hand===1?pair.parts.map(s=>s.clone()):pair.parts.map(s=>s.mirror('XZ'));
  try{
   const q={...pair.analysis,leftHand:hand===-1};
   for(const turns of [0,.125,.5,q.neckLength/q.pitch+1]){
    const lid=screwLidPose(parts[1],q,turns);try{compare(parts[0],lid,'thread hand '+hand+' turns '+turns);}finally{lid.delete();}
   }
   const squeezed=parts[1].clone().translate([0,0,-.7]);try{assert.ok(compare(parts[0],squeezed,'penetration '+hand).overlap>.001);}finally{squeezed.delete();}
  }finally{parts.forEach(s=>s.delete());}
 }
}finally{preview.parts.forEach(s=>s.delete());pair.parts.forEach(s=>s.delete());base.delete();}
console.log('PASS '+count+' exact collision comparisons, both thread hands, containment/compounds, contact, tiny overlaps, immutable inputs, and verified preview/apply.');
