import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';

const server=createServer(async(req,res)=>{
 if(req.url==='/'){res.writeHead(200,{'Content-Type':'text/html'});res.end('<title>CAD cache</title>');return}
 if(!/^\/src\/[a-z0-9-]+\.js$/.test(req.url)){res.writeHead(404);res.end();return}
 try{const src=await readFile('.'+req.url);res.writeHead(200,{'Content-Type':'text/javascript'});res.end(src);}
 catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
server.unref();
const browser=await chromium.launch({channel:process.env.FORMA_BROWSER||'chrome',headless:true});
try{
 const page=await browser.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.stack||e.message));
 await page.goto('http://127.0.0.1:'+server.address().port+'/');
 const result=await page.evaluate(async()=>{
  const {displayStore,optionalStore}=await import('/src/display-store.js');
  const {cachedViewport}=await import('/src/viewport-persistence.js');
  const initial=await displayStore.status();
  const db=await new Promise((resolve,reject)=>{const req=indexedDB.open('forma-display-results',1);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});
  const request={positions:new Float32Array([0,1,2,3,4,5])};
  let busy=false,pending,blocked=false;
  const make=()=>({positions:new Float32Array([10,11,12,13,14,15]),refs:[]});
  function blockStore(){
   // Another tab keeps the store busy until the analysis result has gone to the renderer.
   busy=true;
   const t=db.transaction(['rows','usage','options'],'readwrite');
   const start=performance.now();
   pending=new Promise((res,rej)=>{t.oncomplete=()=>res(true);t.onabort=()=>rej(t.error)});
   const tick=()=>{if(busy&&performance.now()-start<3000)t.objectStore('options').get('settings').onsuccess=tick;else blocked=true;};
   tick();
  }
  const data=await cachedViewport(request,'ct-display',()=>{blockStore();return make();});
  const releasedEarly=!blocked;
  const posted=structuredClone(data,{transfer:[data.positions.buffer]});
  busy=false;
  await pending;
  const after=await displayStore.status();
  const retry=await cachedViewport(request,'ct-display',make);
  const warmed=await cachedViewport(request,'ct-display',make);
  // A delayed group must not publish a receipt or evict another valid entry.
  const part=make();
  blocked=false;
  blockStore();
  const batch=await optionalStore(current=>displayStore.writeMany([
   {key:'group',data:{parts:['part']},bytes:100},
   {key:'part',data:{mesh:part},bytes:200}
  ],initial.revision,current),50);
  const expired=batch===undefined&&!blocked;
  const moved=structuredClone(part,{transfer:[part.positions.buffer]});
  busy=false;
  await pending;
  const clean=(await displayStore.read('group')).data===undefined&&(await displayStore.read('part')).data===undefined;
  const hit=await cachedViewport(request,'ct-display',make);
  db.close();
  return {expired,clean,priorPreserved:!!hit.reused,batchValue:moved.positions[0],releasedEarly,initial:initial.count,after:after.count,received:posted.positions[0],detached:data.positions.byteLength===0,retry:retry.positions[0],warm:warmed.reused===true,final:(await displayStore.status()).count};
 });
 console.log(JSON.stringify({result,errors}));
 assert.deepEqual(result,{expired:true,clean:true,priorPreserved:true,batchValue:10,releasedEarly:true,initial:0,after:0,received:10,detached:true,retry:10,warm:true,final:1});
 assert.deepEqual(errors,[]);
}finally{await browser.close();server.close()}
