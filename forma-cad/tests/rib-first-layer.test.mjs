import assert from 'node:assert/strict';
import {binaryStlReport} from './stl-topology.mjs';
import {reinforcementRibSettings} from '../src/reinforcement-rib-settings.js';
import {refreshRibAnalysis} from '../src/reinforcement-rib-refresh.js';
import {makeSharedRib} from '../src/reinforcement-rib-shared.js';
import {readFile} from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {makeReinforcementRib} from '../src/reinforcement-rib.js';
R.setOC(await init({wasmBinary:await readFile(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url))}));
function hex(r=32,w=65){
 const a=r*Math.sqrt(3)/2;
 const draw=t=>R.draw([0,-t]).lineTo([a*t/r,-t/2]).lineTo([a*t/r,t/2]).lineTo([0,t]).lineTo([-a*t/r,t/2]).lineTo([-a*t/r,-t/2]).close();
 const s=draw(r).sketchOnPlane('XY').extrude(w),hole=draw(r-2.4).sketchOnPlane('XY',2).extrude(w);
 try{return s.cut(hole).rotate(-90,[0,0,0],[1,0,0]).translate([0,-w/2,r]);}finally{hole.delete();s.delete();}
}

const spec={type:'reinforcementRibSupport',target:'case',sizing:'print',removal:'cut',supportSizing:'print',
 lineWidth:.66,rootExtra:.66,firstLayerLink:true,firstLayerHeight:.3};
const volume=s=>Math.abs(R.measureVolume(s));
function sample(shape,lower,upper){
 const box=R.makeBox(lower,upper),section=shape.intersect(box);
 try{
  const parts=section.solids;
  try{return {count:parts.length,volume:volume(section)};}finally{parts.forEach(s=>s.delete());}
 }finally{box.delete();section.delete();}
}
for(const input of [{firstLayerLink:1},{firstLayerWidth:1},{firstLayerHeight:.9},{firstLayerWidth:NaN}]){
 assert.throws(()=>reinforcementRibSettings({...spec,...input}),/第1層/);
}
const base=hex(),original=base.serialize(),held=[];
const build=(body,settings={})=>{
 const result=makeReinforcementRib(body,{...spec,...settings});
 held.push(result.shape);return result;
};
try{
 const {analysis:a,shape}=build(base);
 assert.equal(base.serialize(),original);
 assert.equal(a.footprint.source.area,0);
 assert.equal(a.firstLayer.count,3);
 assert.equal(a.firstLayer.width,4);
 assert.equal(a.firstLayer.edges.length,1);
 assert.ok(Math.abs(a.firstLayer.edges[0].length-65)<1e-5);
 assert.equal(a.firstLayer.skipped.length,0);
 assert.ok(a.firstLayer.bedArea>1200);
 assert.equal(a.contacts,6);
 assert.ok(a.contactDetails.some(c=>c.tangent<-20));
 assert.equal(a.printStages.connections[0],.3);
 assert.deepEqual(refreshRibAnalysis(a,spec).printStages,a.printStages);
 // One continuous first layer through the foot, the bands and the ridge.
 assert.equal(sample(shape,[-80,-80,.01],[80,80,.29]).count,1);
 assert.ok(sample(shape,[-.9,-32,0],[.9,32,.295]).volume>33);
 for(const link of a.firstLayer.links.filter(r=>r.side===0)){
  const y=link.tangent;
  assert.ok(sample(shape,[.5,y-1.9,.01],[30,y+1.9,.29]).volume>31);
  assert.equal(sample(shape,[2,y-1.9,.31],[27,y+1.9,.45]).volume,0);
 }
 const stl=binaryStlReport(Buffer.from(await shape.blobSTL({binary:true,tolerance:.02}).arrayBuffer()));
 for(const key of ['degenerate','boundary','nonmanifold','orientation'])assert.equal(stl[key],0);
 console.log('Continuous ridge, first-layer section, top clearance and STL topology OK');
 const blocker=R.makeBox([13,3,0],[16,5,1]);
 try{assert.throws(()=>makeReinforcementRib(base,spec,new Map([['other',blocker]])),/別のボディ/);}
 finally{blocker.delete();}
 const off=build(base,{direction:180,firstLayerLink:false});
 const turned=build(base,{direction:180,firstLayerWidth:5,firstLayerHeight:.25});
 assert.equal(off.analysis.firstLayer,undefined);
 assert.ok(sample(off.shape,[-80,-80,.01],[80,80,.2]).count>1);
 assert.deepEqual(turned.analysis.levels,off.analysis.levels);
 assert.equal(turned.analysis.firstLayer.width,5);
 assert.equal(turned.analysis.firstLayer.height,.25);
 assert.ok(Math.abs(volume(turned.shape)-volume(off.shape)-turned.analysis.materialVolume+off.analysis.materialVolume)<.001);
 assert.equal(sample(turned.shape,[-80,-80,.01],[80,80,.2]).count,1);
 const rim=build(base,{sides:4,wallMode:'contour'});
 assert.equal(rim.analysis.firstLayer.skipped.length,0);
 assert.equal(sample(rim.shape,[-80,-80,.01],[80,80,.29]).count,1);
 const large=hex(55,85);held.push(large);
 assert.equal(build(large,{direction:270}).analysis.levels.length,6);
 console.log('Off, custom dimensions, other bodies, rotated, contour and tall cases OK');
 const part=R.makeBox([-4,-4,0],[4,4,55]);held.push(part);
 const flat=build(part);
 assert.equal(flat.analysis.firstLayer.edges.length,0);
 assert.equal(flat.analysis.firstLayer.count,2);
 assert.throws(()=>makeReinforcementRib(part,{...spec,protectedFaces:[{point:[0,0,0],normal:[0,0,-1]}]}),/第1層/);
 const part2=part.clone().translate([0,23,0]);held.push(part2);
 const both=makeSharedRib(new Map([['case',part],['other',part2]]),{...spec,targets:['case','other'],supportLayout:'shared'});
 held.push(both.parts[0].shape);
 assert.deepEqual(both.analysis.parts.map(o=>o.analysis.firstLayer.count),[1,1]);
 assert.equal(sample(both.parts[0].shape,[-80,-80,.01],[80,80,.29]).count,1);
 console.log('Flat parts, bottom protection and shared wall OK');
}finally{base.delete();held.forEach(s=>s.delete());}
