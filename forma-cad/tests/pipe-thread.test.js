import assert from 'node:assert/strict';
import {before,test} from 'node:test';
import {readFile} from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {defaults,validateProject} from '../src/geometry.js';
import {runOperation,kernelBodies} from '../src/kernel.js';
import {pipeThreadSizes,pipeThreadFields,pipeThreadSize,checkedPipeThread,nearestPipeSize} from '../src/pipe-thread.js';
import {pipeThreadTool} from '../src/pipe-thread-shape.js';
import {allThreadPullSpec} from '../src/thread-pull-spec.js';
import {pipeClearanceProfile} from '../src/thread-clearance-profile.js';
import {threadMateSource} from '../src/thread-source.js';
import {editableThread,changedThreadSpec} from '../src/thread-edit.js';
import {freeScrewSettings,screwHeadDefaults,screwNutDefaults} from '../src/free-screw-settings.js';
import {freeScrewPresetValues} from '../src/free-screw-presets.js';
import {buildQuickChange,quickEditor} from '../src/solid-quick-edit.js';
import {presetSettings} from '../src/solid-presets.js';
import {drawingThreadEntries,drawingThreadShaftEntries} from '../src/drawing-thread-geometry.js';
import {drawingThreadNoteText,drawingThreadTableText} from '../src/drawing-thread-annotations.js';
import {dimensionLabel} from '../src/drawing-dimensions.js';
import {binaryStlReport} from './stl-topology.mjs';

before(async()=>R.setOC(await init({wasmBinary:await readFile(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url))})));
const near=(a,b,eps=1e-7)=>assert.ok(Math.abs(a-b)<eps,a+' != '+b);
const stock=(diameter,wall=2,side='outside',depth=8)=>({...defaults,kind:'extrusion',id:'pipe',name:'管',profile:'circle',mode:'thin',diameter,wall,side,depth});
const tap=(size,diameter,length=4)=>({type:'thread',target:'pipe',surfacePoint:[diameter/2,0,7.9],modeled:true,
 threadVersion:2,fullLength:false,offset:1,length,leftHand:true,...pipeThreadFields(size),stockDiameter:diameter});

test('G designations use the JIS B 0202 diameters, exact lead and 28/19/14/11 thread series',()=>{
 assert.equal(new Set(pipeThreadSizes.map(s=>s.size)).size,24);
 const minors=[6.561,8.566,11.445,14.950,18.631,20.587,24.117,27.877,30.291,34.939,38.952,44.845,
  50.788,56.656,62.752,72.226,78.576,84.926,97.372,110.072,122.772,135.472,148.172,160.872];
 for(const [i,s] of pipeThreadSizes.entries()){
  assert.equal(s.minor,minors[i]);assert.equal(s.tpi,i<2?28:i<4?19:i<8?14:11);
  near(s.pitch*s.tpi,25.4);near(s.pitchDiameter,(s.diameter+s.minor)/2);
  assert.equal(checkedPipeThread(pipeThreadFields(s.size)),s);
  assert.equal(nearestPipeSize(s.diameter),s);assert.equal(nearestPipeSize(s.minor,true),s);
 }
 const standard=pipeThreadFields('1/2');
 assert.equal(standard.diameter,20.955);assert.equal(standard.pitch,25.4/14);
 assert.equal(nearestPipeSize(21).size,'1/2');assert.equal(nearestPipeSize(18.6,true).size,'1/2');
 assert.throws(()=>pipeThreadSize('M12'));assert.throws(()=>checkedPipeThread({...standard,pitch:1.8}));
 assert.throws(()=>checkedPipeThread({...standard,diameter:12.7}));
 const clearance=pipeClearanceProfile(pipeThreadSize('1/2'),9,0,.15);
 assert.ok(clearance.clearance>.15&&clearance.height>0);
 assert.throws(()=>pipeClearanceProfile(pipeThreadSize('1/2'),9,0,1),/かみ合い/);
});

test('actual transverse sections retain tangent rounded roots, 55 degree flanks and helix phase across spans',()=>{
 for(const [size,left,turns] of [['1/16',false,63.4],['1/2',true,4.00001],['6',true,9.5]]){
  const s=pipeThreadSize(size),p=s.pitch,h=s.height,tool=pipeThreadTool(s,p*turns,left),faces=tool.faces;
  const slope=1/Math.tan(27.5*Math.PI/180);
  try{
   const samples=[0,0,0];
   for(const face of faces){
    if(face.geomType==='PLANE')continue;
    for(const i of [.02,.25,.5,.75,.98])for(const j of [.05,.35,.5,.85,.95]){
     const point=face.pointOnSurface(i,j),[x,y,z]=point.toTuple();point.delete();
     const phase=z/p-(left?-1:1)*Math.atan2(y,x)/(2*Math.PI),t=Math.abs(phase-Math.round(phase));
     const radius=Math.hypot(x,y);
     if(t>.13&&t<.37){near(radius,s.pitchDiameter/2+(t-.25)*p*slope,.0003);samples[0]++;}
     if(t<.0001){near(radius,s.minor/2,.0003);samples[1]++;}
     if(t>.4999){near(radius,s.diameter/2,.0003);samples[2]++;}
     if(t<.1)near(Math.hypot(radius-s.minor/2-s.round,t*p),s.round,.0006);
    }
   }
   assert.ok(samples.every(Boolean),samples.join(','));
  }finally{faces.forEach(f=>f.delete());tool.delete();}
 }
});

async function printable(output,passage=0){
 const shape=R.deserializeShape(output.brep).asShape3D(),solids=shape.solids;
 const check=new (R.getOC().BRepCheck_Analyzer)(shape.wrapped,true,false);
 try{
  assert.ok(check.IsValid());assert.equal(solids.length,1);
  if(passage){
   const bore=R.makeCylinder(passage,8),blocked=shape.intersect(bore);
   try{near(R.measureVolume(blocked),0);}finally{blocked.delete();bore.delete();}
  }
  const data=await shape.blobSTL({binary:true,tolerance:.02,angularTolerance:.1}).arrayBuffer();
  const {boundary,nonmanifold,orientation,degenerate,volume}=binaryStlReport(data);
  assert.deepEqual([boundary,nonmanifold,orientation,degenerate],[0,0,0,0]);assert.ok(volume>0);
 }finally{check.delete();solids.forEach(s=>s.delete());shape.delete();}
}

test('a left-handed G bore uses the selected stock only as a reference, keeps its passage, edit and mate information',async()=>{
 const base=stock(11.5,4),spec=allThreadPullSpec(tap('1/4',11.5),-.13);
 const result=runOperation([base],spec),history=[base,{kind:'cadop',id:'tap',spec,name:'めねじ',...result}];
 await printable(result.outputs[0],5.7);
 const info=runOperation(history,{type:'threadMateInfo',target:'pipe'}).analysis;
 assert.equal(info.diameter,13.157);assert.equal(info.designation,'G 1/4');assert.equal(info.leftHand,true);
 assert.equal(info.internal,false);assert.equal(info.pitch,25.4/19);
 const edit=editableThread(history[1]);assert.equal(edit.surface.radius,5.75);
 const metric=changedThreadSpec(edit,{profile:'metric60',pitch:1.5,designation:'M11.5 × 1.5'});
 for(const k of ['pipeSize','stockDiameter','diameter','threadCylinderOffset'])assert.ok(!(k in metric));
 const ctx={history,ids:['pipe'],available:['pipe']},form=quickEditor(ctx,{editId:'tap'});
 assert.equal(form.initial.pipeSize,'1/4');assert.ok(!('pitch' in form.initial));
 const updated=buildQuickChange(ctx,form,{...form.initial,pipeSize:'3/8'}).features[1].spec;
 assert.equal(updated.pitch,25.4/19);assert.equal(updated.diameter,16.662);assert.equal(updated.designation,'G 3/8');
 assert.deepEqual(updated.surfacePoint,spec.surfacePoint);assert.equal(updated.threadCylinderOffset,-.13);
 const preset=presetSettings({type:'thread',spec,diameter:11.5,internal:true});
 assert.equal(checkedPipeThread(preset.spec).size,'1/4');assert.ok(!preset.spec.target);
 assert.throws(()=>runOperation([stock(16.662,.45,'inside')],tap('3/8',16.662)),/肉厚/);
});

test('a partly threaded screw and matching nut survive save, restoration, meshing and G drawing annotations',async()=>{
 const q=pipeThreadFields('1/2'),head=screwHeadDefaults(q.diameter,'hex');
 const spec={type:'freeScrew',id:'screw',...q,...head,origin:[0,0,0],head:'hex',drive:'none',length:8,threadLength:6,
  nut:{...screwNutDefaults({...q,threadLength:6}),id:'nut'}};
 assert.deepEqual(freeScrewPresetValues(spec).pipeSize,'1/2');
 assert.throws(()=>freeScrewSettings({...spec,pitch:1.8143}));
 const result=runOperation([],spec);
 const document=JSON.parse(JSON.stringify({format:'forma-cad',version:1,features:[{kind:'cadop',id:spec.id,name:'G 1/2',spec,...result}]}));
 validateProject(document);const history=document.features;
 for(const [i,output] of result.outputs.entries()){
  const source=threadMateSource(history,output.id);
  assert.equal(source.spec.threadInternal,!!i);assert.equal(source.spec.pipeSize,'1/2');
  assert.equal(source.spec.pitch,25.4/14);await printable(output);
 }
 assert.equal(result.analysis.nut.clearance,.2);
 const bodies=kernelBodies(history);
 try{
  const bore=drawingThreadEntries(history,bodies,['nut'],kernelBodies)[0].thread;
  const shaft=drawingThreadShaftEntries(history,['screw'],kernelBodies)[0].thread;
  assert.equal(shaft.pipeSize,'1/2');assert.match(drawingThreadTableText(bore),/G 1\/2/);
  assert.match(drawingThreadNoteText(bore),/G 1\/2/);
  assert.equal(dimensionLabel({kind:'thread',nominalDiameter:q.diameter,pipeSize:shaft.pipeSize}),'G 1/2');
 }finally{bodies.forEach(b=>b.delete());}
});
