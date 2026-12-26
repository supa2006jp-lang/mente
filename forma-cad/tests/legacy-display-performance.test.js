import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,rebuild} from '../src/geometry.js';
import {LegacyDisplayCache,rebuiltBodyRecord} from '../src/legacy-rebuild.js';
import {legacyDisplayRecords,legacyTransfers} from '../src/legacy-display-records.js';
import {KernelClient} from '../src/kernel-client.js';
import {createLegacyRebuilder} from '../src/legacy-rebuild-client.js';

const box=(id,x=0)=>({...defaults,id,kind:'extrusion',name:id,width:60,height:40,depth:10,x});
const drill=(target,i,depth=-6)=>({...box(target+'-cut-'+i),profile:'circle',diameter:4,x:12*Math.cos(i),y:10*Math.sin(i),z:10,depth,operation:'cut',target,hole:true});
function compare(history,cache){
 const expected=rebuild(history),actual=rebuild(cache.augmented(history));
 try{
  assert.deepEqual([...actual.keys()].sort(),[...expected.keys()].sort());
  for(const [id,body] of expected){
   assert.deepEqual(rebuiltBodyRecord(id,actual.get(id)),rebuiltBodyRecord(id,body));
   assert.deepEqual(actual.get(id).geometry.userData.circularWalls,body.geometry.userData.circularWalls);
  }
 }finally{for(const body of [...expected.values(),...actual.values()])body.geometry.dispose();}
}
function transfer(records){
 const buffers=legacyTransfers(records);
 const result=structuredClone(records,{transfer:buffers});
 assert.ok(buffers.every(b=>!b.byteLength));
 return result;
}
test('editing the last cut reuses the exact prefix and does not rebuild independent solids',async()=>{
 const cache=new LegacyDisplayCache(),jobs=[];
 const client=createLegacyRebuilder({cache,client:{run:async(_,spec)=>{
  const steps=[];
  const records=legacyDisplayRecords(structuredClone(spec),(index,id)=>steps.push([index,id]));
  jobs.push({steps,history:spec.features.map(f=>f.id)});
  return {records:transfer(records)};
 }}});
 const a=box('a'),b=box('b'),c=box('c',100);
 const history=[a,b,drill('b',0),drill('a',0),drill('a',2),c,drill('a',4)];
 const original=structuredClone(history);
 await client.prepare(history);
 assert.equal(jobs[0].steps.length,4);
 assert.deepEqual(history,original);compare(history,cache);
 await client.prepare(history.map(f=>({...f,name:'renamed'})));
 assert.equal(jobs.length,1);
 const edit=[...history.slice(0,-1),drill('a',4,-8)];
 await client.prepare(edit);
 assert.deepEqual(jobs[1],{history:['a','a-cut-0','a-cut-2','a-cut-4'],steps:[[3,'a']]});
 compare(edit,cache);
 await client.prepare(history.slice(0,-1));
 await client.prepare(history);
 assert.equal(jobs.length,2);compare(history,cache);
 const earlier=history.map(f=>f.id==='a-cut-0'?{...f,x:16}:f);
 await client.prepare(earlier);
 assert.deepEqual(jobs[2].steps,[[1,'a'],[2,'a'],[3,'a']]);
 compare(earlier,cache);
});

test('dependent CAD histories keep the complete ordering and native doubles',()=>{
 const cache=new LegacyDisplayCache();
 const source=rebuild([box('a')]);
 const output=rebuiltBodyRecord('a',source.get('a'));source.get('a').geometry.dispose();
 output.vertices=output.vertices.map((x,i)=>i%3===0?x+.0000000123:x);
 const history=[box('b'),{kind:'cadop',id:'native',remove:[],outputs:[output]},drill('a',1)];
 const spec=cache.work(history,cache.missing(history));
 assert.deepEqual(spec.features,history);assert.equal(spec.seeds,undefined);
 cache.store(transfer(legacyDisplayRecords(spec)),history);
 compare(history,cache);
});
test('cache budget evicts undo steps before active bodies',()=>{
 const features=[box('a'),drill('a',0),box('b'),drill('b',0)],cache=new LegacyDisplayCache();
 const keys=cache.missing(features).map(s=>s.key);
 const row=(id,key)=>({key,output:{id,vertices:[0,0,0],triangles:[0,0,0]}});
 cache.store([row('a',keys[0])]);
 cache.maxBytes=keys.join('').length*2+72;
 cache.store([row('b','intermediate'),row('b',keys[1])],features);
 assert.deepEqual(cache.missing(features),[]);assert.ok(!cache.rows.has('intermediate'));
});

test('an aborted file check cancels only its own request and ignores extremely late replies',async t=>{
 const workers=[];
 const client=new KernelClient(()=>{
  const fake={postMessage(payload){this.sent=payload;},terminate(){this.stopped=true;}};
  workers.push(fake);
  return fake;
 });
 t.after(()=>client.reset());
 const current=new AbortController(),queued=new AbortController();
 const spec={type:'legacyDisplayRebuild',features:[]};
 const first=client.run([],spec,{signal:current.signal});
 const second=client.run([],spec,{signal:queued.signal});
 const keep=client.run([],spec);
 const old=workers[0];
 const notQueued=assert.rejects(second);
 queued.abort();await notQueued;
 assert.equal(old.stopped,undefined);
 assert.equal(workers.length,1);
 const notCurrent=assert.rejects(first);
 current.abort();await notCurrent;
 assert.equal(old.stopped,true);
 assert.equal(workers.length,2);
 const active=workers[1];
 old.onmessage({data:{id:old.sent.id,result:{records:['stale']}}});
 active.onmessage({data:{id:active.sent.id,result:{records:['current']}}});
 assert.deepEqual(await keep,{records:['current']});
 await assert.rejects(client.run([],spec,{signal:current.signal}));
 assert.equal(client.pending.size,0);
});
