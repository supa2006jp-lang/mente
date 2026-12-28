import {test} from 'node:test';
import assert from 'node:assert/strict';
import {displayWorkCosts,scheduleDisplay} from '../src/display-schedule.js';
import {prewarmDisplayEngine,cancelDisplayVerification} from '../src/display-engine.js';
import {KernelClient} from '../src/kernel-client.js';

function part(i,native=false,n=400){
 return {featureIndex:i,outputIndex:0,output:{id:'p'+i,brep:('b'+i).padEnd(native?90000:300,' '),triangles:{length:n*3}}};
}
test('measured native time changes which waiting group a helper receives, without reassigning running groups',()=>{
 const items=[part(0,true,1200),part(1,true,1190),part(2,true,1150),part(3,false,1650),part(4,false,1400),part(5,false,1600)];
 let view={hidden:['p4']};
 const forecast=displayWorkCosts(items);
 const plan=scheduleDisplay(items,2,forecast.cost,()=>view,false,forecast);
 const first=plan.batches.slice(0,2);
 assert.equal(plan.batches[2][0],items[2]);
 plan.completed(first[0],{costs:[[0,0,1]]});
 plan.refresh(2,true);
 assert.equal(plan.batches[2][0],items[3]);
 assert.equal(plan.rebalanced(),1);
 assert.deepEqual(plan.batches.slice(0,2),first);
 assert.equal(plan.batches.at(-1)[0],items[4]);
 view={selected:['p4']};
 plan.completed(first[1],{costs:[[1,0,800]]});
 plan.refresh(3,false);
 assert.equal(plan.batches[3][0],items[4]);
 assert.deepEqual(new Set(plan.batches.flat()),new Set(items));
});
test('measurements cannot corrupt historical costs or give credit to failed or placed jobs',()=>{
 const rows=[part(1),part(2),part(3)];
 const forecast=displayWorkCosts(rows,{keys:['a','b','c'],shapes:new Map([['a','shape']])},[['shape',300]]);
 const start=forecast.predict(rows[1]);
 assert.equal(forecast.observe([rows[1]],{costs:[[1,0,200],[2,0,NaN],[2,0,-1]]}),false);
 assert.equal(forecast.observe(rows,{costs:[[2,0,400]],placedParts:1}),false);
 assert.equal(forecast.observe(rows,{costs:[[2,0,400]],warnings:['problem']}),false);
 assert.equal(forecast.observe(rows,{costs:[[2,0,400]]}),true);
 assert.equal(forecast.predict(rows[0]),300);
 assert.equal(forecast.predict(rows[2]),start*2);
 assert.equal(forecast.learned(),1);
});
test('file selection primes a single idle verifier, without occupying its model queue',async t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const device={hardwareConcurrency:8,deviceMemory:8},file={size:10*1024**2},packets=[];
 const client=new KernelClient(()=>({postMessage:p=>packets.push(p),terminate(){this.ended=true;}}),{idleTimeoutMs:20000});
 for(const opts of [{deviceMemory:2},{hardwareConcurrency:2},{connection:{saveData:true}}])
  assert.equal(prewarmDisplayEngine(client,file,{...device,...opts}),false);
 assert.equal(prewarmDisplayEngine(client,file,device,true),false);
 assert.equal(prewarmDisplayEngine(client,{size:100},device),false);
 assert.equal(client.worker,null);
 assert.ok(prewarmDisplayEngine(client,file,device));
 const worker=client.worker;
 cancelDisplayVerification(client);
 assert.equal(prewarmDisplayEngine(client,file,device),false);
 assert.deepEqual(packets,[{type:'primeDisplayEngine'}]);
 assert.equal(client.pending.size,0);
 const job=client.run([],{type:'repairProjectDisplay'});
 assert.equal(prewarmDisplayEngine(client,file,device),false);
 assert.equal(worker,client.worker);
 assert.equal(packets[1].spec.type,'repairProjectDisplay');
 t.mock.timers.tick(20001);
 assert.equal(client.worker,worker);
 worker.onmessage({data:{id:packets[1].id,result:{checked:0}}});
 assert.equal((await job).checked,0);
 t.mock.timers.tick(20001);
 assert.equal(client.worker,null);
 assert.equal(worker.ended,true);
});
test('failed speculative startup is optional and cannot poison a subsequent request',async()=>{
 let attempts=0;
 const client=new KernelClient(()=>{
  if(!attempts++)throw Error('not ready');
  return {postMessage(m){this.message=m;},terminate(){}};
 });
 assert.equal(client.primeDisplayEngine(),false);
 const run=client.warmup();
 const w=client.worker;
 w.onmessage({data:{id:w.message.id,result:{ready:true}}});
 assert.equal((await run).ready,true);
 assert.ok(client.releaseIfIdle());
});
