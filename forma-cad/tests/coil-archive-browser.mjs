import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';

// Use a fresh isolated local origin. This test never reads the user's database.
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
 const page=await browser.newPage();
 const source=await readFile(new URL('../src/coil-archive.js',import.meta.url),'utf8');
 await page.route('http://localhost/**',route=>route.request().url().endsWith('.js')?
  route.fulfill({contentType:'application/javascript',body:source}):route.fulfill({contentType:'text/html',body:'<!doctype html>'}));
 await page.goto('http://localhost/');
 const result=await page.evaluate(async()=>{
  const {saveCoilPair:save,loadCoilPair:load,clearCoilArchive:clear,coilArchiveName:name}=await import('/archive.js');
  const payload=['body'.repeat(10),'lid'.repeat(20)];
  const saved=[];
  for(let i=0;i<8;i++){
   saved.push(await save('key'+i,payload));
   await new Promise(resolve=>setTimeout(resolve,3));
  }
  const hits=[];
  for(let i=0;i<8;i++)hits.push(!!await load('key'+i));
  const oversize=await save('large',['x'.repeat(2*1024*1024),payload[1]]);
  const fields=await new Promise((resolve,reject)=>{
   const r=indexedDB.open(name);
   r.onsuccess=()=>{
    const db=r.result,tx=db.transaction('pairs','readwrite'),store=tx.objectStore('pairs');
    const newest=store.index('time').openCursor(null,'prev');
    let keys;
    newest.onsuccess=()=>{
     const row=newest.result.value;keys=Object.keys(row).sort();
     row.parts[1]='changed'.repeat(8);
     store.put(row);
    };
    tx.oncomplete=()=>{db.close();resolve(keys);};tx.onabort=()=>reject(tx.error);
   };r.onerror=()=>reject(r.error);
  });
  const damaged=await load('key7'),other=await load('key6');
  const erased=await clear(),after=await load('key6');
  Object.defineProperty(window,'indexedDB',{configurable:true,get(){throw new DOMException('blocked','SecurityError');}});
  const disabled=[await save('key',payload),await load('key'),await clear()];
  return {saved,hits,oversize,fields,damaged,other,erased,after,disabled};
 });
 assert.deepEqual(result.saved,Array(8).fill(true));
 assert.deepEqual(result.hits,[false,false,true,true,true,true,true,true]);
 assert.equal(result.oversize,false);
 assert.deepEqual(result.fields,['key','parts','saved','sum']);
 assert.equal(result.damaged,null);
 assert.deepEqual(result.other,['body'.repeat(10),'lid'.repeat(20)]);
 assert.equal(result.erased,true);assert.equal(result.after,null);
 assert.deepEqual(result.disabled,[false,null,false]);
 console.log('PASS browser storage limit, content integrity, isolated deletion and blocked storage');
}finally{await browser.close();}
