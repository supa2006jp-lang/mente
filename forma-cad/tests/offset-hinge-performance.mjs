import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import * as R from 'replicad';
import {defaults} from '../src/geometry.js';
import {hingeSizes} from '../src/offset-hinge-section.js';
import {hingePrintCheck} from '../src/offset-hinge-print.js';
import {runOperation} from '../src/kernel.js';

R.setOC(await init({wasmBinary:await readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
const outline=[[-28,-14],[-14,-28],[14,-28],[28,-14],[28,14],[14,28],[-14,28],[-28,14]];
const features=[0,16].map((z,i)=>({...defaults,id:i?'lid':'case',kind:'extrusion',profile:'region',
 depth:i?8:16,z,region:{plane:'XY',offset:z,outer:outline,holes:[]}}));
const hinge={type:'offsetHinge',id:'test',target:'case',other:'lid',...hingeSizes.standard,
 rootFillet:2,roundEdges:true,reinforce:true,printPose:true,checkSwing:true,bodyMode:'container',cover:true};
const timed=(name,spec)=>{
 const start=performance.now(),result=runOperation(features,spec);
 console.log(name,Math.round(performance.now()-start),'ms');
 return result;
};
const preview=timed('Selected pose',{...hinge,diagnosePrint:'current'});
const current=preview.analysis.offsetHinge;
assert.equal(current.swing.samples,188);
assert.deepEqual(current.swing.rigid,[]);assert.ok(current.swing.relief&&current.cover.supportless.applied);
assert.ok(current.printCheck.pending);assert.equal(current.printCheck.rows.length,1);
assert.equal(current.printCheck.recommended,undefined);
assert.equal(current.printCheck.rows[0].key,current.printCheck.current);
const {printCheck}=timed('Additional poses',{type:'hingePrintComparison',hinge,current});
const full=timed('All poses',{...hinge,diagnosePrint:true});
assert.deepEqual(printCheck,full.analysis.offsetHinge.printCheck);
assert.deepEqual({...current,printCheck},full.analysis.offsetHinge);
assert.deepEqual(preview.outputs.map(o=>o.shapeMetrics),full.outputs.map(o=>o.shapeMetrics));
const fail=()=>assert.fail('Unexpected alternative geometry');
assert.deepEqual(hingePrintCheck({...hinge,diagnosePrint:'current'},current,preview.outputs,fail),current.printCheck);
const unplaced={...hinge,printPose:false,diagnosePrint:'current'};
assert.deepEqual(hingePrintCheck(unplaced,current,[],fail).rows,[]);
for(const [source,expected] of [[current,2],[{...current,extensionMode:'center'},1]]){
 let n=0;
 const report=hingePrintCheck(hinge,source,null,()=>{n++;throw Error('Unavailable direction');});
 assert.equal(n,expected);assert.deepEqual(report.rows[0],current.printCheck.rows[0]);
 assert.equal(report.recommended,report.current);
}
console.log('Current pose, on-demand comparison, full motion report and solid measurements agree');
