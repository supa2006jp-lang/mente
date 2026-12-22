import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import * as R from 'replicad';
import * as THREE from 'three';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {defaults,validateProject} from '../src/geometry.js';
import {runOperation} from '../src/kernel.js';
import {makeDovetail} from '../src/part-workshop.js';
import {pickedDovetailEdge,dovetailPartners,initialDovetailWidth} from '../src/dovetail-edge.js';
import {binaryStlReport} from './stl-topology.mjs';

R.setOC(await init({wasmBinary:await fs.readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
const makeEdge=(a,b)=>({bodyId:'a',a,b});
const top=makeEdge([0,-20,30],[0,20,30]);
const joint={type:'dovetail',id:'joint',target:'a',other:'b',width:10,depth:4,angle:12,clearance:.2};
const near=(a,b)=>assert.ok(Math.abs(a-b)<.00005,a+' != '+b);
const xyz=(a,b)=>b.forEach((v,i)=>near(a[i],v));
const pair=(end=20)=>new Map([['a',R.makeBox([-20,-20,0],[0,20,30])],['b',R.makeBox([0,-20,0],[20,end,30])]]);
async function check(bodies,entryEdge,options,verify){
 const result=makeDovetail(bodies,{...joint,entryEdge,...options});
 try{await verify(result.info,...result.items.map(i=>i.shape));}
 finally{result.items.forEach(({shape})=>shape.delete());}
}
async function closed(s){
 const report=binaryStlReport(Buffer.from(await s.blobSTL({binary:true,tolerance:.02,angularTolerance:.1}).arrayBuffer()));
 for(const key of ['boundary','nonmanifold','orientation','degenerate'])assert.equal(report[key],0,key);
}
test('a selected upper seam produces a centred trapezoid and permits insertion from above',async()=>{
 const bodies=pair();
 try{
  await check(bodies,top,{},async(info,male,female)=>{
   xyz(info.entryPoint,[0,0,30]);xyz(info.insertionAxis,[0,0,-1]);near(info.length,30);
   await closed(male);await closed(female);
   const mesh=male.mesh(),rim=[],neck=[];
   for(let i=0;i<mesh.vertices.length;i+=3){
    const [x,y,z]=mesh.vertices.slice(i,i+3);
    if(Math.abs(z-30)<1e-6&&x>3.99)rim.push(y);
    if(Math.abs(z-30)<1e-6&&Math.abs(x)<1e-6&&Math.abs(y)<10)neck.push(y);
   }
   near(Math.max(...rim),5+4*Math.tan(12*Math.PI/180));near(Math.min(...rim),-Math.max(...rim));
   near(Math.max(...neck),5);near(Math.min(...neck),-5);
   for(const dz of [32,22,10,2,0]){
    const copy=male.clone().translate([0,0,dz]),common=copy.intersect(female);
    try{near(R.measureVolume(common),0);}finally{common.delete();copy.delete();}
   }
  });
  await check(bodies,makeEdge(top.b,top.a),{target:'b',other:'a',offset:2},info=>{
   xyz(info.entryPoint,[0,2,30]);xyz(info.insertionAxis,[0,0,-1]);
  });
  await check(bodies,makeEdge([0,-20,0],[0,20,0]),{},info=>xyz(info.insertionAxis,[0,0,1]));
  await check(bodies,makeEdge([0,20,0],[0,20,30]),{},info=>{
   xyz(info.entryPoint,[0,20,15]);xyz(info.insertionAxis,[0,-1,0]);near(info.length,40);
  });
 }finally{bodies.forEach(s=>s.delete());}
});

function overlapAt(male,female,dz){
 const copy=male.clone().translate([0,0,dz]),common=copy.intersect(female);
 try{return R.measureVolume(common);}finally{common.delete();copy.delete();}
}

test('stopped dovetail leaves material at the requested station and stops the real tongue there',async()=>{
 const bodies=pair();
 try{
  await check(bodies,top,{lengthMode:'length',grooveLength:16},async(info,male,female)=>{
   near(info.fullLength,30);near(info.endWall,14);near(info.length,16);near(info.endGap,0);
   xyz(info.entryPoint,[0,0,30]);xyz(info.endPoint,[0,0,14]);
   const area=4*(10+4*Math.tan(12*Math.PI/180));
   near(R.measureVolume(male),24000+16*area);
   const probe=R.makeBox([1,-1,0],[3,1,30]),material=probe.intersect(female);
   try{near(R.measureVolume(material),4*14);}finally{material.delete();probe.delete();}
   for(const dz of [32,16,8,.1,0])near(overlapAt(male,female,dz),0);
   near(overlapAt(male,female,-.1),.1*area);
   await closed(male);await closed(female);
  });
  await check(bodies,top,{lengthMode:'wall',endWall:4,endGap:.25},async(info,male,female)=>{
   near(info.grooveLength,26);near(info.length,25.75);xyz(info.endPoint,[0,0,4]);
   near(overlapAt(male,female,-.25),0);assert.ok(overlapAt(male,female,-.3)>2);
   await closed(male);await closed(female);
  });
  // Default / legacy projects keep the far end open.
  await check(bodies,top,{},(info,male,female)=>{
   near(info.length,30);near(info.endWall,0);near(overlapAt(male,female,-1),0);
  });
 }finally{bodies.forEach(s=>s.delete());}
});

test('stopped length is measured from the chosen edge, including the bottom, side and reversed contact',async()=>{
 const bodies=pair(),options={lengthMode:'length',grooveLength:12};
 try{
  await check(bodies,makeEdge([0,-20,0],[0,20,0]),options,info=>xyz(info.endPoint,[0,0,12]));
  await check(bodies,makeEdge([0,20,0],[0,20,30]),options,info=>{
   xyz(info.endPoint,[0,8,15]);near(info.fullLength,40);near(info.endWall,28);
  });
  await check(bodies,makeEdge(top.b,top.a),{...options,target:'b',other:'a',offset:2},info=>xyz(info.endPoint,[0,2,18]));
  for(const reverseEntry of [false,true]){
   await check(bodies,undefined,{...options,reverseEntry,offset:2},info=>{
    near(info.entryPoint[2],reverseEntry?0:30);near(info.endPoint[2],reverseEntry?12:18);
    near(Math.abs(info.endPoint[1]),2);near(info.endWall,18);
   });
  }
 }finally{bodies.forEach(s=>s.delete());}
});

test('on a sloping far end the remaining thickness is measured at the shortest side across the slot',async()=>{
 const profile=length=>R.draw([-20,0]).lineTo([20,10]).lineTo([20,30]).lineTo([-20,30]).close()
  .sketchOnPlane(new R.Plane([0,0,0],[0,1,0],[1,0,0])).extrude(length);
 const bodies=new Map([['a',profile(-20)],['b',profile(20)]]);
 try{
  await check(bodies,top,{lengthMode:'wall',endWall:5},async(info,male,female)=>{
   const expected=25-(joint.width/2+joint.depth*Math.tan(12*Math.PI/180)+joint.clearance)/4;
   near(info.fullLength,expected);near(info.grooveLength,expected-5);
   near(info.endPoint[2],30-expected+5);
   await closed(male);await closed(female);
  });
  assert.throws(()=>makeDovetail(bodies,{...joint,entryEdge:top,lengthMode:'length',grooveLength:24}),/接合面の長さ/);
 }finally{bodies.forEach(s=>s.delete());}
});

test('stopped joints reject unbuildable limits, an obstructed entrance and a missing back wall',()=>{
 const bodies=pair(),spec={...joint,entryEdge:top,lengthMode:'length',grooveLength:16};
 const bad=(change,reason)=>assert.throws(()=>makeDovetail(bodies,{...spec,...change}),reason);
 try{
  for(const grooveLength of [0,-1,NaN,30,31])bad({grooveLength},/接合面の長さ/);
  for(const endWall of [0,30,'5'])bad({lengthMode:'wall',endWall},/反対端/);
  bad({lengthMode:'bad'},/加工範囲/);bad({endGap:3},/奥のすき間/);
  bad({grooveLength:1,endGap:1},/凸部/);
  const probe=R.makeBox([1,-1,0],[3,1,14]),receiver=bodies.get('b');
  try{bodies.set('b',receiver.cut(probe));}finally{receiver.delete();probe.delete();}
  bad({},/溝の奥/);
  bodies.get('b').delete();bodies.set('b',R.makeBox([0,-20,0],[20,20,35]));
  bad({},/差し込み口/);
  near(R.measureVolume(bodies.get('a')),24000);near(R.measureVolume(bodies.get('b')),28000);
 }finally{bodies.forEach(s=>s.delete());}
});

test('uses the selected midpoint even on a partial contact and never silently moves to another edge',async()=>{
 const bodies=pair(12);
 try{
  await check(bodies,top,{},info=>xyz(info.entryPoint,[0,0,30]));
  await check(bodies,undefined,{},info=>assert.equal(info.entryPoint,undefined));
  for(const entryEdge of [makeEdge([-20,-20,30],[-20,20,30]),makeEdge([0,-20,17],[0,20,17]),
   makeEdge([0,0,0],[0,0,0]),{...top,bodyId:'other'},makeEdge([0,NaN,0],top.b)])
   assert.throws(()=>makeDovetail(bodies,{...joint,entryEdge}),/辺/);
  assert.throws(()=>makeDovetail(bodies,{...joint,entryEdge:top,offset:7}),/接触範囲/);
  near(R.measureVolume(bodies.get('a')),24000);
 }finally{bodies.forEach(s=>s.delete());}
});

test('entry follows the model in three dimensions, independently of camera and polygon ordering',async()=>{
 const bodies=pair(),dir=p=>new THREE.Vector3(...p).applyAxisAngle(new THREE.Vector3(0,0,1),37*Math.PI/180)
  .applyAxisAngle(new THREE.Vector3(1,0,0),24*Math.PI/180);
 const pos=p=>dir(p).add(new THREE.Vector3(12,-43,25)).toArray();
 try{
  for(const [id,s] of bodies)bodies.set(id,s.rotate(37,[0,0,0],[0,0,1]).rotate(24,[0,0,0],[1,0,0]).translate([12,-43,25]));
  await check(bodies,makeEdge(pos(top.a),pos(top.b)),{},async(info,a,b)=>{
   xyz(info.entryPoint,pos([0,0,30]));xyz(info.insertionAxis,dir([0,0,-1]).toArray());near(info.length,30);
   await closed(a);await closed(b);
  });
  await check(bodies,makeEdge(pos(top.a),pos(top.b)),{lengthMode:'wall',endWall:5},async(info,a,b)=>{
   xyz(info.endPoint,pos([0,0,5]));near(info.length,25);await closed(a);await closed(b);
  });
 }finally{bodies.forEach(s=>s.delete());}
});

test('the saved operation replays both solids at the selected edge',()=>{
 const a={...defaults,kind:'extrusion',id:'a',name:'左',width:20,height:40,depth:30,x:-10};
 const b={...a,id:'b',name:'右',x:10},spec={...joint,entryEdge:top};
 const result=runOperation([a,b],spec);
 assert.equal(result.outputs.length,2);xyz(result.analysis.dovetail.insertionAxis,[0,0,-1]);
 const features=[a,b,{kind:'cadop',id:'joint',name:'蟻継ぎ',spec,...result}];
 const saved=JSON.parse(JSON.stringify({format:'forma-cad',version:1,features}));
 validateProject(saved);
 const replay=runOperation(saved.features,{type:'replay',before:saved.features,start:2,forceFull:true}).features[2];
 assert.deepEqual(replay.spec.entryEdge,top);assert.equal(replay.outputs.length,2);
 xyz(replay.analysis.dovetail.entryPoint,[0,0,30]);
});

test('native saved stopped joints rebuild both outputs and retain the specified dimension after upstream changes',()=>{
 for(const setting of [{lengthMode:'wall',endWall:5},{lengthMode:'length',grooveLength:16}]){
  const a={...defaults,kind:'extrusion',id:'a',name:'左',width:20,height:40,depth:30,x:-10};
  const b={...a,id:'b',name:'右',x:10},spec={...joint,...setting,endGap:.15};
  const features=[a,b,{kind:'cadop',id:'joint',name:'蟻継ぎ',spec,...runOperation([a,b],spec)}];
  const saved=JSON.parse(JSON.stringify({format:'forma-cad',version:1,features}));
  validateProject(saved);
  saved.features[0].depth=saved.features[1].depth=32;
  const replay=runOperation(saved.features,{type:'replay',before:features,start:0,forceFull:true}).features[2];
  assert.equal(replay.outputs.length,2);assert.deepEqual(replay.spec,spec);
  const info=replay.analysis.dovetail;
  near(info.fullLength,32);near(info.grooveLength,setting.grooveLength??27);
  near(info.endWall,setting.endWall??16);near(info.length,info.grooveLength-.15);
 }
});

test('only a single straight seam gets a partner, excluding line-only contacts and unavailable bodies',()=>{
 const box=(x,z)=>({geometry:new THREE.BoxGeometry(20,40,30).translate(x,0,z)});
 const meshes=new Map([['a',box(-10,15)],['line',box(10,45)],['other',box(-30,15)],['above',box(-10,45)],['b',box(10,15)]]);
 try{
  const edges=[structuredClone({...top,point:[0,9,30]})],entry=pickedDovetailEdge(edges);
  edges[0].b[1]=5;assert.deepEqual(entry,top);
  assert.deepEqual(dovetailPartners(entry,meshes,[...meshes.keys()]),['b','above']);
  assert.deepEqual(dovetailPartners(entry,meshes,['a','other','line']),[]);
  for(const selection of [[],[top,top],[{...top,arc:{}}],[{...top,circle:{}}],[{...top,curve:{}}]])assert.equal(pickedDovetailEdge(selection),null);
  assert.equal(initialDovetailWidth(top,.2),10);
  assert.ok(initialDovetailWidth(makeEdge([0,0,0],[0,0,10]),.2)<8);
 }finally{meshes.forEach(s=>s.geometry.dispose());}
});
