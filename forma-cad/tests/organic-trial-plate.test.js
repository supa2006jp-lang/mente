import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {runOperation} from '../src/kernel.js';
import {trialPlate,plateItem,sameSamples,tagHeight} from '../src/organic-trial-plate.js';
import {poseDoll,dollGuides} from '../src/organic-doll.js';
const samples=dollGuides(poseDoll()).map(j=>plateItem(j));

test('all 14 coupons fit one A1 mini with separate, readable tags, including independently tuned left and right',()=>{
 const p=trialPlate(samples),items=[];
 assert.equal(p.entries.length,14);assert.ok(p.width<=172&&p.height<=172);
 for(const r of p.entries){
  for(const [[x,y],w] of [[r.ball,r.ballWidth],[r.at,r.cupWidth]]){
   const a=x-w/2,b=y-w/2-tagHeight,c=x+w/2,d=y+w/2;
   assert.ok(a>=-86&&b>=-86&&c<=86&&d<=86);
   for(const [l,k,u,v] of items)assert.ok(a>=u+2.99||c<=l-2.99||b>=v+2.99||d<=k-2.99);
   items.push([a,b,c,d]);
  }
 }
 const small=trialPlate([plateItem({kind:'neck',diameter:4,wall:1.2})]);
 assert.ok(small.height>=small.entries[0].ballWidth+tagHeight);
 assert.equal(sameSamples(samples).filter(Boolean).length,8);
 const changed=structuredClone(samples);changed[13].spec.adjust=-.05;
 assert.equal(sameSamples(changed).filter(Boolean).length,9);
 assert.throws(()=>trialPlate([]),/関節/);
 assert.throws(()=>trialPlate(new Array(16).fill(plateItem({kind:'neck',diameter:26,wall:5}))),/収まりません/);
});
test('real stamped ball and matching cup have preserved fit, solid CAD and numbers',async()=>{
 R.setOC(await init({wasmBinary:fs.readFileSync(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url))}));
 const mask=sameSamples(samples),batch=samples.filter((_,i)=>mask[i]);
 const data=await runOperation([],{id:'batch',type:'organic',mode:'fit',ballTrial:{batch}});
 assert.equal(data.outputs.length,16);
 for(const o of data.outputs)assert.ok(o.brep&&o.shapeMetrics.solids===1);
 const info=data.analysis.organic;
 assert.equal(info.rows.length,8);
 assert.equal(info.partNames.filter(p=>p.name.startsWith('08 ')).length,2);
 assert.equal(info.rows[7].mouth,trialPlate(samples).entries[7].q.mouth);
});
