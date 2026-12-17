import {chromium} from 'playwright';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import * as R from 'replicad';
import * as THREE from 'three';
import {rebuild,volume} from '../src/geometry.js';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {manuals,manualKey,manualGroups} from '../src/manual-catalog.js';
import {solidGuides,workshopGuides} from '../src/command-guide-profiles.js';

R.setOC(await init({wasmBinary:await fs.readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
const remote=process.argv[2];
const root=path.resolve('dist'),out='.sites-runtime/command-manuals/live'+(remote?'-pages':'');
await fs.mkdir(out,{recursive:true});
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
if(!remote)await new Promise(r=>server.listen(0,'127.0.0.1',r));

const browser=await chromium.launch({channel:'msedge',headless:true,args:[
 '--renderer-process-limit=1','--disable-extensions','--disable-background-networking',
 '--js-flags=--max-old-space-size=256','--use-angle=swiftshader','--enable-unsafe-swiftshader',
]});
const page=await browser.newPage({viewport:{width:1280,height:842}});
page.setDefaultTimeout(25000);
const errors=[],q=selector=>page.locator(selector);
page.on('pageerror',e=>errors.push(e.message));
page.on('dialog',d=>d.accept(d.defaultValue()));
const body=(id,s)=>{
 try{return {kind:'cadop',id,name:id,outputs:[{id,brep:s.serialize(),...s.mesh()}],remove:[]};}
 finally{s.delete();}
};
const sample={format:'forma-cad',version:1,features:[
 body('base',R.makeBox([-25,-20,0],[25,20,38])),
 body('lid',R.makeBox([-25,-20,38],[25,20,52])),
]};
const shot=(name,element='#forma-manual')=>q(element).screenshot({path:out+'/'+name+'.png'});
const tool=id=>q('#'+id).evaluate(b=>b.click());
const close=async selector=>{
 await q(selector).first().evaluate(b=>b.click());
};
const heading=()=>q('#manual-heading').textContent();
// A nested formula or error panel may have its own help action.
const book=root=>q(root+(root==='#tools-dialog'?' .guide-switch':'')+' button[data-manual]:visible');
async function checkBook(root,key,{leaveOpen=false,keyboard=false}={}){
 const button=book(root);
 await button.waitFor({state:'visible'});
 assert.equal(await button.count(),1,root);
 assert.equal(await button.getAttribute('type'),'button');
 assert.equal(await button.getAttribute('data-manual'),key,root);
 assert.equal(await button.getAttribute('aria-label'),manuals[key].title+'のマニュアルを開く');
 assert.equal(await button.locator('svg').count(),1);
 if(keyboard)await button.press('Enter');else await button.click();
 await q('#forma-manual[open]').waitFor();
 assert.equal(await heading(),manuals[key].title,key);
 if(key==='sculpt'){
  // Sculpt checks for a different editing dialog every 250 ms. Reading help must not discard it.
  await page.waitForTimeout(700);
  assert(await q(root).isVisible(),'sculpt closed while reading');
 }
 if(leaveOpen)return;
 await page.keyboard.press('Escape');
 await q('#forma-manual').waitFor({state:'hidden'});
 assert(await q(root).isVisible(),root+' closed by Escape');
 assert(await button.evaluate(b=>b===document.activeElement),root+' lost focus');
}
// Follow the first lesson and measure the saved solid, including the result of a region extrusion.
async function checkFirstLesson(){
 const host=q('#canvas-host'),canvas=q('#canvas-host canvas').first();
 async function screen(point){
  const r=await canvas.boundingBox(),pose=JSON.parse(await host.getAttribute('data-camera-state'));
  const clip=JSON.parse(await host.getAttribute('data-camera-clip')),halfWidth=100*r.width/r.height;
  const c=new THREE.OrthographicCamera(-halfWidth,halfWidth,100,-100,...clip);
  c.position.fromArray(pose);c.quaternion.fromArray(pose,3);c.zoom=pose[7];
  c.updateProjectionMatrix();c.updateMatrixWorld(true);
  const p=new THREE.Vector3(...point).project(c);
  return [r.x+(p.x+1)*r.width/2,r.y+(1-p.y)*r.height/2];
 }
 await canvas.waitFor();
 assert.equal(await q('#reference-plane').inputValue(),'XY');
 await q('#start-sketch').click();
 await checkBook('#editor','sketch');
 await q('#new-rect').click();
 await page.waitForFunction(()=>document.querySelector('#canvas-host').dataset.sketchViewAlignment==='1');
 await checkBook('#sketch-banner','rectangle');
 await page.mouse.click(...await screen([-20,-20,0]));
 await page.mouse.move(...await screen([11,5,0]));
 await q('#sketch-dim-0').fill('40');await q('#sketch-dim-1').fill('30');await page.keyboard.press('Enter');
 await q('#sketch-dimensions').waitFor({state:'hidden'});
 await q('#finish-sketch-tool').click();await q('#sketch-banner').waitFor({state:'hidden'});
 await page.mouse.click(...await screen([1,-6,0]));
 await q('#solid-tool').click();await q('#extrude-distance').waitFor({state:'visible'});
 await checkBook('#editor','extrude');
 await checkBook('#extrude-distance','extrude');
 assert.equal(await q('#viewport-operation').inputValue(),'new');
 await q('#viewport-depth').fill('5');
 await page.waitForFunction(()=>document.getElementById('extrusion-target-status').dataset.state==='valid'&&!document.getElementById('viewport-depth-error').textContent,null,{timeout:60000});
 await q('#extrude-distance button[type=submit]').click();
 await q('#extrude-distance').waitFor({state:'hidden',timeout:60000});
 await q('#fit').click();
 await page.screenshot({path:out+'/first-lesson.png'});
 const download=page.waitForEvent('download');await q('#save').click();
 const data=JSON.parse(await fs.readFile(await(await download).path(),'utf8')),bodies=rebuild(data.features);
 try{
  assert.equal(bodies.size,1);
  const geometry=bodies.values().next().value.geometry;
  geometry.computeBoundingBox();
  const dimensions=geometry.boundingBox.getSize(new THREE.Vector3()).toArray();
  assert.ok(dimensions.every((v,i)=>Math.abs(v-[40,30,5][i])<0.001),dimensions.join(' x '));
  assert.ok(Math.abs(volume(geometry)-6000)<0.05);
  console.log('Saved first lesson',dimensions.join(' x '),'mm');
 }finally{for(const b of bodies.values())b.geometry.dispose();}
}
try{
 await page.addInitScript(()=>window.showSaveFilePicker=undefined);
 if(remote)await page.route('https://**',route=>['GET','HEAD'].includes(route.request().method())&&new URL(route.request().url()).origin===new URL(remote).origin?route.continue():route.abort());
 await page.goto(remote||'http://127.0.0.1:'+server.address().port+'/');
 await q('#forma-manual-style').waitFor({state:'attached',timeout:70000});
 const ids=await page.evaluate(()=>[
  ...[...document.querySelectorAll('#cad-command option')].map(o=>'native-'+o.value),
  ...[...document.querySelectorAll('header button[id],.command-toolbar button[id],.toolbar[aria-label="スケッチコマンド"] button[id],.navigation button[id],#workspace-support button[id]')].map(b=>b.id),
 ]);
 assert.ok(ids.length>120,'command inventory missing');
 assert.deepEqual(ids.filter(id=>!manuals[manualKey(id)]),[]);
 console.log('Catalog and command menu entries',ids.length);
 await checkBook('.panel-title:has(#editor-title)','start',{leaveOpen:true});
 await shot('start');
 await q('[data-manual-index]').click();
 for(const [query,key] of [['穴をあけたい','hole'],['色を変えたい','color'],['保存','save']]){
  await q('#forma-manual input').fill(query);
  assert.equal(await q('[data-manual-link]').first().getAttribute('data-manual-link'),key);
 }
 await q('#forma-manual input').fill('角を丸く');
 assert.equal(await q('[data-manual-link]').first().getAttribute('data-manual-link'),'fillet');
 await q('[data-manual-link=fillet]').click();
 assert.equal(await heading(),'フィレット');
 await shot('fillet');
 await q('[data-manual-link=chamfer]').click();
 assert.equal(await heading(),'面取り');
 await q('[data-manual-back]').click();
 await q('[data-manual-back]').click();
 assert.equal(await q('#forma-manual input').inputValue(),'角を丸く');
 await q('#forma-manual input').fill('');
 await shot('contents');
 const category=q('#forma-manual select');
 await category.selectOption('リブサポート');
 assert.equal(await q('[data-manual-link]').count(),Object.keys(manualGroups.find(([name])=>name==='リブサポート')[1]).length);
 await q('[data-manual-link=ribFoot]').click();
 await q('[data-manual-back]').click();
 assert.equal(await category.inputValue(),'リブサポート');
 await category.selectOption('');
 // Render every page in the real, narrow dialog, including diagrams and Back.
 await page.setViewportSize({width:372,height:600});
 const rendered=await page.evaluate(()=>{
  const reader=document.getElementById('forma-manual');
  const expected=[...reader.querySelectorAll('.manual-list button')].map(b=>b.dataset.manualLink);
  const entries=[],bad=[],scroll=reader.querySelector('.manual-scroll');
  let figures=0;
  for(const key of expected){
   reader.querySelector('[data-manual-link="'+key+'"]').click();
   const name=reader.querySelector('h2').textContent;
   entries.push([key,name]);
   const valid=reader.querySelectorAll('ol li').length>=3&&reader.querySelector('.manual-tip')&&reader.querySelector('.manual-example');
   const clipped=scroll.scrollWidth>scroll.clientWidth+1||reader.scrollWidth>reader.clientWidth+1||reader.getBoundingClientRect().bottom>innerHeight;
   if(!valid||clipped||scroll.scrollTop!==0)bad.push(key);
   if(reader.querySelector('svg.manual-figure'))figures++;
   reader.querySelector('[data-manual-back]').click();
  }
  return {entries,bad,figures};
 });
 assert.deepEqual(rendered.bad,[]);
 assert.ok(rendered.figures>=47);
 assert.deepEqual(rendered.entries,Object.entries(manuals).map(([key,p])=>[key,p.title]));
 console.log('Articles, links, narrow layout',rendered.entries.length,'figures',rendered.figures);
 await q('[data-manual-link=thread]').click();
 await shot('narrow');
 await q('.manual-return').click();
 await page.setViewportSize({width:1280,height:842});
 await page.keyboard.press('Control+k');
 await checkBook('#workspace-commands','search');
 await q('#workspace-commands [data-query]').fill('ヒンジ接合');
 assert(await q('[data-command="offsetHinge-tool"]').isDisabled());
 await checkBook('#workspace-commands','offsetHinge');
 assert.equal(await q('#workspace-commands [data-query]').inputValue(),'ヒンジ接合');
 await page.keyboard.press('Escape');
 console.log('Keyboard search, including disabled commands OK');
 await checkFirstLesson();
 await page.reload();
 await q('#forma-manual-style').waitFor({state:'attached',timeout:70000});

 await tool('direct-sphere');
 await q('#cad-radius').fill('19');
 await checkBook('#tools-dialog','sphere',{keyboard:true});
 assert.equal(await q('#cad-radius').inputValue(),'19');
 await q('#cad-radius').press('=');
 await q('#dimension-expression-text').fill('22+1');
 await checkBook('#dimension-expression-editor','formula',{leaveOpen:true});
 await q('[data-manual-index]').click();
 await q('#forma-manual input').fill('test');
 await q('[data-manual-close]').click();
 assert(await q('#dimension-expression-editor').isVisible());
 assert.equal(await q('#dimension-expression-text').inputValue(),'22+1');
 assert.equal(await q('#cad-radius').inputValue(),'19');
 await q('#dimension-expression-text').press('Escape');
 await q('#dimension-expression-editor').waitFor({state:'hidden'});
 for(const key of Object.keys(solidGuides)){
  if(key==='thread')continue; // With no cylinder selected this gets a separate editor below.
  await q('#cad-command').selectOption(key);
  await checkBook('#tools-dialog',key);
  assert.equal(await q('#cad-command').inputValue(),key);
 }
 await q('#cad-command').selectOption('sphere');
 await q('#tools-dialog [data-guide-view=detail]').click();
 await checkBook('#tools-dialog','sphere');
 assert.equal(await q('#tools-dialog').getAttribute('data-command-view'),'detail');
 await q('#cad-command').selectOption('thread');
 await checkBook('#free-screw-dialog','freeScrew');
 await tool('free-screw-close');
 console.log('Shared commands and uncommitted expression OK');
 await tool('form-tool');
 await checkBook('#form-dialog','form');
 await tool('form-cancel');
 await tool('export-repair-history-open');
 await checkBook('#export-repair-history','repairHistory');
 await page.keyboard.press('Escape');
 for(const [id,key] of [['new-line','line'],['new-center-rect','centerRect'],['new-circle','circle'],['new-polygon','polygon']]){
  await tool(id);
  await checkBook('#sketch-banner',key);
  assert.equal(await book('#editor').getAttribute('data-manual'),key);
 }
 await page.reload();
 await q('#forma-manual-style').waitFor({state:'attached'});
 await q('#file').setInputFiles({name:'manual-test.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(sample))});
 await checkBook('#project-load-preview','open');
 await q('#project-preview-open').click();
 await q('#project-load-preview').waitFor({state:'hidden'});
 await q('#fit').click();
 console.log('Sketch modes, form, repair history and file preview OK');
 for(const key of Object.keys(workshopGuides)){
  await tool(key+'-tool');
  await checkBook('#part-workshop-dialog',key);
  await close('#part-workshop-dialog [data-action=cancel]');
  await q('#part-workshop-dialog').waitFor({state:'hidden'});
 }
 console.log('Workshop tools OK');
 await tool('direct-enclose');
 await checkBook('#tools-dialog','enclose',{leaveOpen:true});
 await shot('enclose');
 assert.equal(await q('#forma-manual .precision-preview-controls,#forma-manual .automatic-preview-phase,#forma-manual .preview-retry').count(),0,'CAD preview must stay in its command');
 await page.keyboard.press('Escape');
 await shot('menu','#tools-dialog .command-guide');
 await q('#cad-cancel').click();
 await tool('export');
 await checkBook('#export-dialog','export');
 for(const option of ['fourColors','color3mf','bambu3mf','repairModel','pdf','stl']){
  await q('#export-format').selectOption(option);
  await checkBook('#export-dialog',manualKey(option));
  assert.equal(await q('#export-format').inputValue(),option);
 }
 await q('#export-cancel').click();
 console.log('Export format changes OK');
 await page.setViewportSize({width:1040,height:680});
 for(const [id,root,key,cancel] of [
  ['assembly-tool','assembly-dialog','assembly','[data-id=cancel]'],
  ['drawing-tool','drawing-dialog','drawing','#drawing-close'],
  ['move-tool','move-panel','move','#move-cancel'],
  ['snap-lid-tool','snap-lid-dialog','snapLid','#snap-lid-cancel'],
  ['slide-lid-tool','slide-lid-dialog','slideLid','#slide-lid-cancel'],
  ['print-layout-tool','print-layout-dialog','printLayout','#print-layout-cancel'],
  ['cut-tool','hole-panel','hole','#hole-cancel'],
  ['forma-sculpt-toggle','forma-sculpt','sculpt','[data-close]'],
 ]){
  await tool(id);
  await checkBook('#'+root,key);
  await close('#'+root+' '+cancel);
  await q('#'+root).waitFor({state:'hidden'});
 }
 await tool('print-support-tool');
 await checkBook('#print-support-dialog','printSupport');
 assert.deepEqual(errors,[]);
 console.log('Dedicated dialogs including rib support OK',remote||'local');
}catch(e){
 console.error('Manual UI failure',errors,e.message.slice(0,350));
 await page.screenshot({path:out+'/failure.png'});
 throw e;
}finally{
 await browser.close();
 if(!remote)await new Promise(r=>server.close(r));
}
