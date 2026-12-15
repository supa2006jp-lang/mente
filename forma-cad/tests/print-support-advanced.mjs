import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {supportGapMap} from '../src/print-support-gap-map.js';
import {inspectSupportRemoval} from '../src/print-support-removal.js';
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

const preview=(doc,config={})=>{
 const result=runOperation(doc,{...opts,...config});
 assert(result.supportPreview.exportStatus.ok,JSON.stringify(result.supportPreview.exportStatus.issues));
 return result;
};
const shape=r=>R.deserializeShape(r.outputs[0].brep).asShape3D();
function distance(s,point){
 const probe=R.makeVertex(point);
 try{return R.measureDistanceBetween(s,probe);}finally{probe.delete();}
}
const tilted=[record('top',wedge(16,30)),base()];
const configured={limitSlope:true,supportAngle:45,normalGap:true,adaptivePitch:true,surfaceTabs:true,roofTabLength:5};
for(const k of ['limitSlope','normalGap','surfaceTabs','adaptivePitch'])assert.throws(()=>validatePrintSupport({...opts,[k]:1}));
assert.throws(()=>validatePrintSupport({...opts,supportAngle:91}));
assert.throws(()=>validatePrintSupport({...opts,supportCuts:[{axis:2,at:2,width:.6}]}));
for(const [key,v]of Object.entries(configured))assert.equal(validatePrintSupportPreset(configured)[key],v);
assert.throws(()=>preview(tilted,{limitSlope:true,supportAngle:12}),/角度/);
const corrected=preview(tilted,{...manual,limitSlope:true,supportAngle:10,normalGap:true});
const part=shape(corrected);
for(const x of [3,14,31]){
 near(distance(part,[x,10,16+.35*x]),.3);
 near(distance(part,[x,10,4+.15*x]),.2);
}
part.delete();
const cyl=[record('top',R.makeCylinder(10,26,[0,-13,25],[0,1,0]))];
const round=preview(cyl,{normalGap:true,limitSlope:true,supportAngle:45});
const roundShape=shape(round);
near(distance(roundShape,[6,round.supportPreview.ribs[1].center,17]),.3);
assert(Math.abs(bounds(roundShape)[1][0]-7)<.55);
roundShape.delete();
const changed=preview(cyl,{faceOverrides:[{selection:round.supportPreview.coverage[0].selection,
 wallThickness:1.1,topGap:.6,wallPitch:5}],normalGap:true});
const shape2=shape(changed);
near(distance(shape2,[0,changed.supportPreview.ribs[1].center,15]),.6);
assert(changed.supportPreview.ribs.every(r=>Math.abs(r.thickness-1.1)<1e-6));
shape2.delete();
console.log('Slope exclusion, manual override, normal gaps on both faces, cylinder trim and per-face settings OK');
const ramp=[record('top',R.draw([0,14]).lineTo([40,54]).lineTo([40,56]).lineTo([0,56]).close().sketchOnPlane('XZ').extrude(-30))];
const tight=supportGapMap(preview(ramp));
const fixed=supportGapMap(preview(ramp,{normalGap:true}));
assert(tight.stats.near>0);assert(fixed.stats.ok>0);assert(fixed.stats.near<tight.stats.near);
for(const layer of [tight,fixed]){layer.dots.geometry.dispose();layer.dots.material.dispose();}
const ribs=preview(ramp,{wallDirection:'y',adaptivePitch:true}).supportPreview.ribs;
assert(new Set(ribs.slice(1).map((r,i)=>(r.center-ribs[i].center).toFixed(2))).size>1);
console.log('Adaptive spacing and measured gap labels OK');
const detail={...printSupportNewDefaults,...configured,roofSeams:true,bottomSeams:true,roofSectionLength:15,bottomSectionLength:15};
const tabs=preview(tilted,detail).analysis.printSupport;
assert(tabs.roof.tabs.count>0);assert(tabs.roof.seams.count>0);assert(tabs.bottomSkin.seams.count>0);
const sphere=preview([record('top',R.makeSphere(10).translate([0,0,25]))],{...detail,roofSectionLength:10,bottomSectionLength:10});
assert(sphere.analysis.printSupport.roof.seams.count);
const flat=[record('top',R.makeBox([0,0,22],[42,26,25]))];
const slit={axis:0,at:15.5,width:.6};
const cutBase={wallRoof:true,wallBottomSkin:true,wallTies:true};
const solidReference=preview(flat,cutBase);
const wide=preview(flat,{...cutBase,topGap:.9});
wide.analysis.printSupport.topGap=.3;
const far=supportGapMap(wide);
assert(far.stats.far>0);
far.dots.geometry.dispose();far.dots.material.dispose();
for(const [cut,n]of [[slit,2],[{...slit,start:2,end:23},1]]){
 const result=preview(flat,{...cutBase,supportCuts:[cut]});
 const a=result.analysis.printSupport;
 assert.deepEqual(result.supportPackage.blockers,solidReference.supportPackage.blockers);
 const committed=runOperation(flat,{...opts,...cutBase,supportCuts:[cut],preview:false,saveSupportExport:true});
 near(committed.analysis.printSupport.material.volume,a.material.volume);
 assert.equal(a.components,n);assert(a.supportCuts[0].removedVolume>0);
 const s=shape(result);
 assert(distance(s,[15.5,13,10])>.25);s.delete();
}
assert.throws(()=>preview(flat,{supportCuts:[{...slit,at:65}]}),/交差/);
console.log('Surface sections, tabs, partial and full slots and out-of-range rejection OK');
function box(id,x,y){
 const body=R.makeBox([x,y,0],[x+2,y+2,2]);
 try{return {id,...body.mesh()};}finally{body.delete();}
}
const moving=box('moving',0,0),obstacles=[box('ahead',4,4)];
const old=inspectSupportRemoval({moving,obstacles,allDirections:true});
const {directions}=inspectSupportRemoval({moving,obstacles,allDirections:true,diagonals:true});
assert.equal(old.directions.length,6);assert.equal(directions.length,26);
const blocked=directions.find(d=>d.vector&&d.vector[0]>0&&d.vector[1]>0&&d.vector[2]===0);
near(blocked.firstContact,Math.SQRT2*2);
assert.equal(inspectSupportRemoval({moving,obstacles,diagonal:blocked.diagonal}).state,'blocked');
assert(directions.some(d=>d.vector&&d.state==='clear'));
console.log('26 directions, normalized travel and diagonal-only collision OK');
