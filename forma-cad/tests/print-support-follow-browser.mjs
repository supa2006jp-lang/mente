import {chromium} from 'playwright';import * as THREE from 'three';import http from 'node:http';import fs from 'node:fs/promises';import path from 'node:path';import assert from 'node:assert/strict';
import {decodeProjectDocument} from '../src/project-codec.js';
import * as R from 'replicad';

import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
R.setOC(await init({wasmBinary:await fs.readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));

const remote=process.argv[2];
const root=path.resolve('dist'),out='.sites-runtime/rib-follow/browser'+(remote?'-pages':'');await fs.mkdir(out,{recursive:true});const server=http.createServer(async(req,res)=>{try{const url=new URL(req.url,'http://localhost').pathname,file=path.resolve(root,'.'+(url==='/'?'/index.html':decodeURIComponent(url)));if(!file.startsWith(root+path.sep))throw Error();res.writeHead(200,{'Content-Type':{'.js':'text/javascript','.css':'text/css','.html':'text/html','.wasm':'application/wasm'}[path.extname(file)]||'application/octet-stream'});res.end(await fs.readFile(file));}catch{res.writeHead(404);res.end();}});if(!remote)await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}),page=await browser.newPage({viewport:{width:1620,height:1060},acceptDownloads:true}),errors=[];page.setDefaultTimeout(180000);page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept(d.defaultValue()));const q=id=>page.locator('#print-support-dialog [data-id="'+id+'"]'),host=page.locator('#canvas-host'),analysis=()=>host.getAttribute('data-print-support').then(JSON.parse);
async function ready(){await page.waitForFunction(()=>document.querySelector('#print-support-dialog [data-id=export-state]')?.dataset.state==='ready');}async function download(button){const event=page.waitForEvent('download');await button.click();return await fs.readFile(await(await event).path());}async function save(){return (await decodeProjectDocument((await download(page.locator('#save'))).toString())).document;}async function view(direction){await page.locator('[data-cube-direction="'+direction+'"]').dispatchEvent('keydown',{key:'Enter'});await page.waitForTimeout(180);}
async function screen(point){const r=await host.locator('canvas').boundingBox(),s=JSON.parse(await host.getAttribute('data-camera-state')),clip=JSON.parse(await host.getAttribute('data-camera-clip')),c=new THREE.OrthographicCamera(-100*r.width/r.height,100*r.width/r.height,100,-100,...clip);c.position.fromArray(s);c.quaternion.fromArray(s,3);c.zoom=s[7];c.updateProjectionMatrix();c.updateMatrixWorld();const p=new THREE.Vector3(...point).project(c);return [r.x+(p.x+1)*r.width/2,r.y+(1-p.y)*r.height/2];}
async function pick(point,count){await page.mouse.click(...await screen(point));await page.waitForFunction(count=>{const label=document.querySelector('#print-support-dialog [data-id=face-info]'),pick=document.querySelector('#print-support-dialog [data-id=pick]');return !pick.disabled&&(count?label.textContent.includes('選択済み：'+count+'面'):label.textContent.includes('1面以上'));},count,{timeout:15000});assert.equal(await q('face-list').locator('button').count(),count);}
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
 await q('followSurfaces').scrollIntoViewIfNeeded();
 await page.screenshot({path:out+'/auto.png'});
 console.log('Auto sloped face, curved face, sloping base, export preflight OK');
 await q('mode').selectOption('face');await q('pick').click();
 await view('0,-1,1');
 await pick([-25,3,7],1);
 await view('0,0,-1');
 await pick([-25,10,23],0);
 await page.waitForTimeout(160);
 assert.equal(await page.locator('#center-markers .center-marker:visible').count(),0);
 console.log('Selected the same face from its sloped landing');
 await pick([-25,10,23],1);
 await pick([24,10,14],2);
 await pick([25,12,14.18],1);
 await pick([25,12,14.18],2);
 console.log('Selected and toggled the cylinder and the sloped plane');
 await q('pick').click();await ready();
 await view('0,-1,0');
 await q('followSurfaces').evaluate(el=>el.scrollIntoView({block:'center'}));
 await page.screenshot({path:out+'/sides.png'});
 assert.equal((await analysis()).following.length,2);
 await q('apply').click();
 await page.waitForFunction(()=>!document.getElementById('print-support-dialog').open);
 const saved=await save(),last=saved.features.at(-1);
 assert.equal(last.spec.followSurfaces,true);
 assert.equal(last.spec.faces.length,2);
 assert.ok(last.spec.faces.some(s=>s.curved));
 await load(saved);
 await page.locator('#features .row-label').last().click();await ready();
 assert.equal(await q('face-list').locator('button').count(),2);
 assert(await q('followSurfaces').isChecked());
 assert.deepEqual(errors,[]);
 console.log('Create, save, reload and reopen two faces OK',remote||'local');
}catch(e){console.error(await q('error').textContent({timeout:1000}).catch(()=>''),await q('face-info').textContent({timeout:1000}).catch(()=>''),errors);await page.screenshot({path:out+'/failure.png'});throw e;}finally{await browser.close();if(!remote)await new Promise(r=>server.close(r));}
