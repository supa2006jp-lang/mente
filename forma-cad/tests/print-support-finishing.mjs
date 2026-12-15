import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {hingeSizes} from '../src/offset-hinge-section.js';
import {hingeGuards} from '../src/print-support-hinge-guards.js';
import {supportHoleCylinder} from '../src/print-support-hole-protection.js';
import {supportOverlapVolume as overlap} from '../src/print-support-boolean.js';
import {pathOffset} from '../src/print-support-removal-path.js';
import {printSupport3mf} from '../src/print-support-3mf.js';
import {runOperation} from '../src/kernel.js';
import {printSupportDefaults,validatePrintSupport} from '../src/print-support.js';
import {printSupportNewDefaults} from '../src/print-support-new-defaults.js';
import {validatePrintSupportPreset} from '../src/print-support-presets.js';
R.setOC(await init({wasmBinary:await fs.readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
const near=(a,b)=>assert(Math.abs(a-b)<1e-5,`${a} != ${b}`),bounds=s=>{const b=s.boundingBox;try{return b.bounds;}finally{b.delete();}},record=(id,s)=>{try{return {kind:'cadop',id,outputs:[{id,brep:s.serialize(),...s.mesh()}],remove:[]};}finally{s.delete();}};
const wedge=(z,w,base=false)=>R.draw([0,base?0:z]).lineTo([40,base?0:w]).lineTo([40,base?w:34]).lineTo([0,base?z:34]).close().sketchOnPlane('XZ').extrude(-20);
const base=()=>record('platform',wedge(4,10,true));
const opts={...printSupportDefaults,...printSupportNewDefaults,type:'printSupport',target:'top',id:'support',
 contactLines:false,wallTies:false,wallRoof:false,wallBottomSkin:false,connectFeet:false,preview:true};
const manual={mode:'face',faces:[{bodyId:'top',point:[20,10,23],normal:[.35,0,-1]}]};


const native=result=>R.deserializeShape(result.outputs[0].brep).asShape3D();
const flat=[record('top',R.makeBox([0,0,25],[42,26,30]))];
const setup={nipperAccess:true,nipperDepth:4,nipperHeight:4,snapEnd:'both',snapWidth:.45,snapLayers:2,
 brimEars:true,earDiameter:9,earLayers:1,ribAngle:30,protectHinge:true,hingeMargin:.6};
const preset=validatePrintSupportPreset(setup);
for(const [key,value]of Object.entries(setup))assert.equal(preset[key],value);
for(const patch of [{snapWidth:.1},{snapWidth:.8},{snapLayers:1.5},{earDiameter:1},{ribAngle:181},{nipperDepth:NaN},{protectHinge:'on'}])
 assert.throws(()=>validatePrintSupport({...opts,...setup,...patch}));
const settings={...opts,...printSupportNewDefaults,...setup};
const built=runOperation(flat,settings);
const a=built.analysis.printSupport,info=a.finishing;
assert(built.supportPreview.exportStatus.ok);
assert.equal(info.angle,30);assert.equal(a.components,1);assert(a.reinforcements>0);
assert(info.ears.length&&info.notches.length&&info.necks.length===a.count*2);
assert.equal(info.guards.length,0);
for(const rib of built.supportPreview.ribs){
 const at=[];
 for(let i=0;i<rib.vertices.length;i+=3)at.push(rib.vertices[i+1]*Math.sqrt(.75)-rib.vertices[i]/2);
 near(Math.max(...at)-Math.min(...at),.8);
}
const exact=native(built);near(bounds(exact)[0][2],0);near(bounds(exact)[1][2],24.7);exact.delete();
const skew=runOperation(flat,{...settings,ribAngle:45,contactLines:false,wallWindows:true});
assert(skew.supportPreview.exportStatus.ok);
assert(skew.analysis.printSupport.finishing.notches.length>=2);
const order=runOperation([],{type:'printSupportRemovalSections',brep:skew.outputs[0].brep,wallThickness:.8,
 ribs:skew.supportPreview.ribs,obstacles:[skew.supportPackage.bodies[0]]});
assert(order.cuts.length>0&&order.cuts.every(c=>c.angle===45));
assert.equal(order.steps.length,order.parts.length);
assert(order.parts.every(mesh=>mesh.vertices.every((x,i)=>i%3!==0||x>=-5&&x<=47)));
const plain=runOperation(flat,{...opts,wallDirection:'x',sideGap:0});
const thinned=runOperation(flat,{...opts,wallDirection:'x',sideGap:0,snapEnd:'top',snapWidth:.45,snapLayers:2});
const original=native(plain),reduced=native(thinned);
const notch=R.makeBox([-2,-2,24.2],[48,28,24.4]);
near(overlap(reduced,notch)/overlap(original,notch),.45/.8);
notch.delete();original.delete();reduced.delete();
const wedgeResult=runOperation([record('top',wedge(16,30)),base()],{...opts,...setup,...manual,ribAngle:-32});
assert(wedgeResult.supportPreview.exportStatus.ok);
assert.equal(wedgeResult.analysis.printSupport.finishing.ears.length,0);
assert(wedgeResult.analysis.printSupport.finishing.necks.length);
console.log('Preset, free angle, sloping web, contact skins, access, neck thickness, bed ears OK');

const crop={type:'printSupportCoupon',settings,x:15,y:10,width:20,depth:18};
const sample=runOperation(flat,crop);
assert(sample.status.ok);assert.deepEqual(sample.pkg.bodies.map(r=>r.id),['top','support']);
const ext=(mesh,k)=>mesh.vertices.filter((_,i)=>i%3===k);
near(Math.min(...ext(sample.pkg.bodies[0],2))-Math.max(...ext(sample.pkg.bodies[1],2)),.3);
for(const part of [...sample.pkg.bodies,...sample.pkg.blockers]){
 for(const [k,size]of [[0,10],[1,9]])assert(ext(part,k).every(v=>Math.abs(v)<size+.001));
}
assert((await printSupport3mf(sample.pkg)).length>100);
assert.throws(()=>runOperation(flat,{...crop,x:500}),/リブがありません/);
assert.throws(()=>runOperation(flat,{...crop,depth:190}),/中心位置/);
console.log('Capped coupon, true air gap, blocker crop, in-memory 3MF and out-of-range rejection OK');

const parts=[record('a',R.makeBox([-18,-13,0],[18,13,16])),record('b',R.makeBox([-18,-13,16],[18,13,23]))];
const spec={type:'offsetHinge',target:'a',other:'b',...hingeSizes.large,mount:'side',printPose:true,bedEnd:'positive',bodyMode:'container',latch:true,reinforce:true,openAngle:72.5};
const hinge={...runOperation(parts,spec),kind:'cadop',spec,id:'hinged'};
const project=[...parts,hinge];
const guards=hingeGuards(project,'a');
assert.deepEqual(guards.map(g=>g.kind),['hinge','latch']);
const moved=hingeGuards([...project,{spec:{type:'move',rotation:[0,0,90],x:3,y:0,z:0},outputs:[{id:'a'},{id:'b'}]}],'a');
near(moved[0].center[0],3-guards[0].center[1]);
const guarded=runOperation(project,{...opts,target:'a',protectHinge:true,limitSlope:true,supportAngle:50,sideGap:0,wallPitch:6});
assert(guarded.supportPreview.exportStatus.ok);
const ribs=native(guarded);
for(const protection of guards){
 const mask=supportHoleCylinder(protection);
 assert(overlap(mask,ribs)<.0001);mask.delete();
}
ribs.delete();
assert(guarded.supportPackage.blockers.length>=guards.length);
console.log('Actual hinge, latch, transformed positions and reserved volumes OK');

const frame=R.makeBox([-3,-3,0],[3,3,14]).fuse(R.makeBox([-18,-14,0],[18,14,2])).fuse(R.makeBox([-18,-14,12],[18,14,14]));
const doc=[record('top',frame)],trap={...opts,...printSupportNewDefaults,keepRibThickness:true,alignSideGapRibs:true,sectionSideGapRibs:true};
const captive=runOperation(doc,trap);
const suggestion=runOperation([],{type:'printSupportCuts',obstacles:[captive.supportPackage.bodies[0]],brep:captive.outputs[0].brep,ribs:captive.supportPreview.ribs});
assert.equal(suggestion.cuts.length,1);assert.equal(suggestion.steps.length,2);assert.equal(suggestion.remaining.length,0);
const split=runOperation(doc,{...trap,supportCuts:suggestion.cuts,preview:false,saveSupportExport:true});
assert.equal(split.analysis.printSupport.components,2);
const box=R.makeBox([0,0,0],[3,3,3]),obstacle=R.makeBox([-2,-2,-3],[4,5,-1]);
const motion={type:'printSupportPath',moving:{id:'box',...box.mesh()},obstacles:[{id:'base',...obstacle.mesh()}],
 first:{axis:0,sign:1},second:{axis:2,sign:-1},distance:6};
box.delete();obstacle.delete();
const path=runOperation([],motion);
assert.equal(path.state,'clear');assert.deepEqual(pathOffset(path,7),[6,0,-1]);
const short=runOperation([],{...motion,distance:2});
assert.equal(short.state,'blocked');near(short.firstContact,3);
assert.equal(runOperation([],{...motion,first:motion.second}).stage,1);
assert.equal(runOperation([],{...motion,second:null}).state,'clear');
console.log('Captive support split, apply, first/second leg collisions and auto turn OK');
