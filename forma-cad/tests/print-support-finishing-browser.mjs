import {chromium} from 'playwright';import * as THREE from 'three';import http from 'node:http';import fs from 'node:fs/promises';import path from 'node:path';import assert from 'node:assert/strict';
import {decodeProjectDocument} from '../src/project-codec.js';
import * as R from 'replicad';

import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
R.setOC(await init({wasmBinary:await fs.readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));

const remote=process.argv[2];
const root=path.resolve('dist'),out='.sites-runtime/rib-shop/live'+(remote?'-pages':'');await fs.mkdir(out,{recursive:true});const server=http.createServer(async(req,res)=>{try{const url=new URL(req.url,'http://localhost').pathname,file=path.resolve(root,'.'+(url==='/'?'/index.html':decodeURIComponent(url)));if(!file.startsWith(root+path.sep))throw Error();res.writeHead(200,{'Content-Type':{'.js':'text/javascript','.css':'text/css','.html':'text/html','.wasm':'application/wasm'}[path.extname(file)]||'application/octet-stream'});res.end(await fs.readFile(file));}catch{res.writeHead(404);res.end();}});if(!remote)await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}),page=await browser.newPage({viewport:{width:1620,height:1060},acceptDownloads:true}),errors=[];page.setDefaultTimeout(120000);page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept(d.defaultValue()));const q=id=>page.locator('#print-support-dialog [data-id="'+id+'"]'),host=page.locator('#canvas-host'),analysis=()=>host.getAttribute('data-print-support').then(JSON.parse);
async function ready(){await page.waitForFunction(()=>document.querySelector('#print-support-dialog [data-id=export-state]')?.dataset.state==='ready');}async function download(button){const event=page.waitForEvent('download');await button.click();return await fs.readFile(await(await event).path());}async function save(){return (await decodeProjectDocument((await download(page.locator('#save'))).toString())).document;}async function view(direction){await page.locator('[data-cube-direction="'+direction+'"]').dispatchEvent('keydown',{key:'Enter'});await page.waitForTimeout(180);}
async function screen(point){const r=await host.locator('canvas').boundingBox(),s=JSON.parse(await host.getAttribute('data-camera-state')),clip=JSON.parse(await host.getAttribute('data-camera-clip')),c=new THREE.OrthographicCamera(-100*r.width/r.height,100*r.width/r.height,100,-100,...clip);c.position.fromArray(s);c.quaternion.fromArray(s,3);c.zoom=s[7];c.updateProjectionMatrix();c.updateMatrixWorld();const p=new THREE.Vector3(...point).project(c);return [r.x+(p.x+1)*r.width/2,r.y+(1-p.y)*r.height/2];}
const body=(id,s)=>{try{return {kind:'cadop',id,name:id,outputs:[{id,brep:s.serialize(),...s.mesh()}],remove:[]};}finally{s.delete();}};

const project=shape=>({format:'forma-cad',version:1,features:[body('top',shape)]});
const box=project(R.makeBox([0,0,25],[42,26,30]));
const frame=project(R.makeBox([-3,-3,0],[3,3,14]).fuse(R.makeBox([-18,-14,0],[18,14,2])).fuse(R.makeBox([-18,-14,12],[18,14,14])));
async function load(model){
 await page.locator('#file').setInputFiles({name:'slopes.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(model))});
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
 const removal=key=>page.locator('[data-removal="'+key+'"]');
 await load(box);
 await page.locator('#print-support-tool').click();await ready();
 await q('menu-detail').click();
 console.log('box ready');
 await open('rib-finishing');
 await q('angleEnabled').check();await page.locator('#print-support-dialog [data-angle="30"]').click();
 await q('nipperAccess').check();await q('snapEnd').selectOption('both');
 await q('protectHinge').check();await q('brimEars').check();
 await ready();
 const a=(await analysis()).finishing;
 assert.equal(a.angle,30);assert(a.ears.length&&a.necks.length&&a.notches.length);
 console.log(await q('finishing-status').textContent());
 await q('rib-finishing').evaluate(d=>d.scrollIntoView({block:'center'}));
 await page.screenshot({path:out+'/finishing.png'});
 await open('support-coupon');
 await view('0,-1,0');
 await q('coupon-pick').click();
 await page.mouse.click(...await screen([18,0,12]));
 assert.match(await q('coupon-status').textContent(),/水色/);
 await q('coupon-x').fill('16');await q('coupon-y').fill('10');
 await q('coupon-preview').click();
 await page.waitForFunction(()=>!document.querySelector('[data-id=coupon-save]').disabled);
 assert(await q('apply').isDisabled());
 console.log(await q('coupon-status').textContent());
 await q('support-coupon').evaluate(d=>d.scrollIntoView({block:'center'}));
 await page.screenshot({path:out+'/coupon.png'});
 // Verify file creation in the browser without writing any print files.
 await page.evaluate(()=>{
  window.showSaveFilePicker=async({suggestedName})=>({createWritable:async()=>({
   async write(data){window.sampleSize=data.size||data.byteLength;window.sampleName=suggestedName;},async close(){}
  })});
 });
 await q('coupon-save').click();
 await page.waitForFunction(()=>window.sampleSize>500);
 assert.equal(await page.evaluate(()=>window.sampleName),'rib-sample.3mf');
 await page.evaluate(()=>window.showSaveFilePicker=undefined);
 await q('coupon-back').click();
 await q('support-coupon').evaluate(d=>d.open=false);
 await open('removal-check');
 await removal('path').evaluate(d=>d.closest('details').open=true);
 await removal('direction').selectOption('0:1');await removal('second').selectOption('2:-1');
 await removal('path').click();
 await page.waitForFunction(()=>document.querySelector('#canvas-host').dataset.supportRemoval);
 const pathResult=JSON.parse(await host.getAttribute('data-support-removal'));
 assert.equal(pathResult.stage,2);assert.equal(pathResult.state,'clear');assert.equal(pathResult.first.distance,5);
 await removal('distance').evaluate(el=>{el.value=7;el.dispatchEvent(new Event('input'));});
 console.log(await removal('status').textContent());
 await removal('reset').click();
 await q('apply').click();await page.waitForFunction(()=>!document.getElementById('print-support-dialog').open);
 const saved=await save(),s=saved.features.at(-1).spec;
 assert.equal(s.ribAngle,30);assert.equal(s.snapEnd,'both');assert(s.brimEars&&s.nipperAccess&&s.protectHinge);
 await load(saved);await page.locator('#features .row-label').last().click();await ready();
 assert(await q('angleEnabled').isChecked());assert.equal(await q('ribAngle').inputValue(),'30');
 await q('close').click();
 console.log('reopened');
 await load(frame);
 await page.locator('#print-support-tool').click();await ready();await open('removal-check');
 await removal('suggest').click();
 await removal('adopt').waitFor({state:'visible'});
 await removal('order').locator('[data-support-removal-step="1"]').click();
 await removal('adopt').evaluate(el=>el.scrollIntoView({block:'center'}));
 await page.screenshot({path:out+'/split.png'});
 await removal('adopt').click();await ready();
 assert.equal((await analysis()).supportCuts.length,1);assert.equal((await analysis()).components,2);
 assert.equal(await q('cut-list').locator('button').count(),1);
 assert.deepEqual(errors,[]);
 console.log('cut suggestion applied',remote||'local');
}catch(e){console.error(e.message.slice(0,300),await q('coupon-status').textContent({timeout:1000}).catch(()=>''),await page.locator('[data-removal=status]').textContent({timeout:1000}).catch(()=>''),await q('finishing-status').textContent({timeout:1000}).catch(()=>''),await q('error').textContent({timeout:1000}).catch(()=>''),errors);
 await page.screenshot({path:out+'/failure.png'});throw e;}finally{await browser.close();if(!remote)await new Promise(r=>server.close(r));}
