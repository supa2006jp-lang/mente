import test,{before} from 'node:test';
import assert from 'node:assert/strict';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import fs from 'node:fs';
import {runOperation} from '../src/kernel.js';
import {defaults} from '../src/geometry.js';
import {organicPreset} from '../src/organic-profile.js';
import {jointPlan,removeJoint,newJoint} from '../src/organic-joints.js';
import {standUp} from '../src/organic-stance.js';
import {massProperties} from '../src/organic-analysis.js';
import {organicSurface} from '../src/organic-field.js';
import {inks} from '../src/organic-regions.js';

before(async()=>R.setOC(await init({wasmBinary:fs.readFileSync(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url))})));
const box={...defaults,kind:'extrusion',name:'胴体',id:'box',profile:'rect',width:94,height:36,depth:32};
const j=x=>({axis:'X',center:[x,0,16]});
const dot=(id,x,ink)=>({id,kind:'oval',center:[x,0,32],normal:[0,0,1],width:7,height:8,depth:2,ink,name:'模様 '+id});
const s={...organicPreset('body'),id:'figure',blobs:[],targets:['box'],joint:{...j(-14),more:[j(14)]},
 regions:[dot(1,-14,1),dot(2,4,2),dot(3,33,3)]};

test('two keys preserve paired sockets, crossing colours, individual regions and the palette',()=>{
 const preview=runOperation([box],{...s,type:'organicPreview'});
 assert.equal(preview.info.keyFits,true);
 const out=runOperation([box],s),a=out.analysis.organic;
 assert.equal(a.joints.length,2);assert.equal(a.partNames.length,9);
 const ids=out.outputs.map(o=>o.id);
 assert.deepEqual(ids,a.partNames.map(n=>n.id));
 assert.deepEqual(ids,['figure','figure-region-1','figure-side','figure-side-region-1','figure-side-region-2','figure-side-2','figure-side-2-region-3','figure-B4','figure-B4-2']);
 assert.deepEqual(out.outputs.map(o=>o.materialColor.color),[0,1,0,1,2,0,3,0,0].map(i=>inks[i]));
 const volumes=out.outputs.slice(0,-2).map(o=>o.shapeMetrics.volume);
 assert.ok(volumes.every(v=>v>0));
 assert.ok(Math.abs(volumes[1]-volumes[3])<.001);
 const v=volumes.reduce((x,y)=>x+y,0);
 assert.ok(Math.abs(v-a.originalVolume)<.001);
 const mono=runOperation([box],{...s,regions:[]});
 assert.equal(mono.outputs.length,5);assert.ok(Math.abs(mono.analysis.organic.originalVolume-v)<.001);
 const shapes=out.outputs.slice(0,-2).map(o=>R.deserializeShape(o.brep).asShape3D());
 try{
  for(const [i,c] of shapes.entries())for(const d of shapes.slice(i+1)){
   const overlap=c.intersect(d);try{assert.ok(Math.abs(R.measureVolume(overlap))<.00001);}finally{overlap.delete();}
  }
 }finally{shapes.forEach(o=>o.delete());}
});
test('an unsafe second plane, missing ink or hidden region cannot lose a part silently',()=>{
 const bad={...s,joint:{...j(-14),more:[j(0)]}};
 assert.match(runOperation([box],{...bad,type:'organicPreview'}).info.keyError,/B4 2/);
 assert.throws(()=>runOperation([box],bad),/B4 2/);
 assert.throws(()=>runOperation([box],{...s,regions:[dot(1,63,3)]}),/模様 1/);
 assert.throws(()=>jointPlan({joint:{...j(0),more:new Array(5).fill(j(10))}}),/5か所/);
 const obj={joint:j(0)},ui={};newJoint(obj,ui,[20,0,16]);
 assert.equal(ui.jointIndex,1);ui.jointIndex=0;removeJoint(obj,ui);
 assert.deepEqual(obj,{joint:j(20)});removeJoint(obj,ui);assert.deepEqual(obj,{});
});

test('B4 on a rounded figure leaves the coloured surfaces and total volume intact',()=>{
 const raw={...organicPreset('cub'),id:'cub',detail:'fine'};
 const grounded=standUp(raw,{footTrim:1.3,footSpan:108},massProperties(organicSurface(raw)).center);
 grounded.joint={axis:'Z',center:[0,-1,41.5]};
 const {outputs,analysis}=runOperation([],grounded);
 assert.equal(outputs.length,8);
 assert.equal(new Set(outputs.map(r=>r.materialColor.color)).size,4);
 assert.ok(outputs.every(r=>r.brep&&r.shapeMetrics.solids>0));
 const a=analysis.organic;
 assert.equal(a.joints.length,1);
 assert.ok(Math.abs(a.originalVolume-a.regions.reduce((sum,r)=>sum+r.volume,0))<1e-5);
 assert.deepEqual(a.partNames.map(p=>p.section),['A','A','B','B','B','B','B','pin']);
});
