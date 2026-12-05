import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {makeRatchetMechanism} from '../src/ratchet-mechanism.js';
import {ratchetBodyNames,ratchetDimensions} from '../src/ratchet-settings.js';
import {solidMeshComplete} from '../src/solid-mesh.js';
import {cadMesh} from '../src/cad-mesh.js';
import {inspectStlMesh} from '../src/stl-mesh-health.js';
import {runOperation} from '../src/kernel.js';
import {validateProject} from '../src/geometry.js';

R.setOC(await init({wasmBinary:await fs.readFile(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url))}));
function solid(shape){
 const check=new (R.getOC().BRepCheck_Analyzer)(shape.wrapped,true,false),solids=shape.solids;
 try{assert.ok(check.IsValid());assert.equal(solids.length,1);assert.ok(solidMeshComplete(shape));}
 finally{check.delete();solids.forEach(s=>s.delete());}
}
function overlap(a,b){
 const common=a.intersect(b);
 try{return Math.abs(R.measureVolume(common));}finally{common.delete();}
}
function turned(wheel,frame,degrees){
 const rotated=wheel.clone().rotate(degrees,[0,0,0],[0,0,1]);
 try{return overlap(rotated,frame);}finally{rotated.delete();}
}
function bounds(s){const b=s.boundingBox;try{return b.bounds;}finally{b.delete();}}

function layerVolume(shape,outer,z,height,inner=0,x=0){
 let section=R.drawCircle(outer);
 if(inner)section=section.cut(R.drawCircle(inner));
 const probe=section.translate(x,0).sketchOnPlane('XY',z).extrude(height);
 try{return overlap(shape,probe);}finally{probe.delete();}
}

for(const pawlSide of ['inside','outside']){
 const bare=makeRatchetMechanism({pawlSide,mode:'detent'}),pitch=bare.info.pitchDegrees;
 const ramp=turned(bare.wheel,bare.frame,pitch*.3);
 try{
  for(const capSide of ['none','pawl','teeth'])for(const postSide of ['none','pawl','teeth']){
   if(capSide==='none'&&postSide==='none')continue;
   const spec={pawlSide,mode:'detent',capSide,postSide,capThickness:1.8,postLength:12.4,postDiameter:3.2};
   const d=ratchetDimensions(spec),top=d.seat+d.thickness,fitted=makeRatchetMechanism(spec);
   const {wheel,frame}=fitted,capBase=d.capOwner==='wheel'?top+d.wheelGap:-d.frameGap-d.capThickness;
   try{
    solid(wheel);solid(frame);
    assert.ok(overlap(wheel,frame)<1e-5&&turned(wheel,frame,pitch)<1e-5,'indexed parts are independent');
    assert.ok(Math.abs(turned(wheel,frame,pitch*.3)-ramp)<1e-4,'attachments preserve spring engagement');
    if(d.capOwner){
     const owner=d.capOwner==='wheel'?wheel:frame,r=d.outer-.1;
     assert.ok(Math.abs(layerVolume(owner,r,capBase+.2,.1)-Math.PI*r*r*.1)<1e-4,'cap closes the complete face including its center');
    }
    if(d.capOwner==='wheel'||d.postOwner==='wheel'){
     assert.ok(layerVolume(wheel,d.bore-.002,top-.01,d.wheelGap+.008)<1e-6,'blind recess clears pin radially and axially');
     assert.ok(layerVolume(wheel,d.outer-.1,top+.01,.05,d.neckRadius+.02)<1e-6,'only the rigid hub meets the lid or post');
    }
    if(d.frameGap)assert.ok(layerVolume(frame,d.ringInner-.1,-d.frameGap*.7,d.frameGap*.3,d.bearing+.02)<1e-6,'back cap leaves the flexible outer pawl clear');
    if(d.postOwner){
     const onWheel=d.postOwner==='wheel';
     const base=onWheel?top+d.wheelGap+(d.capOwner==='wheel'?d.capThickness:1.6):d.capOwner==='frame'?capBase:0;
     const centerZ=base+(onWheel?1:-1)*d.postLength/2;
     const owner=onWheel?wheel:frame,other=onWheel?frame:wheel;
     assert.ok(Math.abs(layerVolume(owner,d.outer+1,centerZ,.1)-Math.PI*d.postRadius**2*.1)<1e-4,'requested post diameter');
     assert.ok(layerVolume(other,d.outer+1,centerZ,.1)<1e-6,'post belongs to the selected body only');
     const end=bounds(owner)[onWheel?1:0][2];
     assert.ok(Math.abs(end-base-(onWheel?1:-1)*d.postLength)<1e-5,'requested exposed post length');
    }
   }finally{wheel.delete();frame.delete();}
   const printed=makeRatchetMechanism({...spec,layout:'print'});
   try{
    solid(printed.wheel);solid(printed.frame);
    for(const body of [printed.wheel,printed.frame]){
     const mesh=inspectStlMesh(cadMesh(body),{includeComponents:true});
     assert.ok(mesh.ok,'closed STL surfaces after print placement: '+[pawlSide,capSide,postSide]);
     assert.equal(mesh.components.length,1);
    }
    const [w0]=bounds(printed.wheel),[f0,f1]=bounds(printed.frame);
    assert.ok(Math.abs(w0[2])+Math.abs(f0[2])<1e-5&&w0[0]-f1[0]>=4.99,'both expanded bodies sit apart on Z=0');
    if(d.capOwner==='wheel'&&d.postOwner!=='wheel')assert.ok(layerVolume(printed.wheel,d.outer-.1,.01,.1,0,d.printOffset)>100,'lid prints face down');
    if(d.postOwner==='frame')assert.ok(layerVolume(printed.frame,d.outer-.1,.01,.1,d.outer-.4)>1,'inverted frame has broad perimeter support');
   }finally{printed.wheel.delete();printed.frame.delete();}
  }
 }finally{bare.wheel.delete();bare.frame.delete();}
}
for(const spec of [{capSide:'other'},{postSide:null},{capSide:'pawl',capThickness:.2},{postSide:'teeth',postLength:0},
 {postSide:'pawl',postDiameter:NaN},{pawlSide:'inside',postSide:'pawl',postDiameter:41}]){
 assert.throws(()=>ratchetDimensions(spec));
}
assert.equal(ratchetDimensions({}).capSide,'none');assert.equal(ratchetDimensions({}).postSide,'none');

function radialReach(s,centerX=0){
 const v=s.mesh({tolerance:.03,angularTolerance:.1}).vertices;
 let r=0;for(let i=0;i<v.length;i+=3)r=Math.max(r,Math.hypot(v[i]-centerX,v[i+1]));
 return r;
}

for(const options of [{},{direction:'ccw'},{mode:'detent'}]){
 const spec={pawlSide:'inside',...options},d=ratchetDimensions(spec);
 const {wheel,frame,info}=makeRatchetMechanism(spec),pitch=info.pitchDegrees;
 // This strip must be full material around the entire circumference and at every height.
 const skin=R.drawCircle(d.outer-.05).cut(R.drawCircle(d.outer-.35)).sketchOnPlane('XY',.01).extrude(d.frameHeight-.02);
 const missing=skin.cut(frame);
 try{
  solid(wheel);solid(frame);
  assert.ok(Math.abs(R.measureVolume(missing))<1e-5&&radialReach(frame)<=d.outer+.0001,'unbroken circular outside');
  assert.ok(Math.abs(radialReach(wheel)-d.valleyRadius)<.001,'assembled nose reaches the inner tooth valley');
  assert.ok(overlap(wheel,frame)<1e-5&&turned(wheel,frame,pitch)<1e-5,'successive seated positions are interference-free');
  assert.ok(turned(wheel,frame,pitch/2)>1,'an inward stroke is required to pass the tooth');
  if(spec.mode==='detent'){
   for(const f of [.12,.25,.45])assert.ok(Math.abs(turned(wheel,frame,f*pitch)-turned(wheel,frame,-f*pitch))<.0001,'symmetric click flanks');
  }else{
   const allowed=d.direction==='cw'?-1:1;
   const ramp=turned(wheel,frame,allowed*.12*pitch),stop=turned(wheel,frame,-allowed*.12*pitch);
   assert.ok(stop>1&&stop>8*ramp,'the specified hub rotation meets the ramp, reverse meets the locking face');
  }
 }finally{missing.delete();skin.delete();wheel.delete();frame.delete();}
}
let previousOverlap=-1;
for(const preload of [0,.3,.6,1.2,1.5]){
 const spec={pawlSide:'inside',preload},d=ratchetDimensions(spec);
 const {wheel,frame}=makeRatchetMechanism({...spec,layout:'print'});
 try{
  solid(wheel);solid(frame);
  const [w0,w1]=bounds(wheel),[f0,f1]=bounds(frame);
  assert.ok(Math.abs(w0[2])+Math.abs(f0[2])<1e-5&&w0[0]-f1[0]>=4.99);
  assert.ok(w1[0]-f0[0]<180&&f1[1]-f0[1]<180,'default size fits an A1 mini bed');
  assert.ok(Math.abs(radialReach(wheel,d.printOffset)-d.valleyRadius-preload)<.001,'actual free-tip overtravel in mm');
  const centered=wheel.clone().translate([-d.printOffset,0,d.seat]);
  try{
   const interference=overlap(centered,frame);
   assert.ok(preload?interference>previousOverlap+.001:interference<1e-5,'only the unloaded print shape carries preload');
   previousOverlap=interference;
  }finally{centered.delete();}
 }finally{wheel.delete();frame.delete();}
}
for(const options of [{teeth:6,wheelDiameter:24,toothDepth:1,shaftDiameter:3},
 {teeth:60,wheelDiameter:120,shaftDiameter:25},{wheelDiameter:53,preload:1.5,springThickness:3,toothDepth:3}]){
 const {wheel,frame}=makeRatchetMechanism({pawlSide:'inside',layout:'print',...options});
 try{solid(wheel);solid(frame);}finally{wheel.delete();frame.delete();}
}
assert.equal(ratchetDimensions({}).pawlSide,'outside');
for(const input of [{pawlSide:'unknown'},{pawlSide:'inside',preload:-.1},{pawlSide:'inside',preload:1.6},
 {pawlSide:'inside',preload:null},{pawlSide:'inside',wheelDiameter:24,shaftDiameter:12}]){
 assert.throws(()=>ratchetDimensions(input));
}
const renamed=ratchetBodyNames({id:'sample',pawlSide:'inside'},
 {spec:{id:'sample'},bodyNames:{sample:'ノブ','sample-frame':'外枠（ばね爪・支軸）'}});
assert.deepEqual(renamed,{sample:'ノブ','sample-frame':'内歯リング（支軸付き）'});

for(const spec of [{mode:'ratchet',direction:'cw'},{mode:'ratchet',direction:'ccw'},{mode:'detent'}]){
 const {wheel,frame,info}=makeRatchetMechanism(spec),pitch=info.pitchDegrees;
 try{
  solid(wheel);solid(frame);
  assert.ok(overlap(wheel,frame)<1e-6,'the pawl seats in a valley without material overlap');
  assert.ok(turned(wheel,frame,pitch)<1e-6,'the next indexed position seats');
  assert.ok(turned(wheel,frame,pitch/2)>.1,'the pawl must lift to pass a crest');
  if(spec.mode==='ratchet'){
   const free=spec.direction==='cw'?-1:1;
   assert.ok(turned(wheel,frame,pitch*.12*free)<1e-6,'forward ramp has lead-in');
   assert.ok(turned(wheel,frame,-pitch*.12*free)>1,'reverse flank catches the pawl early');
  }else{
   for(const fraction of [.17,.3,.48]){
    const cw=turned(wheel,frame,-pitch*fraction),ccw=turned(wheel,frame,pitch*fraction);
    assert.ok(cw>.1&&Math.abs(cw-ccw)<1e-4,'the click ramps engage equally in either direction');
   }
  }
 }finally{wheel.delete();frame.delete();}
}
for(const spec of [{},{teeth:6,wheelDiameter:24,toothDepth:1},{teeth:60,wheelDiameter:120,direction:'ccw'},{teeth:10,mode:'detent',shaftDiameter:16}]){
 const {wheel,frame}=makeRatchetMechanism({...spec,layout:'print'});
 try{
  solid(wheel);solid(frame);
  const [w0,w1]=bounds(wheel),[f0,f1]=bounds(frame);
  assert.ok(Math.abs(w0[2])+Math.abs(f0[2])<1e-5);
  assert.ok(w0[0]-f1[0]>=4.99,'separated on the plate');
  if(!Object.keys(spec).length)assert.ok(w1[0]-f0[0]<180&&f1[1]-f0[1]<180,'default fits A1 mini');
 }finally{wheel.delete();frame.delete();}
}
for(const input of [{mode:'unknown'},{layout:'missing'},{direction:'up'},{teeth:10.5},{wheelDiameter:NaN},
 {teeth:60,wheelDiameter:24},{clearance:.8,toothDepth:.8},{shaftDiameter:22,wheelDiameter:24}]){
 assert.throws(()=>ratchetDimensions(input));
}
const spec={type:'ratchet',id:'click',mode:'detent',layout:'print',teeth:20};
const built=runOperation([],spec);
assert.deepEqual(built.outputs.map(body=>body.id),['click','click-frame']);
assert.ok(built.outputs.every(o=>o.shapeMetrics.solids===1&&o.brep&&o.triangles.length));
const project={format:'forma-cad',version:1,features:[{kind:'cadop',id:spec.id,name:'クリック機構',spec,...built}]};
validateProject(JSON.parse(JSON.stringify(project)));
assert.throws(()=>runOperation(project.features,spec),/作成先/);
console.log('PASS ratchet directions, indexed seating, caps, independent output shafts, pin and spring clearances, printable solids and native history');
