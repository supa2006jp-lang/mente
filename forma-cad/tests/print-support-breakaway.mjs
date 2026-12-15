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
R.setOC(await init({wasmBinary:await fs.readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
const near=(a,b)=>assert(Math.abs(a-b)<1e-5,`${a} != ${b}`),bounds=s=>{const b=s.boundingBox;try{return b.bounds;}finally{b.delete();}},record=(id,s)=>{try{return {kind:'cadop',id,outputs:[{id,brep:s.serialize(),...s.mesh()}],remove:[]};}finally{s.delete();}};
const opts={...printSupportDefaults,...printSupportNewDefaults,type:'printSupport',target:'top',id:'support',
 contactLines:false,wallTies:false,wallRoof:false,wallBottomSkin:false,connectFeet:false,preview:true};


const tee=()=>R.makeBox([-4,0,0],[0,48,20]).fuse(R.makeBox([-4,0,19],[32,48,23]));
const edge=()=>R.draw([0,0]).lineTo([26,19]).lineTo([26,23]).lineTo([-4,23]).lineTo([-4,5]).close().sketchOnPlane('XZ').extrude(-48);
const flat=()=>R.makeBox([0,0,25],[48,26,30]);
const p={...opts,...printSupportNewDefaults,contactLines:false,wallTies:false,sideGap:1,keepRibThickness:true,alignSideGapRibs:true,sectionSideGapRibs:true};
const from=r=>R.deserializeShape(r.outputs[0].brep).asShape3D();

const options={firstLayerLink:true,firstLayerWidth:4,firstLayerPitch:22,firstLayerHeight:.2,firstLayerReach:16,
 perforate:true,perforationWidth:.8,perforationLayers:3,perforationLength:4,perforationPitch:22};
for(const [k,v]of Object.entries(options))assert.equal(validatePrintSupportPreset(options)[k],v);
const feature=s=>[record('top',s)];
const make=(doc,input={})=>{
 const result=runOperation(doc,{...p,...input});
 assert(result.supportPreview.exportStatus.ok,JSON.stringify(result.supportPreview.exportStatus.issues));
 return result;
};

const plan={...options,firstLayerNeck:true,firstLayerNeckWidth:1.2,linkedPerforations:true,wallTies:true,tieInterval:9};
for(const [key,value]of Object.entries(plan))assert.equal(validatePrintSupportPreset(plan)[key],value);
for(const invalid of [{firstLayerNeck:1},{linkedPerforations:0},{firstLayerNeckWidth:.2},{firstLayerNeckWidth:4}])
 assert.throws(()=>validatePrintSupport({...p,...plan,...invalid}));
const doc=feature(tee());
const baseline=make(doc,{firstLayerLink:true}),cut=make(doc,{firstLayerLink:true,firstLayerNeck:true,firstLayerNeckWidth:1.2});
const body=tee(),support=from(cut);
near(R.measureDistanceBetween(body,support),0);near(overlap(body,support),0);
assert(cut.analysis.printSupport.material.volume<baseline.analysis.printSupport.material.volume);
const sample=(shape,a,b)=>{const tool=R.makeBox(a,b);try{return overlap(tool,shape);}finally{tool.delete();}};
for(const {from:[x,y],length:d}of cut.analysis.printSupport.firstLayer.links){
 near(sample(support,[x,y-3,0],[x+.1,y+3,.2]),.1*1.2*.2);
 assert(sample(support,[x+.9*d,y-3,0],[x+d,y+3,.2])>.1*d*3.4*.2);
 near(sample(support,[x,y-3,.21],[x+d-.01,y+3,.3]),0);
}
body.delete();support.delete();
console.log('Model-side neck, full foot, zero penetration, settings OK');

const part=feature(flat()),made=make(part,plan),folds=made.analysis.printSupport.finishing.perforation;
assert.equal(folds.cuts.length,2);
assert.equal(made.analysis.printSupport.components,1);
const shape=from(made);
for(const fold of folds.cuts){
 const x=fold.at;
 assert(fold.upper&&fold.lower);
 for(const z of [.12,24.5,9.1])near(sample(shape,[x-.1,0,z],[x+.1,26,z+.1]),0);
 // At 9.3 a retained web crosses the rib, but never the tie between ribs.
 near(sample(shape,[x-.1,2,9.3],[x+.1,7,9.4]),0);
 // Matched ties on either side of the slit must still meet the ribs.
 for(const offset of [-1.2,1.2])assert(sample(shape,[x+offset-.1,.2,9.1],[x+offset+.1,25.8,9.3])>.4);
 for(const row of folds.rows.filter(r=>r.at===x)){
  const y=made.supportPreview.ribs.find(r=>r.id===row.id).center;
  const z=row.webs[0];
  near(sample(shape,[x-.1,y-.1,z],[x+.1,y+.1,z+row.bridge]),.04*row.bridge);
  near(sample(shape,[x-.1,y-.1,z-.3],[x+.1,y+.1,z-.1]),0);
 }
}
shape.delete();
const legacy=make(part,{...plan,linkedPerforations:false}),original=from(legacy);
assert(!legacy.analysis.printSupport.finishing.perforation.cuts);
assert(sample(original,[folds.cuts[0].at-.1,0,0],[folds.cuts[0].at+.1,26,.1])>.3);
original.delete();
console.log('Matched cuts through both skins, two-sided ties, retained web thickness, legacy mode OK');

const testSettings={...plan,...supportGoal('release',p),firstLayerLink:true,firstLayerNeck:true,contactLines:true};
const full=make(doc,testSettings),again=runOperation(doc,{...p,...testSettings,preview:false,saveSupportExport:true});
near(again.analysis.printSupport.material.volume,full.analysis.printSupport.material.volume);
assert(again.analysis.supportExport.complete);
const zip=unzipSync(printSupport3mf(full.supportPackage));
assert(strFromU8(zip['Metadata/model_settings.config']).includes('support_blocker'));
for(const [model,extra]of [[tee(),{ribAngle:31}],[edge(),{}],[flat(),{wallDirection:'y',contactLines:true}]]){
 const r=make(feature(model),{...plan,...extra}),a=r.analysis.printSupport;
 assert(a.finishing.perforation.cuts.length);
}
assert(!make(part,{...plan,perforationPitch:90}).analysis.printSupport.finishing.perforation.cuts.length);
console.log('Preview and saved geometry, in-memory 3MF, inclined and rotated ribs, short runs OK');
