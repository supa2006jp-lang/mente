import {chromium} from 'playwright';import * as THREE from 'three';import http from 'node:http';import fs from 'node:fs/promises';import path from 'node:path';import assert from 'node:assert/strict';
import {decodeProjectDocument} from '../src/project-codec.js';
import * as R from 'replicad';

import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
R.setOC(await init({wasmBinary:await fs.readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));

const remote=process.argv[2];
const root=path.resolve('dist'),out='.sites-runtime/rib-eight/live'+(remote?'-pages':'');await fs.mkdir(out,{recursive:true});const server=http.createServer(async(req,res)=>{try{const url=new URL(req.url,'http://localhost').pathname,file=path.resolve(root,'.'+(url==='/'?'/index.html':decodeURIComponent(url)));if(!file.startsWith(root+path.sep))throw Error();res.writeHead(200,{'Content-Type':{'.js':'text/javascript','.css':'text/css','.html':'text/html','.wasm':'application/wasm'}[path.extname(file)]||'application/octet-stream'});res.end(await fs.readFile(file));}catch{res.writeHead(404);res.end();}});if(!remote)await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}),page=await browser.newPage({viewport:{width:1620,height:1060},acceptDownloads:true}),errors=[];page.setDefaultTimeout(80000);page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept(d.defaultValue()));const q=id=>page.locator('#print-support-dialog [data-id="'+id+'"]'),host=page.locator('#canvas-host'),analysis=()=>host.getAttribute('data-print-support').then(JSON.parse);
async function ready(){await page.waitForFunction(()=>document.querySelector('#print-support-dialog [data-id=export-state]')?.dataset.state==='ready');}async function download(button){const event=page.waitForEvent('download');await button.click();return await fs.readFile(await(await event).path());}async function save(){return (await decodeProjectDocument((await download(page.locator('#save'))).toString())).document;}async function view(direction){await page.locator('[data-cube-direction="'+direction+'"]').dispatchEvent('keydown',{key:'Enter'});await page.waitForTimeout(180);}
async function screen(point){const r=await host.locator('canvas').boundingBox(),s=JSON.parse(await host.getAttribute('data-camera-state')),clip=JSON.parse(await host.getAttribute('data-camera-clip')),c=new THREE.OrthographicCamera(-100*r.width/r.height,100*r.width/r.height,100,-100,...clip);c.position.fromArray(s);c.quaternion.fromArray(s,3);c.zoom=s[7];c.updateProjectionMatrix();c.updateMatrixWorld();const p=new THREE.Vector3(...point).project(c);return [r.x+(p.x+1)*r.width/2,r.y+(1-p.y)*r.height/2];}
const body=(id,s)=>{try{return {kind:'cadop',id,name:id,outputs:[{id,brep:s.serialize(),...s.mesh()}],remove:[]};}finally{s.delete();}};
const wedge=(left,right,z,w,top,base)=>R.draw([left,base?0:z]).lineTo([right,base?0:w])
 .lineTo([right,base?w:top]).lineTo([left,base?z:top]).close().sketchOnPlane('XZ').extrude(-20);
const shape=R.makeCompound([wedge(-43,-7,16,30,32),R.makeCylinder(11,36,[7,10,25],[1,0,0])]);
const project={format:'forma-cad',version:1,features:[body('top',shape),body('platform',wedge(-43,-7,4,10,0,true))]};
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
 await load(project);
 await page.locator('#print-support-tool').click();
 if(await q('target').inputValue()!=='top')await q('target').selectOption('top');
 assert(await q('followSurfaces').isChecked());
 await ready();
 assert.equal((await analysis()).following.length,2);
 assert.match(await q('follow-status').textContent(),/土台側 0.2 mm/);
 const open=key=>q(key).evaluate(d=>d.open=true);
 const field=key=>page.locator('[data-face-setting="'+key+'"]');
 const removal=key=>page.locator('[data-removal="'+key+'"]');
 await open('surface-options');await open('support-breaks');
 await q('gap-map').check();
 assert.match(await q('gap-status').textContent(),/目安内/);
 console.log('gap map',await q('gap-status').textContent());
 await q('gap-map').uncheck();
 await open('roof-removal');
 for(const id of ['limitSlope','normalGap','adaptivePitch','roofSeams','surfaceTabs'])await q(id).check();
 await q('roofSectionLength').fill('20');
 await ready();
 const a=await analysis();
 assert.equal(a.angleFilter.maxAngle,45);assert(a.following.every(f=>f.normalGap));
 assert(a.roof.seams.count>=2);assert(a.roof.tabs.count>0);assert(a.adaptivePitch);
 console.log('angle, perpendicular gap, density, seams, tabs',a.roof);
 await q('surface-options').evaluate(el=>el.scrollIntoView({block:'center'}));
 await page.screenshot({path:out+'/options.png'});
 await open('support-coverage');
 const faces=page.locator('[data-coverage=face]');
 assert((await faces.locator('option').count())>=3);
 await faces.selectOption('1');
 await field('wallThickness').fill('1');await field('wallPitch').fill('7');await field('topGap').fill('0.6');
 await q('support-coverage').getByText('この下面に適用',{exact:true}).click();await ready();
 assert((await analysis()).following.some(f=>f.topGap===.6));
 console.log('face settings');
 await q('support-coverage').evaluate(el=>el.open=false);
 await q('gap-map').check();await q('gap-map').evaluate(el=>el.scrollIntoView({block:'center'}));
 await page.screenshot({path:out+'/gaps.png'});await q('gap-map').uncheck();
 await view('0,-1,0');
 await q('cut-pick').click();
 await page.mouse.click(...await screen([-23,0,14]));
 assert.ok(await q('cut-at').inputValue());
 await q('cut-at').fill('-23.5');await q('cut-at').evaluate(el=>el.scrollIntoView({block:'center'}));
 await page.screenshot({path:out+'/cut.png'});
 await q('cut-add').click();await ready();
 assert.equal((await analysis()).supportCuts[0].at,-23.5);
 console.log('picked cut');
 await open('removal-check');await removal('diagonals').check();
 await removal('auto').click();
 await page.waitForFunction(()=>document.querySelectorAll('[data-removal=results] button').length===26);
 await removal('results').locator('button').nth(6).click();
 assert(JSON.parse(await host.getAttribute('data-support-removal')).vector.length===3);
 await removal('reset').click();
 console.log('diagonal preview');
 await q('apply').click();await page.waitForFunction(()=>!document.getElementById('print-support-dialog').open);
 const saved=await save(),s=saved.features.at(-1).spec;
 assert.ok(s.normalGap&&s.adaptivePitch&&s.limitSlope&&s.surfaceTabs);
 assert.equal(s.faceOverrides[0].wallThickness,1);assert.equal(s.supportCuts[0].at,-23.5);
 await load(saved);
 await page.locator('#features .row-label').last().click();await ready();
 assert(await q('normalGap').isChecked());assert.equal(await q('cut-list').locator('button').count(),1);
 assert.deepEqual(errors,[]);
 console.log('saved and reopened',remote||'local');
}catch(e){console.error(e.message.slice(0,300),await q('error').textContent({timeout:1000}).catch(()=>''),errors);
 await page.screenshot({path:out+'/failure.png'});throw e;}finally{await browser.close();if(!remote)await new Promise(r=>server.close(r));}
