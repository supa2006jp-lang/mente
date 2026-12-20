import {chromium} from 'playwright';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {defaults} from '../src/geometry.js';

const remote=process.argv[2];
const root=path.resolve('dist'),out='.sites-runtime/cap-bolt-holes/live'+(remote?'-pages':'');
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
  await q('#file').setInputFiles({name:'cap-bolt-test.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(sample))});
 await q('#project-preview-open').click();await q('#project-load-preview').waitFor({state:'hidden'});
 await q('#fit').click();
 await page.waitForTimeout(450);
};
const openHole=async point=>{
 await tool('cut-tool');
 await q('#hole-panel').waitFor();
 await page.mouse.click(...await screen(point));
 await q('#hole-position').filter({hasText:'中心：'}).waitFor();
};
const applyHole=async()=>{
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
 await loadPlate({format:'forma-cad',version:1,features:[box]});
 await openHole([0,0,10]);
 const cap=q('#hole-cap-bolt'),size=q('#hole-cap-bolt-size'),shaft=q('#hole-diameter');
 const dia=q('#hole-cap-bolt-diameter'),depth=q('#hole-cap-bolt-depth'),apply=q('#hole-apply');
 const error=q('#hole-error'),through=q('#hole-through');
 assert.ok(await cap.isVisible()&&!(await cap.isChecked()));
 assert.ok(!await q('#hole-counterbore').isVisible());
 await q('#hole-panel .guide-switch [data-manual]').click();
 await q('#forma-manual').waitFor();
 assert.match(await q('#forma-manual').innerText(),/キャップボルト穴/);
 await shot('manual');
 await q('[data-manual-close]').click();
 await shaft.fill('4');
 await cap.check();
 assert.equal(await size.inputValue(),'M3');
 assert.equal(await shaft.inputValue(),'3.4');
 assert.equal(await dia.inputValue(),'6.5');
 assert.equal(await depth.inputValue(),'3.3');
 assert.match(await q('#hole-cap-bolt-result').textContent(),/0\.3 mm/);
 await size.selectOption('M6');
 assert.equal(await shaft.inputValue(),'6.6');
 await q('#hole-countersink').check();
 assert.equal(await cap.isChecked(),false);
 assert.equal(await shaft.inputValue(),'3.4');
 await cap.check();
 assert.equal(await q('#hole-countersink').isChecked(),false);
 assert.equal(await shaft.inputValue(),'6.6');
 await cap.uncheck();assert.equal(await shaft.inputValue(),'4');
 await cap.check();
 await through.check();
 assert.ok(!await q('#hole-depth').isVisible());
 assert.match(await shaft.locator('..').textContent(),/軸穴の直径/);
 await size.selectOption('M10');
 assert.match(await error.textContent(),/裏面/);assert.ok(await apply.isDisabled());
 await size.selectOption('M3');
 assert.ok(await apply.isEnabled());
 await shot('m3','#hole-panel');
 await page.screenshot({path:out+'/preview.png'});
 await applyHole();
 const data=await save(),f=data.features.at(-1);
 assert.equal(f.capBolt,true);assert.equal(f.counterbore,true);assert.equal(f.throughAll,true);
 assert.equal(f.countersink,undefined);
 assert.equal(f.counterboreDiameter,6.5);assert.equal(f.counterboreDepth,3.3);
 assert.equal(f.diameter,3.4);assert.match(f.name,/キャップボルト穴 M3/);
 assert.ok(f.cadResult.outputs.length);
 console.log('PASS M3, presets, switching, thin plate checks, through, save',f.name);
 await loadPlate(data);
 await q('[data-history-feature="'+f.id+'"] .row-label').first().click();
 await q('#hole-edit-options').waitFor();
 assert.equal(await q('#hole-edit-cap-bolt-size').inputValue(),'M3');
 assert.equal(await q('#hole-edit-counterbore').isChecked(),false);
 await q('#hole-edit-cap-bolt-size').selectOption('M4');
 assert.equal(await q('#diameter').inputValue(),'4.5');
 assert.equal(await q('#hole-edit-cap-bolt-diameter').inputValue(),'8');
 assert.equal(await q('#hole-edit-cap-bolt-depth').inputValue(),'4.4');
 await shot('edit','#hole-edit-options');
 await q('#apply').click();
 await q('#hole-edit-options').waitFor({state:'hidden',timeout:60000});
 const edited=(await save()).features.at(-1);
 assert.equal(edited.counterboreDiameter,8);assert.equal(edited.counterboreDepth,4.4);
 assert.equal(edited.diameter,4.5);assert.match(edited.name,/M4/);
 assert.ok(edited.capBolt&&edited.counterbore&&edited.throughAll&&edited.cadResult.outputs.length);
 console.log('PASS history reopen, resize, re-save',edited.name);
 await openHole([16,0,10]);
 await cap.check();
 await size.selectOption('M5');
 await through.uncheck();await q('#hole-depth').fill('5');
 assert.ok(await apply.isDisabled());assert.match(await error.textContent(),/座ぐり深さ/);
 await q('#hole-depth').fill('8');
 await dia.fill('5');assert.match(await error.textContent(),/座ぐり径/);
 await dia.fill('9.7');await depth.fill('5.7');
 assert.equal(await size.inputValue(),'');assert.ok(await apply.isEnabled());
 await applyHole();
 const custom=await save(),blind=custom.features.at(-1);
 assert.equal(blind.counterboreDiameter,9.7);assert.equal(blind.counterboreDepth,5.7);
 assert.equal(blind.diameter,5.5);assert.equal(blind.depth,-8);assert.ok(!blind.throughAll);
 assert.ok(blind.capBolt&&!blind.countersink);assert.doesNotMatch(blind.name,/M5/);
 await loadPlate(custom);
 await q('[data-history-feature="'+blind.id+'"] .row-label').first().click();
 await q('#hole-edit-options').waitFor();
 assert.equal(await q('#hole-edit-cap-bolt-size').inputValue(),'');
 assert.equal(await q('#hole-edit-cap-bolt-diameter').inputValue(),'9.7');
 assert.equal(await q('#hole-edit-cap-bolt-depth').inputValue(),'5.7');
 await q('#hole-edit-counterbore').check();
 assert.equal(await q('#hole-edit-cap-bolt').isChecked(),false);
 assert.ok(!await q('#hole-edit-cap-bolt-size').isVisible());
 console.log('PASS custom blind hole, dimensions, manual and seat exclusivity');
 assert.deepEqual(errors,[]);
 }catch(e){console.log('Errors',errors.slice(0,4));console.error(e);await page.screenshot({path:out+'/failure.png'});throw e}
 finally{await browser.close();if(!remote)await new Promise(r=>server.close(r));}
