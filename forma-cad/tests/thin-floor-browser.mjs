import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {defaults} from '../src/geometry.js';

const url=process.env.FORMA_TEST_URL||'http://127.0.0.1:5188/';
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1700,height:1000},acceptDownloads:true});
page.setDefaultTimeout(40000);
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('dialog',d=>d.accept(d.defaultValue()));
const el=id=>page.locator('#'+id),panel=el('extrude-distance'),submit=panel.locator('[type=submit]');
const enable=el('viewport-thin-floor'),amount=el('viewport-thin-floor-depth'),depth=el('viewport-depth');
async function load(features){
 await el('file').setInputFiles({name:'floor.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({format:'forma-cad',version:1,features}))});
 await el('project-preview-open').click();
 await page.waitForFunction(()=>!document.getElementById('project-load-preview').open);
 await el('fit').click();
 await page.locator('[data-view=top]').dispatchEvent('click');
}
async function commit(){
 await submit.click();await panel.waitFor({state:'hidden'});
 const saving=page.waitForEvent('download');await el('save').click();
 return JSON.parse(await fs.readFile(await(await saving).path(),'utf8'));
}
try{
 if(url.startsWith('https:'))await page.route('https://**',r=>['GET','HEAD'].includes(r.request().method())&&new URL(r.request().url()).origin===new URL(url).origin?r.continue():r.abort());
 await page.goto(url);await page.locator('#canvas-host canvas').waitFor();
 console.log('Loaded',await page.locator('script[src*="app.js"]').first().getAttribute('src'));
 const sketch={...defaults,id:'sketch',name:'Sketch',kind:'sketch',profile:'rect',width:40,height:30};
 await load([sketch]);await el('thin-tool').click();
 const canvas=await page.locator('#canvas-host canvas').boundingBox();
 await page.mouse.click(canvas.x+canvas.width/2,canvas.y+canvas.height/2);
 await panel.waitFor();await enable.waitFor({timeout:7000});
 assert.ok(!await enable.isChecked());assert.ok(!await amount.isVisible());
 await depth.fill('20');await enable.check();await amount.fill('3');
 assert.equal(await el('thin-floor-depth').inputValue(),'3');
 assert.ok(await el('thin-floor').isChecked());
 await page.waitForFunction(()=>document.getElementById('viewport-thin-floor-depth').parentElement.parentElement.textContent.includes('17 mm'));
 console.log('Sketch and thickness');
 for(const value of ['','0','20','21']){
  await amount.fill(value);
  await page.waitForFunction(()=>document.querySelector('#extrude-distance [type=submit]').disabled);
 }
 await amount.fill('3');
 let project=await commit(),f=project.features.at(-1);
 assert.equal(f.thinFloor,3);assert.equal(f.mode,'thin');assert.equal(f.profile,'region');assert.ok(f.cadResult.outputs[0].brep);
 assert.equal(project.features[0].thinFloor,undefined);
 console.log('Saved 3 mm',f.cadResult.outputs[0].shapeMetrics?.volume);
 await load(project.features);await page.locator('#features .row-label').last().click();
 await panel.waitFor();await amount.waitFor();assert.equal(await amount.inputValue(),'3');
 await amount.fill('1.25');await depth.fill('-12');
 project=await commit();f=project.features.at(-1);assert.equal(f.thinFloor,1.25);assert.equal(f.depth,-12);
 await page.locator('#features .row-label').last().click();await panel.waitFor();
 await enable.uncheck();assert.ok(!await amount.isVisible());project=await commit();
 assert.equal(project.features.at(-1).thinFloor,undefined);
 await load([{...sketch,id:'line',kind:'extrusion',profile:'line',mode:'thin',depth:8}]);
 await page.locator('#features .row-label').last().click();await panel.waitFor();
 assert.ok(!await enable.isVisible());
 assert.deepEqual(errors,[]);
 console.log('Passed negative depth, reopen, edit, off and open line');
}catch(e){
 console.log(errors,await page.evaluate(()=>['profile','operation','viewport-thin-floor','viewport-depth-error','error'].map(id=>{
  const item=document.getElementById(id);return [id,item?.value,item?.closest('[hidden]')?.outerHTML.slice(0,120),item?.textContent.slice(0,120)];
 })).catch(()=>[]));
 throw e;
}finally{await browser.close();}
