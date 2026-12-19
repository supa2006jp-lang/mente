import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import {chromium} from 'playwright';
import {defaults} from '../src/geometry.js';
import {clickTopMenuCommand} from './top-menu-command.mjs';

const root=path.resolve('dist');
const server=http.createServer(async(req,res)=>{
 try{
  const pathname=new URL(req.url,'http://localhost').pathname;
  const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
  assert.ok(file.startsWith(root+path.sep));
  const body=await fs.readFile(file);
  res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.wasm':'application/wasm'})[path.extname(file)]||'application/octet-stream');
  res.end(body);
 }catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:1560,height:980}}),errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.on('dialog',dialog=>dialog.accept(dialog.defaultValue()));
 page.setDefaultTimeout(12000);
 await page.addInitScript(()=>{
  const calls=window.calls={main:0,linked:0,started:0,released:0,uploads:0};
  const proto=WebGL2RenderingContext.prototype,clear=proto.clear;
  const bufferData=proto.bufferData;
  proto.bufferData=function(...args){
   if(this.canvas.closest?.('#linked-copies-dialog'))calls.uploads++;
   return bufferData.apply(this,args);
  };
  proto.clear=function(mask){
   if(mask&this.COLOR_BUFFER_BIT){
    if(this.canvas.closest?.('#canvas-host'))calls.main++;
    if(this.canvas.closest?.('#linked-copies-dialog'))calls.linked++;
   }
   return clear.call(this,mask);
  };
  window.Worker=class extends Worker{
   constructor(...args){super(...args);calls.started++;}
   terminate(){calls.released++;super.terminate();}
  };
 });
 await page.goto(process.env.FORMA_TEST_URL||'http://127.0.0.1:'+server.address().port+'/');
 const host=page.locator('#canvas-host'),canvas=host.locator(':scope > canvas');
 await canvas.waitFor();
 const version=await page.evaluate(()=>new URL(document.querySelector('script[src*="app.js"]').src).searchParams.get('v'));
 console.log('Testing version',version);
 if(process.env.FORMA_TEST_VERSION)assert.equal(version,process.env.FORMA_TEST_VERSION);
 const counts=()=>page.evaluate(()=>({...window.calls}));
 async function idle(label,ms=1000){
  await page.waitForTimeout(850);
  const before=await counts();
  await page.waitForTimeout(ms);
  const after=await counts();
  const delta={main:after.main-before.main,linked:after.linked-before.linked};
  console.log(label,ms+'ms',delta);
  assert.deepEqual(delta,{main:0,linked:0},label);
  assert.deepEqual(errors,[]);
  return after;
 }
 const model={format:'forma-cad',version:1,units:'mm',features:[{...defaults,kind:'extrusion',id:'box',name:'box',width:32,height:24,depth:16}]};
 await page.locator('#file').setInputFiles({name:'idle.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(model))});
 await page.locator('#project-preview-open').click();
 await page.waitForFunction(()=>document.getElementById('body-count').textContent==='1');
 await page.locator('#fit').click();
 await page.waitForTimeout(3000); // initial warmup can finish after the first render
 const initial=await idle('loaded model',2000);
 assert.ok(initial.main>0);
 const camera=await host.getAttribute('data-camera-state');
 const r=await canvas.boundingBox();
 await page.mouse.move(r.x+r.width*.47,r.y+r.height*.55);
 await page.mouse.wheel(0,-140);
 await page.waitForFunction(old=>document.getElementById('canvas-host').dataset.cameraState!==old,camera);
 assert.ok((await idle('zoom')).main>initial.main);
 await page.setViewportSize({width:1480,height:960});
 await page.waitForFunction(w=>document.querySelector('#canvas-host > canvas').clientWidth!==w,r.width);
 const resized=await idle('resize');
 await page.evaluate(()=>{
  Object.defineProperty(document,'hidden',{value:true,configurable:true});
  document.dispatchEvent(new Event('visibilitychange'));
  window.dispatchEvent(new Event('resize'));
 });
 const hidden=await idle('hidden');
 assert.equal(hidden.main,resized.main);
 await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));});
 assert.ok((await idle('shown')).main>hidden.main);
 const dialog=page.locator('#linked-copies-dialog');
 await clickTopMenuCommand(page.locator('#linked-copies-open'));
 await dialog.locator('canvas').waitFor();
 const linked=await idle('linked copy');
 assert.ok(linked.linked>0);
 await dialog.locator('[data-count]').fill('30');
 const many=await idle('30 instances');
 assert.ok(many.linked>linked.linked);
 assert.ok(many.uploads-linked.uploads<30,'many instances share the vertex data');
 await dialog.locator('[data-count]').fill('1');
 await dialog.locator('input[data-translation="0"]').fill('40');
 assert.ok((await idle('changed placement')).linked>many.linked);
 const still=await host.getAttribute('data-camera-state');
 await idle('long pause',31000);
 const slept=await counts();
 assert.ok(slept.started>0);
 assert.equal(slept.released,slept.started,'all inactive workers were terminated');
 assert.equal(await host.getAttribute('data-camera-state'),still);
 await dialog.locator('[data-apply]').click();
 await page.waitForFunction(()=>document.getElementById('body-count').textContent==='2');
 await dialog.locator('[data-close]').click();
 const resumed=await idle('computed copy');
 assert.ok(resumed.started>slept.started&&resumed.main>slept.main);
 await page.locator('#undo').click();
 await page.waitForFunction(()=>document.getElementById('body-count').textContent==='1');
 await page.locator('#redo').click();
 await page.waitForFunction(()=>document.getElementById('body-count').textContent==='2');
 await idle('undo and redo');
 console.log('PASS viewport idle, worker release and resumed edits', {slept,resumed});
}finally{await browser.close();server.close();}
