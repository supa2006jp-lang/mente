import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {makeReinforcementRib} from '../src/reinforcement-rib.js';
import {runOperation} from '../src/kernel.js';
import {currentBodyMeshRecords} from '../src/mesh-quality.js';

R.setOC(await init({wasmBinary:await fs.readFile(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url))}));
const shaft=R.makeCylinder(3,72,[25,31,4]);
const drill=R.makeCylinder(1.82,12,[25,25,40],[0,1,0]);
const body=shaft.cut(drill), id='axle';
const spec={type:'reinforcementRibSupport',id:'rib',target:id};
const volume=shape=>Math.abs(R.measureVolume(shape));
const wall=(a,b)=>{const hit=a.intersect(b);try{return volume(hit);}finally{hit.delete();}};
const original=body.serialize();
const sample=makeReinforcementRib(body,spec);
assert.equal(sample.analysis.contacts,8);
assert(Math.abs(wall(sample.shape,body)-volume(body))<1e-4);
assert(wall(sample.shape,drill)<1e-5);
assert.equal(body.serialize(),original);
const blocker=R.makeBox([34.2,36,5],[35.8,38,15]);
assert.throws(()=>makeReinforcementRib(body,spec,new Map([['other',blocker]])),/別のボディ/);
assert.throws(()=>makeReinforcementRib(body,{...spec,levels:[34.6]}),/接合できません/);
assert.throws(()=>makeReinforcementRib(body,{...spec,levels:[6,5]}),/低い順/);
const rotated=makeReinforcementRib(body,{...spec,direction:180,levels:[12,27,49,61],disableAutoSupport:false},new Map([['other',blocker]]));
assert.equal(rotated.analysis.contacts,8);assert.equal(rotated.analysis.disableAutoSupport,false);
const excludedRanges=[[9,22],[39,48]], protectedSpec={...spec,tabHeight:.72,excludedRanges};
const protectedAxle=makeReinforcementRib(body,protectedSpec);
assert.equal(protectedAxle.analysis.contacts,8);
for(const z of protectedAxle.analysis.levels.flat()) {
  assert(excludedRanges.every(([a,b])=>z+.72<a-.24||z>b+.24));
}
assert(wall(protectedAxle.shape,drill)<1e-5);
for(const [z,band] of [[12,[13.5,16]],[19.3,[20,22]],[20,[20.72,23]],[20.1,[12,20]]]) {
  assert.throws(()=>makeReinforcementRib(body,{...protectedSpec,levels:[z],excludedRanges:[band]}),/接合禁止範囲/);
}
assert.throws(()=>makeReinforcementRib(body,{...protectedSpec,excludedRanges:[[0,72]]}),/必要な段数/);
assert.throws(()=>makeReinforcementRib(body,{...protectedSpec,excludedRanges:[[40,80]]}),/部品の高さ/);
protectedAxle.shape.delete();
const object={kind:'cadop',id:'original',name:'Axle',outputs:[{id,brep:original,...body.mesh()}],remove:[]};
const feature={kind:'cadop',id:'rib',name:'補強リブサポート',spec,...runOperation([object],spec)};
assert.equal(feature.outputs.length,1);assert.equal(feature.outputs[0].id,id);
assert.equal(currentBodyMeshRecords([object,feature]).get(id).disableAutoSupport,true);
assert.throws(()=>runOperation([object,feature],{...spec,id:'again'}),/追加済み/);
for(const shape of [shaft,drill,body,blocker,sample.shape,rotated.shape])shape.delete();
console.log('Axle, open cross-bore, both flanges, manual levels, collision rejection and native history verified.');
