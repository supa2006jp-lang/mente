import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults} from '../src/geometry.js';
import {sketchCoilInfo} from '../src/coil-prism.js';
import {resolveCoilJoint} from '../src/coil-joint.js';
import {coilPairSignature} from '../src/coil-parts.js';
import {detentDimensions} from '../src/coil-detent.js';
import {fixationTurns} from '../src/coil-fixation-checks.js';
import {fixationSignature,fixationRanges,combineFixation,startFixation,pendingFixation,readFixation,cancelFixation} from '../src/coil-fixation-jobs.js';
import {primeCoilMotion,runCoilTask,takeEngine,motionBreps} from '../src/coil-engines.js';
import {packCoilPair,hasCoilArchive,saveCoilPair,loadCoilPair,clearCoilArchive} from '../src/coil-archive.js';

const base={...defaults,id:'test',kind:'extrusion',profile:'rect',width:50,height:50,depth:80,x:21,y:7,z:-11};
const draft=(patch={},options={})=>sketchCoilInfo([{...base,...patch}],{target:base.id,...options});
const q=resolveCoilJoint(draft(),{wire:2,pitch:4.1,turns:2,wall:4.2,bodyBoreWall:1.5,jointGap:.4,jointSeam:0,
 jointSplit:0,hand:'右ねじ',jointPose:'閉じた状態',jointLatch:true,verifyMotion:false,latchStyle:'ridge',
 latchFirm:true,latchExtraFirm:true,latchGap:.05,latchEngagement:1.6,closeAngleZero:2,autoAdjust:true});
const d=detentDimensions(q),turns=fixationTurns(q,d);
const answers=({from,to})=>({from,to,tighteningOverlap:.07,checks:turns.slice(from,to).map(turn=>({
 turns:turn,deflection:turn===.01 ? .1 : 0,rigidOverlap:turn===.01 ? .03 : 0,releasedOverlap:0
}))});

test('first coil overlay respects sketch plane, position, diameter and negative/symmetric depths',()=>{
 for(const [plane,axis,origin] of [['XY',[0,0,1],[21,7,-91]],['XZ',[0,1,0],[21,-73,-11]],['YZ',[1,0,0],[-59,7,-11]]]){
  const hint=draft({plane,width:60,depth:-80});
  assert.deepEqual(hint.axis,axis);assert.deepEqual(hint.origin,origin);assert.equal(hint.height,80);
  assert.equal(hint.radius,25);assert.equal(hint.profile.length,4);
  assert.deepEqual(hint.profile.map(p=>p.map(Math.round)),[[-30,-25],[30,-25],[30,25],[-30,25]]);
  const round=draft({plane,profile:'circle',diameter:46,symmetric:true});
  assert.deepEqual(round.axis,axis);assert.deepEqual(round.origin,origin);assert.equal(round.height,160);
  assert.equal(round.radius,23);assert.equal(round.shapeType,'cylinder');
 }
});
test('only pristine supported primitives may supply a speculative overlay',()=>{
 for(const patch of [{kind:'cadop'},{cadResult:{}},{profile:'polyline'},{region:{}},{operation:'cut'},{taperAngle:4},{depth:0},{width:NaN},{profile:'circle',diameter:-2},{x:Infinity}])
  assert.equal(draft(patch),undefined);
 assert.equal(draft({},{target:'other'}),undefined);
 assert.equal(draft({},{jointAxis:'X'}),undefined);
 assert.equal(sketchCoilInfo([base,base],{target:base.id}),undefined);
});
test('deflection groups cover the original sequence exactly, including both copies of .3',()=>{
 for(const capacity of [2,3,4,5,6]){
  const ranges=fixationRanges(turns.length,capacity);
  assert.equal(ranges.length,capacity-1);
  const pages=ranges.map(answers);
  const merged=combineFixation(q,d,ranges,pages);
  assert.deepEqual(merged.checks.map(c=>c.turns),turns);
  assert.equal(merged.checks.filter(c=>c.turns===.3).length,2);
  assert.throws(()=>combineFixation(q,d,ranges,pages.slice(1)));
  pages[0].checks[0].deflection=NaN;
  assert.throws(()=>combineFixation(q,d,ranges,pages));
 }
});
test('out-of-order angle jobs resolve once, isolate mutable results and invalidate changed fits',async()=>{
 const requests=[],input={q,dimensions:d};
 const fake=(slot,{range})=>new Promise(resolve=>requests.push(()=>resolve(answers(range))));
 startFixation(input,6,null,fake);startFixation(input,6,null,fake);
 assert.equal(requests.length,5);
 const result=pendingFixation(input);
 requests.reverse().forEach(done=>done());
 const report=await result;
 assert.deepEqual(report.checks.map(c=>c.turns),turns);
 report.checks[0].turns=9;report.actualReceiver={status:'wrong lid'};
 const restored=readFixation({...q,split:q.split-3},d);
 assert.equal(restored.checks[0].turns,0);
 assert.equal(restored.actualReceiver,undefined);
 for(const change of [{pitch:4.5},{leftHand:true},{latchStyle:'claw'},{boreRadius:q.boreRadius+.1},{radius:q.radius+1}])
  assert.equal(readFixation({...q,...change},d),null);
 assert.equal(readFixation(q,{...d,phase:d.phase+.01}),null);
 assert.notEqual(fixationSignature(q,d),fixationSignature(q,{...d,release:d.release+.1}));
});
test('cancelled jobs and invalid worker reports do not produce reusable clearance data',async()=>{
 const input={q:{...q,split:38},dimensions:{...d,e:d.e+.02}};
 const run=(slot,{range},{signal})=>new Promise(resolve=>signal.addEventListener('abort',()=>resolve(answers(range)),{once:true}));
 startFixation(input,4,null,run);
 const pending=pendingFixation(input);
 cancelFixation();assert.equal(await pending,null);
 startFixation(input,4,null,async()=>null);
 assert.equal(await pendingFixation(input),null);
 assert.equal(readFixation(input.q,input.dimensions),null);
});
test('closed geometry key excludes placement but includes shape changes and lock dimensions',()=>{
 const key=coilPairSignature(q);
 assert.equal(coilPairSignature({...q,origin:[1,2,3],axis:[1,0,0],verifyMotion:true}),key);
 for(const patch of [{leftHand:true},{split:q.split-1},{jointLatch:false},{gap:.5},{pitch:4.2},{wall:q.wall+.2},{closeAngle:3},{requestedLatchEngagement:1.5,latchEngagement:1.5}])
  assert.notEqual(coilPairSignature({...q,...patch}),key,JSON.stringify(patch));
});
test('large transfer compacts independent copies and tolerates unavailable storage',async()=>{
 const text='x'.repeat(1024*1024),a={serialize:()=>text},b={serialize:()=>'lid'};
 assert.deepEqual(packCoilPair(a,b,v=>v===text?'body':v),{body:'body',lid:'lid',size:7});
 assert.equal(a.serialize(),text);
 assert.equal(packCoilPair(a,b,()=>{throw Error('copy failed');}),undefined);
 assert.equal(hasCoilArchive(),false);
 assert.equal(await loadCoilPair('unused'),null);
 assert.equal(await saveCoilPair('unused',[text,'lid']),false);
 assert.equal(await clearCoilArchive(),false);
});

test('motion priming queues behind an unfinished angle job and survives its reply',async()=>{
 const previous=globalThis.Worker,workers=[];
 try{
  globalThis.Worker=class extends EventTarget{
   constructor(){super();this.sent=[];workers.push(this);}
   postMessage(m){this.sent.push(m);}
   terminate(){this.stopped=true;}
  };
  const task={body:{serialize:()=>'actual-body'},lid:{serialize:()=>'first-lid'},q};
  const pending=runCoilTask(2,{type:'lockRange',q,range:{from:4,to:7}});
  assert.equal(workers.length,1);
  const worker=workers[0];
  primeCoilMotion(task,6);
  assert.equal(workers.length,1);
  assert.equal(worker.dispatchEvent(new Event('error',{cancelable:true})),false);
  const result=answers({from:4,to:7});
  worker.onmessage({data:{ticket:worker.sent[0].ticket,result}});
  assert.deepEqual(await pending,result);
  const reused=takeEngine(2);assert.equal(reused,worker);
  assert.deepEqual(reused.sent.map(m=>m.type),['lockRange','warmGeometry']);
  assert.equal(motionBreps({...task,lid:{serialize:()=>'another-lid'}}).lid,'another-lid');
  reused.terminate();
 }finally{
  if(previous===undefined)delete globalThis.Worker;
  else globalThis.Worker=previous;
 }
});
