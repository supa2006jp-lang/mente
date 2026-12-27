// An isolated origin and browser context. All responses come from local code.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const library=await readFile(new URL('../src/project-library-store.js',import.meta.url),'utf8');
const browser=await chromium.launch({channel:process.env.FORMA_BROWSER||'chrome',headless:true});
try{
 const page=await browser.newPage();
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',route=>route.fulfill(route.request().url().endsWith('/store.js')
  ?{contentType:'text/javascript',body:library}
  :{contentType:'text/html',body:'<!doctype html><title>Library test</title>'}));
 await page.goto('http://127.0.0.1/');
 await page.evaluate(async()=>{
  const {createProjectLibraryStore}=await import('./store.js');
  const store=createProjectLibraryStore(),drafts=createProjectLibraryStore({databaseName:'drafts',drafts:true});
  // A single Japanese name makes this string a two-byte value in Chromium.
  // The plain JSON is well within the application limit.
  const text='{"name":"部品","data":"'+'x'.repeat(68*1024*1024)+'","end":"保存済み"}';
  await store.write({id:'old'},'以前の形式');
  await store.write({id:'blob-only'},undefined,{blob:new Blob(['単独のファイル🔩'])});
  await store.write({id:'case'},text,{blob:new Blob([text],{type:'application/json'})});
  await drafts.write({id:'d',base:'b'},'下書き'+'a'.repeat(5*1024*1024));
  if(!await drafts.writeChanges({id:'d',base:'b',patch:'p'},'差分'+'b'.repeat(5*1024*1024)))throw Error('missing draft');
  if(await drafts.writeChanges({id:'d',base:'other',patch:'invalid'},'stale'))throw Error('accepted stale patch');
 });
 await page.reload();
 const result=await page.evaluate(async()=>{
  const {createProjectLibraryStore}=await import('./store.js');
  const store=createProjectLibraryStore(),drafts=createProjectLibraryStore({databaseName:'drafts',drafts:true});
  const saved=await store.read('case');
  const legacy=await store.read('old');
  if(await store.read('blob-only')!=='単独のファイル🔩')throw Error('lost Blob-only save');
  await store.remove('blob-only');
  const large=saved==='{"name":"部品","data":"'+'x'.repeat(68*1024*1024)+'","end":"保存済み"}';
  const {entry,text,changes}=await drafts.readDraft('d');
  const complete=entry.patch==='p'&&text==='下書き'+'a'.repeat(5*1024*1024)&&changes==='差分'+'b'.repeat(5*1024*1024);
  await drafts.write({id:'d',base:'new'},'新しい下書き');
  const next=await drafts.readDraft('d');
  await store.write({id:'latest'},'上書き',{replaceId:'case'});
  await store.remove('old');
  return {legacy,large,complete,reset:next.text==='新しい下書き'&&next.changes===undefined,
   replaced:await store.read('case'),ids:(await store.list()).map(row=>row.id)};
 });
 assert.deepEqual(result,{legacy:'以前の形式',large:true,complete:true,reset:true,replaced:null,ids:['latest']});
 assert.deepEqual(errors,[]);
 console.log('PASS large project, previous records, overwrite, reload, draft and patch');
}finally{await browser.close();}
