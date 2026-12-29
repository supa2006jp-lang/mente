import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {runOperation} from '../src/kernel.js';
import {serializeCadShape} from '../src/cad-serialization.js';
R.setOC(await init({wasmBinary:await fs.readFile(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url))}));
const box=(x,w)=>R.makeBox([x,-10,0],[x+w,10,10]);
function hole(x){
 const a=box(-10,20),b=R.makeCylinder(2,20,[x,0,-4]);
 try{return a.cut(b);}finally{a.delete();b.delete();}
}
const history=entries=>Object.entries(entries).map(([id,s])=>{
 try{return {id,kind:'cadop',name:id,spec:{type:'import',id},remove:[],outputs:[{id,brep:serializeCadShape(s)}]};}
 finally{s.delete();}
});
const prior=history({a:hole(4),b:box(10.2,4),old:box(80,5)});
const changed=history({a:hole(-4),b:box(10.2,4),extra:box(90,5)});
const review=runOperation(changed,{type:'trialReview',previous:prior});
assert.deepEqual(review.rows.map(r=>[r.id,r.state]),[['a','changed'],['b','same'],['extra','added'],['old','removed']]);
const row=review.rows[0];
assert(Math.abs(row.loss-row.gain)<1e-6&&Math.abs(row.loss-40*Math.PI)<.00001);
assert(review.parts.some(p=>p.layer==='added'&&p.id==='a'));
assert(review.parts.some(p=>p.layer==='removed'&&p.id==='a'));
const fit={type:'trialFit',previous:prior,targets:['a'],partners:['b'],gapMin:.1,gapMax:.3};
const result=runOperation(changed,fit).rows[0];
assert.equal(result.state,'within');assert(Math.abs(result.distance-.2)<1e-5);
assert.equal(runOperation(changed,{...fit,gapMin:.25}).rows[0].state,'tight');
assert.equal(runOperation(changed,{...fit,gapMax:.12}).rows[0].state,'loose');
const hit=runOperation(history({a:box(-10,21)}),fit);
assert.equal(hit.rows[0].state,'collision');assert(Math.abs(hit.rows[0].overlap-160)<.001);
assert.throws(()=>runOperation(changed,{...fit,partners:['a']}),/旧版/);
const sample=runOperation(changed,{type:'trialSample',targets:['a','b'],center:[-4,0,5],size:[8,8,6]});
assert.deepEqual(sample.skipped,['b']);assert.equal(sample.parts.length,1);
const test=R.deserializeShape(sample.parts[0].brep).asShape3D();
assert(Math.abs(R.measureVolume(test)-(64-4*Math.PI)*6)<.001);test.delete();
assert.throws(()=>runOperation(changed,{type:'trialSample',targets:['a'],center:[200,0,0],size:[8,8,6]}),/箱の中/);
assert.equal(runOperation(changed,{type:'trialParts'}).parts.length,3);
console.log('Verified moved bore, replacement fit, 3D interference and a cut-out retaining the original bore.');

const bores=runOperation(changed,{type:'trialBores',target:'a'}).bores;
assert.equal(bores.length,1);
assert.equal(bores[0].diameter,4);
const rules=[
 {id:'r1',kind:'diameter',target:'a',bore:bores[0]},
 {id:'r2',kind:'gap',target:'a',other:'b'},
 {id:'r3',kind:'wall',target:'a',anchor:[-10,0,5],normal:[-1,0,0]},
 {id:'r4',kind:'height',target:'b'},
 {id:'r5',kind:'named',key:'w'}
];
const query={type:'trialMeasure',rules,values:{w:8}};
const obs=runOperation(changed,query).readings;
console.log(obs);
for(const [i,n] of [4,.2,4,10,8].entries())assert(Math.abs(obs[i].value-n)<.00001);
assert(runOperation(prior,query).readings[0].error);
console.log('Verified exact wall, clearance, bore and stale location detection.');
