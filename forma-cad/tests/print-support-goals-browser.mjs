import {chromium} from 'playwright';import http from 'node:http';import fs from 'node:fs/promises';import path from 'node:path';import assert from 'node:assert/strict';
import {decodeProjectDocument} from '../src/project-codec.js';
import * as R from 'replicad';

import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
R.setOC(await init({wasmBinary:await fs.readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));

const remote=process.argv[2];
const root=path.resolve('dist'),out='.sites-runtime/rib-finish4/live'+(remote?'-pages':'');await fs.mkdir(out,{recursive:true});const server=http.createServer(async(req,res)=>{try{const url=new URL(req.url,'http://localhost').pathname,file=path.resolve(root,'.'+(url==='/'?'/index.html':decodeURIComponent(url)));if(!file.startsWith(root+path.sep))throw Error();res.writeHead(200,{'Content-Type':{'.js':'text/javascript','.css':'text/css','.html':'text/html','.wasm':'application/wasm'}[path.extname(file)]||'application/octet-stream'});res.end(await fs.readFile(file));}catch{res.writeHead(404);res.end();}});if(!remote)await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}),page=await browser.newPage({viewport:{width:1620,height:1060},acceptDownloads:true}),errors=[];page.setDefaultTimeout(120000);page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept(d.defaultValue()));const q=id=>page.locator('#print-support-dialog [data-id="'+id+'"]'),host=page.locator('#canvas-host'),analysis=()=>host.getAttribute('data-print-support').then(JSON.parse);
async function ready(){await page.waitForFunction(()=>document.querySelector('#print-support-dialog [data-id=export-state]')?.dataset.state==='ready');}async function download(button){const event=page.waitForEvent('download');await button.click();return await fs.readFile(await(await event).path());}async function save(){return (await decodeProjectDocument((await download(page.locator('#save'))).toString())).document;}async function view(direction){await page.locator('[data-cube-direction="'+direction+'"]').dispatchEvent('keydown',{key:'Enter'});await page.waitForTimeout(180);}
const body=(id,s)=>{try{return {kind:'cadop',id,name:id,outputs:[{id,brep:s.serialize(),...s.mesh()}],remove:[]};}finally{s.delete();}};

const project=shape=>({format:'forma-cad',version:1,features:[body('top',shape)]});

const tee=project(R.makeBox([-4,0,0],[0,48,20]).fuse(R.makeBox([-4,0,19],[32,48,23])));
async function load(model){
 await page.locator('#file').setInputFiles({name:'rib-comparison.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(model))});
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
 await q('followSurfaces').waitFor({state:'attached',timeout:45000});

 const open=key=>q(key).evaluate(d=>d.open=true);

 const goal=k=>page.locator('#print-support-dialog [data-goal="'+k+'"]');
 await load(tee);
 await page.locator('#print-support-tool').click();await ready();
 await q('menu-detail').click();
 const initial=await q('wallPitch').inputValue();
 console.log('ready');
 await goal('adhesion').click();await ready();
 assert((await analysis()).firstLayer.links.length>0);
 assert(await q('firstLayerLink').isChecked());await open('rib-finishing');
 await q('firstLayerPitch').fill('20');await ready();
 await q('firstLayerLink').evaluate(el=>el.scrollIntoView({block:'center'}));
 await page.screenshot({path:out+'/links.png'});
 console.log('links',(await analysis()).firstLayer);
 await q('goal-undo').click();await ready();assert(!await q('firstLayerLink').isChecked());
 assert.equal(initial,await q('wallPitch').inputValue());
 await goal('strength').click();await ready();
 assert.equal(await q('wallPitch').inputValue(),'7');
 const strong=(await analysis()).material.volume;
 await goal('material').click();await ready();
 assert(strong>(await analysis()).material.volume);
 await goal('release').click();await ready();
 assert((await analysis()).finishing.perforation.holes>0);
 await q('firstLayerLink').check();await ready();
 assert((await analysis()).firstLayer.links.length);
 await q('support-goals').evaluate(d=>d.scrollIntoView({block:'center'}));
 await page.screenshot({path:out+'/goals.png'});
 console.log('4 goals + undo',await q('finishing-status').textContent());
 await open('support-coupon');
 await q('coupon-x').fill('16');await q('coupon-y').fill('24');
 await q('coupon-kind').selectOption('snapWidth');
 assert.equal(await q('coupon-A').inputValue(),'0.4');
 await q('coupon-B').fill('0.52');
 await q('coupon-preview').click();
 await page.waitForFunction(()=>!document.querySelector('[data-id=coupon-save]').disabled||
  /試験片 [ABC]　|確認してください|差が出ません/.test(document.querySelector('[data-id=coupon-status]').textContent));
 assert.equal(await q('coupon-variants').locator('button').count(),3);
 assert(await q('apply').isDisabled());
 console.log(await q('coupon-status').textContent());
 await page.waitForFunction(()=>{
  const button=document.querySelector('[data-id=coupon-save]'),rect=button.getBoundingClientRect();
  return button.contains(document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height/2));
 });
 await page.screenshot({path:out+'/comparison.png'});
 // Verify file creation in the browser without writing any print files.
 await page.evaluate(()=>{
  window.showSaveFilePicker=async({suggestedName})=>({createWritable:async()=>({
   async write(data){window.sampleSize=data.size||data.byteLength;window.sampleName=suggestedName;},async close(){}
  })});
 });
 await q('coupon-save').click();
 await page.waitForFunction(()=>window.sampleSize>500);
 assert.equal(await page.evaluate(()=>window.sampleName),'rib-samples-ABC.3mf');
 await page.evaluate(()=>window.showSaveFilePicker=undefined);

 await q('coupon-variants').locator('[data-variant=B]').click();await ready();
 assert.equal(await q('snapWidth').inputValue(),'0.52');
 await q('apply').click();
 await page.waitForFunction(()=>!document.getElementById('print-support-dialog').open);
 const saved=await save(),s=saved.features.at(-1).spec;
 assert.equal(s.snapWidth,.52);assert(s.perforate&&s.firstLayerLink);assert(!s.comparison);
 await load(saved);await page.locator('#features .row-label').last().click();await ready();
 assert((await analysis()).firstLayer.links.length);
 assert((await analysis()).finishing.perforation.holes>0);
 assert.equal(await q('snapWidth').inputValue(),'0.52');
 assert.deepEqual(errors,[]);
 console.log('compared, exported, applied B, saved and reopened',remote||'local');
}catch(e){console.error(e.message.slice(0,300),await q('coupon-status').textContent({timeout:1000}).catch(()=>''),await page.locator('[data-removal=status]').textContent({timeout:1000}).catch(()=>''),await q('finishing-status').textContent({timeout:1000}).catch(()=>''),await q('error').textContent({timeout:1000}).catch(()=>''),errors);
 await page.screenshot({path:out+'/failure.png'});throw e;}finally{await browser.close();if(!remote)await new Promise(r=>server.close(r));}
