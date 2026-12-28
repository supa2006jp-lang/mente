import {test} from 'node:test';
import assert from 'node:assert/strict';
import {optionalStore} from '../src/display-store.js';

test('a stalled cache operation loses access before the renderer receives its buffers',async()=>{
 const buffer=new ArrayBuffer(16),gate=Promise.withResolvers();
 let read,live;
 const result=await optionalStore(current=>{
  live=current;
  assert.equal(current(),true);
  read=gate.promise.then(()=>current()?structuredClone(buffer):'expired');
  return read;
 },5);
 assert.equal(result,undefined);
 assert.equal(live(),false);
 const snapshot=structuredClone(buffer,{transfer:[buffer]});
 assert.equal(snapshot.byteLength,16);
 gate.resolve();
 assert.equal(await read,'expired');
});

test('a finished operation cannot grant a deferred write access to another batch',async()=>{
 let previous;
 assert.equal(await optionalStore(current=>{previous=current;return 7;}),7);
 await optionalStore(async current=>{
  assert.equal(previous(),false);
  assert.equal(current(),true);
  previous=current;
  throw new Error('cache unavailable');
 });
 assert.equal(previous(),false);
 assert.equal(await optionalStore(async valid=>{await Promise.resolve();return valid();}),true);
});
