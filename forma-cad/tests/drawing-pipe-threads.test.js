import assert from 'node:assert/strict';
import {before,test} from 'node:test';
import {readFile} from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {defaults} from '../src/geometry.js';
import {runOperation,kernelBodies} from '../src/kernel.js';
import {drawingPipeBodies} from '../src/drawing-pipe-threads.js';
import {pipeThreadFields} from '../src/pipe-thread.js';
import {drawingPipeGroups} from '../src/drawing-thread-mode.js';
import {drawingSilhouette} from '../src/drawing-silhouette.js';
import {drawingSheet} from '../src/drawing-sheet.js';
import {readDrawingState} from '../src/drawing-state.js';

before(async()=>R.setOC(await init({wasmBinary:await readFile(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url))})));
const drawingPipeThreads=(features,id)=>drawingPipeGroups(features,[id]).get(id)??[];

test('simplified pipe drawing preserves the real bore and thread metadata and keeps sections usable',()=>{
 const tap=pipeThreadFields('1/8'),male=pipeThreadFields('1/2');
 const shaft={...defaults,kind:'extrusion',id:'tube',name:'管',profile:'circle',mode:'thin',diameter:male.diameter,
  wall:(male.diameter-tap.diameter)/2,side:'inside',depth:8};
 const history=[shaft],append=(fields,id,side,extra={})=>{
  const spec={type:'thread',id,target:'tube',surfacePoint:[fields.diameter/2,0,side],modeled:true,
   threadVersion:2,fullLength:false,offset:0,length:3.2,leftHand:false,...fields,stockDiameter:fields.diameter,...extra};
  const result=runOperation(history,spec);
  history.push({kind:'cadop',id,spec,name:fields.designation,...result});
 };
 append(tap,'female',7.99);
 append(male,'male',.02,{leftHand:true,tipChamfer:.4});
 const original=JSON.stringify(history),steps=drawingPipeThreads(history,'tube');
 assert.deepEqual(steps.map(x=>x.index),[1,2]);
 const stages=[],project={type:'orthographic',targets:['tube'],simplifyPipeThreads:true,silhouettes:true,
  views:['top','front','right','bottom','iso'],sections:[{id:'section-1',view:'top',orientation:'horizontal',coordinate:0,reverse:true}]};
 const data=runOperation(history,project,p=>stages.push(p.stage));
 assert.deepEqual(data.simplifiedPipeThreads,['tube']);assert.deepEqual(data.sectionErrors,{});
 for(const key of project.views){
  const view=data.views[key];
  assert.ok(view.visible.length&&view.viewBox.every(Number.isFinite)&&view.silhouette,key);
 }
 assert.ok(data.views['section-1'].triangles.length);
 const hole=data.views.top.holeMachining.find(x=>x.thread?.pipeSize);
 assert.equal(hole.thread.pipeSize,'1/8');assert.equal(hole.thread.length,3.2);
 assert.equal(hole.radius,tap.diameter/2);
 const end=data.views.bottom.threadShafts.find(x=>x.thread.pipeSize==='1/2');
 assert.equal(end.radius,male.diameter/2);assert.equal(end.tipChamfer,.4);
 assert.ok(Math.abs(data.views.front.viewBox[2]-male.diameter)<.001);
 assert.ok(Math.abs(data.views.front.viewBox[3]-8)<.001);
 assert.equal(stages.filter(s=>s.includes('輪郭と隠れ線')).length,5);
 assert.ok(stages.some(s=>s.includes('断面')));
 assert.match(drawingSheet(data,1,true).svg,/data-simplified-threads="true"/);
 assert.equal(JSON.stringify(history),original);
 // Cutting the body later must never be silently discarded for the sake of a proxy.
 assert.deepEqual(drawingPipeThreads([...history,{...shaft,operation:'cut',target:'tube',id:'cut'}],'tube'),[]);
 assert.deepEqual(drawingPipeThreads([...history,{kind:'cadop',spec:{type:'move'},outputs:[{id:'tube'}]}],'tube'),[]);
 assert.equal(drawingPipeThreads([...history,{...shaft,id:'other',operation:'new'}],'tube').length,2);
 const other={...history[1],spec:{...history[1].spec,target:'part'},outputs:[{id:'part'}],remove:['part']};
 const grouped=drawingPipeGroups([...history,other],['part','tube','unaffected']);
 assert.equal(grouped.size,2);assert.equal(grouped.get('tube').length,2);assert.equal(grouped.get('part').length,1);
 assert.equal(drawingPipeGroups([...history,{kind:'cadop',outputs:[],remove:['tube']}],['tube']).size,0);
});

test('full length pipe projection keeps a pull adjustment and rejects a stale or moved source',()=>{
 const thread=pipeThreadFields('1/4'),{diameter}=thread;
 const stock={...defaults,kind:'extrusion',id:'fit',profile:'circle',diameter,depth:5,operation:'new'};
 const spec={type:'thread',target:'fit',surfacePoint:[diameter/2,0,4.98],modeled:true,threadVersion:2,
  fullLength:true,offset:0,leftHand:false,stockDiameter:diameter,threadCylinderOffset:-.1,...thread};
 const step={kind:'cadop',spec,...runOperation([stock],spec)},output=step.outputs[0];
 const draw=f=>drawingPipeBodies([stock,f],['fit'],kernelBodies);
 const fast=draw(step);
 try{
  assert.equal(fast.size,1);
  const box=fast.get('fit').boundingBox;
  try{assert.ok(Math.abs(box.bounds[1][0]-(diameter/2-.1))<.001);}finally{box.delete();}
 }finally{fast.forEach(shape=>shape.delete());}
 const moved={...output,threadSource:{...output.threadSource,transforms:[{}]}};
 assert.equal(drawingPipeGroups([stock,{...step,outputs:[moved]}],['fit']).size,0);
 const stale={...output,shapeMetrics:{bounds:[[0,0,0],[1,1,1]]}};
 assert.equal(draw({...step,outputs:[stale]}).size,0);
});

test('the fast option never substitutes geometry in a plain drawing',()=>{
 const part={...defaults,kind:'extrusion',id:'part',profile:'rect',width:22,height:15,depth:9,operation:'new'};
 const spec={type:'orthographic',targets:['part'],views:['front','top','right']};
 const normal=runOperation([part],spec),fast=runOperation([part],{...spec,simplifyPipeThreads:true});
 assert.deepEqual(fast,normal);assert.doesNotMatch(drawingSheet(fast).svg,/data-simplified-threads/);
 const state={version:1,signature:'key',targetMode:'visible',targets:['part'],scale:1,hidden:true,comment:'',dimensions:[],
  options:{positions:{},paper:'A4',orientation:'landscape',frame:true,name:'',material:'',date:'',simplifyPipeThreads:true}};
 assert.equal(readDrawingState(state).options.simplifyPipeThreads,true);
 assert.throws(()=>readDrawingState({...state,options:{...state.options,simplifyPipeThreads:'false'}}));
});

test('projected winding keeps a hollow centre, overlaps and disconnected islands',()=>{
 const mesh={vertices:[],triangles:[]};
 function rect(x,y,w,h,z=0){
  const start=mesh.vertices.length/3;
  mesh.vertices.push(x,y,z,x+w,y,z,x+w,y+h,z,x,y+h,z);
  for(const i of [0,1,2,0,3,2])mesh.triangles.push(start+i);
 }
 rect(0,0,10,2);rect(0,8,10,2);rect(0,2,2,6);rect(8,2,2,6);
 rect(0,0,10,2,1);rect(8,0,3,3);rect(15,0,1,1);rect(8,2,0,1);
 const path=drawingSilhouette(mesh,[0,0,1],[1,0,0]);
 const rings=path.split('M ').slice(1).map(s=>s.split(' Z')[0].split(' L ').map(p=>p.split(' ').map(Number)));
 assert.equal(rings.length,3);
 const signedArea=verts=>verts.reduce((area,[x,y],i)=>{const [a,b]=verts[(i+1)%verts.length];return area+(x*b-y*a)/2;},0);
 assert.equal(rings.map(signedArea).reduce((a,b)=>a+b,0),68);
});
