import {defaults} from '../src/geometry.js';
import {chromium} from 'playwright';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';

await fs.mkdir('tmp',{recursive:true});
const prefix='/mente/forma-cad/',root=path.resolve('dist');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.wasm':'application/wasm'};
const server=http.createServer(async(req,res)=>{
 try{
  let url=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(!url.startsWith(prefix)){res.writeHead(404);return res.end();}
  let relative=url.slice(prefix.length)||'index.html';if(relative.endsWith('/'))relative+='index.html';
  const file=path.resolve(root,relative);if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
  const data=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(data);
 }catch{res.writeHead(404);res.end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const context=await browser.newContext({viewport:{width:1600,height:1020},acceptDownloads:true}),page=await context.newPage(),errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});page.on('dialog',d=>d.accept(d.defaultValue()));
 await page.addInitScript(()=>Object.defineProperty(window,'showSaveFilePicker',{value:undefined,configurable:true}));
 page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,190))});
 page.on('requestfailed',r=>console.log('Failed',r.url(),r.failure()?.errorText));
 page.on('response',r=>{if(r.status()>399)console.log('HTTP',r.status(),r.url())});

 await page.goto(process.env.FORMA_TEST_URL||'http://127.0.0.1:'+server.address().port+prefix);await page.locator('canvas[data-engine]').waitFor();



 const base={...defaults,id:'body',kind:'extrusion',name:'本体',width:60,height:40,depth:30};
 async function load(features){await page.locator('#file').setInputFiles({name:'B4.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({format:'forma-cad',version:1,features}))});await page.locator('#project-preview-open').click();await page.waitForFunction(()=>!document.getElementById('project-load-preview').open);await page.locator('#fit').click();await page.locator('[data-view=iso]').dispatchEvent('click');}
 async function ready(){try{await page.waitForFunction(()=>document.getElementById('boss-joint-apply')?.disabled===false,null,{timeout:55000});}catch(e){throw Error(await page.locator('#boss-joint-error').textContent());}}
 async function analysis(){return page.locator('[data-boss-joint]').evaluate(el=>JSON.parse(el.dataset.bossJoint));}
 async function save(){const event=page.waitForEvent('download');await page.locator('#save').click();return JSON.parse(await fs.readFile(await(await event).path(),'utf8'));}

 const el=key=>page.locator('#boss-joint-'+key);
 const change=async(key,val)=>{await el(key).selectOption(val);await ready();};
 async function testFile(key,name) {
  const file=page.waitForEvent('download',{timeout:17000});
  await el(key).click();
  const downloaded=await file.catch(async e=>{console.log(await el('b4-status').textContent());throw e;});
  assert.equal(downloaded.suggestedFilename(),name);
  await downloaded.saveAs('tmp/'+name);
  await ready();
 }
 try{
  await load([base]);await el('tool').click();await ready();
  await change('pinStyle','b4');
  assert.equal((await analysis()).b4.sockets[0].width,6.74);
  assert.ok(await el('diameter').isHidden());
  assert.ok(await el('test-export').isHidden());
  console.log('Tail: OK');
  await page.locator('#boss-joint-dialog .command-finish summary').filter({hasText:/角穴 A/}).waitFor({timeout:4500});
  await page.screenshot({path:'tmp/b4-ui.png'});
  await testFile('b4-spare','B4-key.stl');
  await testFile('b4-sample','B4-test-tail.stl');
  await el('apply').click();
  await el('dialog').waitFor({state:'hidden'});
  const tail=await save();
  await fs.writeFile('tmp/B4-tail.forma.json',JSON.stringify(tail));
  await page.locator('#bodies [data-boss-joint-id]').first().click();
  await ready();
  await change('keyFit','mask');await change('keyAxis','short');
  assert.equal((await analysis()).b4.sockets[0].width,6.57);
  await testFile('b4-sample','B4-test-mask.stl');
  await change('keyAdjustment','0.05');
  assert.equal((await analysis()).b4.sockets[1].width,6.98);
  await change('keyAdjustment','0');
  await el('section').click();
  await page.locator('[data-boss-focus="joint"]').click();
  await page.waitForSelector('#boss-joint-section-panel [data-boss-section-part="2"]');
  await page.screenshot({path:'tmp/b4-section.png'});
  await page.locator('#boss-section-close').click();
  await el('apply').click();
  await el('dialog').waitFor({state:'hidden'});
  const saved=await save(),joint=saved.features.at(-1);
  assert.equal(joint.spec.pinStyle,'b4');
  assert.equal(joint.outputs.length,4);assert.equal(joint.spec.keyAdjustment,0);
  await fs.writeFile('tmp/B4-mask.forma.json',JSON.stringify(saved));
  const keys=joint.outputs.map(q=>q.id).slice(2);
  assert.equal(await page.locator('#bodies [data-boss-joint-id]').count(),4);
  assert.match(await page.locator('#bodies').textContent(),/B4 別体角ピン 2/);
  await page.locator('#undo').click();assert.equal((await save()).features.at(-1).spec.keyFit,'tail');
  await page.locator('#redo').click();assert.equal((await save()).features.length,2);
  await load(saved.features);
  await page.locator('#bodies [data-boss-joint-id]').last().click();await ready();
  assert.equal(await el('keyFit').inputValue(),'mask');assert.equal(await el('keyAxis').inputValue(),'short');
  await change('count','1');await change('pose','assembled');await el('apply').click();
  await el('dialog').waitFor({state:'hidden'});
  const edited=(await save()).features.at(-1);
  assert.equal(edited.outputs.length,3);
  assert.equal(edited.outputs[2].id,keys[0]);
  await page.locator('#bodies [data-boss-joint-id]').first().click();await ready();
  await change('pinStyle','straight');assert.ok(await el('diameter').isVisible());
  await change('pinStyle','snap');assert.ok((await analysis()).snap);assert.ok(await el('b4').isHidden());
  await el('cancel').click();
  assert.deepEqual(errors,[]);
  console.log('PASS B4 controls, sample and spare STL, section, undo, save, reload, edit and legacy pins.');
 }catch(e){console.log('Error:',await el('error').textContent({timeout:800}).catch(()=>''));await page.screenshot({path:'tmp/b4-ui-error.png'});throw e;}
 await context.close();
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
