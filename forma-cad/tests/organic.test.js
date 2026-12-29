import assert from 'node:assert/strict';
import {before,test} from 'node:test';
import {readFile} from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {runOperation} from '../src/kernel.js';
import {defaults} from '../src/geometry.js';

before(async()=>R.setOC(await init({wasmBinary:await readFile(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url))})));


import {organicProfile,organicPreset,profileValue} from '../src/organic-profile.js';
import {organicSurface,smoothUnion} from '../src/organic-field.js';
import {probeSupports} from '../src/organic-probe.js';
import {inspectSculptSurface} from '../src/sculpt-safety.js';
import {indexedBodyName} from '../src/body-names.js';
import {featureReads,localHistoryFeature} from '../src/history-impact.js';

const base={...defaults,id:'a',kind:'extrusion',width:30,height:20,depth:10};
const fixture=[base,{...base,id:'b',x:20}];
function operation(before,kind,id,params={}){
 const spec={...organicPreset(kind),...params,id};
 return {kind:'cadop',name:kind,id,spec,...runOperation(before,spec)};
}

test('safe formula interpreter, full diameters, malformed numbers and variable-radius path',()=>{
 assert.equal(profileValue('sqrt(4)+abs(-3)+2*sin(pi*t)',.5),7);
 for(const q of ['window.alert(1)','1/0','Infinity','_1','t=1','cos(','constructor(1)','sqrt(-1)'])assert.throws(()=>profileValue(q,0));
 const preset=organicPreset('tail'),{path}=organicProfile(preset);
 assert.deepEqual(path[0],preset.points[0]);assert.deepEqual(path.at(-1),preset.points.at(-1));
 assert.ok(path.every(p=>p[3]>=4&&p[3]<=16));
 assert.equal(smoothUnion(1,1,0),1);assert.equal(smoothUnion(0,0,4),-1);
 assert.throws(()=>organicProfile({...preset,points:[[0,0,0,0],[2,2,2,4]]}));
 assert.throws(()=>organicProfile({...preset,detail:'unsafe'}));
 assert.throws(()=>organicProfile(organicPreset('merge')));
});

test('all four examples are closed, repeatable single shells, including the U turn',()=>{
 for(const kind of ['tail','u','body','formula']){
  const spec=organicPreset(kind);
  const first=organicSurface(spec);
  assert.equal(inspectSculptSurface(first).checked.shells.length,1);
  const data=runOperation([],{...spec,type:'organicPreview',id:kind});
  assert.equal(data.info.faces,first.triangles.length/3);
  assert.deepEqual(data.outputs[0].vertices,first.vertices);
 }
 assert.throws(()=>organicSurface({...organicPreset('body'),blobs:[[-14,0,0,12,12,12],[14,0,0,12,12,12]]}),/離れた/);
});

test('merge existing BREP and create a new editable solid, preserve sources on request',()=>{
 const merged=operation(fixture,'merge','union',{targets:['a','b'],detail:'draft',keep:true});
 assert.ok(merged.outputs[0].brep);assert.equal(merged.remove.length,0);
 assert.equal(merged.outputs.length,1);assert.equal(localHistoryFeature(merged),true);
 assert.deepEqual([...featureReads(merged)],['a','b']);
 assert.ok(merged.analysis.organic.pitch>0);
 const shaped=operation([],'body','blobs',{detail:'draft'});
 assert.ok(shaped.outputs[0].brep);
 const support=runOperation([shaped],{...organicPreset('probe'),target:'blobs'});
 assert.ok(support.rows.every(r=>r.height>20));
});

test('fit samples have matching, distinct holes and pins and reject repeated values',()=>{
 for(const square of [false,true]){
  const fit=operation([],'fit','fit',{square,clearances:[-.1,0,.35]});
  assert.equal(new Set(fit.outputs.map(o=>o.id)).size,6);
  const rows=fit.analysis.organic.rows;
  assert.deepEqual(rows.map(r=>r.hole),[4.8,5,5.7]);
  assert.match(indexedBodyName([fit],rows[2].pin,2),/ピン 片側 0.35/);
  assert.match(indexedBodyName([fit],rows[2].id,2),/穴 片側 0.35/);
 }
 assert.throws(()=>operation([],'fit','fit',{clearances:[0,0]}));
});

test('exact scaled copies preserve the source and the specified gap; later history replays',()=>{
 const copies=operation([base],'sizes','sizes',{target:'a',sizes:[50,125],gap:3});
 assert.equal(copies.outputs.length,2);assert.deepEqual(copies.remove,[]);
 assert.ok(Math.abs(copies.analysis.organic.rows[0].size[2]-5)<.001);
 const before=[base,copies];
 const report=runOperation(before,{type:'assemblyAudit',targets:['a',...copies.outputs.map(o=>o.id)],gapLimit:4});
 assert.equal(report.rows.length,2);assert.ok(report.rows.every(row=>Math.abs(row.distance-3)<.001));
 const changed={...base,depth:14};
 const replay=runOperation([changed,copies],{type:'replay',before,start:1});
 assert.ok(Math.abs(replay.features[1].analysis.organic.rows[0].size[2]-7)<.001);
});

test('round and square supports find the earliest contact, including tapered rods and misses',()=>{
 const mesh={vertices:[-14,-4,8,-9,-4,8,-9,4,8,-14,4,8, 9,-4,7,14,-4,7,14,4,7,9,4,7],triangles:[0,1,2,0,2,3,4,5,6,4,6,7]};
 const s={...organicPreset('probe'),diameters:[6],length:40};
 for(const square of [false,true]){
  const [r]=probeSupports(mesh,{...s,square});
  assert.ok(Math.abs(r.height-11)<.001);assert.ok(Math.abs(r.sides[1].gap-1)<.001);
  assert.ok(r.sides[0].fromTip>=6&&r.sides[0].fromTip<=11);
  const [t]=probeSupports(mesh,{...s,square,tipDiameter:2});
  assert.ok(Math.abs(t.height-9.7)<.001);assert.ok(Math.abs(t.tipZ-8.7)<.001);
 }
 assert.equal(probeSupports(mesh,{...s,axis:'Y'})[0].miss,true);
 assert.equal(probeSupports(mesh,{...s,offset:80})[0].miss,true);
 assert.throws(()=>probeSupports(mesh,{...s,diameters:[0]}));
});
