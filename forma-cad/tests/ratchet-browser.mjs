import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import {chromium} from 'playwright';
import {STLLoader} from 'three/addons/loaders/STLLoader.js';
import {inspectStlMesh} from '../src/stl-mesh-health.js';
import {binaryStlReport} from './stl-topology.mjs';
import {decodeProjectDocument} from '../src/project-codec.js';

const root=path.resolve('dist'),remote=process.argv[2];
const types={'.html':'text/html;charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.wasm':'application/wasm'};
const server=http.createServer(async(req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(root+path.sep))throw Error();
  const bytes=await readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(bytes);
 }catch{res.writeHead(404);res.end();}
});
if(!remote)await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const url=remote||'http://127.0.0.1:'+server.address().port+'/';
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1440,height:960},acceptDownloads:true});
const errors=[],dialog=page.locator('#part-workshop-dialog'),key=k=>dialog.locator('[data-key="'+k+'"]'),action=k=>dialog.locator('[data-action="'+k+'"]');
page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept(d.defaultValue()));
page.setDefaultTimeout(45000);
async function ready(){
 await page.waitForFunction(()=>!!document.querySelector('#canvas-host').dataset.workshopPreview||!!document.querySelector('#part-workshop-dialog [data-role=error]').textContent);
 assert.equal(await dialog.locator('[data-role=error]').textContent(),'');
 assert.ok(await action('apply').isEnabled());
 return JSON.parse(await page.locator('#canvas-host').getAttribute('data-workshop-preview'));
}
async function download(click){
 const [file]=await Promise.all([page.waitForEvent('download'),click()]);
 return readFile(await file.path());
}
async function save(){return (await decodeProjectDocument((await download(()=>page.locator('#save').click())).toString())).document;}
async function load(project){
 await page.locator('#file').setInputFiles({name:'ratchet.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(project))});
 await page.locator('#project-preview-open').click();await page.waitForFunction(()=>!document.getElementById('project-load-preview').open);
}
async function closeBy(name){await action(name).click();await dialog.waitFor({state:'hidden'});}
async function exportParts(){
 await page.locator('#export').click();await page.locator('#export-format').selectOption('stl');
 const bytes=await download(()=>page.locator('#export-confirm').click()),stl=binaryStlReport(bytes);
 assert.ok(stl.triangles>100&&stl.volume>100);
 for(const name of ['boundary','nonmanifold','orientation','degenerate'])assert.equal(stl[name],0,name);
 const mesh=new STLLoader().parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
 try{
  const vertices=Array.from(mesh.attributes.position.array),triangles=Array.from({length:vertices.length/3},(_,i)=>i);
  const inspection=inspectStlMesh({vertices,triangles},{includeComponents:true});
  assert.ok(inspection.ok);assert.equal(inspection.components.length,2,'two independent printable parts');
 }finally{mesh.dispose();}
 return stl.triangles;
}
try{
 await page.addInitScript(()=>{delete window.showSaveFilePicker;});
 if(remote)await page.route('https://**',route=>['GET','HEAD'].includes(route.request().method())&&new URL(route.request().url()).origin===new URL(url).origin?route.continue():route.abort());
 await page.goto(url);
 await page.locator('[data-task-mode=assembly]').click();
 await page.locator('[data-task-command=ratchet-tool]').click();
 const first=await ready();assert.equal(first.direction,'cw');assert.equal(first.pawlSide,'inside');assert.equal(first.preload,.6);
 assert.equal(first.capSide,'none');assert.equal(first.postSide,'none');
 assert.ok(await key('capThickness').isHidden()&&await key('postDiameter').isHidden());
 assert.match(await dialog.locator('[data-role=ratchet-help]').textContent(),/たわんだ形/);
 await key('direction').selectOption('ccw');assert.equal((await ready()).direction,'ccw');
 await key('capSide').selectOption('teeth');await key('postSide').selectOption('pawl');
 await key('postDiameter').fill('41');await dialog.locator('[data-role=error]').getByText(/外枠の外径/).waitFor();
 assert.ok(await action('apply').isDisabled());await key('postDiameter').fill('3.2');
 const opposite=await ready();assert.equal(opposite.capSide,'teeth');assert.equal(opposite.postSide,'pawl');
 await closeBy('cancel');
 await page.locator('[data-task-mode=all]').click();await page.locator('#advanced-tools').click();
 await page.locator('#cad-command').selectOption('ratchet');
 await ready();await key('pawlSide').selectOption('outside');
 assert.equal((await ready()).pawlSide,'outside');assert.ok(await key('preload').isHidden());await closeBy('apply');
 const legacy=await save(),old=legacy.features[0];
 for(const key of ['pawlSide','capSide','postSide']){delete old.spec[key];delete old.analysis.ratchet[key];}
 old.bodyNames[old.id]='操作ノブ';
 await load(legacy);
 await page.locator('[data-history-feature="'+old.id+'"] .row-label').click();
 assert.equal((await ready()).pawlSide,'outside');assert.ok(await key('preload').isHidden());
 assert.equal(await key('capSide').inputValue(),'none');assert.equal(await key('postSide').inputValue(),'none');
 assert.match(await key('capSide').locator('[value=pawl]').textContent(),/外枠・底面/);
 await key('pawlSide').selectOption('inside');await key('mode').selectOption('detent');
 assert.ok(await key('direction').isHidden());assert.equal((await ready()).direction,'both');
 await key('preload').fill('1.8');await dialog.locator('[data-role=error]').getByText(/押し付け量/).waitFor();
 assert.ok(await action('apply').isDisabled());
 await key('preload').fill('0.85');assert.equal((await ready()).preload,.85);
 await key('teeth').fill('60');
 await dialog.locator('[data-role=error]').getByText(/歯が詰まり/).waitFor();
 assert.ok(await action('apply').isDisabled());
 await key('teeth').fill('20');await key('capSide').selectOption('pawl');await key('postSide').selectOption('pawl');
 await key('capThickness').fill('1.8');await key('postDiameter').fill('3.2');await key('postLength').fill('12.4');
 await key('layout').selectOption('print');
 const info=await ready();assert.equal(info.pitchDegrees,18);assert.equal(info.layout,'print');
 assert.match(await dialog.locator('[data-role=ratchet-help]').textContent(),/自由な形/);
 await closeBy('apply');
 const saved=await save(),f=saved.features.at(-1);
 assert.equal(saved.features.length,1);assert.equal(f.spec.mode,'detent');
 assert.deepEqual(f.outputs.map(o=>o.id),[f.id,f.id+'-frame']);
 assert.equal(f.id,old.id);assert.equal(f.spec.pawlSide,'inside');assert.equal(f.spec.preload,.85);
 assert.deepEqual([f.spec.capSide,f.spec.postSide,f.spec.capThickness,f.spec.postDiameter,f.spec.postLength],['pawl','pawl',1.8,3.2,12.4]);
 assert.deepEqual(Object.values(f.bodyNames),['操作ノブ','内歯リング（支軸付き）']);
 assert.ok(f.outputs.every(o=>o.brep&&o.shapeMetrics.solids===1));
 const hubTriangles=await exportParts();
 await load(saved);
 await page.locator('[data-history-feature="'+f.id+'"] .row-label').click();await ready();
 assert.equal(await key('teeth').inputValue(),'20');assert.equal(await key('layout').inputValue(),'print');
 assert.equal(await key('preload').inputValue(),'0.85');assert.equal(await key('pawlSide').inputValue(),'inside');
 assert.equal(await key('postLength').inputValue(),'12.4');assert.equal(await key('capThickness').inputValue(),'1.8');
 await key('mode').selectOption('ratchet');await key('direction').selectOption('ccw');await key('postSide').selectOption('teeth');
 const edited=await ready();assert.equal(edited.capSide,'pawl');assert.equal(edited.postSide,'teeth');await closeBy('apply');
 assert.equal((await save()).features[0].spec.direction,'ccw');
 await page.locator('#undo').click();assert.equal((await save()).features[0].spec.mode,'detent');
 await page.locator('#redo').click();assert.equal((await save()).features[0].spec.direction,'ccw');
 const frameTriangles=await exportParts();
 assert.deepEqual(errors,[]);
 console.log('PASS browser: old files, both rotations, independent cap and post choices, dimensions, save/reopen, undo/redo and two-shell STL from both post sides ('+hubTriangles+' / '+frameTriangles+' triangles)');
}finally{await browser.close();if(!remote)await new Promise(ok=>server.close(ok));}
