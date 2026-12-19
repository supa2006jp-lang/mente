import {test} from 'node:test';
import assert from 'node:assert/strict';
import {KernelClient} from '../src/kernel-client.js';

function fixture(options){
 const workers=[];
 const client=new KernelClient(()=>{
  const worker={
   postMessage(m){this.message=m;},
   finish(result){this.onmessage({data:{id:this.message.id,result}});},
   terminate(){this.terminated=true;}
  };
  workers.push(worker);
  return worker;
 },options);
 return {client,workers};
}

test('idle kernels release WASM, then recreate once with the current model',async t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const {client,workers}=fixture();
 const first=client.warmup();
 workers[0].finish({ready:true});
 await first;
 t.mock.timers.tick(29999);
 assert.ok(client.worker);
 const model=[{id:'body'}];
 const a=client.run(model,{type:'move'}),b=client.run(model,{type:'join'});
 t.mock.timers.tick(31000);
 assert.equal(client.releaseIfIdle(),false);
 assert.equal(client.pending.size,2);
 workers[0].finish({first:true});
 assert.deepEqual(await a,{first:true});
 t.mock.timers.tick(31000);
 assert.equal(client.worker,workers[0]);
 workers[0].finish({second:true});
 assert.deepEqual(await b,{second:true});
 t.mock.timers.tick(30000);
 assert.equal(workers[0].terminated,true);
 assert.equal(client.worker,null);
 const resumed=client.run(model,{type:'move'});
 assert.equal(workers.length,2);
 assert.deepEqual(workers[1].message.features,model);
 workers[0].onmessage({data:{id:workers[1].message.id,result:{stale:true}}});
 workers[1].finish({current:true});
 assert.deepEqual(await resumed,{current:true});
 client.reset();
});

test('an open STL import keeps its worker session until reset',async t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const {client,workers}=fixture({idleTimeoutMs:0});
 for(const type of ['stlImportInspect','stlImportSimplify','stlImport']){
  const result=client.run([],{type,session:'held'});
  workers[0].finish({ok:true});
  await result;
  t.mock.timers.tick(120000);
  assert.equal(client.worker,workers[0]);
  assert.equal(client.releaseIfIdle(),false);
 }
 client.reset();
 assert.equal(workers[0].terminated,true);
});
