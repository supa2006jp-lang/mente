// Exercise a release build with an isolated browser profile. No user data.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import * as THREE from 'three';
import {defaults,rebuild,volume} from '../src/geometry.js';
import {decodeProjectDocument} from '../src/project-codec.js';

const dir=path.resolve(process.env.TEST_BUILD||'dist'),remote=process.env.FORMA_TEST_URL;
const output=process.env.FORMA_MIRROR_OUTPUT;
const server=http.createServer(async(req,res)=>{
 try{
  const pathname=new URL(req.url,'http://localhost').pathname;
  const file=path.resolve(dir,'.'+(pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(dir+path.sep))throw Error();
  const bytes=await fs.readFile(file);
  res.writeHead(200,{'Content-Type':{'.js':'text/javascript','.html':'text/html','.wasm':'application/wasm','.css':'text/css'}[path.extname(file)]||'application/octet-stream'});
  res.end(bytes);
 }catch{res.writeHead(404).end();}
});
if(!remote)await new Promise(done=>server.listen(0,'127.0.0.1',done));
const browser=await chromium.launch({channel:process.env.FORMA_BROWSER||'chrome',headless:true});
const page=await browser.newPage({viewport:{width:1660,height:1040},acceptDownloads:true});
page.setDefaultTimeout(30000);
const errors=[],q=s=>page.locator(s);
page.on('pageerror',err=>errors.push(err.message));
page.on('dialog',d=>d.accept(d.defaultValue()));
await page.addInitScript(()=>Object.defineProperty(window,'showSaveFilePicker',{value:undefined,configurable:true}));
const host=q('#canvas-host'),canvas=q('#canvas-host canvas'),menu=q('#solid-actions');
const command=menu.locator('[data-command=mirror-selected-face]:visible').first();
const input=q('#face-mirror-gap'),submit=q('#face-mirror-apply');
const plate={...defaults,id:'panel',kind:'extrusion',name:'パネル',width:36,height:30,depth:10};
async function load(features,view='iso'){
 await page.keyboard.press('Escape');
 await q('#file').setInputFiles({name:'面のミラー.forma.json',mimeType:'application/json',
  buffer:Buffer.from(JSON.stringify({format:'forma-cad',version:1,features}))});
 await q('#project-preview-open').click();
 await page.waitForFunction(()=>!document.getElementById('project-load-preview').open);
 await q('[data-view='+view+']').first().dispatchEvent('keydown',{key:'Enter'});
 await q('#fit').click();await page.waitForTimeout(260);
}
async function save(){
 const event=page.waitForEvent('download');await q('#save').click();
 return (await decodeProjectDocument(await fs.readFile(await(await event).path(),'utf8'))).document.features;
}
 async function screen(point){const r=await canvas.boundingBox(),s=JSON.parse(await host.getAttribute('data-camera-state')),clip=JSON.parse(await host.getAttribute('data-camera-clip')),c=new THREE.OrthographicCamera(-100*r.width/r.height,100*r.width/r.height,100,-100,...clip);c.position.fromArray(s);c.quaternion.fromArray(s,3);c.zoom=s[7];c.updateProjectionMatrix();c.updateMatrixWorld(true);const p=new THREE.Vector3(...point).project(c);return [r.x+(p.x+1)*r.width/2,r.y+(1-p.y)*r.height/2];}
async function pick(point){
 await q('#selection-mode').selectOption('face');
 await page.mouse.click(...await screen(point));
 await command.waitFor({timeout:5500});
}
async function start(){
 await command.click();
 await input.waitFor({timeout:5000});
 assert.equal(await input.inputValue(),'0');
}
function checkBodies(features,axis,low,high){
 const bodies=rebuild(features);
 try{
  assert.equal(bodies.size,2);
  const geom=bodies.get(features.at(-1).id).geometry,source=bodies.get(plate.id).geometry;
  geom.computeBoundingBox();
  assert.ok(Math.abs(geom.boundingBox.min[axis]-low)<.0001,geom.boundingBox.min[axis]+' vs '+low);
  assert.ok(Math.abs(geom.boundingBox.max[axis]-high)<.0001);
  assert.ok(Math.abs(volume(geom)-volume(source))<.001);
 }finally{for(const b of bodies.values())b.geometry.dispose();}
}
async function snap(name){
 if(output){await fs.mkdir(output,{recursive:true});await page.screenshot({path:path.join(output,name+'.png')});}
}
const fit=q('[data-inline=fit-mirror]'),dimension=q('.face-mirror-dimension'),book=q('#measurement button[data-manual]:visible');
const plane=async()=>JSON.parse(await host.getAttribute('data-solid-mirror-plane'));
const count=n=>page.waitForFunction(n=>document.getElementById('body-count').textContent===String(n),n,{timeout:18000});
async function closed(){
 await input.waitFor({state:'hidden',timeout:4500});
 assert.equal(await host.getAttribute('data-solid-mirror-preview'),null);
 assert.equal(await dimension.count(),0);
}
async function onTop(mm){
 await load([plate]);await pick([3,-2,10]);await start();
 if(mm)await input.fill(String(mm));
 assert.ok(Math.abs((await plane()).origin[2]-10-mm/2)<1e-8);
 await input.press('Enter');await count(2);await closed();
 const features=await save();
 assert.equal(features.at(-1).spec.offset,mm/2);
 checkBodies(features,'z',10+mm,20+mm);
}
try{
 await page.goto(remote||'http://127.0.0.1:'+server.address().port+'/');
 await page.waitForFunction(()=>document.getElementById('file')?.onchange&&document.getElementById('mirror-selected-face'));
 const release=await q('script[src*="app.js"]').first().getAttribute('src');
 if(process.env.VERSION)assert.ok(release.endsWith('?v='+process.env.VERSION));
 await load([plate]);
 await pick([0,-15,5]);await snap('selected');
 await start();
 assert.equal((await plane()).origin[1],-15);
 assert.ok(await dimension.isHidden());
 assert.equal(await input.evaluate(el=>document.activeElement===el),true);
 await input.fill('0.35');
 assert.ok(Math.abs((await plane()).origin[1]+15.175)<1e-8);
 assert.equal(await dimension.textContent(),'0.35 mm');
 assert.equal(await book.getAttribute('data-manual'),'mirror');
 await book.click();await q('#forma-manual[open]').waitFor({timeout:8000});
 assert.match(await q('#forma-manual').textContent(),/面と面の間隔/);
 await q('[data-manual-close]').click();assert.equal(await input.inputValue(),'0.35');
 assert.ok(Math.abs((await plane()).origin[1]+15.175)<1e-8);
 for(const bad of ['-1','','10000.01']){
  await input.fill(bad);assert.ok(await submit.isDisabled());assert.ok(await fit.isDisabled());
  assert.equal(await input.getAttribute('aria-invalid'),'true');assert.equal(await plane(),null);assert.ok(await dimension.isHidden());
  await input.press('Enter');assert.ok(await input.isVisible());
 }
 await input.fill('10000');assert.ok(await submit.isEnabled());
 assert.equal((await plane()).origin[1],-5015);
 await input.press('Escape');await closed();await count(1);
 assert.equal(await book.getAttribute('data-manual'),'choose');
 await start();await menu.locator('[data-gap="2"]').click();
 assert.equal(await input.inputValue(),'2');
 await menu.locator('[data-inline=cancel]').click();await closed();await count(1);
 await start();
 await menu.locator('[data-gap="5"]').click();
 assert.equal(await input.inputValue(),'5');
 assert.equal((await plane()).origin[1],-17.5);
 await fit.click();await page.mouse.move(75,53);
 await page.waitForTimeout(390);await snap('mirror-5');
 assert.ok(await dimension.isVisible());assert.equal(await dimension.textContent(),'5 mm');
 const view=await canvas.boundingBox(),bottom=(await q('.navigation:has(#fit)').boundingBox()).y;
 const panel=await q('#measurement').boundingBox();
 for(const x of [-18,18])for(const y of [-50,15])for(const z of [0,10]){
  const [u,v]=await screen([x,y,z]);
  assert.ok(u>=view.x&&u<=view.x+view.width&&v>=view.y&&v<bottom,'preview fits above the navigation strip');
  assert.ok(u<panel.x||u>panel.x+panel.width||v<panel.y||v>panel.y+panel.height,'preview avoids the menu');
 }
 await submit.click();await count(2);await closed();
 await snap('created');const features=await save();const f=features.at(-1);
 assert.equal(features.length,2);assert.equal(f.spec.offset,2.5);assert.equal(f.spec.plane,'FACE');
 assert.equal(f.spec.mirrorMode,'コピー');assert.equal(f.spec.target,plate.id);
 assert.equal(f.spec.quickFaceMirror,true);assert.ok(!f.spec.mirrorFace);
 assert.ok(Math.abs(f.spec.mirrorOrigin[1]+15)<1e-9);
 assert.equal(f.spec.mirrorNormal[1],-1);
 checkBodies(features,'y',-50,-20);
 await q('#undo').click();await count(1);await q('#redo').click();await count(2);
 await load(features);await count(2);checkBodies(await save(),'y',-50,-20);
 console.log(release,'side 5 mm, invalid input, Esc, cancel, fit, undo/redo, save and reload passed');
 await onTop(.35);await onTop(0);
 console.log('top +0.35 mm, zero gap and Enter passed');
 await load([plate]);await pick([0,-15,5]);await start();await input.fill('6');
 await page.mouse.click(...await screen([0,0,10]));await closed();
 await start();assert.equal((await plane()).origin[2],10);
 await menu.locator('[data-inline=back]').click();await closed();
 const join=menu.locator('[data-command=mirror-join-selected-face]:visible').first();
 if(!await join.isVisible())await menu.locator('.solid-other-toggle').click();
 await join.click();
 await page.waitForFunction(()=>document.getElementById('toast').textContent.includes('結合しました'));
 await count(1);
 const joined=await save();assert.equal(joined.length,2);
 assert.equal(joined.at(-1).spec.mirrorMode,'ミラー＋結合');assert.equal(joined.at(-1).spec.offset,0);
 assert.equal(joined.at(-1).analysis.mirrors[0].action,'joined');
 console.log('change selection, back and one-click mirror + join passed');
 assert.deepEqual(errors,[]);
}catch(error){
 await snap('error');
 console.error(errors,await q('#status').textContent(),await menu.innerText().catch(()=>''));
 throw error;
}finally{await browser.close();if(!remote)server.close();}
