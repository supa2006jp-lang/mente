import {test} from 'node:test';
import assert from 'node:assert/strict';
import {displayOpeningHints} from '../src/display-engine.js';
import {createDisplayBudget,laneBudget,memoryPressure} from '../src/display-budget.js';
import {displayTimingSummary,runDisplayBatches} from '../src/display-repair-pool.js';
import {runDetailQueue} from '../src/detail-queue.js';

test('only successfully opened large files suppress speculative startup, not verification',async()=>{
 let storage='',time=1,starts=0;
 const store=()=>({getItem:()=>storage,setItem:(key,data)=>{storage=data;}});
 const create=()=>displayOpeningHints(store,()=>time);
 const device={deviceMemory:8,hardwareConcurrency:8},client={primeDisplayEngine(){starts++;return true;}};
 const file=()=>new Blob(['private part name',new Uint8Array(4*1024*1024)]);
 const first=create(),original=file();
 const prime=(cache,input=original,current=()=>true)=>cache.prime(client,input,current,device);
 assert.equal(await prime(first),true);
 assert.equal(await prime(first),true); // cancelled preview
 await first.remember(original);
 assert.doesNotMatch(storage,/private|part name/);
 assert.equal(await prime(create(),file()),false);
 assert.equal(await prime(create(),new Blob([original.slice(0,-1),'a'])),true);
 assert.equal(await prime(create(),new Blob([original,'x']),()=>false),false);
 assert.equal(starts,3);
 time+=8*24*3600*1000;
 assert.equal(await prime(first),true);
 storage='invalid';assert.equal(await prime(first),true);
 const disabled=displayOpeningHints(()=>{throw Error('storage disabled');});
 await disabled.remember(original);assert.equal(await prime(disabled),true);
});

test('gestures postpone background installs, urgent selections bypass, abort and sustained input drain',async()=>{
 let time=1000;
 const timers=new Map();
 const budget=createDisplayBudget({now:()=>time,later:(cb,ms)=>{timers.set(cb,time+ms);return cb;},cancel:cb=>timers.delete(cb)});
 const run=t=>{
  time=t;
  for(const [cb,at] of [...timers])if(at<=time){timers.delete(cb);cb();}
 };
 const signal=new AbortController(),input=()=>budget.input({type:'wheel',timeStamp:time});
 assert.equal(budget.wait(signal.signal),undefined);
 input();
 assert.equal(budget.wait(signal.signal,true),undefined);
 let installed=0;
 const jobs=Array.from({length:5},()=>budget.wait(signal.signal).then(()=>installed++));
 assert.equal(budget.pending,5);
 run(1100);input();run(1150);await Promise.resolve();assert.equal(installed,0);
 run(1181);await Promise.resolve();assert.equal(installed,1);
 run(1230);await Promise.resolve();assert.equal(installed,4);
 run(1243);await Promise.all(jobs);assert.equal(installed,5);assert.equal(timers.size,0);
 budget.input({type:'pointermove',buttons:1,timeStamp:time-90});
 assert.equal(budget.pressure().busy,2);
 const hold=budget.wait(signal.signal);
 signal.abort();await hold;assert.equal(budget.pending,0);assert.equal(timers.size,0);
});

test('queue limits drop immediately and recover without dropping, duplicating or reordering results',async()=>{
 assert.equal(memoryPressure(),0);
 assert.equal(memoryPressure({usedJSHeapSize:700,jsHeapSizeLimit:1000}),1);
 assert.equal(memoryPressure({usedJSHeapSize:890,jsHeapSizeLimit:1000}),2);
 let busy=2,done=0;
 const load=()=>({busy});
 const budget=laneBudget(3,load);
 assert.equal(budget.limit,1);
 const lanes=[],rows=Array.from({length:24},(_,i)=>i);
 const result=await runDisplayBatches(rows,3,async n=>{lanes.push([n,false]);return {n};},
  async(n,work)=>{lanes.push([n,true]);return work(n);},()=>async n=>({n}),null,
  ()=>{done++;if(done===1)busy=0;if(done===10)busy=2;},budget);
 assert.deepEqual(result.results.map(r=>r.n),rows);
 assert.equal(done,rows.length);assert.ok(lanes.some(([n,x])=>n>1&&x));
 assert.equal(budget.limit,1);assert.ok(budget.changes>=3);
 const memory=laneBudget(4,()=>({}),{device:{deviceMemory:4}});
 assert.equal(memory.update(400*1024**2),1);
 const tasks=[],ac=new AbortController();let active=0,peak=0;
 await runDetailQueue(rows.map(n=>({bytes:1024,run:async()=>{
  active++;peak=Math.max(peak,active);tasks.push(n);await Promise.resolve();active--;
 }})),{signal:ac.signal,lanes:3,load,order(){},progress(){},onError:assert.fail,now:()=>0});
 assert.equal(peak,1);assert.deepEqual(tasks,rows);
});
test('phase diagnostics keep only the heaviest slots and ignore unsupported samples',()=>{
 const costs=Array.from({length:11},(_,i)=>[i,0,10+i,1,4,5]);
 const report=displayTimingSummary([{costs,sharedParts:2},{costs:[[0,0,20],[0,0,20,0,NaN,12]]}]);
 assert.deepEqual([report.parts,report.restoreMs,report.meshMs,report.inspectMs,report.sharedParts],[11,11,44,55,2]);
 assert.deepEqual(report.slowest.map(row=>row.featureIndex),[10,9,8,7,6,5,4,3]);
});
