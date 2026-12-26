import {chromium} from 'playwright';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {defaults} from '../src/geometry.js';

// Run after npm run build: node tests/viewport-performance-browser.mjs
// Compare the same browser, viewport and build type. Record times rather than
// asserting hardware-dependent frame rates. Use FORMA_TEST_URL for Pages.
// Add --verify-load to check that delayed or cancelled jobs cannot replace the model.
const remote=process.env.FORMA_TEST_URL;
const root=path.resolve(process.argv.find(a=>a.startsWith('--dist='))?.slice(7)||'dist');
const server=http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost').pathname;
  const file=path.resolve(root,'.'+(url==='/'?'/index.html':decodeURIComponent(url)));
  if(!file.startsWith(root+path.sep))throw Error('outside dist');
  const bytes=await fs.readFile(file);
  res.writeHead(200,{'Content-Type':{'.js':'text/javascript','.css':'text/css','.html':'text/html','.wasm':'application/wasm'}[path.extname(file)]||'application/octet-stream'});
  res.end(bytes);
 }catch{res.writeHead(404);res.end();}
});
if(!remote){await new Promise(r=>server.listen(0,'127.0.0.1',r));server.unref();}

const browser=await chromium.launch({channel:process.env.FORMA_BROWSER||'chrome',headless:true});
const page=await browser.newPage({viewport:{width:1440,height:920},deviceScaleFactor:1});
page.setDefaultTimeout(90000);
const errors=[];
const q=s=>page.locator(s),sleep=ms=>page.waitForTimeout(ms);
const box={...defaults,kind:'extrusion',name:'プレート',id:'base',width:60,height:40,depth:10};
const fixture=(kind,n=100)=>kind==='many'?Array.from({length:n},(_,i)=>({...box,id:'id'+i,name:'ブロック '+i,
 width:9,height:9,x:(i%10-4.5)*11,y:(Math.floor(i/10)-4.5)*11,depth:i%5+3})):kind==='holes'?[box,...Array.from({length:8},(_,i)=>({...box,
 profile:'circle',id:'h'+i,name:'穴 '+i,diameter:4,depth:-6,hole:true,target:'base',operation:'cut',x:12*Math.cos(i*Math.PI/4),y:12*Math.sin(i*Math.PI/4),z:10}))]:[box];
page.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message);});
page.on('dialog',d=>d.accept());
const timing={};
async function time(label,task){
 const start=performance.now();
 const info=await task();
 timing[label]={ms:Math.round(performance.now()-start),...info};
}
const host=q('#canvas-host');
async function load(kind){
 assert.ok(['one','many','holes'].includes(kind));
 const data=Buffer.from(JSON.stringify({format:'forma-cad',version:1,features:fixture(kind)}));
 await time(kind+'Read',async()=>{
  await q('#file').setInputFiles({name:'sample-'+kind+'.forma.json',mimeType:'application/json',buffer:data});
  await q('#project-preview-open').waitFor({state:'visible'});
 });
 await time(kind+'Open',async()=>{
  await q('#project-preview-open').evaluate(el=>el.click());
  await q('#project-load-preview').waitFor({state:'hidden'});
  await page.waitForFunction(k=>document.getElementById('project-file-name').textContent==='sample-'+k+'.forma.json'&&
   Number(document.getElementById('body-count').textContent)===(k==='many'?100:1)&&!document.getElementById('canvas-host').dataset.projectDetail,kind);
  return {faces:await q('#triangles').textContent()};
 });
 // Total time includes both phases, even when geometry is prepared during confirmation.
 timing[kind+'Total']={ms:timing[kind+'Read'].ms+timing[kind+'Open'].ms};
 await q('#fit').evaluate(el=>el.click());await sleep(350);
}
async function motion(kind,mode,frames=36){
 await sleep(300);
 await time(kind+mode,async()=>page.evaluate(async({mode,frames})=>{
  const host=document.querySelector('#canvas-host'),canvas=host.querySelector('canvas');
  const {left,top,width,height}=canvas.getBoundingClientRect();
  const frame=()=>new Promise(r=>requestAnimationFrame(r));
  let mutations=0;
  const observer=new MutationObserver(changes=>{mutations+=changes.length;});
  observer.observe(document.body,{attributes:true,childList:true,subtree:true,characterData:true});
  const times=[],move=[];
  const opts={bubbles:true,pointerType:'mouse',pointerId:1,view:window,isPrimary:true};
  const point=i=>({clientX:left+width*(.25+i/frames*.5),clientY:top+height*(.45+Math.sin(i*.4)*.14)});
  const start=await frame();
  let last=start;
  for(let i=0;i<frames;i++){
   const p=point(i),now=performance.now();
   if(mode==='Zoom')canvas.dispatchEvent(new WheelEvent('wheel',{...opts,...p,deltaY:i%2?50:-50,cancelable:true}));
   else if(mode==='Menu')document.getElementById('selection-assist-open').dispatchEvent(new PointerEvent('pointermove',{...opts,...p}));
   else canvas.dispatchEvent(new PointerEvent('pointermove',{...opts,...p}));
   move.push(performance.now()-now);
   const t=await frame();times.push(t-last);last=t;
  }
  await frame();observer.disconnect();
  const pct=(a,p)=>Math.round(a.sort((a,b)=>a-b)[Math.floor((a.length-1)*p)]*100)/100;
  return {mutations,frameAvg:+((last-start)/frames).toFixed(2),p95:pct(times,.95),moveMed:pct(move,.5),move95:pct(move,.95)};
 },{mode,frames}));
}
// Optional deterministic check for cancellation, early opening and switching.
// Holding just the worker's outbound message lets the actual scene and file
// picker run normally, even when the document would otherwise load instantly.
async function verifyLoad(){
 const keep={...timing};
 const filename=()=>q('#project-file-name').textContent();
 if(!keep.holesOpen&&await filename()!=='sample-one.forma.json')await load('one');
 await page.evaluate(()=>{
  const post=Worker.prototype.postMessage,stop=Worker.prototype.terminate;
  window.loads=[];
  Worker.prototype.postMessage=function(message,...rest){
   if(message.spec?.type!=='legacyDisplayRebuild')return post.call(this,message,...rest);
   window.loads.push({worker:this,release:()=>post.call(this,message,...rest),
    fail:()=>this.dispatchEvent(new MessageEvent('message',{data:{id:message.id,error:'test error'}}))});
  };
  Worker.prototype.terminate=function(){
   for(const entry of window.loads)if(entry.worker===this)entry.stopped=true;
   return stop.call(this);
  };
  window.restorePost=()=>{Worker.prototype.postMessage=post;Worker.prototype.terminate=stop;};
 });
 const confirm=q('#project-preview-open'),dialog=q('#project-load-preview');
 async function plate(name,extraWidth){
  const features=fixture('holes').slice(0,2);
  features[0].width+=extraWidth;
  await q('#file').setInputFiles({name,mimeType:'application/json',
    buffer:Buffer.from(JSON.stringify({format:'forma-cad',version:1,features}))});
 }
 // The first cut of the 8-hole benchmark is already in the display cache.
 // Check this warm prefix separately, then force new geometry for cancellation.
 if(keep.holesOpen){
  const name='cached-first-hole.forma.json';
  await plate(name,0);
  await confirm.click();
  await page.waitForFunction(file=>window.loads.length>0||
   (document.getElementById('project-file-name').textContent===file&&!document.getElementById('canvas-host').dataset.projectDetail),name);
  assert.equal(await page.evaluate(()=>window.loads.length),0,'Expected a cached first cut');
  await dialog.waitFor({state:'hidden'});
  assert.equal(await q('#body-count').textContent(),'1');
  keep.cachedFirstCut={opened:true,workerJobs:0};
 }
 const first=await filename();
 async function pick(i){
  await plate('pending-'+i+'.forma.json',1+i);
  await page.waitForFunction(n=>window.loads.length===n,i+1,{timeout:10000});
  await confirm.waitFor({state:'visible',timeout:4000});
  assert.equal(await filename(),first);
 }
 await pick(0);
 await confirm.click();
 assert.equal(await confirm.isDisabled(),true);
 assert.equal(await filename(),first);
 await q('#project-preview-cancel').click();
 await page.waitForFunction(()=>window.loads[0].stopped);
 await pick(1);
 await page.keyboard.press('Escape');
 await page.waitForFunction(()=>window.loads[1].stopped);
 await pick(2);
 await confirm.click();
 await pick(3);
 assert.equal(await page.evaluate(()=>!!window.loads[2].stopped),true);
 await page.evaluate(()=>window.loads[3].fail());
 await page.waitForFunction(()=>document.getElementById('project-preview-status').textContent.includes('読み込みできません'));
 assert.equal(await confirm.isDisabled(),true);
 assert.equal(await filename(),first);
 await q('#project-preview-cancel').click();
 await pick(4);
 await confirm.click();
 await page.evaluate(()=>{window.restorePost();window.loads[4].release();});
 await dialog.waitFor({state:'hidden'});
 await page.waitForFunction(()=>document.getElementById('project-file-name').textContent==='pending-4.forma.json');
 assert.equal(await q('#body-count').textContent(),'1');
 for(const k of Object.keys(timing))if(!(k in keep))delete timing[k];
 Object.assign(timing,keep);
 timing.earlyPreview={cancelled:true,switched:true,failureKeptDocument:true,committedAfterValidation:true};
}
const reset=async()=>{await page.keyboard.press('Escape');await sleep(250);};
try{
 await time('startup',async()=>{
  await page.goto(remote||'http://127.0.0.1:'+server.address().port+'/');
  await page.waitForFunction(()=>document.querySelector('#canvas-host canvas')&&document.getElementById('file')?.onchange&&document.getElementById('selection-assist-open'));
  return {asset:await q('script[src*="app.js"]').first().getAttribute('src')};
 });
 await sleep(600);
 for(const kind of (process.argv.find(a=>a.startsWith('--cases='))?.slice(8)||'one,many,holes').split(',')){
  await load(kind);await motion(kind,'Hover');await motion(kind,'Zoom');await motion(kind,'Menu',25);
  await q('[data-view=top]').first().click();await sleep(550);
  await q('#selection-mode').selectOption('face');
  const loc=await q('#canvas-host canvas').first().boundingBox();
  await time(kind+'Select',async()=>{
   const pose=JSON.parse(await host.getAttribute('data-camera-state')),step=loc.height/200*pose[7];
   await page.mouse.click(loc.x+loc.width/2+step*5.5,loc.y+loc.height/2-step*5.5);
   await page.waitForFunction(()=>document.getElementById('canvas-host').dataset.selectedFaceCount==='1',null,{timeout:60000});
   await page.waitForFunction(()=>document.querySelector('#solid-actions')?.getClientRects().length,null,{timeout:60000});
  });
  await motion(kind,'Active',24);await reset();
 }
 if(process.argv.includes('--verify-load'))await verifyLoad();
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify(timing,null,2));
}finally{
 await browser.close();
 if(!remote)await new Promise(r=>server.close(r));
}
