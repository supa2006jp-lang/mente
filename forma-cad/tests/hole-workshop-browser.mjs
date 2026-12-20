import {chromium} from 'playwright';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {defaults} from '../src/geometry.js';

const remote=process.argv[2];
const root=path.resolve('dist'),out='.sites-runtime/hole-workshop/live'+(remote?'-pages':'');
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

const browser=await chromium.launch({channel:'msedge',headless:true,args:[
 '--renderer-process-limit=1','--disable-extensions','--disable-background-networking',
 '--js-flags=--max-old-space-size=256','--use-angle=swiftshader','--enable-unsafe-swiftshader',
]});
const page=await browser.newPage({viewport:{width:1440,height:920}});
page.setDefaultTimeout(25000);
const errors=[],q=selector=>page.locator(selector);
page.on('pageerror',e=>errors.push(e.message));
page.on('dialog',d=>d.accept(d.defaultValue()));
const shot=(name,element='#forma-manual')=>q(element).screenshot({path:out+'/'+name+'.png'});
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
  await q('#file').setInputFiles({name:'hole-workshop-test.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(sample))});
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
 const edit=async f=>{
  await q('[data-history-feature="'+f.id+'"] .row-label').first().click();
  await h('edit-options').waitFor();
 };
 const commitEdit=async()=>{
  await q('#apply').click();
  await h('edit-options').waitFor({state:'hidden',timeout:60000});
 };
 const validatePage=async()=>assert.deepEqual(errors,[]);
 await loadPlate(sample(box));
 await openHole([0,0,10]);
 await h('diameter').fill('4');
 await h('through').check();
 await h('edge-toggle').click();
 await h('position-u').fill('10');
 await h('position-v').fill('8');
 assert.match(await h('position').textContent(),/-20, 12, 10/);
 await h('position-u').fill('63');
 assert.ok(await h('apply').isDisabled());
 await h('position-u').fill('10');
 await h('corners').click();
 assert.equal(await h('count').textContent(),'4点');
 assert.equal(await h('point-list').locator('[data-hole-point]').count(),4);
 assert.match(await h('wall-report').textContent(),/端 6/);
 await shot('corners','#hole-panel');
 await page.screenshot({path:out+'/four.png'});
 await h('point-list').locator('[data-hole-point="1"]').click();
 await h('position-v').fill('1');
 assert.equal(await h('wall-report').getAttribute('data-warn'),'true');
 assert.match(await h('alert').innerText(),/端/);
 await shot('warning','#hole-panel');
 await h('position-v').fill('8');
 await applyHole();
 const drilled=await save();
 assert.equal(drilled.features.length,5);
 assert.deepEqual(drilled.features.slice(1).map(f=>[f.x,f.y]).sort(),[[-20,-12],[-20,12],[20,-12],[20,12]].sort());
 await tool('undo');await page.waitForTimeout(200);
 assert.equal((await save()).features.length,1);
 await tool('redo');await page.waitForTimeout(200);
 assert.equal((await save()).features.length,5);
 console.log('PASS edge offsets, 4 corners, wall warning, batch undo/redo');
 await validatePage();
 await loadPlate(sample(box));
 await openHole([-10,0,10]);
 await h('multi').check();
 await page.mouse.click(...await screen([5,0,10]));
 assert.equal(await h('count').textContent(),'2点');
 await h('point-list').locator('button[aria-label="2点目を削除"]').click();
 assert.equal(await h('count').textContent(),'1点');
 await h('cap-bolt').check();
 await h('cap-bolt-size').selectOption('M3');
 await details('shape-tools');
 await h('shape').selectOption('slot');
 await h('slot-travel').fill('11');
 await h('slot-angle').fill('35');
 assert.ok(await h('partner').isDisabled());
 await details('printer-tools');
 await h('compensate').check();
 await h('allow-shaft').fill('0.2');
 await h('allow-seat').fill('0.1');
 assert.match(await h('allow-result').textContent(),/3\.6.*6\.6/);
 await shot('slot','#hole-panel');
 await applyHole();
 const slots=await save(),slot=slots.features.at(-1);
 assert.deepEqual(slot.holeSlot,{travel:11,angle:35});
 near(slot.diameter,3.6);near(slot.counterboreDiameter,6.6);
 assert.ok(slot.cadResult.outputs.length);
 await loadPlate(slots);await edit(slot);
 assert.equal(await h('edit-slot-angle').inputValue(),'35');
 await h('edit-slot-angle').fill('60');
 await commitEdit();
 const updated=(await save()).features.at(-1);
 near(updated.holeSlot.angle,60);near(updated.diameter,3.6);near(updated.counterboreDiameter,6.6);
 console.log('PASS multiple picks, deletion, slot, allowances and history edit');
 await validatePage();
 await page.reload();await q('#forma-manual-style').waitFor({state:'attached',timeout:70000});
 await loadPlate(sample(box));await openHole([0,0,10]);
 await details('printer-tools');
 assert.ok(await h('compensate').isChecked());
 near(Number(await h('allow-shaft').inputValue()),.2);
 near(Number(await h('allow-seat').inputValue()),.1);
 await h('compensate').uncheck();
 await details('printer-tools',false);await details('shape-tools');
 await h('shape').selectOption('insert');
 await h('insert-outer').fill('5');
 await h('insert-length').fill('5.5');
 await h('insert-fit').fill('0.4');
 await h('insert-extra').fill('0.6');
 assert.match(await h('shape-result').textContent(),/4\.6.*6\.1/);
 assert.ok(!await h('through').isVisible());
 await shot('insert','#hole-panel');
 await applyHole();
 const insert=(await save()).features.at(-1);
 near(insert.diameter,4.6);near(insert.depth,-6.1);assert.ok(insert.holeInsert&&!insert.throughAll);
 console.log('PASS remembered allowance, insert dimensions, blind hole');
 await validatePage();

 await loadPlate(sample(box));await openHole([0,0,10]);
 await h('cap-bolt').check();await h('cap-bolt-size').selectOption('M3');await h('through').check();
 await details('printer-tools');await h('print-mode').selectOption('bridge');
 assert.equal(await h('print-up').inputValue(),'-Z');
 await h('print-up').selectOption('Z');
 assert.ok(await h('apply').isDisabled());
 await h('print-up').selectOption('-Z');await h('layer').fill('0.24');
 await shot('bridge','#hole-panel');await applyHole();
 const bridges=await save();
 assert.deepEqual(bridges.features.at(-1).holePrint,{type:'bridge',up:'-Z',layer:.24});
 await loadPlate(sample(box));await openHole([0,0,10]);await h('cap-bolt').uncheck();
 await h('diameter').fill('5');await h('through').check();await details('printer-tools');
 await h('print-mode').selectOption('tear');await h('print-up').selectOption('Y');
 await shot('tear','#hole-panel');await applyHole();
 assert.deepEqual((await save()).features.at(-1).holePrint,{type:'tear',up:'Y'});
 console.log('PASS two-layer bridge, wrong orientation guard, horizontal teardrop');
 await validatePage();
 const lower={...box,id:'lower',name:'相手板',z:-8,depth:8};
 await loadPlate(sample(box,lower));await openHole([0,0,10]);
 await h('cap-bolt').check();await h('cap-bolt-size').selectOption('M3');
 await details('fastener-tools');await h('partner').check();
 assert.ok(await h('bolt-preview').isChecked());assert.ok(await h('through').isChecked());
 await h('thread-depth').fill('14');
 assert.ok(await h('apply').isDisabled());
 await h('thread-depth').fill('4');await h('thread-clearance').fill('0.06');
 await h('bolt-length').fill('6');
 assert.match(await h('bolt-result').textContent(),/届きません/);
 assert.match(await h('alert').textContent(),/届きません/);
 await h('bolt-length').fill('10');
 assert.match(await h('bolt-result').textContent(),/相手板/);
 assert.match(await h('bolt-result').textContent(),/掛かり 3\.3/);
 await h('partner-body').selectOption('lower');
 await h('bolt-result').scrollIntoViewIfNeeded();await h('panel').evaluate(p=>p.scrollTop=p.scrollHeight);
 await shot('mate','#hole-panel');await page.screenshot({path:out+'/pair.png'});
 await applyHole();const parts=await save();
 assert.equal(parts.features.length,5);assert.ok(parts.features[2].throughAll);
 assert.equal(parts.features[3].target,'lower');near(parts.features[3].diameter,3);
 assert.equal(parts.features[4].spec.type,'thread');near(parts.features[4].spec.pitch,.5);
 near(parts.features[4].spec.threadCylinderOffset,-.06);
 await tool('undo');await page.waitForTimeout(200);
 assert.equal((await save()).features.length,2);
 await loadPlate(parts);assert.equal((await save()).features.length,5);
 console.log('PASS threaded mate, bolt preview, no bolt solid, undo and reload');
 assert.deepEqual(errors,[]);
 }catch(e){console.log('Errors',errors.slice(0,4));console.error(e);await page.screenshot({path:out+'/failure.png'});throw e}
 finally{await browser.close();if(!remote)await new Promise(r=>server.close(r));}
