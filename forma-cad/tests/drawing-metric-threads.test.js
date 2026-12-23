import assert from 'node:assert/strict';
import {before,test} from 'node:test';
import {readFile} from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {defaults} from '../src/geometry.js';
import {runOperation,kernelBodies} from '../src/kernel.js';
import {drawingThreadBodies} from '../src/drawing-pipe-threads.js';
import {drawingThreadGroups} from '../src/drawing-thread-mode.js';
import {drawingThreadDimensionTarget} from '../src/drawing-thread-dimensions.js';
import {completeDrawingCircles} from '../src/drawing-auto-dimensions.js';
import {drawingCurves} from '../src/drawing-curves.js';
import {drawingSheet} from '../src/drawing-sheet.js';
import {readDrawingState} from '../src/drawing-state.js';
import {pipeProfile,pipeThreadFields} from '../src/pipe-thread.js';

before(async()=>R.setOC(await init({wasmBinary:await readFile(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url))})));
const close=(a,b)=>assert.ok(Math.abs(a-b)<.001,a+' ≈ '+b);
const thread={type:'thread',id:'tapped',target:'plate',profile:'metric60',threadVersion:2,
 surfacePoint:[3,0,9],pitch:1,fullLength:true};
const cad=(features,spec)=>({kind:'cadop',name:spec.id,id:spec.id,spec,...runOperation(features,spec)});

test('fast metric projection keeps a tapped hole, bolt chamfer and adjusted nut copies dimensionable',()=>{
 const plate={...defaults,kind:'extrusion',name:'プレート',id:'plate',width:44,height:38,depth:12};
 const hole={...defaults,kind:'extrusion',name:'下穴',id:'hole',target:'plate',hole:true,
  profile:'circle',operation:'cut',diameter:6,z:12,depth:-5};
 const smallHole={...hole,name:'小径穴',id:'small-hole',diameter:.6,x:-10,y:-9};
 const screw={type:'freeScrew',id:'bolt',origin:[40,5,0],diameter:10,pitch:1.5,length:5,
  head:'hex',headSize:16.7,headHeight:4,drive:'none',headDown:true,tipChamfer:.5,
  nut:{id:'nut',shape:'round',height:4,wall:2.5,autoPull:true,clearance:.2}};
 const boltAndNut=cad([],screw);
 const move={type:'move',id:'nut-copy',target:'nut',copy:true,x:-30,y:25,z:0,angle:0,axis:'Z'};
 const duplicateNut=cad([boltAndNut],move);
 const features=[plate,hole,smallHole,cad([plate,hole,smallHole],thread),boltAndNut,duplicateNut];
 const targets=['plate','bolt','nut','nut-copy'];
 const original=JSON.stringify(features);
 const spec={type:'orthographic',targets,simplifyMetricThreads:true,silhouettes:true,views:['front','top','right','iso'],
  sections:[{id:'section-1',view:'top',orientation:'horizontal',coordinate:0,reverse:true}]};
 const data=runOperation(features,spec);
 assert.deepEqual(new Set(data.simplifiedMetricThreads),new Set(targets));
 assert.equal(data.simplifiedPipeThreads,undefined);
 assert.deepEqual(data.sectionErrors,{});
 assert.ok(data.views['section-1'].triangles.length);
 for(const key of spec.views){
  const view=data.views[key];
  assert.ok(view.visible.length&&view.viewBox.every(Number.isFinite)&&view.silhouette,key);
 }
 const top=data.views.top;
 const tap=top.holeMachining.find(h=>h.thread?.id==='tapped');
 close(tap.radius,3);close(tap.depth,5);assert.equal(tap.thread.pitch,1);
 const [end]=top.threadShafts;
 assert.equal(end.thread.diameter,10);assert.equal(end.tipChamfer,.5);
 assert.equal(top.holeMachining.filter(h=>h.thread?.adjustedDiameter===10.4).length,2);
 // A partial crest at the exit of the nut and a crest of the tap are
 // artificial concentric arcs. Picking either should select its real bore.
 const {arcs}=drawingCurves(top.visible);
 for(const [radius,nominal,actual,count] of [[2.458734,6,6,1],[5.127073,10,10.4,2]]){
  const picked=arcs.filter(a=>Math.abs(a.radius-radius)<.001)
   .map(arc=>drawingThreadDimensionTarget(top,{arc,point:arc.a}));
  assert.ok(picked.length);
  assert.equal(new Set(picked.map(d=>d.threadRef.bodyId)).size,count);
  for(const d of picked){
   assert.equal(d.nominalDiameter,nominal);close(2*d.radius,actual);
   assert.equal(d.threadRim,'bore');
  }
 }
 const small={center:tap.center,radius:2.1};
 assert.equal(drawingThreadDimensionTarget(top,{arc:small,point:[2.1,0]}).threadRef,undefined);
 const circles=completeDrawingCircles(top);
 assert.equal(circles.filter(c=>Math.abs(c.radius-5.2)<.0001).length,2);
 assert.ok(circles.some(c=>Math.abs(c.radius-.3)<.0001));
 assert.ok(!circles.some(c=>c.radius>4&&c.radius<5));
 assert.match(drawingSheet(data,1,true).svg,/メートルねじ簡略表示/);
 assert.match(drawingSheet({...data,simplifiedPipeThreads:['tube']},1,true).svg,/メートル・管用ねじ簡略表示/);
 assert.equal(JSON.stringify(features),original);
});

test('partial left hand thread preserves the stock and offset and falls back safely after edits',()=>{
 const stock={...defaults,kind:'extrusion',id:'pin',profile:'circle',name:'M8',diameter:8,depth:18};
 const male=cad([stock],{...thread,id:'shaft',target:'pin',surfacePoint:[4,0,17.95],fullLength:false,
  length:12.5,offset:1.5,pitch:1.25,leftHand:true});
 const history=[stock,male],targets=['pin'],options={simplifyMetricThreads:true};
 const build=(steps=history,o=options)=>drawingThreadBodies(steps,targets,kernelBodies,o).bodies;
 assert.equal(build(history,{simplifyPipeThreads:true}).size,0);
 const data=runOperation(history,{type:'orthographic',targets,views:['top','front','right'],...options});
 assert.deepEqual(data.simplifiedMetricThreads,targets);
 const front=data.views.front;
 close(front.viewBox[2],8);close(front.viewBox[3],18);
 const z=drawingCurves(front.visible).lines.flatMap(line=>[line.a,line.b])
  .filter(([,y])=>y<-.001&&y>-stock.depth+.001).map(([,y])=>-y);
 close(Math.min(...z),4);close(Math.max(...z),16.5);
 const stale={...male.outputs[0],shapeMetrics:{bounds:[[0,0,0],[1,1,1]]}};
 assert.equal(build([stock,{...male,outputs:[stale]}]).size,0);
 assert.equal(build([...history,{...stock,id:'other',operation:'cut',target:'pin'}]).size,0);
 assert.equal(build([...history,{kind:'cadop',spec:{type:'move'},outputs:[{id:'pin'}]}]).size,0);
});

test('one solid can retain either helical thread when the other family is simplified',()=>{
 const g=pipeThreadFields('1/8'),targets=['tube'];
 const stock={...defaults,kind:'extrusion',id:'tube',profile:'circle',mode:'thin',side:'inside',
  diameter:g.diameter,depth:3,wall:(g.diameter-6)/2};
 const tap={...thread,id:'tap',target:'tube',surfacePoint:[3,0,2.95]};
 const external={...tap,...g,id:'outer',stockDiameter:g.diameter,surfacePoint:[g.diameter/2,0,.05],fullLength:false,length:1.6};
 for(const [first,last] of [[tap,external],[external,tap]]){
  const history=[stock];for(const op of [first,last])history.push(cad(history,op));
  const metricFirst=first===tap,replayed=[];
  const mixed=drawingThreadBodies(history,targets,kernelBodies,{
   simplifyMetricThreads:metricFirst,simplifyPipeThreads:!metricFirst
  },(inputs,spec)=>{replayed.push(spec.id);return runOperation(inputs,spec);});
  try{
   assert.deepEqual(replayed,[last.id]);assert.equal(mixed.bodies.size,1);
   assert.deepEqual(mixed.metric,metricFirst?targets:[]);
   assert.deepEqual(mixed.pipe,metricFirst?[]:targets);
   const box=mixed.bodies.get('tube').boundingBox;
   try{close(box.bounds[1][0],g.diameter/2);}finally{box.delete();}
  }finally{mixed.bodies.forEach(body=>body.delete());}
 }
});

test('metric and pipe settings are independent, optional in saved drawings and limited to supported threads',()=>{
 const targets=['plate','tube','legacy','hidden'];
 const op=(target,fields)=>({kind:'cadop',spec:{...thread,target,...fields},outputs:[{id:target}],remove:[target]});
 const features=[op('plate'),op('tube',{profile:pipeProfile}),op('legacy',{threadVersion:1}),op('hidden',{modeled:false})];
 const select=enabled=>[...drawingThreadGroups(features,targets,enabled).keys()].sort();
 assert.deepEqual(select(),['plate','tube']);
 assert.deepEqual(select(p=>p==='metric60'),['plate']);
 assert.deepEqual(select(p=>p===pipeProfile),['tube']);
 const state={version:1,signature:'key',targetMode:'visible',targets,scale:1,hidden:true,comment:'',dimensions:[],
  options:{positions:{},paper:'A4',orientation:'landscape',frame:true,name:'',material:'',date:'',simplifyPipeThreads:false}};
 assert.equal(readDrawingState(state).options.simplifyMetricThreads,undefined);
 const read=simplifyMetricThreads=>readDrawingState({...state,options:{...state.options,simplifyMetricThreads}}).options;
 assert.equal(read(true).simplifyMetricThreads,true);assert.equal(read(true).simplifyPipeThreads,false);
 assert.equal(read(false).simplifyMetricThreads,false);assert.throws(()=>read('true'));
});
