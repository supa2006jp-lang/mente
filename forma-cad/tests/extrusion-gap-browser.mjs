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
const output=process.env.FORMA_GAP_OUTPUT;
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
const page=await browser.newPage({viewport:{width:1440,height:920},acceptDownloads:true});
page.setDefaultTimeout(30000);
const errors=[],q=s=>page.locator(s);
page.on('pageerror',err=>errors.push(err.message));
page.on('dialog',d=>d.accept(d.defaultValue()));
await page.addInitScript(()=>Object.defineProperty(window,'showSaveFilePicker',{value:undefined,configurable:true}));
const host=q('#canvas-host'),canvas=q('#canvas-host canvas'),panel=q('#extrude-distance');
const option=q('#viewport-fill-gap'),depth=q('#viewport-depth'),submit=panel.locator('button[type=submit]');
const fixture=(kind='sketch',xs=[-3,3])=>xs.map((x,i)=>({...defaults,kind,
 id:'rail'+i,name:'長方形'+(i+1),width:4,height:60,x,depth:20,...(kind==='sketch'?{groupId:'g1',groupNumber:1}:{})}));
async function load(features,view='top'){
 await page.keyboard.press('Escape');
 await q('#file').setInputFiles({name:'gap.forma.json',mimeType:'application/json',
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
 async function ready(count=1){await page.waitForFunction(count=>document.getElementById('canvas-host').dataset.extrusionPreviewCount===String(count)&&!document.getElementById('viewport-depth-error').textContent&&document.getElementById('extrusion-target-status').dataset.state==='valid',count,{timeout:60000});}
 async function committed(){await page.waitForFunction(()=>document.getElementById('canvas-host').dataset.previewKind==='none'&&!document.getElementById('extrusion-join-confirm'),{},{timeout:60000});await panel.waitFor({state:'hidden'});}
async function pick(point,add=false){
 const coords=await screen(point);
 if(add)await page.keyboard.down('Control');
 try{await page.mouse.click(...coords);}finally{if(add)await page.keyboard.up('Control');}
 await page.waitForTimeout(150);
}
async function begin(z=0){
 await q('#selection-mode').selectOption(z?'face':'auto');
 await pick([-3,9,z]);await pick([3,-9,z],true);
 await q('#solid-tool').click();
 await panel.waitFor({timeout:4000});
 await option.waitFor({timeout:4000});
 assert.equal(await option.isChecked(),false);
 assert.equal(await q('#viewport-fill-gap-size').textContent(),'2 mm');
}
function solids(features,expected,z){
 const bodies=rebuild(features);
 try{
  assert.equal(bodies.size,expected.length);
  const volumes=[];
  for(const {geometry:g} of bodies.values()){
   g.computeBoundingBox();assert.ok(Math.abs(g.boundingBox.max.z-z)<.001);
   volumes.push(volume(g));
  }
  assert.ok(volumes.sort((a,b)=>a-b).every((v,i)=>Math.abs(v-expected[i])<.05),JSON.stringify(volumes));
  console.log('solid volumes (mm³)',volumes,'top (mm)',z);
 }finally{for(const body of bodies.values())body.geometry.dispose();}
}
async function snap(name){
 if(output){await fs.mkdir(output,{recursive:true});await page.screenshot({path:path.join(output,name+'.png')});}
}
try{
 await page.goto(remote||'http://127.0.0.1:'+server.address().port+'/');
 await page.waitForFunction(()=>document.getElementById('file')?.onchange&&document.getElementById('viewport-fill-gap'));
 const release=await q('script[src*="app.js"]').first().getAttribute('src');
 if(process.env.VERSION)assert.ok(release.endsWith('?v='+process.env.VERSION));
 // Adding a third region must not fill any pair or change the batch.
 await load(fixture('sketch',[-3,3,10]));
 await pick([-3,9,0]);await pick([3,-9,0],true);await pick([10,9,0],true);
 await q('#solid-tool').click();await panel.waitFor();
 await depth.fill('5');await ready(3);
 assert.equal(await option.isVisible(),false);
 await q('#viewport-extrude-cancel').click();
 await load(fixture());await begin();
 await depth.fill('5');await ready(2);
 await snap('gap-off');
 await option.check();await ready();
 assert.equal(await q('#fill-gap').isChecked(),true);
 assert.equal(await q('#viewport-combine-label').isVisible(),false);
 await snap('gap-on');
 await q('#fill-gap').uncheck();await ready(2);
 assert.equal(await option.isChecked(),false);
 await option.check();await ready();await submit.click();await committed();
 const sketches=await save();
 assert.equal(sketches.length,3);assert.equal(sketches.at(-1).region.gapFill.width,2);
 solids(sketches,[3000],5);
 assert.ok(sketches.slice(0,2).every(s=>s.groupHidden));
 await q('#undo').click();await page.waitForFunction(()=>document.getElementById('body-count').textContent==='0');
 await q('#redo').click();await page.waitForFunction(()=>document.getElementById('body-count').textContent==='1');
 await load(sketches);await q('#features .row-label').last().click();await panel.waitFor();
 assert.match(await q('#region-selection').textContent(),/隙間を含む1領域/);
 await depth.fill('7');await ready();await submit.click();await committed();
 const edited=await save();assert.equal(edited.length,3);solids(edited,[4200],7);
 await load(fixture());await begin();
 await depth.fill('5');await ready(2);await submit.click();await committed();
 solids(await save(),[1200,1200],5);
 // Two separate solids, joined only by this new layer.
 await load(fixture('extrusion'));await begin(20);
 await option.check();
 await q('#viewport-operation').selectOption('cut');
 assert.equal(await option.isVisible(),false);
 await q('#viewport-operation').selectOption('join');
 assert.equal(await option.isChecked(),false);
 await option.check();await depth.fill('5');await ready();
 await snap('gap-walls');
 await submit.click();
 await q('#extrusion-join-confirm [data-yes]').click({timeout:10000});
 await committed();const walls=await save();solids(walls,[12600],25);
 // The two faces of a single U-shaped body also keep the old 2 mm slot.
 const base={...defaults,id:'base',kind:'extrusion',name:'底',width:10,height:60,depth:2};
 const rails=fixture('extrusion').map(f=>({...f,z:2,depth:18,operation:'join',target:'base'}));
 await load([base,...rails]);await begin(20);
 await q('[data-view=iso]').first().click();
 await depth.fill('5');await ready(2);await snap('channel-before');
 await q('#fill-gap').check();await ready();await snap('channel-after');
 await submit.click();await committed();
 const channel=await save();solids(channel,[12840],25);
 await q('[data-view=iso]').first().click();await q('#fit').click();await page.waitForTimeout(400);await snap('gap-joined');
 assert.deepEqual(errors,[]);
 console.log(release,'gap tests passed');
}catch(e){
 await snap('gap-problem');
 console.error(await page.evaluate(()=>Object.fromEntries(['status','error','measurement-title','viewport-depth-error','viewport-operation','extrusion-target-status','region-selection','viewport-fill-gap-label'].map(id=>{
  const el=document.getElementById(id);return [id,[el?.textContent?.slice(0,170),el?.value,el?.hidden]];
 }))),await host.getAttribute('data-extrusion-preview-count'),errors);
 throw e;
}finally{await browser.close();if(!remote)server.close();}
