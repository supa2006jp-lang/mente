import {chromium} from 'playwright';import http from 'node:http';import fs from 'node:fs/promises';import path from 'node:path';import assert from 'node:assert/strict';
import * as R from 'replicad';

import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
R.setOC(await init({wasmBinary:await fs.readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));

import {solidGuides,workshopGuides} from '../src/command-guide-profiles.js';
const remote=process.argv[2];
const root=path.resolve('dist'),out='.sites-runtime/command-guide/live'+(remote?'-pages':'');await fs.mkdir(out,{recursive:true});const server=http.createServer(async(req,res)=>{try{const url=new URL(req.url,'http://localhost').pathname,file=path.resolve(root,'.'+(url==='/'?'/index.html':decodeURIComponent(url)));if(!file.startsWith(root+path.sep))throw Error();res.writeHead(200,{'Content-Type':{'.js':'text/javascript','.css':'text/css','.html':'text/html','.wasm':'application/wasm'}[path.extname(file)]||'application/octet-stream'});res.end(await fs.readFile(file));}catch{res.writeHead(404);res.end();}});if(!remote)await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}),page=await browser.newPage({viewport:{width:1360,height:820},acceptDownloads:true}),errors=[];page.setDefaultTimeout(30000);page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept(d.defaultValue()));const q=s=>page.locator(s);
const body=(id,s)=>{try{return {kind:'cadop',id,name:id,outputs:[{id,brep:s.serialize(),...s.mesh()}],remove:[]};}finally{s.delete();}};

const sample={format:'forma-cad',version:1,features:[
 body('base',R.makeBox([-25,-20,0],[25,20,38])),
 body('lid',R.makeBox([-25,-20,38],[25,20,52])),
]};
async function load(model){
 await page.locator('#file').setInputFiles({name:'command-menu.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(model))});
 await page.locator('#project-preview-open').click();
 await page.waitForFunction(()=>!document.getElementById('project-load-preview').open);
 await page.locator('#fit').click();
}
try{
 await page.addInitScript(()=>window.showSaveFilePicker=undefined);
 if(remote)await page.route('https://**',route=>['GET','HEAD'].includes(route.request().method())&&new URL(route.request().url()).origin===new URL(remote).origin?route.continue():route.abort());
 await page.goto(remote||'http://127.0.0.1:'+server.address().port+'/');
 // The Pages entry redirects to dist/. The static file input exists before
 // the module attaches its change listener on a cold start.
 await q('#forma-command-guide-style').waitFor({state:'attached',timeout:65000});

 const openTool=async id=>q('#'+id).evaluate(b=>b.click());
 const shot=async(name,id)=>{
  const dialog=q('#'+id);
  await dialog.waitFor({state:'visible',timeout:4200});
  await dialog.evaluate(el=>el.scrollTop=0);await page.waitForTimeout(150);
  const info=await dialog.evaluate(root=>{
   const inputs=[...root.querySelectorAll('input,select,textarea,button:not([data-guide-view])')],visible=inputs.filter(el=>el.getClientRects().length);
   return [root.dataset.commandView,root.querySelector('.guide-tip')?.textContent.slice(0,12),visible.length,inputs.length,'w'+root.clientWidth+'/'+root.scrollWidth,'h'+root.clientHeight+'/'+root.scrollHeight];
  });
  console.log(name,info.join(' '));
  await dialog.screenshot({path:out+'/'+name+'.png',timeout:6000,animations:'disabled'});
 };
 const tab=(id,mode)=>q('#'+id+' [data-guide-view="'+mode+'"]');
 const close=async id=>{await q('#'+id).evaluate(d=>d.close());await page.waitForTimeout(120);};
 const select=async key=>{await q('#cad-command').selectOption(key);await page.waitForTimeout(45);};
 const expectView=async(id,mode='basic')=>{
  const bar=q('#'+id+' .command-guide');
  await bar.waitFor({state:'visible',timeout:6000});
  assert.equal(await bar.count(),1,id);
  assert.equal(await tab(id,mode).getAttribute('aria-pressed'),'true',id);
  assert.equal(await q('#'+id).getAttribute('data-command-view'),mode,id);
  assert(await bar.evaluate(el=>el.clientWidth>0&&el.scrollWidth<=el.clientWidth+1),id+' view picker overflow');
 };
 const tool='tools-dialog',parts='part-workshop-dialog',snap='snap-lid-dialog';
 const show=async id=>{await tab(id,'detail').click();await expectView(id,'detail');};
 const simplify=async id=>{await tab(id,'basic').click();await expectView(id);};
 const inBasic=async selector=>assert(await q(selector).isVisible(),selector+' missing');
 const inDetail=async selector=>assert(!await q(selector).isVisible(),selector+' should be in details');
 await openTool('direct-sphere');await expectView(tool);
 await q('#cad-radius').fill('11');
 await select('coil');await inDetail('#cad-x');await show(tool);
 await q('#cad-x').fill('19');await simplify(tool);
 assert.equal(await q('#cad-x').inputValue(),'19');
 assert.match(await q('#tools-dialog .guide-retained').textContent(),/詳細/);
 await show(tool);
 await select('fillet');await expectView(tool);
 await inBasic('#cad-radius');await inDetail('#fillet-radius-tools');
 await select('coil');await expectView(tool,'detail');
 await simplify(tool);
 for(const key of Object.keys(solidGuides)){
  if(key==='thread')continue;  // This menu opens the standalone screw tool with no cylindrical face.
  await select(key);await expectView(tool);
  assert.equal(await q('#tools-dialog .guide-tip').textContent(),solidGuides[key].tip,key);
 }
 await select('sphere');
 await q('#cad-radius').fill('11');await q('#cad-z').fill('11');
 await q('#cad-apply').click();await q('#tools-dialog').waitFor({state:'hidden'});
 assert(await q('#features .row-label').count());
 console.log('Shared command form, per-command mode and sphere creation OK');
 await load(sample);
 await openTool('snap-lid-tool');await expectView(snap);
 await inBasic('#snap-lid-bodyWall');await inBasic('#snap-lid-clearance');await inBasic('#snap-lid-ridge');
 await inDetail('#snap-lid-presets');
 await shot('snap-lid',snap);
 await show(snap);
 await inBasic('#snap-lid-presets');
 await q('#snap-lid-ridgeWidth').fill('1.8');
 await simplify(snap);await inDetail('#snap-lid-ridgeWidth');
 assert.equal(await q('#snap-lid-ridgeWidth').inputValue(),'1.8');
 await q('#snap-lid-ridgeWidth').evaluate(el=>{el.value='-5';el.reportValidity();});
 await expectView(snap,'detail');await inBasic('#snap-lid-ridgeWidth');
 await q('#snap-lid-ridgeWidth').fill('1.8');await simplify(snap);
 await q('#snap-lid-cancel').click();
 console.log('Lid controls, values and invalid field reveal OK');
 for(const key of Object.keys(workshopGuides)){
  await openTool(key+'-tool');await expectView(parts);
  assert.equal(await q('#'+parts).getAttribute('data-workshop'),key);
  assert.equal(await q('#'+parts+' .guide-tip').textContent(),workshopGuides[key].tip);
  if(key==='offsetHinge'){
   await inBasic('[data-key=bodyWall]');await inDetail('[data-key=offset]');
   await shot(key,parts);
  }
  await show(parts);
  if(key==='offsetHinge')await inBasic('[data-key=offset]');
  await simplify(parts);
  await q('#'+parts+' [data-action=cancel]').evaluate(b=>b.click());
  await q('#'+parts).waitFor({state:'hidden'});
 }
 console.log('All five workshop commands OK');
 await openTool('assembly-tool');await expectView('assembly-dialog');
 await inBasic('#assembly-dialog [data-id=source]');
 await shot('assembly','assembly-dialog');
 await q('#assembly-dialog [data-id=cancel]').click();
 await openTool('direct-fillet');await expectView(tool);
 await shot('fillet',tool);await show(tool);await inBasic('#fillet-radius-tools');
 await simplify(tool);await q('#cad-cancel').click();
 await openTool('drawing-tool');
 if(!await q('#drawing-settings').isVisible())await q('#drawing-settings-toggle').click();
 await expectView('drawing-dialog');await inBasic('#drawing-scale');await inBasic('#drawing-comment');
 await inDetail('#drawing-alignment');await show('drawing-dialog');await inBasic('#drawing-alignment');
 await simplify('drawing-dialog');
 await shot('drawing','drawing-settings');
 await q('#drawing-close').evaluate(b=>b.click());
 for(const [key,id,cancel,advanced] of [
  ['move-tool','move-panel','#move-cancel','#move-contact-options'],
  ['print-layout-tool','print-layout-dialog','#print-layout-cancel','#print-layout-copy-model'],
  ['export','export-dialog','#export-cancel','#export-preview-front'],
  ['cut-tool','hole-panel','#hole-cancel','#hole-counterbore'],
  ['forma-sculpt-toggle','forma-sculpt','[data-close]','[data-falloff]']
 ]){
  await openTool(key);await expectView(id);
  const field='#'+id+' '+advanced;
  await inDetail(field);
  await shot(key,id);
  await show(id);await inBasic(field);
  await simplify(id);
  await q('#'+id+' '+cancel).first().evaluate(b=>b.click());
  await q('#'+id).waitFor({state:'hidden'});
 }
 console.log('Move, print layout, export, hole and sculpt OK');
 await page.setViewportSize({width:1040,height:640});
 await openTool('slide-lid-tool');await expectView('slide-lid-dialog');
 await shot('slide-compact','slide-lid-dialog');await show('slide-lid-dialog');
 await inBasic('#slide-lid-trial-export');await simplify('slide-lid-dialog');
 await q('#slide-lid-cancel').click();
 await openTool('print-support-tool');
 await q('#print-support-dialog').waitFor();
 assert.equal(await q('#print-support-dialog .command-guide').count(),0);
 assert.equal(await q('#print-support-dialog').getAttribute('data-rib-menu'),'basic');
 assert.deepEqual(errors,[]);
 console.log('Assembly, fillet, drawing, compact view and existing rib menu OK',remote||'local');
}catch(e){
 console.error('Errors',errors,e.message.slice(0,185));
 await page.screenshot({path:out+'/failure.png'});throw e;
}finally{await browser.close();if(!remote)await new Promise(r=>server.close(r));}
