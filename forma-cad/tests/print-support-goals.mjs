import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {unzipSync,strFromU8} from 'fflate';
import {printSupport3mf} from '../src/print-support-3mf.js';
import {comparisonDefaults,comparisonLayout} from '../src/print-support-coupon-settings.js';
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
for(const input of [{perforate:1},{firstLayerHeight:1},{firstLayerWidth:.2},{firstLayerPitch:3},
 {firstLayerWidth:9,firstLayerPitch:8},{perforationWidth:.1},{perforationLayers:1.5},{perforationPitch:0}])
 assert.throws(()=>validatePrintSupport({...p,...options,...input}));
const feature=s=>[record('top',s)];
const make=(doc,input={})=>{
 const result=runOperation(doc,{...p,...input});
 assert(result.supportPreview.exportStatus.ok,JSON.stringify(result.supportPreview.exportStatus.issues));
 return result;
};
const y=feature(tee());
const plain=make(y),linked=make(y,{firstLayerLink:true});
const initial=from(plain),withLinks=from(linked),target=tee();
assert(R.measureDistanceBetween(initial,target)>.1);
near(R.measureDistanceBetween(withLinks,target),0);near(overlap(withLinks,target),0);
const extra=withLinks.cut(initial);
near(bounds(extra)[0][2],0);near(bounds(extra)[1][2],.2);
assert.equal(linked.analysis.printSupport.firstLayer.links.length,2);
for(const s of [extra,initial,withLinks,target])s.delete();

for(const [part,settings]of [[edge(),{}],[tee().rotate(32,[0,0,0],[0,0,1]),{ribAngle:32}],
 [tee().translate([0,0,4]),{bedZ:4,firstLayerHeight:.25}]]){
 const r=make(feature(part.clone()),{firstLayerLink:true,...settings});
 assert(r.analysis.printSupport.firstLayer.links.length);
 const s=from(r);
 near(overlap(s,part),0);near(R.measureDistanceBetween(s,part),0);
 s.delete();part.delete();
}
// The left and right rib bases must both reach a single sharp bed edge.
const wedge=R.draw([0,0]).lineTo([26,19]).lineTo([26,23]).lineTo([-26,23]).lineTo([-26,19]).close().sketchOnPlane('XZ').extrude(-48);
const twin=make(feature(wedge.clone()),{firstLayerLink:true});
const directions=twin.analysis.printSupport.firstLayer.links.map(l=>Math.sign(l.to[0]-l.from[0]));
assert(directions.includes(1)&&directions.includes(-1));
const sides=from(twin);
near(overlap(sides,wedge),0);
for(const s of sides.solids){near(R.measureDistanceBetween(s,wedge),0);s.delete();}
sides.delete();wedge.delete();
const blocked=make(y,{firstLayerLink:true,noSupport:[[-1,0,2,48]]});
assert.equal(blocked.analysis.printSupport.firstLayer.links.length,0);
assert(make(feature(flat()),{firstLayerLink:true}).analysis.printSupport.firstLayer.reason);
console.log('Bed-only bands, edge, rotation, protected zone and shifted Z OK');

const slotted=make(y,options),info=slotted.analysis.printSupport.finishing.perforation;
assert(info.holes>0&&info.rows.length>=2);
const rib=slotted.supportPreview.ribs.find(r=>r.id===info.rows[0].id);
const {axis,at,levels,length,bridge}=info.rows[0];
near(levels[1]-levels[0],bridge+length);
const point=z=>axis?[at,rib.center,z]:[rib.center,at,z];
const tool=z=>{const c=point(z);return R.makeBox(c.map(v=>v-.1),c.map(v=>v+.1));};
const hole=tool(levels[0]+length/2),web=tool(levels[0]+length+bridge/2),support=from(slotted);
near(overlap(hole,support),0);near(overlap(web,support),.008);
for(const s of [hole,web,support])s.delete();
assert.equal(slotted.analysis.printSupport.components,plain.analysis.printSupport.components);
const replay=runOperation(y,{...p,...options,preview:false,saveSupportExport:true});
assert(replay.analysis.supportExport.complete);
near(replay.analysis.printSupport.material.volume,slotted.analysis.printSupport.material.volume);
assert.equal(make(y,{perforate:true,perforationPitch:80}).analysis.printSupport.finishing.perforation.holes,0);
for(const name of ['adhesion','release','strength','material']){
 const preset=supportGoal(name,p);
 for(const w of [.2,.4,.6,.8,1])validatePrintSupport({...p,contactLines:false,lineWidth:w,...supportGoal(name,{lineWidth:w})});
 assert(!('mode' in preset||'wallDirection' in preset||'layerHeight' in preset));
}
console.log('Four purposes, retained bridges, real slots and replay OK');

const doc=feature(flat()),settings={...p,contactLines:true,wallTies:true,snapEnd:'both',perforate:true};
const crop={type:'printSupportCoupon',settings,x:20,y:12,width:24,depth:24};
const size=(v,k)=>v.filter((n,i)=>i%3===k);
for(const kind of ['snapWidth','topGap','interfaceSpacing']){
 const values=comparisonDefaults(settings,kind);
 const sample=runOperation(doc,{...crop,comparison:{kind,values}});
 assert(sample.status.ok);assert.equal(sample.variants.length,3);
 assert.deepEqual(sample.variants.map(row=>row.value),values);
 assert.equal(new Set(sample.variants.map(row=>row.volume)).size,3);
 const pack=unzipSync(printSupport3mf(sample.pkg)),xml=strFromU8(pack['Metadata/model_settings.config']);
 assert.equal(xml.match(/<plate>/g).length,1);
 assert.equal(xml.match(/subtype="support_blocker"/g).length,sample.pkg.blockers.length);
 for(const [i,row]of sample.variants.entries()){
  assert(xml.includes(row.name));assert.equal(row.label,'ABC'[i]);
  const pieces=sample.pkg.bodies.filter(s=>s.sample===i);
  assert.equal(pieces.length,2);
  for(const m of pieces.concat(sample.pkg.blockers.filter(s=>s.sample===i))){
   for(const k of [0,1])assert(size(m.vertices,k).every(n=>Math.abs(n-row.position[k])<12.001));
  }
  const [model,wall]=pieces;
  const gap=Math.min(...size(model.vertices,2))-Math.max(...size(wall.vertices,2));
  near(gap,kind==='topGap'?values[i]:settings.topGap);
 }
}
assert.equal(comparisonLayout(24,24).columns,3);
assert.equal(comparisonLayout(104,22).columns,1);
assert.equal(comparisonLayout(78,72).columns,2);
assert.throws(()=>comparisonLayout(100,80),/A1 mini/);
assert.throws(()=>runOperation(doc,{...crop,comparison:{kind:'topGap',values:[.3,.3,.6]}}),/異なる/);
assert.throws(()=>runOperation(doc,{...crop,comparison:{kind:'snapWidth',values:[.39,.4,.6]}}),/試験片 A/);
console.log('Three comparison modes, blockers, one A1 mini plate, in-memory 3MF, invalid values OK');
