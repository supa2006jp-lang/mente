import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults} from '../src/geometry.js';
import {sketchCoilInfo} from '../src/coil-prism.js';
import {resolveCoilJoint} from '../src/coil-joint.js';
import {coilPairSignature} from '../src/coil-parts.js';
import {detentDimensions} from '../src/coil-detent.js';
import {fixationTurns} from '../src/coil-fixation-checks.js';
import {fixationSignature,fixationRanges,combineFixation,startFixation,pendingFixation,readFixation,cancelFixation,observeFixation} from '../src/coil-fixation-jobs.js';
import {parallelCoilMotion} from '../src/coil-motion-pool.js';
import {primeCoilMotion,runCoilTask,takeEngine,releaseEngine,motionBreps,parallelCoilParts,parallelCoilDisplay} from '../src/coil-engines.js';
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
  assert.ok(capacity===2?ranges.length===1:ranges.length>capacity-1);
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
 const assigned=[];
 const fake=(slot,{range})=>new Promise(resolve=>{
  assigned.push({slot,range});
  requests.push(()=>resolve(answers(range)));
 });
 startFixation(input,6,null,fake);startFixation(input,6,null,fake);
 assert.equal(requests.length,5);
 const result=pendingFixation(input);
 // Keep the first four solvers busy and let the fifth pull the remainder.
 while(requests.length){requests.pop()();await Promise.resolve();}
 assert.deepEqual(assigned.map(r=>r.range),fixationRanges(turns.length,6));
 assert.ok(assigned.slice(5).every(r=>r.slot===5));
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
test('solved angles stream early but a bad last range cannot approve an incomplete lock',async()=>{
 const dims={...d,e:d.e+.017},request={q,dimensions:dims},pages=[],resolvers=[];
 const run=(_, {range})=>new Promise(resolve=>{
  resolvers.push(bad=>{
   const page=answers(range);
   if(bad)page.checks.at(-1).releasedOverlap=.01;
   resolve(page);
  });
 });
 startFixation(request,6,null,run);
 const result=pendingFixation(request);
 resolvers.shift()(false);await Promise.resolve();
 observeFixation(q,dims,(checks,partial)=>pages.push([checks[0].turns,partial]));
 assert.deepEqual(pages,[[0,true]]);
 assert.equal(readFixation(q,dims),null);
 while(resolvers.length){resolvers.shift()(resolvers.length===0);await Promise.resolve();}
 assert.equal(await result,null);
 assert.equal(readFixation(q,dims),null);
 assert.ok(pages.length>1&&pages.every(([,partial])=>partial));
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

test('the lid solid arrives before its mesh and each delayed reply owns only its own worker',async()=>{
 const saved=['Worker','navigator'].map(key=>[key,Object.getOwnPropertyDescriptor(globalThis,key)]);
 const seen=[];
 try{
  Object.defineProperty(globalThis,'navigator',{configurable:true,value:{hardwareConcurrency:8,deviceMemory:8}});
  globalThis.Worker=class extends EventTarget{
   constructor(){super();seen.push(this);}
   postMessage({type,ticket}){
    if(type==='lockRange')this.ticket=ticket;
    if(type!=='buildLid')return;
    this.onmessage({data:{type:'building'}});
    this.onmessage({data:{type:'lid',key:'test',brep:'exact-lid',pendingMesh:true}});
   }
   terminate(){this.stopped=true;}
  };
  for(const outcome of ['mesh','cancel','error']){
   const events=[],controller=new AbortController(),signal=controller.signal;
   const lock=outcome==='mesh';
   const range=lock&&runCoilTask(1,{type:'lockRange',q,range:{from:0,to:4}});
   const solver=seen.at(-1);
   const parts=parallelCoilParts({q:{jointLatch:lock},makeBody(){events.push('solid');}},null,{signal});
   if(lock){
    await new Promise(resolve=>setTimeout(resolve,0));
    assert.deepEqual(events,[]);
    solver.onmessage({data:{ticket:solver.ticket,type:'loading'}});
   }
   const response=await parts;
   if(lock){
    assert.deepEqual(events,['solid']);
    const result=answers({from:0,to:4});
    solver.onmessage({data:{ticket:solver.ticket,result}});
    assert.deepEqual(await range,result);
    assert.equal(takeEngine(1),solver);solver.terminate();
   }
   assert.equal(response.brep,'exact-lid');
   const worker=seen.at(-1);
   const result=parallelCoilDisplay({pending:response.pendingMesh,body(){events.push('display');}},{signal});
   assert.deepEqual(events,['solid','display']);
   const reply=worker.onmessage;
   if(outcome==='cancel')controller.abort();
   if(outcome==='error')worker.onerror();
   const mesh={vertices:[1,2,3]};
   reply({data:{type:'lidMesh',mesh}});
   if(outcome==='mesh'){
    assert.equal(await result,mesh);
    assert.equal(takeEngine(0),worker);
    worker.terminate();
   }else{
    assert.equal(await result,null);
    assert.equal(worker.stopped,true);
   }
  }
  assert.equal(seen.length,4);
 }finally{
  for(const [key,desc]of saved)if(desc)Object.defineProperty(globalThis,key,desc);else delete globalThis[key];
 }
});

test('closed and tightening checks return to their own solvers even when other poses finish first',async()=>{
 const previous=globalThis.Worker;
 try{
  globalThis.Worker=class extends EventTarget{
   terminate(){this.stopped=true;}
   postMessage({type,slot,sample,index,seat}){
    if(type==='warmGeometry')this.seat=seat;
    if(type==='init'){
     const reply=()=>this.onmessage({data:{slot,ready:true,primedSeat:this.seat}});
     if(this.seat)setTimeout(reply,2);else queueMicrotask(reply);
    }
    if(type==='sample')queueMicrotask(()=>this.onmessage({data:{slot,index,check:{...sample,slot}}}));
   }
  };
  const task={q:{...q,rimSeat:true},body:{serialize:()=>'body'},lid:{serialize:()=>'lid'},
   samples:[{turns:0},{turns:.1},{turns:.2},{turns:.5},{turns:2,probeSeat:true}]};
  for(const slot of [1,2])releaseEngine(takeEngine(slot),slot,false);
  assert.equal(primeCoilMotion(task,4),true);
  const results=await parallelCoilMotion(task,null,{count:4,factory:(_,slot)=>takeEngine(slot)});
  assert.equal(results[0].slot,1);assert.equal(results.at(-1).slot,2);
  assert.deepEqual(results.map(c=>c.turns),task.samples.map(s=>s.turns));
 }finally{
  if(previous===undefined)delete globalThis.Worker;
  else globalThis.Worker=previous;
 }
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

test('two seat probes and early angles queue separately while lock ranges are still running',async()=>{
 const previous=globalThis.Worker,workers=[],slots=[1,2,3],jobs=[];
 try{
  globalThis.Worker=class extends EventTarget{
   constructor(){super();this.sent=[];workers.push(this);}
   postMessage(message){this.sent.push(message);}
   terminate(){this.stopped=true;}
  };
  const task={body:{serialize:()=>'same-body'},lid:{serialize:()=>'same-lid'},q:{...q,rimSeat:true}};
  for(const slot of slots)jobs.push(runCoilTask(slot,{type:'lockRange',q,range:{from:0,to:4}}));
  let next;
  assert.equal(primeCoilMotion(task,4,callback=>{next=callback;}),true);
  assert.deepEqual(workers.map(w=>w.sent[1].seat),['closed','tightening',null]);
  assert.equal(next([{turns:0,deflection:0},{turns:.01,deflection:.1}],true),1);
  assert.equal(next([{turns:.01,deflection:.1}],true),0);
  assert.deepEqual(workers.map(w=>w.sent.length),[2,2,3]);
  assert.equal(workers[2].sent[2].type,'warmAngle');
 }finally{
  for(const worker of workers)worker.onmessage?.({data:{ticket:worker.sent[0].ticket,result:answers({from:0,to:4})}});
  await Promise.all(jobs);
  for(const slot of slots)takeEngine(slot).terminate();
  if(previous===undefined)delete globalThis.Worker;
  else globalThis.Worker=previous;
 }
});
