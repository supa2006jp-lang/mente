import test from 'node:test';
import assert from 'node:assert/strict';
import {coilMotionWorkerCount,parallelCoilMotion,finishCoilSteps} from '../src/coil-motion-pool.js';
import {replayHistory,replayHistorySteps} from '../src/history-replay.js';
const task=()=>({body:{serialize:()=> 'body'},lid:{serialize:()=> 'lid'},q:{turns:2,radius:20},samples:Array.from({length:7},(_,turns)=>({turns,deflection:0}))});
function fakeWorkers(reply){const workers=[];return {workers,factory(_url,slot){const w={stopped:false,terminate(){this.stopped=true;},postMessage(data){setTimeout(()=>reply(w,data),slot?0:8);}};workers.push(w);return w;}};}
test('small jobs and constrained devices do not create extra CAD engines',()=>{
 for(const [q,device] of [[{turns:1,radius:20},{cores:8,memory:8}],[{turns:2,radius:20},{cores:2,memory:8}],[{turns:2,radius:20},{cores:8,memory:2}]])assert.equal(coilMotionWorkerCount(q,device),0);
 assert.equal(coilMotionWorkerCount({turns:2,radius:20},{cores:8,memory:8}),4);
 assert.equal(coilMotionWorkerCount({turns:2,radius:20},{cores:6,memory:8}),2);
 assert.equal(coilMotionWorkerCount({turns:2,radius:20},{cores:8,memory:4}),2);
 assert.equal(coilMotionWorkerCount({turns:1,radius:20,jointLatch:true},{cores:8}),2);
});
const success=(w,d)=>w.onmessage({data:d.type==='init'?{slot:d.slot,ready:true}:{slot:d.slot,index:d.index,check:{turns:d.sample.turns,overlap:0}}});
test('out-of-order poses retain every result, monotonic progress and bounded worker cleanup',async()=>{
 const assigned=[],fake=fakeWorkers((w,d)=>{if(d.type==='sample')assigned.push(d.index);success(w,d);});
 const progress=[],result=await parallelCoilMotion(task(),p=>progress.push(p.current),{count:5,factory:fake.factory});
 assert.deepEqual(result.map(c=>c.turns),[0,1,2,3,4,5,6]);assert.deepEqual(assigned.sort((a,b)=>a-b),[0,1,2,3,4,5,6]);assert.deepEqual(progress,[1,2,3,4,5,6,7]);assert.equal(fake.workers.length,4);assert(fake.workers.every(w=>w.stopped));
});
test('idle engines take remaining work instead of waiting for a slower batch',async()=>{
 const assignments=[[],[]],workers=[];let release;
 const timer=setTimeout(()=>release?.(),500);
 try{
  const result=await parallelCoilMotion(task(),null,{count:2,factory(_url,slot){
   const w={stopped:false,terminate(){this.stopped=true;},postMessage(d){
    if(d.type==='sample')assignments[slot].push(d.index);
    if(d.type==='sample'&&slot===0)release=()=>success(w,d);
    else queueMicrotask(()=>{success(w,d);if(assignments[1].length===6)release?.();});
   }};workers.push(w);return w;
  }});
  assert.equal(result.length,7);assert.equal(assignments[0].length,1);assert.equal(assignments[1].length,6);assert(workers.every(w=>w.stopped));
 }finally{clearTimeout(timer);}
});
test('unavailable workers fall back while geometry and incomplete results remain failures',async()=>{
 for(const mode of ['unavailable','geometry','missing','wrong index','duplicate']){
  const fake=fakeWorkers((w,d)=>{
   if(mode==='unavailable')return w.onerror({message:'worker load failed'});
   if(d.type==='init')return success(w,d);
   if(mode==='geometry')return w.onmessage({data:{slot:d.slot,error:'collision'}});
   if(mode==='duplicate'){success(w,d);return success(w,d);}
   w.onmessage({data:{slot:d.slot,index:d.index+(mode==='wrong index'?1:0),check:mode==='missing'?null:{turns:d.sample.turns,overlap:0}}});
  });
  const operation=parallelCoilMotion(task(),null,{count:2,factory:fake.factory});
  if(mode==='unavailable')assert.equal(await operation,undefined);else await assert.rejects(operation,mode==='geometry'?/collision/:/不足/);
  assert(fake.workers.every(w=>w.stopped));
 }
 const oversized=task();oversized.body.serialize=()=> 'x'.repeat(16*1024*1024+1);
 assert.equal(await parallelCoilMotion(oversized,null,{count:2,factory:()=>{throw Error('must not start');}}),undefined);
});
test('large solids retain the two-engine memory limit and startup failures release previous engines',async()=>{
 const large=task();large.body.serialize=()=> 'x'.repeat(4*1024*1024+1);
 const fake=fakeWorkers(success);assert.equal((await parallelCoilMotion(large,null,{count:4,factory:fake.factory})).length,7);assert.equal(fake.workers.length,2);assert(fake.workers.every(w=>w.stopped));
 for(const mode of ['construct','send','message']){
  const workers=[];
  assert.equal(await parallelCoilMotion(task(),null,{count:4,factory(_url,slot){
   if(mode==='construct'&&slot===1)throw Error('unavailable');
   const w={stopped:false,terminate(){this.stopped=true;},postMessage(){if(mode==='send')throw Error('unavailable');if(mode==='message')setTimeout(()=>w.onmessageerror(),0);}};workers.push(w);return w;
  }}),undefined);assert(workers.length>0&&workers.every(w=>w.stopped));
 }
});
test('history step runner passes yielded computations back without changing serial replay',()=>{
 const original=[{id:'joint',name:'Coil',kind:'cadop',spec:{type:'coilJoint',id:'joint',target:'base'},outputs:[],remove:[]}];
 const expected=replayHistory(original,original,0,()=>({outputs:[{id:'result'}],remove:[]}));
 const steps=replayHistorySteps(original,original,0,function*(_history,spec){assert.equal(spec.type,'coilJoint');return yield {type:'test'};});
 assert.deepEqual(steps.next(),{done:false,value:{type:'test'}});
 assert.deepEqual(steps.next({outputs:[{id:'result'}],remove:[]}),{done:true,value:expected});
});
test('async failures keep history diagnostics and close the suspended generator',async()=>{
 let closed=false;
 function* steps(){try{yield {type:'coilMotion'};}catch(error){throw Object.assign(Error('history: '+error.message),{featureId:'joint'});}finally{closed=true;}}
 await assert.rejects(finishCoilSteps(steps(),null,{parallel:async()=>{throw Error('collision');}}),e=>e.message==='history: collision'&&e.featureId==='joint');assert(closed);
 function* fallback(){const checked=yield {type:'coilMotion'};return checked??'serial';}
 assert.equal(await finishCoilSteps(fallback(),null,{parallel:async()=>undefined}),'serial');
});
test('only long latch sweeps with small solids on capable devices get extra engines',async()=>{
 const q={jointLatch:true,radius:25,turns:2};
 assert.equal(coilMotionWorkerCount(q,{cores:12,memory:8}),6);
 assert.equal(coilMotionWorkerCount(q,{cores:12,memory:4}),2);
 assert.equal(coilMotionWorkerCount({...q,jointLatch:false},{cores:12,memory:16}),4);
 for(const [length,mb,count] of [[29,0,6],[7,0,4],[29,3,4],[29,5,2]]){
  const job={...task(),q,samples:Array.from({length},(_,turns)=>({turns,deflection:0}))};
  job.body.serialize=()=> 'x'.repeat(mb*1024*1024);
  const fake=fakeWorkers(success);
  await parallelCoilMotion(job,null,{count:8,factory:fake.factory});
  assert.equal(fake.workers.length,count);
  assert(fake.workers.every(w=>w.stopped));
 }
});
test('only the native copies for the workers are compacted, with serial fallback on transfer failure',async()=>{
 const job=task(),large='x'.repeat(1024*1024+1);
 job.body.serialize=()=>large;
 const fake=fakeWorkers((w,d)=>{
  if(d.type==='init'){assert.equal(d.body,'body');assert.equal(d.lid,'lid');}
  success(w,d);
 });
 job.compactBrep=value=>value===large?'body':value;
 assert.equal((await parallelCoilMotion(job,null,{count:2,factory:fake.factory})).length,7);
 assert.equal(job.body.serialize(),large);
 job.compactBrep=()=>{throw Error('copy failed');};
 assert.equal(await parallelCoilMotion(job,null,{count:2,factory:fake.factory}),undefined);
 assert.equal(fake.workers.length,2);
});
test('stream probes before the last latch position, preserving order and waiting for final validation',async()=>{
 const job=task(),released=[],sent=[];
 let finished=false;
 job.preparation=(function*(){
  for(const i of [2,0,3,4,5,1,6]){
   job.samples[i].deflection=i+.125;
   released.push(i);yield i;
  }
  finished=true;
 })();
 const fake=fakeWorkers((w,d)=>{
  if(d.type==='sample'){
   assert.ok(released.includes(d.index));
   assert.equal(d.sample.deflection,d.index+.125);
   if(!sent.length)assert.ok(!finished&&released.length<job.samples.length);
   sent.push(d.index);
  }
  success(w,d);
 });
 const result=await parallelCoilMotion(job,null,{count:2,factory:fake.factory});
 assert.deepEqual(sent.slice().sort((a,b)=>a-b),[0,1,2,3,4,5,6]);
 assert.deepEqual(result.map(c=>c.turns),[0,1,2,3,4,5,6]);
 assert(finished&&fake.workers.every(w=>w.stopped));
});
test('bad preparation and late seating failures cannot be accepted even if all poses succeeded',async()=>{
 for(const issue of ['duplicate','missing','invalid','late']){
  const job=task(),fake=fakeWorkers(success);
  job.preparation=(function*(){
   if(issue==='duplicate')yield 0;
   if(issue==='invalid')yield -1;
   if(issue==='missing')return;
   yield* job.samples.keys();
   if(issue==='late')throw Error('seat failed');
  })();
  await assert.rejects(parallelCoilMotion(job,null,{count:2,factory:fake.factory}),issue==='late'?/seat failed/:/不足|一致/);
  assert(fake.workers.every(w=>w.stopped));
 }
});
test('a partial worker failure leaves the parent probes resumable for exact serial fallback',async()=>{
 const job=task(),prepared=[];
 job.preparation=(function*(){for(const i of job.samples.keys()){prepared.push(i);yield i;}})();
 const fake=fakeWorkers((w,d)=>d.type==='init'?success(w,d):w.onerror({message:'unavailable'}));
 assert.equal(await parallelCoilMotion(job,null,{count:2,factory:fake.factory}),undefined);
 assert(prepared.length>0&&prepared.length<job.samples.length);
 assert(fake.workers.every(w=>w.stopped));
 Array.from(job.preparation);
 assert.deepEqual(prepared,[0,1,2,3,4,5,6]);
});
