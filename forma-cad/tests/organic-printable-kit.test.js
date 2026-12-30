import test,{before} from 'node:test';
import assert from 'node:assert/strict';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {readFile} from 'node:fs/promises';
import {organicPreset} from '../src/organic-profile.js';
import {makeOrganic,previewOrganic} from '../src/organic-tooling.js';
import {validCadShape} from '../src/cad-shape-check.js';
import {cadSubshapes} from '../src/cad-topology.js';
import {supportOverlapVolume} from '../src/print-support-boolean.js';
import {parseTextFont,textSketchLayout} from '../src/text-sketch.js';
import {labelProfile,glyphs,productPlan} from '../src/organic-products.js';
import {cropArea} from '../src/organic-crop.js';
import {proofSpec} from '../src/organic-proof.js';
import {organicSurface} from '../src/organic-field.js';
import {setOption} from '../src/organic-wardrobe.js';
import {stylize} from '../src/organic-mix.js';

let font;
before(async()=>{
 const wasmBinary=await readFile(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url));
 R.setOC(await init({wasmBinary}));
 const f=await readFile(new URL('../assets/fonts/NotoSansCJKjp-Regular.otf',import.meta.url));
 font=parseTextFont(f.buffer.slice(f.byteOffset,f.byteOffset+f.byteLength));
});
const label=text=>labelProfile(text,5,.6,textSketchLayout(font,{text,height:5,spacing:.45}));
const make=name=>({...organicPreset(name),id:'figure',detail:'draft'});
function withSolids(s,check){
 const pieces=[];
 try{
  const {info:preview}=previewOrganic({},s);
  const info=makeOrganic({},s,(id,shape,_,color)=>pieces.push({id,shape:shape.clone(),color}));
  for(const k of ['pedestal','fittings','proof'])assert.deepEqual(info[k],preview[k]);
  assert.ok(pieces.length&&pieces.every(p=>validCadShape(p.shape)&&R.measureVolume(p.shape)>0));
  check(info,pieces);
 }finally{for(const p of pieces)p.shape.delete();}
}
function bounds(item){
 const box=item.shape.boundingBox;
 try{return box.bounds;}finally{box.delete();}
}

test('a balanced loop uses a solid stem on a tall rabbit and the bore remains open',()=>{
 const s=make('rabbit');s.fittings={loop:{diameter:4,wall:2,balanced:true}};
 s.monochrome=true;
 withSolids(s,(info,pieces)=>{
  const {loop,hang}=info.fittings;
  assert.ok(hang.active.tilt<hang.original.tilt&&loop.stem);
  assert.equal(pieces.length,1);
  const pin=R.makeCylinder(loop.r-.01,16,[loop.x,loop.y-8,loop.z],[0,1,0]);
  try{assert.ok(supportOverlapVolume(pin,pieces[0].shape)<.0001);}finally{pin.delete();}
 });
});
test('moving both pupils and adding glints produces valid solid inlays with no loss of volume',()=>{
 const s=make('cat');s.gaze={x:.72,y:.48,white:true,glint:true};
 withSolids(s,(info,parts)=>{
  assert.ok(info.regions.some(r=>r.name==='白目'));
  assert.ok(info.regions.some(r=>r.name==='瞳の光'));
  assert.ok(Math.abs(parts.reduce((n,p)=>n+R.measureVolume(p.shape),0)-info.originalVolume)<.01);
 });
});
test('freehand face and side trials lay the selected cut surface on the bed',()=>{
 const s=make('cat');const m=organicSurface(s);
 for(const view of ['front','side']){
  const clip=cropArea(m,view,[[133,120],[321,73],[372,163],[290,226],[217,200],[136,232]],'free',65);
  const proof=proofSpec(s,'custom',false,clip);proof.proofSingle=true;
  withSolids(proof,(info,pieces)=>{
   assert.equal(pieces.length,1);assert.ok(Math.abs(bounds(pieces[0])[0][2])<.0001);
  });
 }
});

import {captureGrasp} from '../src/organic-grasp.js';
test('arms wrap around a separate existing part with clearance at its real world position',()=>{
 const s=make('cat');s.monochrome=true;
 const points=[42,-14,8,58,-14,8,58,-2,61,42,-2,61];
 s.grasp=captureGrasp(points,'pen','角棒',.6,38);
 // At diagonal corners a .42 mm box expansion is .594 mm radially.
 const plus=R.makeBox([41.58,-14.42,8],[58.42,-1.58,61]);
 const boundsOfHands=R.makeBox([38,-17,8],[62,1,61]);
 try{
  withSolids(s,(info,pieces)=>{
   assert.equal(pieces.length,1);
   assert.ok(supportOverlapVolume(plus,pieces[0].shape)<.001);
   assert.ok(supportOverlapVolume(boundsOfHands,pieces[0].shape)>8);
  });
 }finally{plus.delete();boundsOfHands.delete();}
});

const assembly=(parts,inlays=[],layout='assembled')=>({parts,inlays,gap:.2,pin:3,depth:3,layout});
test('detachable hat, ears, tail and flower have matching keyed closed sockets and one solid per removable part',()=>{
 const s=make('cat');setOption(s,'hat','cap');setOption(s,'prop','flower');
 s.kit=assembly(['ears','hat','tail','prop']);
 withSolids(s,(info,pieces)=>{
  assert.equal(pieces.length,6);
  assert.equal(info.kit.length,5);
  assert.equal(info.partNames.length,6);
  for(const [i,p] of pieces.slice(1).entries()){
   assert.ok(supportOverlapVolume(pieces[0].shape,p.shape)<.001,p.id);
   // Each post occupies the centre of the seat. Its matching socket
   // also has the requested axial play and a closed outer wall.
   const {origin,normal}=info.kit[i],at=d=>origin.map((v,j)=>v+d*normal[j]);
   const test=(item,r,from,length,ratio)=>{
    const probe=R.makeCylinder(r,length,at(from),normal);
    try{assert.ok(Math.abs(supportOverlapVolume(item.shape,probe)/R.measureVolume(probe)-ratio)<.001,p.id);}
    finally{probe.delete();}
   };
   test(pieces[0],1,.01,2.98,1);
   test(p,1,.01,3.18,0);
   test(p,.6,3.23,.23,1);
  }
 });
});
test('separate single-colour prints: flat-backed eyes, nose and belly lie on one bed without crossing',()=>{
 const s=make('cat');s.kit=assembly([],[1,2,3],'plate');
 withSolids(s,(info,pieces)=>{
  assert.equal(pieces.length,5);
  assert.equal(info.packing.plates.length,1);
  for(const [i,p] of pieces.entries()){
   const [min,max]=bounds(p);
   assert.ok(Math.abs(min[2])<.0001,p.id+' '+min[2]);
   assert.ok(max[2]>1.7);
   for(const prev of pieces.slice(0,i)){
    const [lo,hi]=bounds(prev);
    assert.ok([0,1].some(j=>hi[j]+3<min[j]||max[j]+3<lo[j]));
   }
  }
 });
});
