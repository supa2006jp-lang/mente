import {studio} from './organic-studio.mjs';
import {gestures} from './organic-gestures.mjs';
import {defaults} from '../src/geometry.js';
import {chromium} from 'playwright';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';

const prefix='/mente/forma-cad/',root=path.resolve('dist');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.wasm':'application/wasm'};
const server=http.createServer(async(req,res)=>{
 try{
  let url=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(!url.startsWith(prefix)){res.writeHead(404);return res.end();}
  let relative=url.slice(prefix.length)||'index.html';if(relative.endsWith('/'))relative+='index.html';
  const file=path.resolve(root,relative);if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
  const data=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(data);
 }catch{res.writeHead(404);res.end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const context=await browser.newContext({viewport:{width:1600,height:1020},acceptDownloads:true}),page=await context.newPage(),errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});page.on('dialog',d=>d.accept(d.defaultValue()));
 await page.addInitScript(()=>Object.defineProperty(window,'showSaveFilePicker',{value:undefined,configurable:true}));
 page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,190))});
 page.on('requestfailed',r=>console.log('Failed',r.url(),r.failure()?.errorText));
 page.on('response',r=>{if(r.status()>399)console.log('HTTP',r.status(),r.url())});

 await page.goto(process.env.FORMA_TEST_URL||'http://127.0.0.1:'+server.address().port+prefix);await page.locator('canvas[data-engine]').waitFor();
async function load(features){await page.locator('#file').setInputFiles({name:'organic.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({format:'forma-cad',version:1,features}))});await page.locator('#project-preview-open').click();await page.waitForFunction(()=>!document.getElementById('project-load-preview').open);await page.locator('#fit').click();await page.locator('[data-view=iso]').dispatchEvent('click');}
async function save(){const event=page.waitForEvent('download',{timeout:60000});await page.locator('#save').click();try{return JSON.parse(await fs.readFile(await(await event).path(),'utf8'));}catch(e){await page.screenshot({path:'tmp/organic-save-error.png'});throw e;}}

 const d=page.locator('#organic-dialog'),q=s=>d.locator(s),key=k=>q('[data-key="'+k+'"]');
 page.setDefaultTimeout(30000);
 const ready=async()=>{await page.waitForFunction(()=>{const el=document.getElementById('organic-apply');return el&&(!el.disabled||document.querySelector('.og-status')?.dataset.error==='true')},null,{timeout:70000});assert.equal(await q('.og-status').getAttribute('data-error'),'false',await q('.og-status').innerText());};
 const pet=process.argv.some(k=>/^--pet-(kit|coat|dress|photo|walk|mech|delta|flex|retouch|texture)$/.test(k));
 const studio=process.argv.includes('--studio-kit'),parts=process.argv.includes('--studio-parts')||process.argv.includes('--studio-hold');
 const design=process.argv.includes('--design'),workshop=process.argv.includes('--workshop'),challenges=process.argv.includes('--challenges');
 const practice=process.argv.includes('--tutorial'),atelier=process.argv.includes('--atelier'),beginner=['--refine','--tools','--start','--surface-tools'].some(k=>process.argv.includes(k))||pet||design||studio||parts||workshop||challenges||practice||atelier||process.argv.includes('--beginner');
 // Other suites cover the existing workspace with a saved full-mode preference.
 if(!beginner)await page.evaluate(()=>localStorage.setItem('forma.organic.beginner.v1','full'));
 const launch=async()=>{await page.locator('#organic-tool').dispatchEvent('click');await d.waitFor();};
 const show=async()=>{await launch();if(await q('.og-home').isVisible())await q('[data-start="samples"]').click();};
 const tab=k=>q('[data-tab="'+k+'"]').click();
 const preset=k=>q('[data-preset="'+k+'"]').click();
 const commit=async()=>{await ready();await q('#organic-apply').click();await d.waitFor({state:'hidden',timeout:process.argv.includes('--pet-flex')?315000:115000});};
 try{
  if(process.argv.includes('--refine')){
   await (await import('./organic-refine-browser.mjs')).refineUI({page,assert,q,ready,save,launch,commit,load});
   assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--tools')){
   await (await import('./organic-tools-browser.mjs')).clayTools({page,assert,q,ready,save,launch,commit,load});
   assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--start')){
   await (await import('./organic-start-browser.mjs')).startUI({page,assert,q,ready,save,launch,commit,load,defaults});
   assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--surface-tools')){
   await (await import('./organic-surface-tools-browser.mjs')).surfaceTools({page,assert,q,ready,save,show,commit,load});
   assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--reshape')){
   await (await import('./organic-reshape-browser.mjs')).reshapeUI({page,assert,q,ready,save,show,commit,load});
   assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--clay')){
   await (await import('./organic-clay-browser.mjs')).clayUI({page,assert,q,ready,save,show,commit,load,preset});
   assert.deepEqual(errors,[]);
  }else if(pet){
   await (await import('./organic-pet-browser.mjs')).petUI({page,assert,q,ready,save,show,commit,load,defaults});
   assert.deepEqual(errors,[]);
  }else if(studio||parts){
   await (await import('./organic-studio-browser.mjs')).studioUI({page,assert,q,ready,save,show,commit,load,defaults,parts});
   assert.deepEqual(errors,[]);
  }else if(design){
   await (await import('./organic-design-browser.mjs')).designUI({page,assert,q,ready,save,show,commit,load});
   assert.deepEqual(errors,[]);
  }else if(challenges){
   await (await import('./organic-challenges-browser.mjs')).challengesUI({page,assert,q,ready,save,show,commit});
   assert.deepEqual(errors,[]);
  }else if(workshop){
   await (await import('./organic-workshop-browser.mjs')).workshopUI({page,assert,q,ready,save,show,commit,load});
   assert.deepEqual(errors,[]);
  }else if(practice){
   await (await import('./organic-tutorial-browser.mjs')).tutorialUI({page,assert,q,ready,save,show,commit,load});
   assert.deepEqual(errors,[]);
  }else if(atelier){
   await (await import('./organic-atelier-browser.mjs')).atelierUI({page,assert,q,ready,save,show,commit,load});
   assert.deepEqual(errors,[]);
  }else if(beginner){
   await (await import('./organic-beginner-browser.mjs')).beginnerUI({page,assert,q,ready,save,show,commit,load,defaults});
   assert.deepEqual(errors,[]);
  }else if(process.argv.some(k=>/^--(surface|plus|figures|characters|sculpt)(=|$)/.test(k))){
   await (await import('./organic-surface-browser.mjs')).organicSurfaceUI({page,assert,q,key,ready,preset,save,show,load,defaults,commit});
   assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--details')){
   await (await import('./organic-details-browser.mjs')).organicDetails({page,assert,q,key,ready,preset,save,show,load,defaults});
   assert.deepEqual(errors,[]);
  }else{
  await show();await ready();
  await page.screenshot({path:'tmp/organic.png'});
  await gestures({page,assert,q,key,ready,preset,save,commit,show});
  await preset('body');await ready();await preset('formula');await ready();
  await key('equations.3').fill('1/0');
  await q('[data-error=true]').waitFor();assert.equal(await q('#organic-apply').isEnabled(),false);
  await preset('u');await key('detail').selectOption('draft');await commit();
  const project=await save(),f=project.features.at(-1);
  assert.equal(f.spec.type,'organic');assert.equal(f.spec.points.length,7);assert.ok(f.outputs[0].brep);
  console.log('Shape created and saved',f.name,f.spec.mode);
  await load(project.features);
  await page.locator('[data-history-feature="'+f.id+'"] .row-label').first().dispatchEvent('click');await ready();
  await q('.og-values summary').click();await key('points.3.3').fill('11');await commit();
  assert.equal((await save()).features.at(-1).spec.points[3][3],11);
  await show();await tab('probe');await q('[data-show="1"]').click();assert.equal(await q('.og-active').count(),1);
  await page.screenshot({path:'tmp/organic-probe.png'});
  await tab('sizes');await key('sizes').fill('85, 110');await ready();assert.equal(await q('tbody tr').count(),2);
  await tab('fit');await key('square').selectOption('true');await commit();
  const printed=(await save()).features.at(-1);assert.equal(printed.outputs.length,6);assert.equal(printed.spec.square,true);
  console.log('Reload, edit, support probe, multi-size preview and fit samples passed.');
  const box={...defaults,id:'box',kind:'extrusion',name:'A',width:26,height:20,depth:13};
  await load([box,{...box,id:'other',name:'B',x:box.x+18}]);
  await show();await tab('audit');await q('[data-show="0"]').waitFor();
  assert.match(await q('.og-report').innerText(),/干渉/);
  await tab('merge');await key('detail').selectOption('draft');await commit();
  const merged=(await save()).features.at(-1);assert.deepEqual(merged.remove.sort(),['box','other']);
  assert.equal(merged.outputs.length,1);
  await show();await ready();await studio({page,assert,q,key,ready,preset,save,commit,show});
  await page.setViewportSize({width:390,height:810});await preset('body');await ready();
  await page.screenshot({path:'tmp/organic-mobile.png'});
  assert.equal(await d.evaluate(e=>e.scrollWidth-e.clientWidth),0);
  for(const width of [390,360]){
   await page.setViewportSize({width,height:810});
   for(const p of ['move','line','print','save','base']){
    await q('[data-panel="'+p+'"]').click();
    assert.ok(await q('.og-edit').evaluate(e=>e.scrollWidth<=e.clientWidth+1),p+' at '+width);
   }
   assert.equal(await q('.og-tabs').evaluate(el=>[...el.children].length===6&&el.scrollWidth<=el.clientWidth&&
    [...el.children].every(b=>b.getBoundingClientRect().right<=el.getBoundingClientRect().right+1)),true);
  }
  await page.keyboard.press('Escape');await d.waitFor({state:'hidden'});
  assert.deepEqual(errors,[]);
  console.log('PASS organic UI including audit, blend and narrow layout.');
  }
 }catch(e){
  console.log('Dialog:',await d.innerText({timeout:1000}).catch(()=>'not open'));
  await page.screenshot({path:'tmp/organic-error.png',timeout:4500}).catch(()=>{});throw e;
 }
 await context.close();
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
