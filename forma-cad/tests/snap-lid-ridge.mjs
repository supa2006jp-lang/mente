import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import * as R from 'replicad';
import {makeSnapLid} from '../src/snap-lid.js';
import {checkRidgeFit} from '../src/snap-lid-ridge.js';
import {snapLidSectionData} from '../src/snap-lid-section.js';
import {makeOffsetHinge} from '../src/offset-hinge.js';
import {hingeSizes} from '../src/offset-hinge-section.js';
import {hingeLimits} from '../src/offset-hinge-sweep.js';

R.setOC(await init({wasmBinary:await readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
const base={bodyWall:4.2,lidWall:2.4,floor:2.4,insertion:4,clearance:.25,ridge:.4,pose:'assembled'};
const manual={ridge:.5,ridgeWidth:1.4},locked={...manual,grooveDepth:.4,grooveWidth:1.6};
const close=(a,b,tol=1e-6)=>assert.ok(Math.abs(a-b)<tol,a+' != '+b);
function difference(a,b){
 const ab=a.cut(b),ba=b.cut(a);
 try{return R.measureVolume(ab)+R.measureVolume(ba);}finally{ab.delete();ba.delete();}
}
function hasPoint(s,x,z){
 const p=R.makeBox([x-.002,-.01,z-.002],[x+.002,.01,z+.002]),hit=s.intersect(p);
 try{return R.measureVolume(hit)>1e-7;}finally{p.delete();hit.delete();}
}
const old=checkRidgeFit(base);
close(old.width,1.1);close(old.grooveWidth,1.6);
for(const extra of [{ridgeWidth:-1},{ridgeWidth:NaN},{ridgeWidth:'1'},{grooveWidth:1},{grooveWidth:1.6,grooveDepth:null},{ridgeWidth:3.31},{ridge:1.21}]){
 assert.throws(()=>checkRidgeFit({...base,...extra}));
}
assert.throws(()=>checkRidgeFit({...base,...locked,ridge:.65}),/先端/);
assert.throws(()=>checkRidgeFit({...base,...locked,ridgeWidth:3.2}),/斜面/);
assert.throws(()=>checkRidgeFit({...base,...locked,ridge:.25}),/山の高さ/);
for(const round of [false,true]){
 const lower=round?R.makeCylinder(25,30):R.makeBox([-25,-20,0],[25,20,30]);
 const upper=round?R.makeCylinder(25,12,[0,0,30]):R.makeBox([-25,-20,30],[25,20,42]);
 const ref=round?base:{...base,filletOutside:true,outerFilletRadius:1,openingGroove:true,openingStyle:'ledge',openingWidth:15,openingHeight:3,openingDepth:.8};
 const made=[];
 function create(settings){
  const spec={...ref,...settings};
  const r=makeSnapLid(lower,upper,spec);made.push(r.body,r.lid);
  assert.ok(r.analysis.overlap<1e-6);
  const outputs=[r.body,r.lid].map(part=>part.mesh({tolerance:.01,angularTolerance:.12}));
  const section=snapLidSectionData({outputs,analysis:r.analysis},spec);
  close(section.width.value,section.width.b[1]-section.width.a[1]);
  close(section.gap.value,section.gap.b[0]-section.gap.a[0]);
  return {...r,section};
 }
 try{
  const original=create({}),linked=create(manual),adjusted=create(locked);
  close(difference(original.lid,adjusted.lid),0);
  close(difference(linked.body,adjusted.body),0);
  assert.ok(difference(linked.lid,original.lid)>1);
  assert.ok(difference(adjusted.body,original.body)>1);
  // Check the actual shoulder and the tip, away from the neck surface.
  assert.ok(hasPoint(adjusted.body,25-2.65+.04,32+.60));
  assert.ok(!hasPoint(original.body,25-2.65+.04,32+.60));
  assert.ok(hasPoint(adjusted.body,25-2.65+.46,32));
  assert.ok(!hasPoint(original.body,25-2.65+.46,32));
  close(adjusted.analysis.retention,.25);close(adjusted.section.gap.value,.15);
  close(linked.section.gap.value,.25);close(linked.section.width.value,1.4);
  close(linked.analysis.ridgeFit.grooveWidth,1.9);
  if(!round)close(original.analysis.opening.remainingWall,adjusted.analysis.opening.remainingWall);
  if(round)close(create({ridge:1.1,pose:'print'}).section.width.value,2.5);
  console.log(round?'Cylinder':'Box, ledge and fillet','body height and width changed, locked lid unchanged, linked groove follows both');
 }finally{for(const object of [lower,upper,...made])object.delete();}
}
const a=R.makeBox([-18,-13,0],[18,13,16]),b=R.makeBox([-18,-13,16],[18,13,23]);
const input={target:'a',other:'b',...hingeSizes.large,cover:true,bodyMode:'container',printPose:false};
const parts=[];
function hinge(settings){
 const result=makeOffsetHinge(new Map([['a',a],['b',b]]),{...input,...settings});
 parts.push(...result.items.map(row=>row.shape));return result;
}
try{
 const h=hinge({}),m=hinge({coverRidge:.48,coverRidgeWidth:1.32,coverGrooveDepth:.4,coverGrooveWidth:1.6});
 close(difference(h.items[1].shape,m.items[1].shape),0);
 assert.ok(difference(h.items[0].shape,m.items[0].shape)>1);
 const {cover}=m.info;
 close(cover.retention,.23);close(cover.ridgeFit.tipGap,.17);
 const limits=hingeLimits({gap:.35},{height:26},null,[[[0,-13,0]]],0,null,cover);
 close(limits.bead.half,.66);
 assert.ok(cover.separation>0);
 console.log('Hinged lid unchanged, closed clearance and sweep width verified');
}finally{for(const part of [a,b,...parts])part.delete();}
