import assert from 'node:assert/strict';
import {before,test} from 'node:test';
import {readFile} from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {defaults,makeGeometry,validateFeature,volume} from '../src/geometry.js';
import {createPreciseStl} from '../src/stl-export-mesh.js';
import {featureSolid,kernelBodies,runOperation} from '../src/kernel.js';
import {capBoltPreset} from '../src/cap-bolt.js';
import {extrusionCircularWalls} from '../src/extrusion-circular-walls.js';

before(async()=>R.setOC(await init({wasmBinary:await readFile(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url))})));
const near=(actual,expected,tolerance=1e-6)=>assert.ok(Math.abs(actual-expected)<tolerance,actual+' != '+expected);
const plate={...defaults,id:'b',kind:'extrusion',width:60,height:40,depth:12,name:'板'};
const hole={...defaults,id:'h',kind:'extrusion',hole:true,profile:'circle',operation:'cut',target:'b',z:12,depth:-7,name:'キャップボルト穴',...capBoltPreset('M3')};
const bridge={type:'bridge',up:'-Z',layer:.2},tear={type:'tear',up:'Y'};
const bare={...hole,capBolt:false,counterbore:false};
const area=(r,travel=0)=>r*r*Math.PI+travel*2*r;
function cutVolume(f){
 const body=kernelBodies([plate,f]).get('b');
 try{
  const check=new (R.getOC().BRepCheck_Analyzer)(body.wrapped,true,false);
  try{assert.ok(check.IsValid(),'invalid CAD cut');}finally{check.delete();}
  return 60*40*12-R.measureVolume(body);
 }finally{body.delete();}
}
function checkTool(f,expected){
 const g=makeGeometry(f);
 try{near(volume(g)/expected,1,.0015);}finally{g.dispose();}
 near(cutVolume(f),expected,1e-5);
}
test('slots keep semicircular ends and a concentric flat seat at every angle',()=>{
 for(const angle of [0,45,90,-135]){
  const holeSlot={travel:12,angle};
  checkTool({...hole,holeSlot},area(3.25,12)*3.3+area(1.7,12)*3.7);
  checkTool({...bare,holeSlot,z:0,depth:7},area(1.7,12)*7);
 }
 assert.deepEqual(extrusionCircularWalls({...hole,holeSlot:{travel:4,angle:20}}),[]);
});
test('teardrop keeps the circular envelope, with its roof along the print direction',()=>{
 const roof=r=>r*r*(3*Math.PI/4+1);
 checkTool({...bare,holePrint:tear},roof(1.7)*7);
 checkTool({...hole,holePrint:tear},roof(3.25)*3.3+roof(1.7)*3.7);
 const side={...bare,plane:'YZ',x:30,z:6,holePrint:{type:'tear',up:'Z'}};
 checkTool(side,roof(1.7)*7);
 const g=makeGeometry(side);
 try{g.computeBoundingBox();near(g.boundingBox.max.z,6+Math.SQRT2*1.7);}finally{g.dispose();}
});
test('downward counterbore steps from a chord window to a square in two print layers',()=>{
 const r=3.22,w=1.76;
 const band=2*(w*Math.sqrt(r*r-w*w)+r*r*Math.asin(w/r));
 const head=area(3.25)*3.3+.2*(band+4*1.73**2);
 checkTool({...hole,holePrint:bridge},head+area(1.7)*3.3);
 checkTool({...hole,holePrint:{...bridge,up:'Z'},z:0,depth:7},head+area(1.7)*3.3);
 near(cutVolume({...hole,holePrint:bridge,throughAll:true}),head+area(1.7)*8.3,1e-5);
 const [shaft,seat]=extrusionCircularWalls({...hole,holePrint:bridge});
 near(shaft.max,-3.7);near(seat.min,-3.3);
});
test('reject impossible profiles before cutting',()=>{
 for(const f of [{...hole,holeSlot:{angle:0,travel:0}},{...hole,holePrint:{...bridge,up:'Z'}},
  {...hole,holePrint:{...bridge,layer:0}},{...hole,holePrint:bridge,depth:-3.7},
  {...bare,holePrint:bridge},{...hole,holePrint:{...tear,up:'-Z'}},
  {...hole,holePrint:tear,holeSlot:{angle:30,travel:6}}]){
  assert.throws(()=>validateFeature(f));
  assert.throws(()=>featureSolid(f));
 }
});

import * as THREE from 'three';
import {planarFace,basisFor} from '../src/frames.js';
import {edgeReferences,locateFromEdges,cornerPoints,wallAnalysis,spacing,axisHits} from '../src/hole-layout.js';
import {boltDimensions,planPartner,applyAllowances,insertDimensions,boltFit} from '../src/hole-fastener.js';
import {planHoles,wallText,correctedText,boltText} from '../src/hole-plan.js';
import {measureFinish} from '../src/command-finish.js';
import {searchManuals} from '../src/manual-catalog.js';
import {machineHoles} from '../src/hole-transaction.js';

const under={...plate,id:'lower',z:-8,depth:8,name:'相手'};
function scene(){
 const geometry=makeGeometry(plate),other=makeGeometry(under);
 const normal=new THREE.Vector3(0,0,1),point=new THREE.Vector3(0,0,12);
 const meshes=new Map([['b',new THREE.Mesh(geometry)],['lower',new THREE.Mesh(other)]]);
 const hit=new THREE.Raycaster(new THREE.Vector3(0,0,24),normal.clone().negate()).intersectObject(meshes.get('b'))[0];
 const face=planarFace(geometry,hit.faceIndex),placement={point,face,bodyId:'b'};
 return {face,placement,meshes,geometry,dispose(){geometry.dispose();other.dispose();}};
}

test('offsets, corners, holes in the selected face and local thickness',()=>{
 const {face,placement,dispose,geometry}=scene();
 try{
  const {left,top,right}=edgeReferences(face);
  const p=locateFromEdges(face,[left,top],[10,15]);
  assert.deepEqual(p.toArray(),[-20,5,12]);
  assert.equal(cornerPoints(face,[10,5]).length,4);
  assert.throws(()=>locateFromEdges(face,[left,right],[5,5]),/平行/);
  assert.throws(()=>locateFromEdges({...face,holes:[[[-1,-1],[1,-1],[1,1],[-1,1]]]},[left,top],[30,20]),/中心/);
  const read=wallAnalysis({...placement,point:p},hole,geometry);
  near(read.wall,6.75);near(read.seat,8.7);near(read.bottom,5);
  const slot={...hole,holeSlot:{angle:0,travel:12}};
  near(wallAnalysis({...placement,point:p},slot,geometry).wall,.75);
  near(spacing({...placement,feature:hole},{...placement,feature:hole,point:new THREE.Vector3(8,0,12)}),1.5);
  assert.equal(axisHits(geometry,p,basisFor(face).n).length,2);
 }finally{dispose();}
});

const basic={diameter:3.4,depth:7,seat:{},shaft:0,rim:0,through:false};
test('batch warns about the smallest gap and the bottom, and stops on overlap and deep inserts',()=>{
 const {face,placement,meshes,dispose}=scene();
 try{
  const other=x=>({...placement,point:new THREE.Vector3(x,0,12)});
  const report=planHoles([placement,other(4)],{...basic,depth:11.2},meshes);
  near(report[1].report.between,.6);
  near(report[1].report.bottom,.8);
  const output=wallText(report,1.2);
  assert.ok(output.warn);assert.match(output.text,/穴の間 0\.6.*穴底 0\.8/);
  assert.ok(!wallText(report,.4).warn);
  assert.throws(()=>planHoles([placement,other(2)],basic,meshes),/2点目.*重な/);
  assert.throws(()=>planHoles([placement,other(31)],basic,meshes),/2点目.*内側/);
  const insert={outer:4.6,length:12,extra:.3,fit:.3};
  assert.throws(()=>planHoles([placement],{...basic,insert},meshes),/裏面/);
  const seat=capBoltPreset('M3');
  const [p]=planHoles([placement],{...basic,seat,shaft:.2,rim:.1,through:true,preview:true,partner:{depth:4}},meshes);
  assert.equal(p.feature.holeAllowance.size,'M3');
  assert.match(correctedText(p.feature),/3\.6.*6\.6/);
  assert.match(boltText(p),/首下目安/);
  assert.ok(!p.fit.warnings.length);near(p.report.seat,8.7);assert.equal(p.report.bottom,null);
  assert.throws(()=>planHoles([placement],{...basic,seat,partner:{},locked:()=>true},meshes),/ロック/);
  assert.throws(()=>planHoles([placement],{...basic,seat:{...seat,counterboreDepth:12},through:true},meshes),/裏面/);
  const slot=planHoles(cornerPoints(face,[12,10]).map(point=>({...placement,point})),{...basic,modifiers:{holeSlot:{travel:10,angle:0}}},meshes);
  assert.equal(slot.length,4);near(slot[0].report.wall,5.3);
 }finally{dispose();}
});
test('teardrop roofs and bolt heads count even when nominal shank holes do not overlap',()=>{
 const {placement,meshes,dispose}=scene();
 const wall=makeGeometry({...plate,id:'wall',width:1,height:8,depth:4,x:2.8,z:12});
 try{
  const picked=(x,y)=>({...placement,point:new THREE.Vector3(x,y,12)});
  const opts={...basic,modifiers:{holePrint:tear}};
  assert.throws(()=>planHoles([placement,picked(0,4)],opts,meshes),/重な/);
  const [a]=planHoles([placement,picked(0,5)],opts,meshes);
  near(a.report.between,5-1.7*(1+Math.SQRT2));
  const ordinary={...basic,preview:true,size:'M3',length:6};
  const both=planHoles([placement,picked(4,0)],ordinary,meshes);
  for(const p of both)assert.match(p.fit.warnings.join(''),/頭同士/);
  meshes.set('wall',new THREE.Mesh(wall));
  const [p]=planHoles([placement],ordinary,meshes);
  assert.match(p.fit.warnings.join(''),/頭が別の部品/);
  meshes.get('wall').visible=false;
  assert.deepEqual(planHoles([placement],ordinary,meshes)[0].fit.warnings,[]);
 }finally{wall.dispose();dispose();}
});

test('two paired positions keep both threaded bores in the final solid',async()=>{
 const {placement,meshes,dispose}=scene();
 try{
  const points=[-10,10].map(x=>({...placement,point:new THREE.Vector3(x,0,12)}));
  const plans=planHoles(points,{...basic,seat:capBoltPreset('M3'),partner:{depth:3},preview:true},meshes);
  const before=[plate,under],completed=await machineHoles(before,plans,runOperation);
  assert.equal(completed.length,6);
  assert.deepEqual(completed.slice(4).map(h=>h.spec.surfacePoint[0]),[-8.5,11.5]);
  const bodies=kernelBodies([...before,...completed]);
  try{
   const v=R.measureVolume(bodies.get('lower'));
   const minHole=Math.PI*(1.5-.5)**2*3;
   assert.ok(v>60*40*8-2*Math.PI*1.5**2*3&&v<60*40*8-2*minHole,'both threads removed material');
   const validate=new (R.getOC().BRepCheck_Analyzer)(bodies.get('lower').wrapped,true,false);
   try{assert.ok(validate.IsValid());}finally{validate.delete();}
  }finally{bodies.forEach(s=>s.delete());}
 }finally{dispose();}
});

test('help and finished dimensions follow the selected shape with the actual diameter correction',()=>{
 for(const term of ['熱圧入','複数穴','涙滴形','インサートナット'])assert.equal(searchManuals(term)[0],'hole');
 const opts={compensate:true,diameter:3.4,'allow-shaft':.2,'allow-seat':.1,'cap-bolt':true,'cap-bolt-diameter':6.5,'cap-bolt-depth':3.3,depth:10};
 const values=v=>Object.fromEntries(measureFinish('hole-panel',{...opts,...v}).map(row=>[row.label,row.value]));
 const slot=values({shape:'slot','slot-travel':10});
 near(slot['長穴の全長'],13.6);near(slot['座ぐりの段幅'],1.5);
 const insert=values({shape:'insert','insert-outer':4.5,'insert-fit':.25,'insert-length':6,'insert-extra':.5});
 near(insert['下穴径'],4.45);near(insert['穴の深さ'],6.5);assert.equal(insert['座ぐりの段幅'],undefined);
});
test('blind slot, teardrop and two bridge layers survive exact STL export as closed surfaces',async()=>{
 for(const modifier of [{holeSlot:{travel:9,angle:25}},{holePrint:tear},{holePrint:bridge}]){
  const solid=kernelBodies([plate,{...hole,...modifier}]).get('b');
  try{
   const data=await createPreciseStl([{id:'b',brep:solid.serialize()}],(history,spec)=>runOperation(history,spec));
   const count=data.getUint32(80,true),edges=new Map(),levels=new Set();
   assert.equal(data.byteLength,84+50*count);
   for(let i=0;i<count;i++){
    const pts=Array.from({length:3},(_,j)=>[0,1,2].map(k=>data.getFloat32(84+50*i+12+12*j+4*k,true)));
    for(const [j,p] of pts.entries()){
     levels.add(p[2].toFixed(2));
     const edge=[p.join(','),pts[(j+1)%3].join(',')].sort().join('|');
     edges.set(edge,(edges.get(edge)??0)+1);
    }
   }
   assert.ok([...edges.values()].every(n=>n===2),'every edge has exactly two incident triangles');
   for(const h of ['5.00','8.70',...(modifier.holePrint===bridge?['8.50','8.30']:[])])assert.ok(levels.has(h),h);
  }finally{solid.delete();}
 }
});
test('printer allowances are diametral, reversible and keep original presets intact',()=>{
 const corrected=applyAllowances(hole,.25,.12);
 near(corrected.diameter,3.65);near(corrected.counterboreDiameter,6.62);
 near(hole.diameter,3.4);near(hole.counterboreDiameter,6.5);
 assert.equal(corrected.holeAllowance.size,'M3');
 assert.deepEqual(insertDimensions({outer:4.6,length:5,fit:.3,extra:.5}),{diameter:4.3,depth:5.5});
 assert.throws(()=>insertDimensions({outer:4.6,length:5,fit:5,extra:1}));
});
test('a single atomic operation creates an upper counterbore and a real, pulled metric thread in a second part',async()=>{
 const {placement,meshes,dispose}=scene(),feature={...hole,depth:-12.01,throughAll:true};
 try{
  const bolt=boltDimensions(feature,'M3');
  const mate=planPartner(placement,feature,meshes,bolt,{depth:4,clearance:.06});
  near(mate.thickness,8);near(mate.start,12);near(mate.grip,8.7);
  assert.deepEqual(mate.point.toArray(),[0,0,0]);
  assert.throws(()=>planPartner(placement,feature,meshes,bolt,{depth:9}),/ねじ深さ/);
  assert.throws(()=>planPartner(placement,feature,meshes,bolt,{body:'missing'}),/相手部品/);
  assert.match(boltFit(feature,bolt,7,{wall:15},mate).warnings.join(''),/届きません/);
  assert.match(boltFit(feature,bolt,16,{wall:15},mate).warnings.join(''),/底/);
  assert.deepEqual(boltFit(feature,bolt,12,{wall:15},mate).warnings,[]);
  const previous=[plate,under],planned=[{feature,mate,bolt}];
  const added=await machineHoles(previous,planned,runOperation);
  assert.equal(added.length,3);assert.equal(added[1].target,'lower');
  assert.equal(added[2].spec.type,'thread');
  near(added[2].spec.threadCylinderOffset,-.06);
  const bodies=kernelBodies([...previous,...added]);
  try{
   const volume=R.measureVolume(bodies.get('lower'));
   const drilled=60*40*8-Math.PI*1.5**2*4;
   assert.ok(volume>drilled&&volume<60*40*8,'a thread ridge occupies part of the nominal bore');
   assert.ok(bodies.get('lower').faces.length>8);
  }finally{bodies.forEach(b=>b.delete());}
  await assert.rejects(machineHoles(previous,planned,()=>({features:[{},{}]}),()=>false),/中止/);
  await assert.rejects(machineHoles(previous,planned,(_,op)=>{
   if(op.type==='extrusionBatch')return {features:[{},{}]};
   throw Error('failed thread');
  }),/failed thread/);
  assert.equal(previous.length,2);
 }finally{dispose();}
});
