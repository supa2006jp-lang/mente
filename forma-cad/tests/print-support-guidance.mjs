import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {unzipSync,strFromU8} from 'fflate';
import {printSupport3mf} from '../src/print-support-3mf.js';
import {supportGoal} from '../src/print-support-goals.js';
import {supportOverlapVolume as overlap} from '../src/print-support-boolean.js';
import {runOperation} from '../src/kernel.js';
import {printSupportDefaults,validatePrintSupport} from '../src/print-support.js';
import {printSupportNewDefaults} from '../src/print-support-new-defaults.js';
import {validatePrintSupportPreset} from '../src/print-support-presets.js';
import {parameterAdvice,placementAdvice,rangeAdvice} from '../src/print-support-advice.js';
R.setOC(await init({wasmBinary:await fs.readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
const near=(a,b)=>assert(Math.abs(a-b)<1e-5,`${a} != ${b}`),record=(id,s)=>{try{return {kind:'cadop',id,outputs:[{id,brep:s.serialize(),...s.mesh()}],remove:[]};}finally{s.delete();}};
const opts={...printSupportDefaults,...printSupportNewDefaults,type:'printSupport',target:'top',id:'support',
 contactLines:false,wallTies:false,wallRoof:false,wallBottomSkin:false,connectFeet:false,preview:true};


const tee=()=>R.makeBox([-4,0,0],[0,48,20]).fuse(R.makeBox([-4,0,19],[32,48,23]));
const edge=()=>R.draw([0,0]).lineTo([26,19]).lineTo([26,23]).lineTo([-4,23]).lineTo([-4,5]).close().sketchOnPlane('XZ').extrude(-48);
const flat=()=>R.makeBox([0,0,25],[48,26,30]);
const p={...opts,...printSupportNewDefaults,contactLines:false,wallTies:false,sideGap:1,keepRibThickness:true,alignSideGapRibs:true,sectionSideGapRibs:true};
const from=r=>R.deserializeShape(r.outputs[0].brep).asShape3D();

const feature=s=>[record('top',s)];
const make=(doc,input={})=>{
 const result=runOperation(doc,{...p,...input});
 assert(result.supportPreview.exportStatus.ok,JSON.stringify(result.supportPreview.exportStatus.issues));
 return result;
};

for(const lineWidth of [.2,.4,.6,.8,1]){
 const goal=supportGoal('balanced',{lineWidth});
 const input={...p,lineWidth,ribAngle:31,protectHinge:true,firstLayerHeight:.24,...goal};
 const v=validatePrintSupport(input);
 assert.equal(v.firstLayerHeight,.24);assert(v.protectHinge);assert.equal(v.ribAngle,31);
 assert.equal(v.firstLayerNeckWidth,Math.max(1.2,2*lineWidth));
 assert.equal(parameterAdvice(input),null);
 const preset=validatePrintSupportPreset(goal);
 for(const [key,value]of Object.entries(goal))assert.equal(preset[key],value,key);
}

function correct(input,key,bounds){
 const raw={...p,...input};
 assert.throws(()=>validatePrintSupport(raw),undefined,key);
 const advice=bounds?rangeAdvice(raw,{key,label:key,...bounds}):parameterAdvice(raw);
 assert.equal(advice?.key,key);
 assert(advice.action&&advice.cause);
 validatePrintSupport({...raw,...advice.changes});
 return advice.changes;
}
const settings={...supportGoal('balanced',{lineWidth:.6}),sideGap:.5,lineWidth:.6,contactLines:true};
correct({...settings,firstLayerNeckWidth:4},'firstLayerNeckWidth');
correct({...settings,firstLayerPitch:5,firstLayerWidth:6},'firstLayerPitch');
correct({...settings,firstLayerWidth:1},'firstLayerWidth');
correct({...settings,perforationWidth:.4},'perforationWidth');
correct({...settings,snapWidth:.4},'snapWidth');
correct({...settings,wallThickness:.6},'wallThickness');
correct({...settings,mode:'face',faces:[]},'mode');
correct({wallPitch:2,wallThickness:2},'wallPitch');
correct({topGap:.41},'topGap');
correct({...settings,firstLayerNeckWidth:40},'firstLayerNeckWidth',{min:.2,max:16});
correct({...settings,snapWidth:5},'snapWidth',{min:.2,max:4});
correct({...settings,firstLayerWidth:12,firstLayerPitch:2},'firstLayerPitch',{min:5,max:100});
correct({wallPitch:NaN},'wallPitch',{min:2,max:15});
correct({roofLayers:2.1},'roofLayers',{min:1,max:6,integer:true});
correct({layerHeight:.5,topGap:.5},'layerHeight',{min:.06,max:.4});
correct({layerHeight:NaN,topGap:NaN},'layerHeight',{min:.06,max:.4});
correct({...settings,lineWidth:.8},'interfaceLineWidth');
assert.equal(rangeAdvice({...settings,firstLayerWidth:1},{key:'firstLayerWidth',min:.4,max:16}),null);
const contact=correct({lineWidth:.8,contactLines:true},'interfaceLineWidth');
assert.deepEqual(contact,{interfaceLineWidth:.8,bottomInterfaceLineWidth:.8});
const hint=(kind,input={},other={})=>placementAdvice({...p,...input},{supportAdjustmentHints:[{kind,...other}]});
assert.deepEqual(hint('base-blocked',{baseMode:'bed'}).changes,{baseMode:'bedOrModel'});
assert.equal(hint('no-width').key,'sideGap');
assert(!hint('no-width').changes);
assert(!hint('rib-limit',{wallPitch:15}).changes);
assert.equal(hint('skin-clearance',{roofLayers:3},{available:.35}).changes.roofLayers,1);
const selection={bodyId:'top',point:[1,2,3]},local={baseMode:'bed',faceOverrides:[{selection}]};
assert.equal(hint('base-blocked',local,{selection}).key,'support-coverage');
assert.equal(hint('base-blocked',local,{selection:{bodyId:'top',point:[3,2,1]}}).key,'baseMode');
assert.equal(placementAdvice(p,Error('unknown')),null);
console.log('Goals, saved settings, suggested fixes, geometry hints OK');

const doc=feature(tee()),result=make(doc,settings),a=result.analysis.printSupport;
assert.equal(a.components,1);assert.equal(a.firstLayer.neckWidth,1.2);
assert(a.firstLayer.links.length&&a.finishing.ears.length&&a.finishing.perforation.cuts.length);
assert(a.finishing.necks.length&&a.finishing.notches.length);
const body=tee(),support=from(result);
try{near(R.measureDistanceBetween(body,support),0);near(overlap(body,support),0);}
finally{body.delete();support.delete();}
const again=runOperation(doc,{...p,...settings,preview:false,saveSupportExport:true});
near(again.analysis.printSupport.material.volume,a.material.volume);
assert(again.analysis.supportExport.complete);
const zip=unzipSync(printSupport3mf(result.supportPackage));
assert(strFromU8(zip['Metadata/model_settings.config']).includes('support_blocker'));
assert(make(feature(edge()),settings).analysis.printSupport.firstLayer.links.length);
assert.equal(make(feature(flat()),settings).analysis.printSupport.firstLayer.links.length,0);
console.log('Links on a supported edge, release geometry, in-memory 3MF and no overlap OK');
