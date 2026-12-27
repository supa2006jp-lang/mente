import {chromium} from 'playwright';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {defaults} from '../src/geometry.js';

import os from 'node:os';
import {decodeProjectDocument} from '../src/project-codec.js';
import {binaryTriangles} from '../src/stl-binary.js';
import {packColor3mf} from '../src/color-3mf.js';
import {unzipSync} from 'three/addons/libs/fflate.module.js';

// Use a fresh profile and the same origin on each launch to exercise IndexedDB,
// isolated from the user's browser, drafts and cache.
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

const tmp=path.resolve(os.tmpdir());
const profile=await fs.mkdtemp(path.join(tmp,'forma-perf-'));
const url=remote||'http://127.0.0.1:'+server.address().port+'/';
const output=process.argv.find(a=>a.startsWith('--out='))?.slice(6);
const requests=[],errors=[],results={};
let ctx,page,version;
const q=selector=>page.locator(selector),wait=ms=>page.waitForTimeout(ms);
const click=selector=>q(selector).first().evaluate(el=>el.click());
const drawing={version:1,signature:'test',targets:['base'],targetMode:'visible',scale:1,hidden:true,
 comment:'テスト',dimensions:[],options:{paper:'A4',orientation:'landscape',frame:true,name:'Plate',material:'PLA',date:'',positions:{}}};
const box={...defaults,kind:'extrusion',name:'プレート',id:'base',width:60,height:40,depth:10};
const fixture=(kind,n=100)=>kind==='many'?Array.from({length:n},(_,i)=>({...box,id:'id'+i,name:'ブロック '+i,
 width:9,height:9,x:(i%10-4.5)*11,y:(Math.floor(i/10)-4.5)*11,depth:i%5+3})):kind==='holes'?[box,...Array.from({length:8},(_,i)=>({...box,
 profile:'circle',id:'h'+i,name:'穴 '+i,diameter:4,depth:-6,hole:true,target:'base',operation:'cut',x:12*Math.cos(i*Math.PI/4),y:12*Math.sin(i*Math.PI/4),z:10}))]:[box];

async function checkExportWorker(){
 // Compare the actual worker in memory, including repeated validation.
 const palette=['#941515','#2e8b57','#ffd000','#435def'];
 const parts=Array.from({length:12},(_,i)=>({
  id:'p'+i,name:'P'+i,vertices:[i*3,0,0,i*3+2,0,0,i*3,2,0,i*3,0,2],
  triangles:[0,2,1,0,1,3,1,2,3,2,0,3],colors:palette.map((_,j)=>palette[(i+j)%4]),
  color:palette[i%4],faceFilamentSlots:palette.map((_,j)=>(i+j)%4)
 }));
 const options={bambuA1Mini:true,assemblyName:'probe',filamentOrder:palette};
 const result=await page.evaluate(async({version,parts,options})=>{
  const worker=new Worker(new URL('export-io-worker.js'+version,location.href),{type:'module'});
  let id=0;
  function ask(action,input=parts,extras={}){
   return new Promise((resolve,reject)=>{
    const t=setTimeout(()=>reject(Error('export worker timeout')),10000);
    worker.onmessage=({data})=>{
     clearTimeout(t);if(data.error)reject(Error(data.error));else resolve(data.result);
    };
    worker.onerror=e=>{clearTimeout(t);reject(Error(e.message));};
    worker.postMessage({id:++id,payload:{action,parts:input,reuse:true,...extras}});
   });
  }
  try{
   const first=await ask('index'),again=await ask('index');
   const stl=await ask('stl'),color=await ask('3mf',parts,{options:{...options,asBlob:true}});
   const altered=structuredClone(parts);
   altered[1].colors.reverse();
   const edited=await ask('index',altered);
   altered[1].triangles.pop();
   const invalid=await ask('index',altered);
   const bytes=color.data instanceof Blob?new Uint8Array(await color.data.arrayBuffer()):color.data;
   return {hits:[first.reused,again.reused,edited.reused,invalid.reused],refused:!!invalid.results[1].error,
    stl:Array.from(new Uint8Array(stl.buffer)),color:Array.from(bytes),colorCount:color.colorCount};
  }finally{worker.terminate();}
 },{version,parts,options});
 assert.deepEqual(result.hits,[0,12,11,11]);
 assert.ok(result.refused);
 assert.deepEqual(new Uint8Array(result.stl),new Uint8Array(binaryTriangles(parts).buffer));
 assert.equal(result.colorCount,4);
 const expected=unzipSync(packColor3mf(parts,options).data),actual=unzipSync(new Uint8Array(result.color));
 assert.deepEqual(Object.keys(actual).sort(),Object.keys(expected).sort());
 for(const [file,bytes] of Object.entries(expected))assert.deepEqual(actual[file],bytes,file);
 console.log('STL bytes and A1 mini four-colour 3MF files equivalent, validation hits',result.hits);
 results.exportChecks=result.hits;
}
// Hold only the related-face request, leaving the actual menu and the rest of
// the worker traffic live. Late replies must not repopulate a new document.
async function checkPendingMenu(){
 await q('#fit').click();await q('[data-view=top]').first().click();await wait(650);
 await q('#selection-mode').selectOption('face');
 await page.evaluate(()=>{
  const post=Worker.prototype.postMessage,held=[];
  Worker.prototype.postMessage=function(data,...args){
   if(data?.payload?.related){held.push(()=>post.call(this,data,...args));return;}
   return post.call(this,data,...args);
  };
  window.hasPendingSelection=()=>held.length>0;
  window.resumeSelection=()=>{
   Worker.prototype.postMessage=post;
   for(const send of held)send();
  };
 });
 const rect=await q('#canvas-host canvas').first().boundingBox();
 const pose=JSON.parse(await q('#canvas-host').getAttribute('data-camera-state'));
 const step=rect.height/200*pose[7];
 await page.mouse.click(rect.x+rect.width/2+5.5*step,rect.y+rect.height/2-5.5*step);
 await page.waitForFunction(()=>window.hasPendingSelection());
 assert.ok(await q('#solid-actions .solid-command-list [data-command=extrude]').isVisible());
 await page.keyboard.press('Escape');
 await load('other.forma.json',fixture('one'));
 await page.evaluate(()=>window.resumeSelection());
 await wait(700);
 assert.ok(!await q('#solid-actions').isVisible());
 assert.equal(await q('#canvas-host').getAttribute('data-selected-face-count'),'0');
 assert.equal(await q('#project-file-name').textContent(),'other.forma.json');
 assert.equal(await q('#triangles').textContent(),'12 面');
 console.log('Commands available while analysing, no stale selection after switching files');
}

async function boot(deviceScaleFactor=1){
 if(ctx)await ctx.close();
 ctx=await chromium.launchPersistentContext(profile,{channel:process.env.FORMA_BROWSER||'chrome',
  headless:true,deviceScaleFactor,viewport:{width:1440,height:920},acceptDownloads:true});
 page=ctx.pages()[0]||await ctx.newPage();
 page.setDefaultTimeout(24000);
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
 page.on('response',r=>{if(r.status()>=400&&r.url().includes('.js'))errors.push(r.status()+' '+r.url());});
 page.on('request',r=>{requests.push(new URL(r.url()).pathname.split('/').at(-1));});
 page.on('dialog',d=>d.accept(d.type()==='prompt'?'probe-copy':undefined));
 await page.addInitScript(()=>{
  window.showSaveFilePicker=undefined;
  window.jobLog=[];window.detailLog=[];window.hits=[];
  const Original=window.Worker;
  window.Worker=class extends Original{
   constructor(url,options){
    super(url,options);this.path=String(url);
    if(this.path.includes('viewport-analysis-worker'))this.addEventListener('message',({data})=>{
     for(const row of data.result?.viewportResults||[data.result])if(row?.reused)window.hits.push(row.rims?'cylinders':'edges');
    });
   }
   postMessage(data,...rest){
    window.jobLog.push([this.path,data?.payload?.action||data?.spec?.type||'detail']);
    super.postMessage(data,...rest);
   }
  };
  document.addEventListener('DOMContentLoaded',()=>{
   const el=document.querySelector('#canvas-host');
   if(!el)return; // GitHub Pages redirects the project root to dist/ before mounting the app.
   new MutationObserver(()=>window.detailLog.push({at:performance.now(),pending:el.dataset.projectDetail||'',count:document.querySelector('#body-count').textContent})).observe(el,{attributes:true,attributeFilter:['data-project-detail']});
  });
 });
 const start=performance.now();
 await page.goto(url);
 await page.waitForFunction(()=>document.querySelector('#canvas-host canvas')&&document.querySelector('#file')?.onchange&&document.getElementById('workspace-speed-open'));
 version=new URL(await q('script[src*="app.js"]').first().evaluate(e=>e.src)).search;
 console.log('boot',version,Math.round(performance.now()-start));
 await wait(200);
}
async function load(name,features=fixture('holes'),includeDrawing=false){
 const buffer=Buffer.from(JSON.stringify({format:'forma-cad',version:1,features,...(includeDrawing?{drawing}:{})}));
 const start=performance.now();
 await q('#file').setInputFiles({name,mimeType:'application/json',buffer});
 await q('#project-preview-open').waitFor({state:'visible'});
 await click('#project-preview-open');
 const n=features.filter(f=>f.operation==='new').length;
 await page.waitForFunction(([name,n])=>document.querySelector('#project-file-name').textContent===name&&Number(document.querySelector('#body-count').textContent)===n,[name,n]);
 const solid=Math.round(performance.now()-start);
 await page.waitForFunction(()=>!document.getElementById('canvas-host').dataset.projectDetail);
 const ms=Math.round(performance.now()-start);
 const reuse=await q('#canvas-host').getAttribute('data-display-reuse');
 const faces=await q('#triangles').textContent();
 console.log(name,{solid,ms,reuse,faces});return {solid,ms,reuse,faces};
}
async function panel(){
 await click('#workspace-speed-open');await q('#workspace-speed[open]').waitFor();
 await q('#workspace-speed [data-persist]:enabled').waitFor();
}
async function finishPanel(){
 await page.keyboard.press('Escape');await q('#workspace-speed').waitFor({state:'hidden'});
}
async function verifyMarkers(){
 await q('#selection-mode').selectOption('auto');
 await q('[data-view=top]').first().click();await q('#fit').click();await wait(460);
 const r=await q('#canvas-host canvas').first().boundingBox();
 const x=r.x+r.width/2,y=r.y+r.height/2;
 const marker=q('#center-markers .center-marker:visible');
 await page.mouse.move(x,y);await marker.waitFor({timeout:4000});
 assert.match(await marker.getAttribute('aria-label'),/中心/);
 const original=await marker.elementHandle();
 await page.mouse.move(r.x+7,r.y+20);
 await marker.waitFor({state:'hidden',timeout:4000});
 await page.mouse.move(x,y);await marker.waitFor({timeout:4000});
 assert.ok(await original.evaluate(el=>document.querySelector('#center-markers .center-marker')===el));
 await marker.click();await wait(150);
 assert.match(await q('#measurement-title').textContent(),/中心/);
 await page.keyboard.press('Escape');
 console.log('Centre marker reused and still picks the correct centre');
}
async function verifyInteraction(){
 await page.keyboard.press('Escape');
 await q('#print-support-dialog').waitFor({state:'hidden'});
 // Cancel while a cold import is in flight and then retry with the same module.
 for(const [name,button,dialog] of [['form-tool','#form-tool','#form-dialog'],['sculpt-editor','#forma-sculpt-toggle','#forma-sculpt']]){
  await page.evaluate(button=>{
   document.querySelector(button).click();
   for(const type of ['keydown','keyup'])document.dispatchEvent(new KeyboardEvent(type,{key:'Escape',code:'Escape',bubbles:true,cancelable:true}));
  },button);
  await page.waitForFunction(name=>performance.getEntriesByType('resource').some(e=>e.name.includes('lazy-'+name+'-')),name);
  await wait(150);
  assert.equal(await q(dialog+'[open]').count(),0,name+' reopened after Escape');
  await q(button+':enabled').first().waitFor({state:'attached'});
  await click(button);await q(dialog+'[open]').waitFor();
  assert.ok(used(name));
  await page.keyboard.press('Escape');await q(dialog).waitFor({state:'hidden'});
 }
 console.log('Deferred form and sculpt can be cancelled and reopened');
 await boot(2);
 await page.setViewportSize({width:2050,height:1260});
 await load('copies.forma.json',fixture('many'));
 const host=q('#canvas-host');
 await page.waitForFunction(()=>Number(document.querySelector('#canvas-host').dataset.groupedBodies)>=90);
 results.grouped=Number(await host.getAttribute('data-grouped-bodies'));
 const selector='#canvas-host canvas';
 const initial=await q(selector).first().evaluate(c=>{
  window.motionSamples=[];
  new MutationObserver(()=>window.motionSamples.push({scale:c.dataset.motionResolution||'1',width:c.width,height:c.height})).observe(c,{attributes:true,attributeFilter:['data-motion-resolution']});
  return {width:c.width,height:c.height};
 });
 const {x,y,width,height}=await q(selector).first().boundingBox();
 await page.mouse.move(x+width*.55,y+height*.45);
 const scroll=async()=>{
  for(let i=0;i<12;i++){await page.mouse.wheel(0,i<6?-25:25);await wait(21);}
 };
 await scroll();
 await page.waitForFunction(()=>window.motionSamples.some(s=>Number(s.scale)<1)&&window.motionSamples.at(-1)?.scale==='1');
 const changes=await page.evaluate(()=>window.motionSamples);
 assert.ok(changes.some(s=>s.width<initial.width&&s.height<initial.height));
 assert.deepEqual(changes.at(-1),{scale:'1',...initial});
 results.zoom=changes;
 await q('#interaction-detail-enabled').evaluate(el=>{if(el.checked)el.click();});
 await page.evaluate(()=>window.motionSamples=[]);
 await scroll();await wait(300);
 assert.deepEqual(await page.evaluate(()=>window.motionSamples),[]);
 await q('#interaction-detail-enabled').evaluate(el=>{if(!el.checked)el.click();});
 console.log('Repeated geometry and adaptive zoom OK',results.grouped,changes);
 for(const [name,button,dialog] of [['assembly-dialog','#assembly-tool','#assembly-dialog'],['part-workshop-dialog','#ratchet-tool','#part-workshop-dialog']]){
  await click(button);await q(dialog+'[open]').waitFor();assert.ok(used(name));
  await page.keyboard.press('Escape');await q(dialog).waitFor({state:'hidden'});
 }
 console.log('Assembly and workshop command dialogs OK');
}
const used=name=>requests.some(f=>f?.startsWith('lazy-'+name+'-'));
try{
 if(output)await fs.mkdir(output,{recursive:true});
 await boot();
 for(const name of ['manual-reader','print-profile-dialog','drawing-dialog','print-support-dialog',
  'form-tool','assembly-dialog','part-workshop-dialog','sculpt-editor','svg-wrap-dialog','surface-relief-dialog','reference-trace-dialog'])
  assert.equal(used(name),false,name+' loaded on boot');
 results.startupScripts=await page.evaluate(()=>[...document.querySelectorAll('script[type=module][src],link[data-forma-shared]')].length);
 assert.ok(results.startupScripts>=2&&results.startupScripts<=4,'unexpected initial module count '+results.startupScripts);
 results.initial=await load('first.forma.json');
 assert.equal(results.initial.reuse,'stored');
 const detail=await page.evaluate(()=>window.detailLog);
 assert.ok(detail.some(s=>s.pending&&s.count==='1'),JSON.stringify(detail));
 assert.equal(detail.at(-1).pending,'');
 await panel();
 await page.waitForFunction(()=>document.querySelector('#workspace-speed [data-items]').textContent.includes('面と円筒の事前解析'));
 const times=await q('#workspace-speed [data-items]').innerText();
 assert.ok(!times.includes('first.forma.json'));
 assert.ok(times.includes('辺と基準点の準備'));
 assert.match(times,/面と円筒の事前解析\s*\n/);
 assert.doesNotMatch(times,/失敗|中止/);
 console.log(times);
 if(output)await q('#workspace-speed').screenshot({path:path.join(output,'times.png')});
 await finishPanel();
 await page.waitForFunction(()=>document.querySelector('#canvas-host canvas').dataset.shaderWarm==='ready');
 results.shader='ready';
 await checkExportWorker();
 await checkPendingMenu();
 if(process.argv.includes('--extended'))await verifyMarkers();
 await boot(); // New Chrome process, same project with a different filename.
 results.reopen=await load('again.forma.json');
 assert.equal(results.reopen.reuse,'reused');
 assert.equal(results.reopen.faces,results.initial.faces);
 await page.waitForFunction(()=>window.hits.includes('edges')&&window.hits.includes('cylinders'));
 results.hits=await page.evaluate(()=>window.hits);console.log('Analysis reused',results.hits);
 await wait(500);
 const changed=fixture('holes').slice(0,3);changed[0].width=63;
 results.changed=await load('changed.forma.json',changed);
 assert.equal(results.changed.reuse,'stored');
 await panel();
 await q('#workspace-speed [data-sort]').selectOption('new');
 await q('#workspace-speed [data-record]').uncheck();
 await q('#workspace-speed [data-clear]').click();assert.equal(await q('#workspace-speed .work-row').count(),0);
 await q('#workspace-speed [data-persist]').uncheck();
 await q('#workspace-speed [data-remove]:enabled').click();
 await page.waitForFunction(()=>document.querySelector('#workspace-speed [data-space]').textContent.includes('削除しました'));
 await finishPanel();
 await boot();
 results.disabled=await load('paused.forma.json',changed);
 assert.equal(results.disabled.reuse,'none');
 await panel();assert.equal(await q('#workspace-speed [data-persist]').isChecked(),false);
 await q('#workspace-speed [data-persist]').check();await q('#workspace-speed [data-persist]:enabled').waitFor();await finishPanel();
 console.log('cache and settings OK');
 await load('with-drawing.forma.json',fixture('one'),true);
 assert.equal(used('drawing-dialog'),false);
 const download=page.waitForEvent('download');
 await click('#save');
 const data=await decodeProjectDocument(await fs.readFile(await (await download).path(),'utf8'));
 assert.deepEqual(data.document.drawing,drawing);
 assert.equal(used('drawing-dialog'),false);
 assert.ok((await page.evaluate(()=>window.jobLog)).some(([file,action])=>file.includes('document-worker')&&action==='encode'));
 console.log('save before first drawing OK');
 await click('#workspace-support [data-profile],button[data-profile]');
 await q('#workspace-print-profile[open]').waitFor();
 assert.ok(used('print-profile-dialog'));
 const help='#workspace-print-profile button[data-manual="printProfile"]';
 await q(help).waitFor({state:'visible'});await q(help).press('Enter');
 await q('#forma-manual[open]').waitFor();assert.ok(used('manual-reader'));
 assert.match(await q('#manual-heading').textContent(),/印刷/);
 await page.keyboard.press('Escape');await q('#forma-manual').waitFor({state:'hidden'});
 assert.ok(await q('#workspace-print-profile').isVisible());
 await click('#workspace-print-profile [data-preset="PETG"]');await click('#workspace-print-profile button[type=submit]');
 await q('#workspace-print-profile').waitFor({state:'hidden'});
 await page.waitForFunction(()=>document.querySelector('#project-draft-status')?.textContent.includes('下書き保存済み'));
 assert.ok((await page.evaluate(()=>window.jobLog)).some(([file,action])=>file.includes('document-worker')&&action==='draft'));
 console.log('manual, profile and autosave OK');
 await click('#drawing-tool');await q('#drawing-dialog[open]').waitFor();assert.ok(used('drawing-dialog'));
 await click('#drawing-close');await q('#drawing-dialog').waitFor({state:'hidden'});
 await click('#print-support-tool');await q('#print-support-dialog[open]').waitFor();assert.ok(used('print-support-dialog'));
 await q('#print-support-dialog button[data-manual=printSupport]').first().waitFor({state:'visible'});
 const jobs=await page.evaluate(()=>window.jobLog);
 if(process.argv.includes('--extended')){
  await verifyInteraction();
  jobs.push(...await page.evaluate(()=>window.jobLog));
 }
 for(const [url] of jobs)assert.equal(new URL(url).search,version,url);
 results.version=version;
 results.workerFiles=[...new Set(jobs.map(([url])=>new URL(url).pathname.split('/').at(-1)))];
 assert.deepEqual(errors,[]);
 console.log('lazy commands OK',JSON.stringify(results));
 if(output)await fs.writeFile(path.join(output,'session.json'),JSON.stringify(results,null,2));
}catch(e){
 console.error('Failure',e.message.slice(0,520),await page?.evaluate(()=>({grouped:document.querySelector("#canvas-host")?.dataset.groupedBodies,hits:window.hits,motion:window.motionSamples,toast:document.querySelector('#toast')?.textContent,open:[...document.querySelectorAll('dialog[open]')].map(x=>x.id),jobs:window.jobLog?.slice(-4)})).catch(()=>{}));
 if(output)await page?.screenshot({path:path.join(output,'error.png')}).catch(()=>{});
 throw e;
}finally{
 await ctx?.close();
 if(!remote)server.close();
 if(path.dirname(profile)===tmp&&path.basename(profile).startsWith('forma-perf-'))await fs.rm(profile,{recursive:true,force:true,maxRetries:3});
}
