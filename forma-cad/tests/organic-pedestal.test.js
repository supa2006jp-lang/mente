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

before(async()=>R.setOC(await init({wasmBinary:await readFile(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url))})));
function testBase(s,verify){
 const pieces=[];
 try{
  const preview=previewOrganic({},s);assert.equal(preview.outputs.length,1);
  const info=makeOrganic({},s,(id,shape,source,color)=>pieces.push({id,shape:shape.clone(),color}));
  assert.deepEqual(preview.info.pedestal,info.pedestal);
  assert.ok(pieces.every(({shape})=>validCadShape(shape)));
  verify(info,pieces);
 }finally{for(const item of pieces)item.shape.delete();}
}
test('a fused organic pedestal remains one native solid even when a foot started above the ground',()=>{
 const s={...organicPreset('cub'),id:'bear',pedestal:{shape:'round',mode:'fused'}};
 s.regions=[];
 testBase(s,({pedestal:a},pieces)=>{
  assert.equal(pieces.length,1);assert.ok(a.overlap>0);
  const solids=cadSubshapes(pieces[0].shape,'solid');
  try{assert.equal(solids.length,1);}finally{for(const item of solids)item.delete();}
  const box=pieces[0].shape.boundingBox;
  try{assert.ok(Math.abs(box.bounds[0][2]-a.z)<.001);}
  finally{box.delete();}
 });
});
test('real oval foot sockets and two matching pins are distinct volumes with radial and end clearance',()=>{
 const s={...organicPreset('rabbit'),id:'rabbit',pedestal:{shape:'oval',mode:'removable',clearance:.25}};
 s.regions=[];
 testBase(s,({pedestal:a,partNames},pieces)=>{
  assert.deepEqual(pieces.map(p=>p.id),['rabbit','rabbit-stand']);assert.equal(partNames[1].name,'着脱式台座');
  const [{shape:model},{shape:base}]=pieces;
  assert.ok(supportOverlapVolume(model,base)<.0001);
  const goal=Math.PI*(a.rx*a.ry*a.thickness+a.pins.length*a.pinR*a.pinR*a.pinH);
  assert.ok(Math.abs(R.measureVolume(base)-goal)<goal*.0001);
  for(const [x,y] of a.pins){
   const gauge=R.makeCylinder(a.pinR+.24,a.pinH+.35,[x,y,a.floor]);
   const beyond=R.makeCylinder(a.pinR+.4,a.pinH+.55,[x,y,a.floor]);
   try{
    assert.ok(supportOverlapVolume(model,gauge)<.001);
    assert.ok(supportOverlapVolume(model,beyond)>1);
   }finally{gauge.delete();beyond.delete();}
  }
 });
});
test('colour splitting and separate plate placement preserve the original body colours',()=>{
 const s={...organicPreset('cat'),id:'cat',pedestal:{shape:'oval',mode:'removable',separate:true}};
 testBase(s,({regions,pedestal:a},pieces)=>{
  assert.equal(pieces.at(-1).id,'cat-stand');assert.equal(regions.length,pieces.length-1);
  assert.deepEqual(new Set(pieces.slice(0,-1).map(p=>p.color)),new Set(s.inks));
  const box=pieces.at(-1).shape.boundingBox;
  try{
   assert.ok(Math.abs(box.bounds[0][2]-a.floor)<.001);
   assert.ok(Math.abs(box.bounds[0][0]-a.x-a.offset[0]+a.rx)<.001);
  }finally{box.delete();}
 });
});
