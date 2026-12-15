import {chromium} from 'playwright';import http from 'node:http';import fs from 'node:fs/promises';import path from 'node:path';import assert from 'node:assert/strict';
import {decodeProjectDocument} from '../src/project-codec.js';
import * as R from 'replicad';

import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
R.setOC(await init({wasmBinary:await fs.readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));

const remote=process.argv[2];
const root=path.resolve('dist'),out='.sites-runtime/rib-break/live'+(remote?'-pages':'');await fs.mkdir(out,{recursive:true});const server=http.createServer(async(req,res)=>{try{const url=new URL(req.url,'http://localhost').pathname,file=path.resolve(root,'.'+(url==='/'?'/index.html':decodeURIComponent(url)));if(!file.startsWith(root+path.sep))throw Error();res.writeHead(200,{'Content-Type':{'.js':'text/javascript','.css':'text/css','.html':'text/html','.wasm':'application/wasm'}[path.extname(file)]||'application/octet-stream'});res.end(await fs.readFile(file));}catch{res.writeHead(404);res.end();}});if(!remote)await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}),page=await browser.newPage({viewport:{width:1620,height:1060},acceptDownloads:true}),errors=[];page.setDefaultTimeout(85000);page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept(d.defaultValue()));const q=id=>page.locator('#print-support-dialog [data-id="'+id+'"]'),host=page.locator('#canvas-host'),analysis=()=>host.getAttribute('data-print-support').then(JSON.parse);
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
 const dialog=page.locator('#print-support-dialog');
 const mode=()=>dialog.getAttribute('data-rib-menu');
 const shot=async name=>{await page.waitForTimeout(200);await page.screenshot({path:out+'/'+name+'.png'});};
 assert.equal(await mode(),'basic');
 assert(await q('target').isVisible()&&await q('mode').isVisible());
 assert(!await q('wallPitch').isVisible());
 await shot('start');
 await goal('release').click();await ready();
 assert(await q('linkedPerforations').isChecked());
 await open('rib-finishing');
 assert(await q('linkedPerforations').isVisible());
 await q('firstLayerLink').check();
 await q('firstLayerNeck').check();
 await q('firstLayerNeckWidth').fill('1.1');await ready();
 const before=await analysis();
 assert.equal(before.firstLayer.neckWidth,1.1);
 assert(before.firstLayer.links.length&&before.finishing.perforation.cuts.length);
 assert(!await q('firstLayerReach').isVisible());
 await q('firstLayerNeckWidth').evaluate(el=>el.scrollIntoView({block:'center'}));
 await shot('options');
 console.log('folds, links, material',before.finishing.perforation.cuts.length,before.firstLayer.links.length,before.material.volume);
 await q('menu-detail').click();
 assert.equal(await mode(),'detail');
 await dialog.locator('.rib-nav button').filter({hasText:'補強'}).click();
 assert(await q('firstLayerReach').isVisible());
 assert.equal(await q('firstLayerNeckWidth').inputValue(),'1.1');
 assert.equal((await analysis()).material.volume,before.material.volume);
 await shot('detail');
 await q('firstLayerReach').fill('25');await ready();
 await q('linkedPerforations').uncheck();
 await ready();
 await q('menu-basic').click();
 assert.equal(await q('firstLayerReach').inputValue(),'25');
 assert.match(await q('menu-result').textContent(),/ミシン目/);
 await q('linkedPerforations').check();
 assert(await q('firstLayerNeck').isChecked());
 await q('firstLayerLink').uncheck();
 assert(!await q('firstLayerNeck').isVisible());
 await q('perforate').uncheck();
 assert(!await q('linkedPerforations').isVisible());
 await q('perforate').check();await q('firstLayerLink').check();await ready();
 await q('menu-result').evaluate(el=>el.scrollIntoView({block:'center'}));
 await shot('output');
 assert(await q('export3mf').isEnabled());
 await q('apply').click();
 await page.waitForFunction(()=>!document.getElementById('print-support-dialog').open);
 const saved=await save(),s=saved.features.at(-1).spec;
 assert.equal(s.firstLayerNeckWidth,1.1);assert.equal(s.firstLayerReach,25);
 assert(s.perforate&&s.linkedPerforations&&s.firstLayerLink&&s.firstLayerNeck);
 await load(saved);await page.locator('#features .row-label').last().click();await ready();
 assert.equal(await mode(),'basic');
 assert((await analysis()).finishing.perforation.cuts.length);
 assert.equal((await analysis()).firstLayer.neckWidth,1.1);
 await q('menu-detail').click();await q('cancel').click();
 await page.locator('#features .row-label').last().click();await ready();
 assert.equal(await mode(),'detail');
 assert.deepEqual(errors,[]);
 console.log('Basic and detailed menu, editing, persistence, save/reopen OK',remote||'local');
}catch(e){
 console.error('Page:',errors,await q('error').textContent({timeout:900}).catch(()=>''),e.message.slice(0,240));
 await page.screenshot({path:out+'/failure.png'});throw e;
}finally{await browser.close();if(!remote)await new Promise(r=>server.close(r));}
