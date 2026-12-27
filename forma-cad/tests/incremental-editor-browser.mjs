import {chromium} from 'playwright';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {defaults} from '../src/geometry.js';

import {BoxGeometry,Mesh} from 'three';
import {STLExporter} from 'three/addons/exporters/STLExporter.js';
import {unzipSync} from 'three/addons/libs/fflate.module.js';

// Run with node tests/incremental-editor-browser.mjs after npm run build.
// Use --baseline with an older --dist=... for visibility timing only.
const baseline=process.argv.includes('--baseline');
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
page.setDefaultTimeout(65000);
const errors=[];
const q=s=>page.locator(s),sleep=ms=>page.waitForTimeout(ms);
const box={...defaults,kind:'extrusion',name:'プレート',id:'base',width:60,height:40,depth:10};
const fixture=(kind,n=100)=>kind==='sketches'?[box,...Array.from({length:3},(_,i)=>({
 ...defaults,id:'stroke'+i,kind:'sketch',name:'線'+i,profile:'polyline',points:[[0,i*6],[10,i*6]],closed:false,
 groupId:'sketch-'+(i===2?2:1),groupNumber:i===2?2:1}))]:kind==='plates'?Array.from({length:3},(_,i)=>({...box,id:'case'+i,x:150*i,width:140,height:140,depth:10})):kind==='many'?Array.from({length:n},(_,i)=>({...box,id:'id'+i,name:'ブロック '+i,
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
 assert.ok(['one','many','holes','plates','sketches'].includes(kind));
 const data=Buffer.from(JSON.stringify({format:'forma-cad',version:1,features:fixture(kind)}));
 await time(kind+'Read',async()=>{
  await q('#file').setInputFiles({name:'sample-'+kind+'.forma.json',mimeType:'application/json',buffer:data});
  await q('#project-preview-open').waitFor({state:'visible'});
 });
 await time(kind+'Open',async()=>{
  await q('#project-preview-open').evaluate(el=>el.click());
  await q('#project-load-preview').waitFor({state:'hidden'});
  await page.waitForFunction(k=>document.getElementById('project-file-name').textContent==='sample-'+k+'.forma.json'&&
   Number(document.getElementById('body-count').textContent)===(k==='many'?100:k==='plates'?3:1)&&!document.getElementById('canvas-host').dataset.projectDetail,kind);
  return {faces:await q('#triangles').textContent()};
 });
 // Total time includes both phases, even when geometry is prepared during confirmation.
 timing[kind+'Total']={ms:timing[kind+'Read'].ms+timing[kind+'Open'].ms};
 await q('#fit').evaluate(el=>el.click());await sleep(350);
}

try{
 await time('startup',async()=>{
  await page.goto(remote||'http://127.0.0.1:'+server.address().port+'/');
  await page.waitForFunction(()=>document.querySelector('#canvas-host canvas')&&document.getElementById('file')?.onchange&&document.getElementById('selection-assist-open'));
  return {asset:await q('script[src*="app.js"]').first().getAttribute('src')};
 });
 await sleep(600);


 const boot=await page.evaluate(()=>{const find=s=>[...document.querySelectorAll(s)],dialogs=find("dialog:not([open])");return {dom:find('body *').length,allDialogs:find('dialog').length,closed:dialogs.length,desc:find('dialog:not([open]) *').length,button:find('dialog:not([open]) button').length,largest:dialogs.map(d=>[d.id||d.className,d.querySelectorAll('*').length]).sort((a,b)=>b[1]-a[1]).slice(0,7),styles:find('style').length,stylesKb:Math.round(find('style').reduce((n,t)=>n+t.textContent.length,0)/1024)}});
 timing.boot=boot;
 const click=s=>q(s).first().evaluate(el=>el.click());
 const attr=(s,k)=>q(s).first().getAttribute(k);

 if(!baseline){
  assert.equal(await q('#machining-history-dialog').count(),0);
  await page.keyboard.press('Escape');
  assert.equal(await q('#machining-history-dialog').count(),0);
 }
 await load('many');
 const row='#bodies [data-body-id="id0"]',history='#features [data-history-feature="id0"]';
 const eye=row+' .eye',label=row+' .row-label';
 const samples=[];
 for(let i=0;i<10;i++){
  const data=await q(eye).evaluate(async el=>{
   const rows=[...document.querySelectorAll('#bodies [data-body-id]')];
   const operations=[...document.querySelectorAll('#features [data-history-feature]')];
   const start=performance.now();el.click();
   const handler=performance.now()-start;
   await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
   return {handler,display:performance.now()-start,rows:rows.filter(n=>n.isConnected).length,history:operations.filter(n=>n.isConnected).length};
  });
  assert.equal(await attr(eye,'aria-pressed'),String(!!(i%2)));
  if(!baseline){assert.equal(data.rows,100);assert.equal(data.history,100);}
  samples.push(data);
  await sleep(115);
 }
 timing.toggle=samples;
 if(!baseline){
  const register=()=>page.evaluate(()=>{
   window.editorRows=[...document.querySelectorAll('#bodies [data-body-id]')];
   window.editorSteps=[...document.querySelectorAll('#features [data-history-feature]')];
   window.editorFolder=document.querySelector('#bodies details');
  });
  const retained=()=>page.evaluate(()=>({
   bodies:editorRows.filter(e=>e.isConnected).length,history:editorSteps.filter(e=>e.isConnected).length,
   folder:editorFolder===document.querySelector('#bodies details')
  }));
  const skipped=async()=>Number(await host.getAttribute('data-rebuild-skipped'));
  await register();
  await click(row+' .body-rename-button');
  await q('#body-rename-name').fill('新端子');await click('#body-rename-dialog [type=submit]');
  assert.equal(await q(label).textContent(),'新端子');
  assert.deepEqual(await retained(),{bodies:99,history:100,folder:true});
  for(const [button,name] of [['#undo','ブロック 0（1）'],['#redo','新端子']]){
   await click(button);
   await page.waitForFunction(([selector,expected])=>document.querySelector(selector)?.textContent===expected,[label,name]);
   assert.equal(await skipped(),100);
  }
  await click(eye);
  for(const [button,visible] of [['#undo','true'],['#redo','false']]){
   await click(button);
   await page.waitForFunction(([selector,flag])=>document.querySelector(selector)?.getAttribute('aria-pressed')===flag,[eye,visible]);
   assert.equal(await q(label).textContent(),'新端子');
  }
  await click(eye);await register();
  const depth=async value=>{
   await page.waitForFunction(([selector,expected])=>document.querySelector(selector+' small')?.textContent.endsWith(expected),[history,value+' mm']);
   assert.equal(await skipped(),99);
   assert.equal(JSON.parse(await host.getAttribute('data-render-reuse')).created,1);
  };
  await click(history+' .row-label');await q('#depth').fill('7');await q('#depth').blur();
  await page.waitForFunction(()=>!document.getElementById('apply').disabled&&document.getElementById('depth').value==='7');
  await time('edit',async()=>{await click('#apply');await depth(7);return {skipped:await skipped()};});
  assert.deepEqual(await retained(),{bodies:99,history:99,folder:true});
  await time('undo',async()=>{await click('#undo');await depth(3);return {skipped:await skipped()};});
  await time('redo',async()=>{await click('#redo');await depth(7);return {skipped:await skipped()};});
  await click('#history-organizer-open');
  await q('#history-query').fill('ブロック');
  await q('#history-body').selectOption('id99');
  assert.equal(await q('#features [data-history-feature]').count(),1);
  await click('#history-organizer-close');await click(eye);
  assert.equal(await q('#features [data-history-feature]').count(),1);
  await click('#history-organizer-open');await click('#history-clear-filters');
  assert.equal(await q('#features [data-history-feature]').count(),100);
  await click('#history-organizer-close');
  await load('one');
  assert.ok(await q('#undo').isDisabled());assert.ok(await q('#redo').isDisabled());
  assert.equal(await q('#bodies [data-body-id]').count(),1);
 const dialogs={'workspace-updates-open':'workspace-updates','workspace-parts-open':'workspace-parts','workspace-fit-open':'workspace-fit','linked-copies-open':'linked-copies-dialog','completion-criteria-open':'completion-criteria-dialog','view-bookmarks-open':'view-bookmarks-dialog','machining-recipes-open':'machining-recipes-dialog','sketch-snap-targets':'sketch-snap-options','new-text':'text-sketch-dialog','print-layout-tool':'print-layout-dialog','export':'export-dialog','honeycomb-tool':'honeycomb-dialog','storageTray-tool':'part-workshop-dialog'};
  for(const [id,expected] of Object.entries(dialogs)){
   assert.equal(await q('#'+expected).count(),0,expected+' should be cold');
   for(let i=0;i<2;i++){
    await click('#'+id);
    await q('#'+expected+'[open]').waitFor({state:'attached'});
    await sleep(120);
    assert.equal(await q('#'+expected).count(),1);
    if(expected==='part-workshop-dialog'){
     const bar=q('#part-workshop-dialog .command-guide');
     await bar.waitFor({state:'visible'});
     assert.equal(await bar.count(),1);
     await bar.locator('[data-guide-view=detail]').click();
     await bar.locator('[data-guide-view=basic]').click();
    }
    await q('#'+expected).evaluate(d=>d.close());
    await sleep(90);
   }
  }
  timing.firstUse=Object.keys(dialogs).length;
  const cube=new Mesh(new BoxGeometry(15,12,5));
  const stl=new STLExporter().parse(cube,{binary:true});cube.geometry.dispose();
  assert.equal(await q('#stl-import-dialog').count(),0);
  for(let i=0;i<2;i++){
   await q('#stl-import-file').setInputFiles({name:'cube.stl',mimeType:'model/stl',buffer:Buffer.from(stl.buffer)});
   await page.waitForFunction(()=>document.querySelector('#stl-import-dialog[open] [data-settings]')?.hidden===false);
   await click('#stl-import-dialog [data-close]');
   await q('#stl-import-dialog[open]').waitFor({state:'detached'});
  }
  assert.equal(await q('#stl-import-dialog').count(),1);
  timing.stlImport=true;
  await load('sketches');
  const rows=q('#sketches [data-sketch-group]');
  assert.equal(await rows.count(),2);
  const inactive=await rows.last().elementHandle();
  await rows.first().locator('.row-label').first().evaluate(e=>e.click());
  await page.waitForFunction(()=>document.querySelectorAll('#sketches .sketch-member').length===2);
  assert.equal(await inactive.evaluate(e=>e.isConnected),true);
  assert.equal(await rows.last().locator('.eye').getAttribute('aria-pressed'),'false');
  assert.equal(await q('#sketches .sketch-member').last().textContent(),'　2. 線1');
  await page.keyboard.press('Escape');
  timing.sketchRows=true;
  // Intercept the finished archive in memory so the test never leaves a print file.

 await load('plates');
 await page.evaluate(()=>{
  const post=Worker.prototype.postMessage,workers=new WeakSet();
  window.batch={events:[],completed:[],url:null};
  Worker.prototype.postMessage=function(msg,...args){
   const kind=msg?.payload?.action;
   if(kind)window.batch.events.push(kind);
   if(!workers.has(this)){workers.add(this);this.addEventListener('message',({data})=>{if(data?.result?.data instanceof Blob||data?.result instanceof Blob)window.batch.completed.push(data.result.data?.type||data.result.type);});}
   return post.call(this,msg,...args);
  };
  const click=HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click=function(){
   if(this.download.endsWith('.zip')){window.batch.url=fetch(this.href).then(r=>r.arrayBuffer());return;}
   return click.call(this);
  };
  document.querySelector('#print-layout-tool').click();
 });
 await page.waitForFunction(()=>document.querySelector('#print-layout-plate')?.options.length===3&&!document.querySelector('#print-layout-export-all').disabled);
  await click('#print-layout-export-all');
  await page.waitForFunction(()=>!!window.batch.url);
  const {events,completed,bytes}=await page.evaluate(async()=>({events:batch.events,completed:batch.completed,bytes:Array.from(new Uint8Array(await batch.url))}));
  assert.deepEqual(events.filter(e=>['3mf','plate-zip'].includes(e)),['3mf','3mf','3mf','plate-zip']);
  assert.deepEqual(completed,['model/3mf','model/3mf','model/3mf','application/zip']);
  const files=unzipSync(Uint8Array.from(bytes));
  assert.equal(Object.keys(files).length,3);
  for(const [name,content] of Object.entries(files)){
   assert.ok(name.endsWith('.3mf'));const members=unzipSync(content);
   assert.ok(members['3D/3dmodel.model']?.length);assert.ok(members['[Content_Types].xml']?.length);
  }
  timing.batch={events,completed,bytes:bytes.length,files:Object.keys(files)};
 }
 console.log(JSON.stringify(timing));
 assert.deepEqual(errors,[]);
}finally{await browser.close(); if(!remote)await new Promise(r=>server.close(r));}
