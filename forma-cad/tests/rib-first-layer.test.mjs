import assert from 'node:assert/strict';
import {binaryStlReport} from './stl-topology.mjs';
import {sectionSpans} from '../src/rib-bed-sections.js';
import {footProblem} from '../src/rib-opposite-feet.js';
import {reinforcementRibSettings} from '../src/reinforcement-rib-settings.js';
import {refreshRibAnalysis} from '../src/reinforcement-rib-refresh.js';
import {makeRibAutoLayout} from '../src/rib-auto-layout-native.js';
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
for(const input of [{firstLayerLink:1},{oppositeFeet:1},{releaseNotches:'yes'},{oppositeFeet:true,oppositeFootLength:3},{oppositeFeet:true,oppositeFootLength:21},{firstLayerWidth:1},{firstLayerHeight:.9},{firstLayerWidth:NaN},{mouseEars:true,earDiameter:3},{mouseEars:1},{diagonalBraces:1},{firstLayerBands:[]},{firstLayerBands:[{side:3,tangent:Infinity}]}]){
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
 const manual=[{side:0,tangent:5},{side:0,tangent:13},{side:0,tangent:24},{side:1,tangent:0}];
 const options={firstLayerBands:manual,mouseEars:true,earDiameter:12,diagonalBraces:true};
 const {analysis:enhanced,shape:solid}=build(base,options);
 const f=enhanced.firstLayer;
 assert.ok(f.manual);
 assert.deepEqual(f.links.map(({side,tangent})=>({side,tangent})),manual);
 assert.deepEqual(f.ears.map(p=>p.diameter),[12,12]);
 assert.ok(f.bedArea>a.firstLayer.bedArea+120);
 assert.equal(sample(solid,[-80,-80,.01],[80,80,.29]).count,1);
 assert.ok(sample(solid,[-.6,-38,.01],[.6,-34,.29]).volume>1);
 assert.equal(sample(solid,[-.6,-38,.31],[.6,-34,.45]).volume,0);
 assert.equal(f.braces.length,3);
 for(const b of f.braces){
  const y=b.tangent;
  // Continuous triangular lower web, cuttable neck and free interior gap.
  assert.ok(sample(solid,[19,y-.4,.33],[20,y+.4,3]).volume>2);
  assert.equal(sample(solid,[19,y-.4,7],[20,y+.4,7.3]).volume,0);
  assert.equal(sample(solid,[12,y-.4,5],[14,y+.4,5.2]).volume,0);
  assert.equal(sample(solid,[12,y-.4,b.height-.15],[15,y+.4,b.height-.01]).count,1);
 }
 const report=binaryStlReport(Buffer.from(await solid.blobSTL({binary:true,tolerance:.02}).arrayBuffer()));
 for(const k of ['degenerate','boundary','nonmanifold','orientation'])assert.equal(report[k],0,k);
 assert.throws(()=>build(base,{firstLayerBands:[manual[0],{side:0,tangent:6}]}),/帯/);
 assert.throws(()=>build(base,{firstLayerBands:[{side:2,tangent:4}]}),/帯/);
 const moved=base.clone().rotate(90,[0,0,0],[0,0,1]).translate([6,14,0]);held.push(moved);
 const rotated=build(moved,{...options,direction:90,firstLayerBands:manual.slice(1)}).analysis.firstLayer;
 assert.equal(rotated.braces.length,2);assert.equal(rotated.count,3);
 assert.ok(Math.abs(rotated.anchor[0]-6)<1e-6&&Math.abs(rotated.anchor[1]-14)<1e-6);
 const edgeBlocker=R.makeBox([-1,-38,0],[1,-36,1]);held.push(edgeBlocker);
 assert.throws(()=>makeReinforcementRib(base,{...spec,...options},new Map([['other',edgeBlocker]])),/別のボディ/);
 console.log('12 mm pads, manual positions, triangular webs, rotation, collisions and watertight STL OK');
 const proposal=a.firstLayer.advice;
 assert.equal(proposal.edgeLength,65);assert.equal(proposal.bodyHeight,64);
 assert.equal(proposal.diameter,14);assert.equal(proposal.bands.length,4);
 assert.equal(a.firstLayer.feet.length,0);assert.equal(a.firstLayer.notches.length,0);
 const applied={...options,earDiameter:proposal.diameter,firstLayerBands:proposal.bands,oppositeFeet:true,oppositeFootLength:11,releaseNotches:true};
 const {shape:reinforced,analysis:details}=build(base,applied);
 const bed=details.firstLayer;
 assert.equal(bed.feet.length,3);
 assert.equal(bed.notches.length,8); // three long straps, three feet, two pads. The end strap is inside the pad.
 assert.ok(bed.feet.every(foot=>Math.cos(foot.angle*Math.PI/180)<-.999&&foot.length===11));
 assert.equal(sample(reinforced,[-80,-80,.01],[80,80,.29]).count,1);
 assert.ok(sample(reinforced,[-10.3,-.6,.01],[-6,.6,.29]).volume>1);
 assert.equal(sample(reinforced,[-10.3,-.6,.31],[-6,.6,.49]).volume,0);
 for(const notch of bed.notches){
  assert.ok(notch.neck>=2*spec.lineWidth);
  const [x,y]=notch.at,r=notch.angle*Math.PI/180;
  const at=v=>{
   const a=x-Math.sin(r)*v,b=y+Math.cos(r)*v;
   return sample(reinforced,[a-.08,b-.08,.02],[a+.08,b+.08,.28]).volume;
  };
  assert.ok(at(0)>.005,notch.kind+' must stay connected');
  for(const sign of [-1,1])assert.equal(at(sign*(notch.width+notch.neck)/4),0,notch.kind+' side slot');
 }
 const revised=binaryStlReport(Buffer.from(await reinforced.blobSTL({binary:true,tolerance:.02}).arrayBuffer()));
 for(const k of ['degenerate','boundary','nonmanifold','orientation'])assert.equal(revised[k],0,k);
 for(const link of bed.links){
  const expected=link.side===0?Math.sqrt(3)*.3:.66;
  assert.ok(Math.abs(link.section.depth-expected)<1e-4);
  assert.ok(sectionSpans(link.section.aid,.15).length);
 }
 const footRows=bed.feet.map(({lane,u,width,length})=>({lane,u,width,length}));
 const userFeet=structuredClone(footRows);
 Object.assign(userFeet[1],{u:36.5,width:8,length:14});
 assert.match(footProblem(bed.tracks,userFeet.slice(0,1),{...userFeet[0]},.66),/離し/);
 assert.match(footProblem(bed.tracks,[],{...userFeet[0],u:0},.66),/近すぎ/);
 assert.throws(()=>reinforcementRibSettings({...spec,releaseNotches:true,releaseStrength:'custom',releaseWidth:.5}),/つなぎ幅/);
 assert.throws(()=>reinforcementRibSettings({...spec,oppositeFootEdits:[{...userFeet[0],width:0}]}),/補助足/);
 const neck=layer=>layer.notches.find(n=>n.kind==='band').neck;
 assert.equal(neck(bed),1.92);
 for(const [releaseStrength,expected] of [['easy',1.32],['strong',2.64],['custom',1.8]]){
  const {shape:item,analysis:{firstLayer:layer}}=build(base,{...applied,oppositeFootEdits:userFeet,releaseStrength,releaseWidth:1.8});
  assert.equal(neck(layer),expected);
  const center=layer.feet[1];
  assert.ok(Math.abs(center.section.depth-.15*Math.sqrt(3))<.0001);
  assert.equal(center.width,8);assert.equal(center.length,14);assert.ok(Math.abs(center.start[1]-4)<1e-5);
  assert.ok(sample(item,[-13.5,3,.01],[-12,6,.27]).volume>1);
  assert.equal(sample(item,[-13.5,-1,0],[-12,-.5,.27]).volume,0);
  const cut=layer.notches.find(n=>n.kind==='band'&&n.index===1);
  const [x,y]=cut.at;
  assert.ok(sample(item,[x-.1,y-1.9,.01],[x+.1,y+1.9,.29]).volume>0);
  assert.ok(Math.abs(sample(item,[x-.1,y-1.9,.01],[x+.1,y+1.9,.29]).volume/(.2*.28)-expected)<1e-4);
 }
 const cleared=build(base,{...applied,oppositeFootEdits:[]}).analysis.firstLayer;
 assert.equal(cleared.feet.length,0);assert.equal(cleared.count,bed.count);assert.equal(cleared.manualFeet,true);
 console.log('Individual foot dimensions, four physical neck widths and longitudinal sections OK');
 const collision=R.makeBox([-9,-1,0],[-8,1,.6]);held.push(collision);
 assert.throws(()=>makeReinforcementRib(base,{...spec,...applied},new Map([['other',collision]])),/別のボディ/);
 const movedFeet=build(moved,{...applied,oppositeFootEdits:footRows,direction:90});
 assert.equal(movedFeet.analysis.firstLayer.notches.length,8);
 assert.ok(sample(movedFeet.shape,[5.4,4,.01],[6.6,6,.27]).volume>.4);
 console.log('Bed proposal, three opposing feet, eight real cut sites, collision and rotation OK');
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
 const rim=build(base,{sides:4,wallMode:'contour',oppositeFeet:true});
 assert.equal(rim.analysis.firstLayer.feet.length,0);
 assert.equal(rim.analysis.firstLayer.skipped.length,0);
 assert.equal(sample(rim.shape,[-80,-80,.01],[80,80,.29]).count,1);
 const large=hex(55,85);held.push(large);
 const larger=build(large,{direction:270}).analysis;
 assert.equal(larger.levels.length,6);
 assert.ok(larger.firstLayer.advice.diameter>proposal.diameter);
 console.log('Off, custom dimensions, other bodies, rotated, contour and tall cases OK');
 const part=R.makeBox([-4,-4,0],[4,4,55]);held.push(part);
 const flat=build(part,{mouseEars:true,oppositeFeet:true});
 assert.equal(flat.analysis.firstLayer.advice,null);assert.equal(flat.analysis.firstLayer.feet.length,0);
 assert.equal(flat.analysis.firstLayer.ears.length,0);
 assert.equal(flat.analysis.firstLayer.edges.length,0);
 assert.equal(flat.analysis.firstLayer.count,2);
 assert.throws(()=>makeReinforcementRib(part,{...spec,protectedFaces:[{point:[0,0,0],normal:[0,0,-1]}]}),/第1層/);
 const part2=part.clone().translate([0,23,0]);held.push(part2);
 const both=makeSharedRib(new Map([['case',part],['other',part2]]),{...spec,targets:['case','other'],supportLayout:'shared'});
 held.push(both.parts[0].shape);
 assert.deepEqual(both.analysis.parts.map(o=>o.analysis.firstLayer.count),[1,1]);
 assert.equal(sample(both.parts[0].shape,[-80,-80,.01],[80,80,.29]).count,1);
 console.log('Flat parts, bottom protection and shared wall OK');
 const pair=hex(23,40),copy=pair.clone().translate([50,0,0]);held.push(pair,copy);
 const layout=makeRibAutoLayout(new Map([['case',pair],['other',copy]]),{
  type:'reinforcementRibLayout',id:'pair',targets:['case','other'],supportTargets:['case','other'],
  groupAssignments:{case:'A',other:'A'},supportFacing:0,rib:{...spec,mouseEars:true,earDiameter:14,diagonalBraces:true},
  partSettings:{case:{oppositeFeet:true,oppositeFootLength:11,releaseNotches:true,sourceDirection:0,oppositeFootEdits:[{lane:0,u:20,width:5,length:13}],firstLayerBands:[{side:0,tangent:-5},{side:0,tangent:10}]}}
 });
 held.push(...layout.parts.map(p=>p.shape));
 const [group]=layout.analysis.groups;
 assert.equal(group.spacing,27);
 const placed=Object.fromEntries(group.firstLayerParts.map(p=>[p.target,p.firstLayer]));
 assert.equal(placed.case.feet.length,1);assert.equal(placed.case.feet[0].length,13);assert.ok(placed.case.notches.length>0);
 assert.equal(placed.other.feet.length,0);
 assert.equal(placed.case.manual,true);assert.equal(placed.other.manual,false);
 assert.ok(placed.case.links.some(l=>l.tangent===-5)&&!placed.other.links.some(l=>l.tangent===-5));
 assert.equal(placed.case.ears.length+placed.other.ears.length,4);
 console.log('Shared-wall layout reserves end pads and keeps per-part positions independent');
}finally{base.delete();held.forEach(s=>s.delete());}
