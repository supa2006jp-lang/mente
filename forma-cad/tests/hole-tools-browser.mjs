import {chromium} from 'playwright';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {defaults} from '../src/geometry.js';

const remote=process.argv[2];
const root=path.resolve('dist'),out='.sites-runtime/hole-tools/live'+(remote?'-pages':'');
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

// Release the geometry worker, GPU buffers and document between scenarios.
async function verify(scenario){
 const browser=await chromium.launch({channel:'msedge',headless:true,args:[
  '--renderer-process-limit=1','--disable-gpu-compositing','--disable-gpu-rasterization',
  '--disable-accelerated-2d-canvas','--num-raster-threads=1','--disable-extensions','--disable-background-networking',
  '--js-flags=--max-old-space-size=192 --optimize-for-size --max-semi-space-size=4 --liftoff-only','--use-angle=swiftshader','--enable-unsafe-swiftshader',
 ]});
 const page=await browser.newPage({viewport:{width:1360,height:860},deviceScaleFactor:.75});
 page.setDefaultTimeout(25000);
 const errors=[],q=selector=>page.locator(selector);
 page.on('pageerror',e=>{errors.push(e.message);console.log('page',e.message);});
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
   await q('#file').setInputFiles({name:'hole-tools-test.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(sample))});
  await q('#project-preview-open').click();await q('#project-load-preview').waitFor({state:'hidden'});
  await q('#fit').click();
  await page.waitForTimeout(450);
 };
 const openHole=async point=>{
  await tool('cut-tool');
  await q('#hole-panel').waitFor();
  assert.ok(await q('#hole-multi').isEnabled());
  await page.mouse.click(...await screen(point));
  await q('#hole-position').filter({hasText:'中心：'}).waitFor();
 };
 const applyHole=async()=>{
  assert.equal(await q('#hole-error').textContent(),'');
  await q('#hole-apply').click();
  await page.waitForFunction(()=>document.getElementById('hole-panel').hidden||!!document.getElementById('hole-error').textContent,null,{timeout:90000});
  assert.equal(await q('#hole-error').textContent(),'');
 };
 try{
  await page.addInitScript(()=>window.showSaveFilePicker=undefined);
  if(remote)await page.route('https://**',route=>['GET','HEAD'].includes(route.request().method())&&new URL(route.request().url()).origin===new URL(remote).origin?route.continue():route.abort());
  await page.goto(remote||'http://127.0.0.1:'+server.address().port+'/');
  await q('#forma-manual-style').waitFor({state:'attached',timeout:70000});

  const box={...defaults,id:'b',name:'試験板',kind:'extrusion',width:60,height:40,depth:10};
  const h=id=>q('#hole-'+id), sample=(...features)=>({format:'forma-cad',version:1,features});
  const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-4,x+' != '+y);
  const details=async(id,open=true)=>{
   const block=h(id);
   if(await block.evaluate(d=>d.open)!==open)await block.locator('summary').click();
   await page.waitForTimeout(100);
  };

  const drag=async(a,b)=>{
   await page.mouse.move(...await screen(a));await page.mouse.down();
   await page.mouse.move(...await screen(b),{steps:5});await page.mouse.up();
  };
  const box2={...box,id:'lower',name:'受け板',depth:8,z:-8};
  const toolbar=async()=>{await tool('cut-tool');await h('panel').waitFor();};
  const edit=async p=>{
   await toolbar();
   await h('pick-existing').click();
   await page.mouse.click(...await screen(p));
   await h('position').filter({hasText:'中心：'}).waitFor({timeout:7000});
  };
  const capture=async name=>{await page.waitForTimeout(200);await page.screenshot({path:out+'/'+name+'.png'});};
  if(scenario==='floor'){
   await loadPlate(sample(box));await openHole([0,0,10]);
   await h('diameter').fill('4');
   await h('through').uncheck();await h('by-floor').check();await h('floor').fill('2');
   await h('section-toggle').click();
   await h('section').waitFor();
   assert.match(await h('section').innerText(),/底厚 約 2/);
   assert.ok(!await h('depth').isVisible());
   await q('#snap-enabled').check();
   await drag([0,0,10],[-13,8,10]);assert.match(await h('position').innerText(),/-10, 10, 10/);
   await q('#snap-enabled').uncheck();await drag([-10,10,10],[-7,8,10]);
   assert.match(await h('position').innerText(),/-[67]\.?\d*, [78]\.?\d*, 10/);
   await q('#snap-enabled').check();await drag([-7,8,10],[-11,9,10]);
   await details('chamfer-tools');await h('chamfer-mode').selectOption('entry');
   await h('entry-c').fill('0.5');await capture('floor-drag');
   const footer=await h('apply').boundingBox(),panel=await h('panel').boundingBox();
   assert.ok(footer.y+footer.height<=panel.y+panel.height+1,'apply button fits the panel');
   await h('floor').fill('11');assert.ok(await h('apply').isDisabled());
   await h('floor').fill('2');await applyHole();
   const blind=await save(),fb=blind.features[1];
   near(fb.holeFloor,2);near(fb.holeChamfer.entry,.5);near(fb.x,-10);near(fb.y,10);near(fb.depth,-8);
   console.log('PASS centre drag, grid on/off, floor thickness, section and entry chamfer');

   await loadPlate(blind);await edit([-10,10,10]);
   assert.ok(await h('by-floor').isChecked());
   await h('through').check();await h('chamfer-mode').selectOption('exit');
   await h('exit-c').fill('0.4');await h('countersink').check();
   await h('countersink-size').selectOption('M3');
   await h('section-toggle').click();await capture('countersink-edit');await applyHole();
   const changed=await save();
   assert.equal(changed.features.length,2);assert.equal(changed.features[1].id,fb.id);
   const counter=changed.features[1];assert.ok(counter.countersink);near(counter.holeChamfer.exit,.4);near(counter.holeChamfer.at,10);
   await tool('undo');await page.waitForTimeout(150);
   assert.ok((await save()).features[1].holeFloor);
   console.log('PASS click saved bore, convert to smaller countersunk bore, exit chamfer, undo');
  }

  if(scenario==='batch'){
   await loadPlate(sample(box));await openHole([0,0,10]);await h('countersink').uncheck();
   await h('through').check();await h('diameter').fill('6');
   await h('edge-toggle').click();await h('position-u').fill('10');await h('position-v').fill('10');
   await h('corners').click();await applyHole();
   const four=await save();
   await loadPlate(four);await edit([-20,10,10]);
   await h('diameter').fill('4.5');await h('edit-group').check();
   assert.equal(await h('count').textContent(),'4点');near(Number(await h('diameter').inputValue()),4.5);
   await details('chamfer-tools');
   await h('chamfer-mode').selectOption('both');await h('entry-c').fill('0.6');await h('exit-c').fill('0.3');
   await capture('batch-edit');await applyHole();
   const resized=await save();
   assert.equal(resized.features.length,5);
   assert.deepEqual(four.features.map(f=>f.id),resized.features.map(f=>f.id));
   for(const f of resized.features.slice(1)){near(f.diameter,4.5);near(f.holeChamfer.entry,.6);near(f.holeChamfer.exit,.3);}
   await edit([-20,10,10]);await h('diameter').fill('3');await applyHole();
   assert.deepEqual((await save()).features.slice(1).map(f=>f.diameter),[3,4.5,4.5,4.5]);
   console.log('PASS four-hole group edit, both chamfers, individual update and replay');
  }

  if(scenario==='mate'){
   await loadPlate(sample(box,box2));await openHole([0,0,10]);
   await h('cap-bolt').check();await h('cap-bolt-size').selectOption('M3');
   await details('fastener-tools');await h('partner').check();
   await h('mate-kind').selectOption('nut');await h('nut-angle').fill('15');
   await h('section-toggle').click();
   assert.match(await h('bolt-result').textContent(),/六角ナット 厚さ 2.4 mm/);
   assert.match(await h('fastener-summary').textContent(),/六角ナット/);
   assert.ok(await h('choose-length').isChecked());await h('stock').fill('8,10,12,15,18');
   assert.equal(await h('length-choices').locator('button[data-length="15"]').count(),1);
   await h('length-choices').locator('button[data-length="15"]').click();
   await h('check-tool').check();
   assert.match(await h('tool-result').innerText(),/障害物なし/);
   await capture('nut-tool');await applyHole();
   const nut=await save();assert.equal(nut.features.length,4);near(nut.features[3].holeNut.angle,15);near(nut.features[3].z,-8);
   await loadPlate(nut);await edit([0,0,10]);
   assert.equal(await h('mate-kind').inputValue(),'nut');assert.ok(await h('check-tool').isChecked());
   await h('mate-kind').selectOption('insert');
   await h('mate-length').fill('5');await h('mate-fit').fill('0.3');
   await h('section-toggle').click();await capture('insert-mate');await applyHole();
   const insert=await save();
   assert.equal(insert.features.length,4);near(insert.features[3].diameter,4.3);near(insert.features[3].depth,-5.5);
   await edit([0,0,10]);await h('mate-kind').selectOption('pass');await applyHole();
   const pass=await save();assert.equal(pass.features.length,4);near(pass.features[3].depth,-8.01);
   await edit([0,0,10]);await h('mate-kind').selectOption('thread');
   await h('thread-depth').fill('4');await h('bolt-length').fill('10');await applyHole();
   const threaded=await save();assert.equal(threaded.features.length,5);assert.equal(threaded.features[4].spec.type,'thread');
   await edit([0,0,10]);await h('mate-kind').selectOption('nut');await applyHole();
   assert.equal((await save()).features.length,4);
   console.log('PASS four mate styles, automatic length selection, tool clearance, reversible mate replacement');
  }

  if(scenario==='profiles'){
   await loadPlate(sample(box));await openHole([0,0,10]);await details('printer-tools');
   await h('compensate').check();assert.ok(!await h('allow-seat').isVisible());
   await h('cap-bolt').check();await h('cap-bolt-size').selectOption('M3');
   await h('allow-shaft').fill('0.24');await h('allow-seat').fill('0.12');
   assert.match(await h('allow-result').textContent(),/3\.64.*6\.62/);
   assert.match(await h('profile-label').textContent(),/縦穴/);
   await h('build-up').selectOption('Y');assert.match(await h('profile-label').textContent(),/横穴/);
   assert.ok(!await h('compensate').isChecked());await h('compensate').check();
   await h('allow-shaft').fill('0.36');await h('build-up').selectOption('Z');
   near(Number(await h('allow-shaft').inputValue()),.24);await h('build-up').selectOption('X');
   near(Number(await h('allow-shaft').inputValue()),.36);await capture('profiles');
   await h('cancel').click();await page.reload();await q('#forma-manual-style').waitFor({state:'attached',timeout:70000});
   await loadPlate(sample(box));await openHole([0,0,10]);await details('printer-tools');
   near(Number(await h('allow-shaft').inputValue()),.24);
   await h('cap-bolt').check();near(Number(await h('allow-seat').inputValue()),.12);
   await h('build-up').selectOption('Y');near(Number(await h('allow-shaft').inputValue()),.36);
   console.log('PASS remembered vertical and horizontal print offsets');
  }
  assert.deepEqual(errors,[]);
 }catch(e){
  console.log('Errors',errors.slice(0,4));
  console.error(e);
  await page.screenshot({path:out+'/failure-'+scenario+'.png',timeout:4000}).catch(()=>{});
  throw e;
 }finally{await browser.close();}
}
try{
 for(const scenario of ['floor','batch','mate','profiles'])await verify(scenario);
}finally{if(!remote)await new Promise(r=>server.close(r));}
