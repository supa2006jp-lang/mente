import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareMotionInputs,inputTransfers,previousInputs,exchangeMotionInputs} from '../src/coil-motion-inputs.js';
import {finishCoilSteps,waitForCoilEngine} from '../src/coil-motion-pool.js';

const locked={jointLatch:true,autoFillet:false,pitch:4.1};
const pair={body:'first',lid:'second',size:4096};
const deliver=slot=>structuredClone(slot,{transfer:inputTransfers(slot)});

test('one clearance proof and one fixed solid feed all solvers, including late arrivals',async()=>{
 const origin={...pair},slots=prepareMotionInputs(origin,locked,4,true);
 const late=previousInputs(origin,locked);
 assert.equal(typeof late,'function');
 assert.equal(previousInputs({...origin},locked),null,'a different pair must start fresh');
 assert.equal(previousInputs(origin,{...locked,pitch:4.2}),null);
 const calls=[],values=slots.map(()=>({}));values.push({});
 const checked=async(slot,index)=>exchangeMotionInputs({
  prepareInput(kind){
   calls.push(kind);
   return values[index][kind]={kind,owner:index,faces:[1,3]};
  },
  useInputs(supplied){Object.assign(values[index],supplied);}
 },deliver(slot));
 // Start the late arrival before either worker is ready.
 await Promise.all([checked(late(),4),...slots.map(checked)]);
 assert.deepEqual(calls.sort(),['clearance','fixed']);
 for(const entry of values){
  assert.equal(entry.clearance.owner,0);assert.equal(entry.fixed.owner,1);
 }
 values[4].fixed.faces[0]=9;
 assert.equal(values[1].fixed.faces[0],1);
});
test('unavailable fast path never supplies an inferred clearance',async()=>{
 assert.deepEqual(prepareMotionInputs(pair,{},3),[]);
 assert.deepEqual(prepareMotionInputs({...pair,size:3*1024*1024},locked,3),[]);
 const slots=prepareMotionInputs(pair,{...locked,autoFillet:true},3),answers=[];
 const calls=[];
 await Promise.all(slots.map(slot=>exchangeMotionInputs({
  prepareInput(kind){calls.push(kind);throw Error('unavailable');},
  useInputs(inputs){answers.push(inputs);}
 },deliver(slot))));
 assert.deepEqual(calls,['fixed']);
 assert.ok(answers.every(answer=>!answer.clearance&&!answer.fixed));
});
test('coil cancellation unwinds local native ownership before the next geometry stage',async()=>{
 const controller=new AbortController(),trace=[];
 function* steps(){
  try{
   trace.push('begin');
   controller.abort();
   yield {type:'coilCheckpoint'};
   trace.push('obsolete');
  }finally{trace.push('released');}
 }
 await assert.rejects(finishCoilSteps(steps(),null,{signal:controller.signal}),e=>e.code==='cancelled');
 assert.deepEqual(trace,['begin','released']);
});

test('a change during startup drops only the obsolete dimensions and keeps one engine load',async()=>{
 const first=new AbortController(),last=new AbortController();
 let finish;
 const loading=new Promise(resolve=>{finish=resolve;});
 const old=waitForCoilEngine(loading,first.signal);
 first.abort();
 await assert.rejects(old,e=>e.code==='cancelled');
 const current=waitForCoilEngine(loading,last.signal);
 finish('same engine');
 assert.equal(await current,'same engine');
 last.abort();
 await assert.rejects(waitForCoilEngine(loading,last.signal),e=>e.code==='cancelled');
 await assert.rejects(waitForCoilEngine(Promise.reject(Error('startup failed')),new AbortController().signal),/startup failed/);
});
