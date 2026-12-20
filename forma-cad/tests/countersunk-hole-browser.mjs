import {chromium} from 'playwright';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {defaults} from '../src/geometry.js';

const remote=process.argv[2];
const root=path.resolve('dist'),out='.sites-runtime/countersunk-holes/live'+(remote?'-pages':'');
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
  await q('#file').setInputFiles({name:'countersink-test.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(sample))});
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
 assert.equal(await q('#hole-countersink').isChecked(),false);
 assert.equal(await q('#hole-counterbore').isVisible(),false);
 await q('#hole-panel .guide-switch [data-manual]').click();
 await q('#forma-manual').waitFor();
 assert.match(await q('#forma-manual').innerText(),/皿ねじ/);
 await q('[data-manual-close]').click();
 await q('#hole-countersink').check();
 assert.equal(await q('#hole-countersink-size').inputValue(),'M3');
 assert.equal(await q('#hole-diameter').inputValue(),'3.4');
 assert.equal(await q('#hole-countersink-diameter').inputValue(),'6.3');
 assert.match(await q('#hole-countersink-depth').textContent(),/1\.45 mm/);
 await q('#hole-through').check();
 await shot('m3','#hole-panel');
 await page.screenshot({path:out+'/preview.png'});
 assert.equal(await q('#hole-counterbore').isChecked(),false);
 await applyHole();
 const data=await save(),f=data.features.at(-1);
 assert.equal(f.countersink,true);
 assert.equal(f.throughAll,true);
 assert.equal(f.countersinkDiameter,6.3);
 assert.equal(f.diameter,3.4);
 assert.equal(f.countersinkAngle,90);
 console.log('Saved',f.name,f.depth,f.cadResult?.outputs?.length);
 await loadPlate(data);
 const row=q('[data-history-feature="'+f.id+'"] .row-label').first();
 await row.click();
 await q('#hole-edit-options').waitFor({timeout:4500});
 await shot('edit','#hole-edit-options');
 assert.equal(await q('#hole-edit-countersink-size').inputValue(),'M3');
 await q('#hole-edit-countersink-size').selectOption('M4');
 assert.equal(await q('#diameter').inputValue(),'4.5');
 assert.equal(await q('#hole-edit-countersink-diameter').inputValue(),'9.4');

 await q('#apply').click();
 await q('#hole-edit-options').waitFor({state:'hidden',timeout:60000});
 const edited=(await save()).features.at(-1);
 assert.equal(edited.countersinkDiameter,9.4);
 assert.equal(edited.diameter,4.5);
 assert.match(edited.name,/M4/);
 assert.ok(edited.cadResult.outputs.length);
 await openHole([16,0,10]);
 await q('#hole-countersink').check();
 await q('#hole-through').uncheck();
 await q('#hole-depth').fill('1');
 assert.ok(await q('#hole-apply').isDisabled());
 assert.match(await q('#hole-error').textContent(),/皿の深さ/);
 await q('#hole-depth').fill('7');
 await q('#hole-countersink-size').selectOption('M5');
 await q('#hole-countersink-diameter').fill('5');
 assert.match(await q('#hole-error').textContent(),/皿径/);
 await q('#hole-countersink-diameter').fill('10.5');
 await q('#hole-countersink-angle').fill('82');
 assert.equal(await q('#hole-countersink-size').inputValue(),'');
 assert.ok(await q('#hole-apply').isEnabled());
 await applyHole();
 const blind=(await save()).features.at(-1);
 assert.equal(blind.countersinkDiameter,10.5);
 assert.equal(blind.countersinkAngle,82);
 assert.equal(blind.diameter,5.5);
 assert.equal(blind.depth,-7);
 assert.equal(blind.counterbore,undefined);
 console.log('PASS M3, through, saved M4 edit, validation, custom blind Ø10.5 × 82°');

 await openHole([-15,0,10]);
 await q('#hole-panel [data-guide-view=detail]').click();
 await q('#hole-counterbore').check();
 assert.ok(!await q('#hole-countersink').isChecked());
 assert.equal(await q('#hole-countersink-size').isVisible(),false);
 await q('#hole-diameter').fill('4');
 await q('#hole-counterbore-diameter').fill('8');
 await q('#hole-counterbore-depth').fill('2');
 await q('#hole-countersink').check();
 assert.ok(!await q('#hole-counterbore').isChecked());
 await q('#hole-countersink').uncheck();
 assert.equal(await q('#hole-diameter').inputValue(),'4');
 await q('#hole-counterbore').check();
 await applyHole();
 const stepped=(await save()).features.at(-1);
 assert.equal(stepped.counterbore,true);assert.equal(stepped.countersink,undefined);
 await openHole([-15,12,10]);
 await q('#hole-counterbore').uncheck();
 await applyHole();
 const plain=(await save()).features.at(-1);
 assert.equal(plain.counterbore,undefined);assert.equal(plain.countersink,undefined);
 console.log('PASS flat seat and plain hole unchanged after switching modes');
 await loadPlate({format:'forma-cad',version:1,features:[{...box,depth:1}]});
 await openHole([0,0,1]);
 await q('#hole-countersink').check();
 await q('#hole-countersink-size').selectOption('M3');
 assert.match(await q('#hole-error').textContent(),/裏面/);
 assert.ok(await q('#hole-apply').isDisabled());
 await q('#hole-through').check();
 assert.match(await q('#hole-error').textContent(),/裏面/);
 await q('#hole-countersink-size').selectOption('M1.6');
 assert.equal(await q('#hole-error').textContent(),'');
 assert.ok(await q('#hole-apply').isEnabled());
 console.log('PASS one-millimeter plate checks and manual');
 assert.deepEqual(errors,[]);
 }catch(e){console.log('Errors',errors.slice(0,4));console.error(e);await page.screenshot({path:out+'/failure.png'});throw e}
 finally{await browser.close();if(!remote)await new Promise(r=>server.close(r));}
