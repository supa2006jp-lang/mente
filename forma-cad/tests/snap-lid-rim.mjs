import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import * as R from 'replicad';
import {snapBounds} from '../src/snap-lid.js';
import {checkRidgeFit,resolveRidge} from '../src/snap-lid-ridge.js';
R.setOC(await init({wasmBinary:await readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
const base={bodyWall:4.2,lidWall:2.4,floor:2.4,insertion:4,clearance:.25,ridge:.4,pose:'assembled'};
const angles={closeAngle:30,openAngle:55};
const box=(z,h)=>R.makeBox([-30,-20,z],[30,20,z+h]);
const round=(z,h)=>R.makeCylinder(20,h,[0,0,z]);
const hex=(z,h)=>R.draw([-32,-20]).lineTo([0,-40]).lineTo([32,-20]).lineTo([32,20]).lineTo([0,40]).lineTo([-32,20]).close().sketchOnPlane('XY',z).extrude(h);
const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-5,x+' != '+y);
import {makeSnapRim} from '../src/snap-lid-rim.js';
import {sampleSettings,replacementSpec} from '../src/snap-lid-replacement.js';
import {coverDefaults,coverSettings} from '../src/snap-lid-fields.js';
import {makeOffsetHinge} from '../src/offset-hinge.js';
import {hingeSizes} from '../src/offset-hinge-section.js';

const locked={...base,targetRetention:.15,ridgeRadius:.15};
for(const mode of [{},{ridgeWidth:1.2},angles]){
 for(const clearance of [.18,.25,.30])for(const ridgeRadius of [undefined,.05,.2]){
  const p={...locked,clearance,...mode,ridgeRadius};
  const d=checkRidgeFit(p),s=resolveRidge(p);
  close(d.retention,.15);close(d.height,clearance+.15);
  close(s.ridge,d.height+(d.tip?.loss??0));assert.deepEqual(s,resolveRidge(s));
  assert.equal(p.ridge,.4);
 }
}
assert.throws(()=>checkRidgeFit({...locked,targetRetention:0}),/掛かり/);
assert.throws(()=>checkRidgeFit({...locked,ridgeWidth:.4,ridgeRadius:.6}),/掛かり|山先/);
assert.throws(()=>checkRidgeFit({...locked,grooveDepth:.1,grooveWidth:1}),/固定した溝/);
const ref=resolveRidge(locked);
const changed=replacementSpec(locked,{clearance:.3});
close(changed.ridge,ref.ridge);close(checkRidgeFit(changed).retention,.1);
assert.equal(changed.targetRetention,undefined);
for(const [i,row]of sampleSettings(locked,.05).entries()){
 close(row.ridge,ref.ridge);close(checkRidgeFit(row).retention,.1+.05*i);
}
close(coverSettings({...coverDefaults,coverRidgeRadius:.15,coverTargetRetention:.15}).ridge,ref.ridge);
console.log('Retention lock, fixed groove constraints and fixed-body modes OK');

const rim=(shape,p,top=10)=>{
 const a=shape(-9,20),b=shape(11,top);
 try{return makeSnapRim(a,b,p);}finally{a.delete();b.delete();}
};
const free=r=>r.parts.forEach(s=>s.delete());
for(const shape of [box,round,hex]){
 const p={...locked,...angles,clearance:.3,entryChamfer:.2,playPadHeight:.1,ridgeLayout:'corners',ridgeReach:5,
  ...(shape===box?{divider:true,dividerThickness:2.4,dividerCompartments:2,dividerOffsets:[0]}:{})};
 const r=rim(shape,p),{height,depth,split,size}=r.analysis;
 try{
  assert.equal(r.parts.length,2);close(depth,3);close(height,7);
  const bounds=r.parts.map(snapBounds);
  close(bounds[1][0][split]-bounds[0][1][split],8);
  for(const [i,s]of r.parts.entries()){
   const [a,b]=bounds[i];
   close(a[2],0);close(b[2],7);
   // A central probe must pass through each ring, with no floor, roof or partition.
   const test=R.makeCylinder(2,9,[(a[0]+b[0])/2,(a[1]+b[1])/2,-1]);
   const hole=s.intersect(test);
   close(R.measureVolume(hole),0);test.delete();hole.delete();
  }
  if(shape===box){
   close(size[0],60);close(size[1],88);
   // Check the physical crest on one end of the partially retained side.
   const d=checkRidgeFit(p);
   const v=R.makeVertex([60-p.lidWall-p.clearance+d.height+.02,20-20+p.lidWall+p.clearance+2,depth+p.insertion/2+d.tip.offset]);
   close(R.measureDistanceBetween(v,r.parts[0]),.02);v.delete();
  }
  console.log(shape.name,'two open rims, dimensions, print plane and separation OK');
 }finally{free(r);}
}
for(const rimPart of ['body','lid']){
 const r=rim(box,{...base,rimPart,rimDepth:5},7);
 close(r.analysis.depth,.55);close(r.analysis.height,4.55);
 assert.equal(r.parts.length,1);close(snapBounds(r.parts[0])[0][2],0);free(r);
}
assert.throws(()=>rim(box,{...base,rimDepth:0}),/壁の高さ/);
assert.throws(()=>rim(box,{...base,rimPart:'x'}),/対象/);

const a=R.makeBox([-18,-13,0],[18,13,16]),b=R.makeBox([-18,-13,16],[18,13,24]);
const spec={target:'a',other:'b',...hingeSizes.standard,bodyMode:'container',cover:true,printPose:false,
 coverFrontRidge:true,coverRidgeRadius:.15,coverCloseAngle:30,coverOpenAngle:55,coverTargetRetention:.15};
const h=makeOffsetHinge(new Map([['a',a],['b',b]]),spec);
close(h.info.cover.retention,.15);
h.items.forEach(i=>i.shape.delete());a.delete();b.delete();
console.log('Shallow walls, single exports and hinged cover OK');
