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
  const {saveCoilPair:save,loadCoilPair:load,saveCoilSides:put,loadCoilSides:get,clearCoilArchive:clear,coilArchiveName:name}=await import('/archive.js');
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
  const ids=(x,y)=>JSON.stringify([x,y]),key=ids('base','cap');
  await save(key,payload);
  const legacy=await get(key);
  await clear();
  await put(key,payload);
  await put(ids('alt','other'),['alt'.repeat(20),'new'.repeat(20)]);
  const mixed=await get(ids('base','other')),onlyLid=await get(ids('absent','cap')),onlyBody=await get(key,[true,false]);
  await new Promise((resolve,reject)=>{
   const r=indexedDB.open(name);
   r.onsuccess=()=>{
    const db=r.result,tx=db.transaction('pairs','readwrite'),store=tx.objectStore('pairs'),req=store.openCursor();
    req.onsuccess=()=>{
     const c=req.result;
     if(!c)return;
     if(c.value.part===payload[0])c.update({...c.value,part:'altered'.repeat(12)});
     c.continue();
    };
    tx.oncomplete=()=>{db.close();resolve();};tx.onabort=()=>reject(tx.error);
   };r.onerror=()=>reject(r.error);
  });
  const partial=await get(key);
  await clear();
  const cleared=await get(key);
  for(let i=0;i<8;i++){
   await put(ids('base'+i,'cap'),payload);
   await new Promise(resolve=>setTimeout(resolve,3));
  }
  const oldest=await get(ids('base0','cap')),latest=await get(ids('base7','cap'));
  Object.defineProperty(window,'indexedDB',{configurable:true,get(){throw new DOMException('blocked','SecurityError');}});
  const disabled=[await save('key',payload),await load('key'),await clear()];
  return {saved,hits,oversize,fields,damaged,other,erased,after,disabled,legacy,mixed,onlyLid,onlyBody,partial,cleared,oldest,latest,blocked:await get(key)};
 });
 assert.deepEqual(result.saved,Array(8).fill(true));
 assert.deepEqual(result.hits,[false,false,true,true,true,true,true,true]);
 assert.equal(result.oversize,false);
 assert.deepEqual(result.fields,['key','parts','saved','sum']);
 assert.equal(result.damaged,null);
 assert.deepEqual(result.other,['body'.repeat(10),'lid'.repeat(20)]);
 assert.equal(result.erased,true);assert.equal(result.after,null);
 assert.deepEqual(result.disabled,[false,null,false]);
 assert.deepEqual(result.legacy,result.other);
 assert.deepEqual(result.mixed,[result.other[0],'new'.repeat(20)]);
 assert.deepEqual(result.onlyLid,[null,result.other[1]]);
 assert.deepEqual(result.onlyBody,[result.other[0],null]);
 assert.deepEqual(result.partial,result.onlyLid);
 assert.deepEqual(result.oldest,result.onlyLid);
 assert.deepEqual(result.latest,result.other);
 assert.equal(result.cleared,null);assert.equal(result.blocked,null);
 console.log('PASS independent body/lid retrieval, mixing, corruption, legacy and eviction');
 console.log('PASS browser storage limit, content integrity, isolated deletion and blocked storage');
}finally{await browser.close();}
