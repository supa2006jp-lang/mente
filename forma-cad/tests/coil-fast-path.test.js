import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {releaseBracket} from '../src/coil-fixation-checks.js';
import {validateCoilMotionCheck} from '../src/coil-motion.js';
import {coilDraft} from '../src/coil-draft.js';
import {createOperationDraftPreview} from '../src/operation-draft-preview.js';
import {parallelCoilMotion} from '../src/coil-motion-pool.js';

test('release predictions give the same 14-step bounds as the full search, including abrupt changes',()=>{
 const travel=1.8;
 const levels=[527,1539,3527,5468,9218,13668,14592,14592,14592,14592,14592,4012,3869,2935,2001,1068,134,1,16384,8192,8192,8192,0,1000,1800,2580,3340,4080];
 let previous,older,oldest,probes=0;
 for(const [i,level] of levels.entries()){
  const real=travel*Math.max(.1,level-.3)/16384;
  const measure=x=>x<real?1.1e-7:1e-7;
  let a=0,b=travel;
  for(let j=0;j<14;j++){
   const m=(a+b)/2;
   if(measure(m)>1e-7)a=m;else b=m;
  }
  const calls=[];
  const result=releaseBracket(x=>{calls.push(x);return measure(x);},travel,i,previous,older,oldest);
  assert.equal(result.high,b);
  assert.equal(calls.length,new Set(calls).size);
  if(i===9||i===21)assert.equal(calls.length,2);
  probes+=calls.length;oldest=older;older=previous;previous=result;
 }
 assert.ok(probes<14*levels.length);
});

test('a missing or invalid tightening result cannot be accepted as a clear pose',()=>{
 const pose={turns:2,deflection:0,probeSeat:true};
 for(const tighteningOverlap of [undefined,NaN,Infinity,0,9.9e-6]){
  assert.throws(()=>validateCoilMotionCheck({turns:2,overlap:0,tighteningOverlap},pose,{rimSeat:true}),/締め込み/);
 }
 assert.doesNotThrow(()=>validateCoilMotionCheck({turns:2,overlap:0,tighteningOverlap:.003},pose,{rimSeat:true}));
});

const q={radius:25,wall:4,innerRadius:18,split:48,height:80,maleRadius:20,neckLength:15,seam:0,boreRadius:20.4,
 leftHand:true,wire:2,pitch:4,turns:2,lead:2,threadLength:8,closeAngle:2,axis:[1,0,0],origin:[32,-44,120]};
test('the fast preview respects local axes, world XY lid placement and the opening direction',()=>{
 const pair=coilDraft(q,{jointPose:'閉じた状態',flipLidToGrid:true});
 const box=obj=>new THREE.Box3().setFromObject(obj,true);
 const [a,b]=pair.children;
 assert.ok(Math.abs(box(b).min.z)<1e-6);
 assert.ok(Math.abs(box(a).min.x-q.origin[0])<1e-6);
 assert.ok(Math.abs(box(b).min.x-box(a).max.x-5)<1e-6);
 const open=coilDraft(q,{jointPose:'開閉スライダー',jointOpenTurns:.5});
 assert.equal(open.children[1].position.z,2);
 assert.ok(Math.abs(open.children[1].rotation.z+Math.PI-2*Math.PI/180)<1e-8);
 for(const object of [pair,open])object.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});
});

test('draft replacement restores prior visibility on repeated changes and cancellation',()=>{
 const scene=new THREE.Scene(),host={dataset:{}},body=new THREE.Group(),lid=new THREE.Group(),previous=new THREE.Group();
 lid.visible=false;
 const meshes=new Map([['a',body],['b-lid',lid]]);
 const draft=createOperationDraftPreview({scene,meshes,host});
 for(let i=0;i<2;i++)draft.showCoil(q,{target:'a',id:'b'},previous);
 assert.equal(scene.children.length,1);assert.equal(body.visible,false);assert.equal(previous.visible,false);
 assert.equal(host.dataset.coilDraft,'true');
 draft.clear();draft.clear();
 assert.equal(lid.visible,false);assert.equal(body.visible,true);assert.equal(previous.visible,true);
 assert.deepEqual(host.dataset,{});assert.equal(scene.children.length,0);
});

test('superseding a background check aborts a busy pool and closes every engine',async()=>{
 const controller=new AbortController(),workers=[];
 const job={body:{serialize:()=> 'a'},lid:{serialize:()=> 'b'},q:{turns:2,radius:25},samples:[0,1,2,3].map(turns=>({turns}))};
 const result=parallelCoilMotion(job,null,{signal:controller.signal,count:2,factory(){
  const w={terminate(){this.stopped=true;},postMessage(data){
   if(data.type==='init')queueMicrotask(()=>w.onmessage({data:{slot:data.slot,ready:true}}));
   else controller.abort();
  }};
  workers.push(w);return w;
 }});
 await assert.rejects(result,error=>error.code==='cancelled');
 assert.equal(workers.length,2);assert.ok(workers.every(w=>w.stopped));
});
