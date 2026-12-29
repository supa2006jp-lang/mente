import assert from 'node:assert/strict';
import {before,test} from 'node:test';
import {readFile} from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {runOperation} from '../src/kernel.js';
import {defaults} from '../src/geometry.js';

before(async()=>R.setOC(await init({wasmBinary:await readFile(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url))})));


import {organicProfile,organicPreset,profileValue} from '../src/organic-profile.js';
import {symmetry,changeRow,insertAt,extend,erase,partner,addBlob,resized,strokePoints,hitSpan} from '../src/organic-edit.js';
import {searchCommands} from '../src/command-search.js';
import {draftMesh} from '../src/organic-lattice.js';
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

test('all eight examples are closed, repeatable single shells, including the U turn',()=>{
 for(const kind of ['tail','u','body','formula','ear','limb','torso','grip']){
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

test('mirror follows edit, width, paired insert, paired delete and extension',()=>{
 const s=organicPreset('u'),h={kind:'points',i:0};
 symmetry(s,h,true);
 changeRow(s,h,[-34,-28,10,14]);
 assert.deepEqual(s.points.at(-1),[34,-28,10,14]);
 const snapshot=structuredClone(s.points);
 const left=insertAt(s,1,[-33,-10,10,13]);
 assert.deepEqual(s.points.at(-2),[33,-10,10,13]);
 erase(s,left);assert.deepEqual(s.points,snapshot);
 const right=extend(s);assert.equal(right.i,8);
 assert.equal(s.points[8][0],-s.points[0][0]);
 erase(s,right);assert.deepEqual(s.points,snapshot);
 changeRow(s,{kind:'points',i:3},[8,25,11,14]);
 assert.equal(s.points[3][0],0);
 symmetry(s,h,false);changeRow(s,h,[-31,-28,10,10]);
 assert.equal(s.points.at(-1)[3],14);
 const p=organicPreset('tail');symmetry(p,{kind:'points',i:4},true);
 const c=insertAt(p,3,[0,2,8,9]);assert.equal(p.points.length,7);erase(p,c);
 const mid=insertAt(p,3,[3,2,8,9]);assert.equal(p.points.length,8);assert.equal(p.points[mid.i][0],3);
 assert.equal(p.points[7-mid.i][0],-3);
});
test('a hand-drawn stroke is simplified and stays editable in 3D',()=>{
 const trace=Array.from({length:161},(_,i)=>[-40+i*.5,12*Math.sin(i/27),8]);
 const s=organicPreset('tail');
 for(const sym of [true,false]){
  s.points=strokePoints(trace,10,1,sym);
  assert.ok(s.points.length>=5&&s.points.length<=32);
  if(sym)s.points.forEach(([x,y,z,d],i)=>{
   const p=s.points[s.points.length-i-1];assert.ok(p[0]===-x&&p[1]===y&&p[2]===z&&p[3]===d);
  });
  const curve=organicProfile(s);
  assert.ok(draftMesh(curve).triangles.length);
  assert.equal(inspectSculptSurface(organicSurface(s)).checked.shells.length,1);
  const line=organicProfile({...s,roundness:0});
  assert.notDeepEqual(line.path,curve.path);
  assert.deepEqual(curve.path,organicProfile({...s,roundness:1}).path);
 }
 assert.throws(()=>organicProfile({...s,roundness:4}));
 assert.throws(()=>strokePoints([[1,0,0]],10,.2,false));
 const hit=hitSpan([[0,0,0,6],[10,4,6,12]],[[0,0],[100,0]],2,50,.5);
 assert.deepEqual(hit.row,[5,2,3,9]);assert.equal(hit.index,1);
});
test('symmetric ellipsoids keep their aspect and the centre plane',()=>{
 const s=organicPreset('ear');
 symmetry(s,null,true);
 const h={kind:'blobs',i:3},mate=partner(s,h);
 assert.ok(mate>3);
 changeRow(s,h,resized(s.blobs[3],12));
 assert.deepEqual(s.blobs[mate],[-3,0,23,12,9,13.5]);
 const n=s.blobs.length,a=addBlob(s,h);assert.equal(s.blobs.length,n+2);
 erase(s,a);assert.equal(s.blobs.length,n);
});

test('find the organic editor by a gesture or shape as well as its name',()=>{
 const organic={name:'有機造形',category:'立体編集'};
 const commands=[{name:'線分',category:'作図'},organic];
 for(const word of ['手描き','線を描く','フリーハンド','しっぽ','制御点 太さ','左右対称 U字','freehand','関節で曲げる','表面を伸ばす','2方向','盛り線']){
  assert.deepEqual(searchCommands(commands,word),[organic]);
 }
});
