import {chromium} from 'playwright';import http from 'node:http';import fs from 'node:fs/promises';import path from 'node:path';import assert from 'node:assert/strict';
import {decodeProjectDocument} from '../src/project-codec.js';
import * as R from 'replicad';

import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
R.setOC(await init({wasmBinary:await fs.readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));

const remote=process.argv[2];
const root=path.resolve('dist'),out='.sites-runtime/rib-guidance/live'+(remote?'-pages':'');await fs.mkdir(out,{recursive:true});const server=http.createServer(async(req,res)=>{try{const url=new URL(req.url,'http://localhost').pathname,file=path.resolve(root,'.'+(url==='/'?'/index.html':decodeURIComponent(url)));if(!file.startsWith(root+path.sep))throw Error();res.writeHead(200,{'Content-Type':{'.js':'text/javascript','.css':'text/css','.html':'text/html','.wasm':'application/wasm'}[path.extname(file)]||'application/octet-stream'});res.end(await fs.readFile(file));}catch{res.writeHead(404);res.end();}});if(!remote)await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}),page=await browser.newPage({viewport:{width:1620,height:1060},acceptDownloads:true}),errors=[];page.setDefaultTimeout(60000);page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept(d.defaultValue()));const q=id=>page.locator('#print-support-dialog [data-id="'+id+'"]'),host=page.locator('#canvas-host'),analysis=()=>host.getAttribute('data-print-support').then(JSON.parse);
async function ready(){await page.waitForFunction(()=>document.querySelector('#print-support-dialog [data-id=export-state]')?.dataset.state==='ready');}async function download(button){const event=page.waitForEvent('download');await button.click();return await fs.readFile(await(await event).path());}async function save(){return (await decodeProjectDocument((await download(page.locator('#save'))).toString())).document;}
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
 const dialog=page.locator('#print-support-dialog');
 const mode=()=>dialog.getAttribute('data-rib-menu');
 const shot=async name=>{await page.waitForTimeout(150);await page.screenshot({path:out+'/'+name+'.png'});};
 const focus=async key=>{
  await q('advice-field').click();
  assert.equal(await page.evaluate(()=>document.activeElement.dataset.id),key);
  assert(await q(key).isVisible());
 };
 const fix=async pattern=>{
  await q('advice-fix').waitFor();
  assert.match(await q('advice-fix').textContent(),pattern);
  await q('advice-fix').click();
 };
 assert.equal(await mode(),'basic');
 assert(!await q('support-advice').isVisible());
 await q('lineWidth').fill('0.6');await ready();
 await goal('balanced').click();await ready();
 const a=await analysis();
 assert.equal(a.firstLayer.neckWidth,1.2);
 assert(a.firstLayer.links.length&&a.finishing.ears.length&&a.finishing.perforation.cuts.length);
 assert(a.finishing.necks.length&&a.finishing.notches.length);
 await dialog.evaluate(d=>d.scrollTop=0);
 await shot('start');
 await q('goal-undo').click();
 assert(!await q('firstLayerLink').isChecked()&&!await q('perforate').isChecked());
 await goal('balanced').click();await ready();
 await open('rib-finishing');
 await q('firstLayerNeckWidth').fill('4');
 await q('advice-fix').waitFor();
 assert(await q('apply').isDisabled());
 await focus('firstLayerNeckWidth');
 assert.equal(await mode(),'basic');
 await shot('help');
 await fix(/1\.2/);await ready();
 assert.equal((await analysis()).firstLayer.neckWidth,1.2);
 await q('advice-undo').click();
 assert.equal(await q('firstLayerNeckWidth').inputValue(),'4');
 await fix(/1\.2/);await ready();
 console.log('Balanced goal, undo, suggested change, focus, undo and retry OK');
 await q('lineWidth').fill('0.8');
 await focus('interfaceLineWidth');
 assert.equal(await mode(),'detail');
 await fix(/0\.8/);
 for(const key of ['interfaceLineWidth','bottomInterfaceLineWidth'])assert.equal(await q(key).inputValue(),'0.8');
 assert.equal(await q('snapWidth').inputValue(),'0.8');
 await q('menu-basic').click();
 await q('lineWidth').fill('0.6');await ready();
 assert(!await q('support-advice').isVisible());
 await q('mode').selectOption('face');
 await q('advice-fix').waitFor();
 assert.match(await q('advice-field').textContent(),/下面/);
 await fix(/自動/);await ready();
 assert.equal(await q('mode').inputValue(),'auto');
 assert(await q('export3mf').isEnabled());
 await q('apply').click();
 await page.waitForFunction(()=>!document.getElementById('print-support-dialog').open);
 const saved=await save(),s=saved.features.at(-1).spec;
 assert.equal(s.firstLayerNeckWidth,1.2);assert.equal(s.snapWidth,.8);
 assert(s.perforate&&s.linkedPerforations&&s.firstLayerLink&&s.firstLayerNeck&&s.brimEars);
 await load(saved);await page.locator('#features .row-label').last().click();await ready();
 assert.equal(await mode(),'basic');
 assert(!await q('support-advice').isVisible());
 assert((await analysis()).finishing.perforation.cuts.length);
 assert.equal((await analysis()).firstLayer.neckWidth,1.2);
 assert.deepEqual(errors,[]);
 console.log('Advanced jump, linked width fixes, face selection, save/reopen OK',remote||'local');
}catch(e){
 console.error('Page:',errors,await q('error').textContent({timeout:900}).catch(()=>''),e.message.slice(0,240));
 console.error('Suggestion:',await q('support-advice').innerText({timeout:900}).catch(()=>''));
 await page.screenshot({path:out+'/failure.png'});throw e;
}finally{await browser.close();if(!remote)await new Promise(r=>server.close(r));}
