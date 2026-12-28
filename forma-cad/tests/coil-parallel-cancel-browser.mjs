import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {defaults} from '../src/geometry.js';
import {coilMotionWorkerCount} from '../src/coil-motion-pool.js';
const out=process.argv[2]||'outputs/coil-performance-20261209';await fs.mkdir(out,{recursive:true});
const root=path.resolve('dist'),mime={'.html':'text/html','.js':'application/javascript','.wasm':'application/wasm','.css':'text/css','.json':'application/json'};
const server=http.createServer(async(req,res)=>{try{const uri=new URL(req.url,'http://localhost').pathname,file=path.resolve(root,'.'+(uri==='/'?'/index.html':uri));if(!file.startsWith(root+path.sep))throw Error('outside');res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(await fs.readFile(file));}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
try{
 browser=await chromium.launch({channel:'msedge',headless:true});const page=await browser.newPage(),cdp=await browser.newBrowserCDPSession();await cdp.send('Target.setDiscoverTargets',{discover:true});
 await page.goto('http://127.0.0.1:'+server.address().port);
 const device=await page.evaluate(()=>({cores:navigator.hardwareConcurrency,memory:navigator.deviceMemory})),childCount=coilMotionWorkerCount({turns:2,radius:10},device);assert(childCount>=2);
 const input={features:[{...defaults,id:'source',profile:'circle',diameter:20,depth:14}],spec:{type:'coilJoint',id:'joint',target:'source',wire:.4,pitch:1,turns:2,wall:.6,jointGap:.05,jointSeam:.1,jointSplit:4,hand:'左ねじ',autoAdjust:true,jointPose:'閉じた状態',jointLatch:false,verifyMotion:true,rimSeat:false,alignStop:false,autoFillet:false}};
 const targets=async()=> (await cdp.send('Target.getTargets')).targetInfos.filter(t=>t.url.includes('coil-cancel-test'));
 const until=async(check,message,ms=90000)=>{const end=Date.now()+ms;while(Date.now()<end){if(await check())return;await new Promise(r=>setTimeout(r,100));}throw Error(message);};
 await page.evaluate(input=>{window.cancelResult=null;window.cancelWorker=new Worker('kernel-worker.js?coil-cancel-test',{type:'module'});cancelWorker.onmessage=({data})=>{if(data.result||data.error)window.cancelResult=data;};cancelWorker.postMessage({id:1,...input});},input);
 await until(async()=> (await targets()).filter(t=>t.url.includes('coil-motion-worker')).length===childCount,'all child engines must start');
 assert.equal(await page.evaluate(()=>cancelResult),null);
 await page.evaluate(()=>cancelWorker.terminate());
 await until(async()=> (await targets()).length===0,'cancel must terminate the parent and all child engines',10000);
 const result=await page.evaluate(input=>new Promise((resolve,reject)=>{const worker=new Worker('kernel-worker.js?coil-cancel-test-retry',{type:'module'});worker.onerror=e=>{worker.terminate();reject(Error(e.message));};worker.onmessage=({data})=>{if(data.result||data.error){worker.terminate();data.error?reject(Error(data.error)):resolve(data.result);}};worker.postMessage({id:2,...input});}),input);
 assert.equal(result.analysis.leftHand,true);assert.equal(result.analysis.motion.status,'clear');assert(result.analysis.motion.checks.length>=7);assert(result.analysis.geometryHealth.rows.every(row=>row.valid));
 await until(async()=> (await targets()).length===0,'completed engines must be released',10000);
 await fs.writeFile(out+'/cancellation.json',JSON.stringify({passed:true,device,childCount,parentAndChildrenTerminated:true,leftHandRetryVerified:true,checks:result.analysis.motion.checks.length},null,2));
 console.log('PASS cancelling a native parallel job releases all engines; a fresh left-handed job verifies all poses successfully.');
}finally{await browser?.close();await new Promise(r=>server.close(r));}
