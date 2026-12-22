import {chromium} from 'playwright';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {defaults} from '../src/geometry.js';

const remote=process.argv.slice(2).find(a=>/^https?:/.test(a));
const root=path.resolve(process.argv.find(a=>a.startsWith('--dist='))?.slice(7)||'dist'),out='.sites-runtime/pipe-thread/live'+(remote?'-pages':'');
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

async function verify(scenario){
 const browser=await chromium.launch({channel:'chrome',headless:true,args:[
  '--renderer-process-limit=1','--disable-gpu-compositing','--disable-gpu-rasterization',
  '--disable-accelerated-2d-canvas','--num-raster-threads=1','--disable-extensions','--disable-background-networking',
  '--js-flags=--max-old-space-size=512 --optimize-for-size --max-semi-space-size=4 --liftoff-only','--use-angle=d3d11','--enable-webgl','--in-process-gpu',
 ]});
 const page=await browser.newPage({viewport:{width:1500,height:1020},deviceScaleFactor:1});
 page.setDefaultTimeout(25000);
 const errors=[],q=selector=>page.locator(selector);
 page.on('pageerror',e=>{errors.push(e.message);console.log('page',e.stack);});
 page.on('dialog',d=>d.accept(d.defaultValue()));
 const tool=id=>q('#'+id).evaluate(b=>b.click());
 async function screen(point){
  const host=q('#canvas-host'),canvas=q('#canvas-host canvas').first();
  const r=await canvas.boundingBox(),pose=JSON.parse(await host.getAttribute('data-camera-state'));
  const clip=JSON.parse(await host.getAttribute('data-camera-clip')),halfWidth=100*r.width/r.height;
  const c=new THREE.OrthographicCamera(-halfWidth,halfWidth,100,-100,...clip);
  c.position.fromArray(pose);c.quaternion.fromArray(pose,3);c.zoom=pose[7];
  c.updateProjectionMatrix();c.updateMatrixWorld(true);
  const p=new THREE.Vector3(...point).project(c);
  return [r.x+(p.x+1)*r.width/2,r.y+(1-p.y)*r.height/2];
 }

 const save=async()=>{
  const download=page.waitForEvent('download');
  await q('#save').click();
  return JSON.parse(await fs.readFile(await (await download).path(),'utf8'));
 };
 const loadPlate=async sample=>{
   await q('#file').setInputFiles({name:'solid-actions-test.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(sample))});
  await q('#project-preview-open').click({timeout:95000});await q('#project-load-preview').waitFor({state:'hidden'});
  await q('#fit').click();
  await page.waitForTimeout(450);
 };
 try{
  await page.addInitScript(()=>window.showSaveFilePicker=undefined);
  if(remote)await page.route('https://**',route=>['GET','HEAD'].includes(route.request().method())&&new URL(route.request().url()).origin===new URL(remote).origin?route.continue():route.abort());
  await page.goto(remote||'http://127.0.0.1:'+server.address().port+'/');
  await q('#forma-manual-style').waitFor({state:'attached',timeout:70000});
  const capture=async name=>page.screenshot({path:out+'/'+name+'.png'});
  const action=id=>q('#solid-actions [data-command="'+id+'"]:visible').first();
  const apply=async()=>{
   await q('#cad-apply').click();
   await page.waitForFunction(()=>!document.getElementById('tools-dialog').open||
    (!document.getElementById('cad-apply').disabled&&document.getElementById('cad-error').textContent),null,{timeout:140000});
   assert.ok(!await q('#tools-dialog').isVisible(),await q('#cad-error').textContent());
  };
  if(scenario==='new'){
   await tool('direct-thread');
   const el=id=>q('#free-screw-'+id);
   await el('type').waitFor();assert.equal(await el('type').inputValue(),'metric60');
   await el('type').selectOption('G55');
   assert.equal(await el('diameter').inputValue(),'20.955');
   assert.equal(await el('diameter').locator('option').count(),24);
   assert.ok(await el('pitch').evaluate(n=>n.readOnly));
   assert.match(await el('pipe-info').innerText(),/14山.*1\.8143.*55°/);
   await el('diameter').selectOption('13.157');
   assert.match(await el('pipe-info').innerText(),/19山/);
   await el('type').selectOption('metric60');assert.equal(await el('diameter').inputValue(),'6');
   assert.equal(await el('pitch').evaluate(n=>n.readOnly),false);
   await el('type').selectOption('G55');assert.equal(await el('diameter').inputValue(),'13.157');
   await el('diameter').selectOption('20.955');
   await el('length').fill('8');
   await el('nut-enabled').check();
   await el('fit').click({timeout:80000});
   await el('type').scrollIntoViewIfNeeded();await capture('create');
   await el('apply').click();
   await el('dialog').waitFor({state:'hidden',timeout:150000});
   await q('#fit').click();await page.waitForTimeout(500);
   const data=await save(),screw=data.features.at(-1);
   assert.equal(screw.spec.profile,'G55');assert.equal(screw.spec.pipeSize,'1/2');
   assert.equal(screw.spec.pitch,25.4/14);assert.match(screw.name,/G 1\/2/);
   assert.equal(screw.outputs.length,2);
   for(const [i,o] of screw.outputs.entries()){
    assert.equal(o.threadSource.spec.designation,'G 1/2');
    assert.equal(o.threadSource.spec.threadInternal,!!i);
    assert.ok(o.triangles.length>100);
   }
   await fs.writeFile(out+'/G1-2.forma.json',JSON.stringify(data));
   await loadPlate(data);
   assert.equal(await q('#body-count').textContent(),'2');
   await capture('pair');
   console.log('PASS G 1/2 screw and nut, exact pitch, settings, save, reload');
  }
  if(scenario==='face'){
   const box={...defaults,id:'b',name:'円柱',kind:'extrusion',profile:'circle',diameter:21,depth:15};
   await loadPlate({format:'forma-cad',version:1,features:[box]});
   await q('[data-view=front]').first().dispatchEvent('keydown',{key:'Enter'});await page.waitForTimeout(600);
   await q('#selection-mode').selectOption('face');await page.mouse.click(...await screen([0,-10.5,11]));
   await q('#solid-actions').getByRole('button',{name:'この側面をねじ化',exact:true}).click();await q('#tools-dialog').waitFor();
   const field=id=>q('#thread-'+id);
   assert.equal(await field('type').inputValue(),'metric60');
   const metric=await field('designation').inputValue();
   await field('type').selectOption('G55');assert.equal(await field('designation').inputValue(),'1/2');
   await field('designation').selectOption('3/4');assert.match(await field('pipe-info').innerText(),/26.441/);
   await field('type').selectOption('metric60');assert.equal(await field('designation').inputValue(),metric);
   await field('type').selectOption('G55');assert.equal(await field('designation').inputValue(),'3/4');
   await field('designation').selectOption('1/2');
   await field('full').uncheck();await field('length').fill('5');await field('offset').fill('1');
   await field('auto-pull').check();await field('pull-distance').fill('-0.12');
   await field('type').scrollIntoViewIfNeeded();await capture('selected');
   await apply();
   const data=await save(),thread=data.features.at(-1);
   await fs.writeFile(out+'/face.forma.json',JSON.stringify(data));
   assert.equal(thread.spec.designation,'G 1/2');assert.equal(thread.spec.diameter,20.955);
   assert.equal(thread.spec.stockDiameter,21);assert.equal(thread.spec.pitch,25.4/14);
   assert.equal(thread.spec.threadCylinderOffset,-.12);
   await loadPlate(data);
   await q('#bodies [data-body-id="b"] .row-label').click();
   if(errors.length)throw Error(errors.join(', '));
   await action('thread-'+thread.id).click();await q('#tools-dialog').waitFor();
   assert.equal(await field('type').inputValue(),'G55');assert.equal(await field('designation').inputValue(),'1/2');
   assert.equal(await field('length').inputValue(),'5');assert.equal(await field('offset').inputValue(),'1');
   assert.ok(await field('auto-pull').isChecked());
   assert.equal(Number(await field('pull-distance').inputValue()),-.12);
   await field('length').fill('6');await apply();
   const changed=await save();assert.equal(changed.features.at(-1).spec.length,6);
   assert.equal(changed.features.at(-1).spec.pitch,25.4/14);
   assert.equal(changed.features.at(-1).id,thread.id);
   console.log('PASS selected surface, closest G match, partial, pull, save, reload and re-edit');
  }
  if(scenario==='bore'){
   const tube={...defaults,kind:'extrusion',id:'tube',name:'管',profile:'circle',
    mode:'thin',diameter:18.631,side:'outside',wall:4,depth:8};
   await loadPlate({format:'forma-cad',version:1,features:[tube]});
   await q('#selection-mode').selectOption('face');
   await page.mouse.click(...await screen([-6.587,6.587,5]));
   await action('thread-selected-surface').click();await q('#tools-dialog').waitFor();
   const field=id=>q('#thread-'+id);
   await field('type').selectOption('G55');
   assert.match(await field('face').innerText(),/内壁/);
   assert.equal(await field('designation').inputValue(),'1/2');
   await field('fit-note').waitFor();assert.match(await field('pipe-info').innerText(),/18.631/);
   await field('auto-pull').check();await field('pull-distance').fill('-0.15');
   await capture('bore');await apply();
   const data=await save(),last=data.features.at(-1);
   assert.equal(last.spec.pipeSize,'1/2');assert.equal(last.spec.diameter,20.955);
   assert.equal(last.spec.threadCylinderOffset,-.15);
   assert.equal(last.outputs[0].threadSource.spec.threadInternal,true);
   console.log('PASS G bore suggestion from the minor diameter, auto pull and through hole');
  }
  assert.deepEqual(errors,[]);
 }catch(e){
  console.log('Errors',errors.slice(0,4),await page.locator('dialog[open]').allInnerTexts().catch(()=>[]));
  console.error(e);
  await page.screenshot({path:out+'/failure-'+scenario+'.png',timeout:4000}).catch(()=>{});
  throw e;
 }finally{await browser.close();}
}
try{
 const only=process.argv.find(x=>x.startsWith('--only='))?.slice(7);
 const cases=['new','face','bore'];assert.ok(!only||cases.includes(only));
 for(const key of cases)if(!only||only===key)await verify(key);
}finally{if(server.listening)server.close();}
