import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import * as R from 'replicad';
import {hingeDimensions,hingeSizes} from '../src/offset-hinge-section.js';
import {makeOffsetHinge} from '../src/offset-hinge.js';
import {measureHingePrint} from '../src/offset-hinge-print.js';

R.setOC(await init({wasmBinary:await readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
assert.equal(hingeDimensions({cover:true}).coverSupportless,true);
assert.equal(hingeDimensions({cover:true}).coverAutoFit,true);
assert.equal(hingeDimensions({cover:true,coverAutoFit:false}).coverAutoFit,false);
assert.equal(hingeDimensions({cover:true,autoRelief:true}).coverAutoFit,false);
assert.equal(hingeDimensions({}).coverAutoFit,false);
assert.throws(()=>hingeDimensions({coverAutoFit:true}),/被せ蓋/);
assert.throws(()=>hingeDimensions({coverSupportless:'false'}),/サポートレス/);
const vertices=[[-28,-14],[-14,-28],[14,-28],[28,-14],[28,14],[14,28],[-14,28],[-28,14]];
const octagon=(z,h)=>vertices.slice(1).reduce((path,v)=>path.lineTo(v),R.draw(vertices[0])).close().sketchOnPlane('XY',z).extrude(h);
const stock=new Map([['a',octagon(0,16)],['b',octagon(16,8)]]);
const settings={...hingeSizes.standard,target:'a',other:'b',bodyMode:'container',cover:true,printPose:true,
 coverRidge:.4,coverEntryChamfer:.30,coverPlayPadHeight:.12,bedEnd:'negative'};
const make=opts=>makeOffsetHinge(stock,{...settings,...opts});
const dispose=h=>h.items.forEach(i=>i.shape.delete());
const floating=h=>measureHingePrint(h.items.map(i=>i.shape.mesh({tolerance:.02,angularTolerance:.12}))).parts.map(p=>p.floating);
function contains(outer,inner){
 const missing=inner.cut(outer);
 try{assert.ok(Math.abs(R.measureVolume(missing))<1e-5,'material missing');}finally{missing.delete();}
}
try{
 for(const opt of [{},{bedEnd:'positive',coverRidge:.7,coverRidgeRadius:.15,coverInsertion:4.2}]){
  // Isolate the added ribs from any separate bevels on the insertion tip.
  const raw=make({...opt,coverAutoFit:false,coverSupportless:false}),machined=make({...opt,coverAutoFit:false});
  try{
   const {supportless:ribs,retention,separation,entry}=machined.info.cover;
   assert.equal(raw.info.cover.supportless,undefined);
   assert.ok(ribs.applied,ribs.reason);
   assert.equal(ribs.bedEnd,opt.bedEnd??settings.bedEnd);
   assert.equal(ribs.count,4);assert.equal(ribs.width,1.26);assert.ok(ribs.pitch<=8&&ribs.span>0);
   assert.equal(entry.layout.mode,'all');
   assert.equal(retention,raw.info.cover.retention);assert.ok(Math.abs(separation-.13)<.001);
   const [body,lid]=raw.items.map(i=>i.shape),[fixed,moving]=machined.items.map(i=>i.shape);
   // Ribs must be purely additive. All channels must stay on the lid.
   contains(fixed,body);contains(lid,moving);
   assert.ok(R.measureVolume(fixed)>R.measureVolume(body)+1);
   assert.ok(R.measureVolume(moving)<R.measureVolume(lid)-1);
   assert.deepEqual(floating(raw),[1,0]);assert.deepEqual(floating(machined),[0,0]);
   console.log(ribs.bedEnd,'full bead preserved, no floating start, gap',separation);
  }finally{dispose(raw);dispose(machined);}
 }
 const open=make({openAngle:90});
 try{
  assert.ok(open.info.cover.supportless.applied&&open.info.coverAutoFit);
  assert.deepEqual(open.info.swing.rigid,[]);assert.deepEqual(floating(open),[0,0]);
 }finally{dispose(open);}
 // If a channel would break the skin, keep BOTH original halves.
 const thin=make({coverLidWall:1.8}),original=make({coverLidWall:1.8,coverSupportless:false});
 try{
  assert.equal(thin.info.cover.supportless.applied,false);
  assert.match(thin.info.cover.supportless.reason,/肉厚/);
  thin.items.forEach(({shape},i)=>{
   const prev=original.items[i].shape;
   contains(shape,prev);contains(prev,shape);
  });
 }finally{dispose(thin);dispose(original);}
 console.log('Open swing and thin-wall fallback verified');
}finally{for(const shape of stock.values())shape.delete();}
