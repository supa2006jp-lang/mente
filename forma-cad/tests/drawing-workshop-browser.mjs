import {chromium} from 'playwright';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {defaults} from '../src/geometry.js';

const root=path.resolve(process.argv.find(a=>a.startsWith('--dist='))?.slice(7)||'dist');
const remote=process.argv.find(a=>a.startsWith('https://'));
const scenario=process.argv.find(a=>a.startsWith('--case='))?.slice(7)??'all';
const out=process.argv.find(a=>a.startsWith('--out='))?.slice(6)??await fs.mkdtemp(path.join(os.tmpdir(),'forma-workshop-'));
await fs.mkdir(out,{recursive:true});console.log('Output',out);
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
await new Promise(r=>server.listen(0,'127.0.0.1',r));

async function verify(){
 const browser=await chromium.launch({channel:process.env.FORMA_BROWSER||'chrome',headless:true,args:[
  '--renderer-process-limit=1','--disable-gpu-compositing','--disable-gpu-rasterization',
  '--disable-accelerated-2d-canvas','--num-raster-threads=1','--disable-extensions','--disable-background-networking',
  '--disable-search-engine-choice-screen','--use-angle=d3d11','--enable-webgl','--in-process-gpu',
 ]});
 const page=await browser.newPage({viewport:{width:1500,height:1020},deviceScaleFactor:1});
 page.setDefaultTimeout(48000);
 const errors=[],q=selector=>page.locator(selector);
 page.on('pageerror',e=>{errors.push(e.message);console.log('page',e.stack);});
 page.on('dialog',d=>d.accept(d.defaultValue()));
 const tool=id=>q('#'+id).evaluate(b=>b.click());
 const loadPlate=async sample=>{
   await q('#file').setInputFiles(path.resolve(sample));
  await q('#project-preview-open').click({timeout:95000});await q('#project-load-preview').waitFor({state:'hidden'});
  await q('#fit').click();
  await page.waitForTimeout(450);
 };
 const capture=async name=>page.screenshot({path:out+'/'+name+'.png'});
 try{
  const comparisons=[];
  if(remote){
   // Only exercise the static application. File import and export are local.
   const base=new URL(remote);
   await page.route(/^https?:/,route=>{
    const req=route.request();
    return ['GET','HEAD'].includes(req.method())&&new URL(req.url()).origin===base.origin?route.continue():route.abort();
   });
   page.on('response',response=>{
    const name=new URL(response.url()).pathname.split('/').at(-1);
    if(!['app.js','kernel-worker.js','style.css'].includes(name))return;
    comparisons.push((async()=>{
     const bytes=await response.body();
     return {name,match:bytes.equals(await fs.readFile(path.join(root,name)))};
    })().catch(e=>({name,error:e.message})));
   });
  }
  await page.addInitScript(()=>window.showSaveFilePicker=undefined);
  await page.goto(remote??'http://127.0.0.1:'+server.address().port+'/');
  await q('#forma-manual-style').waitFor({state:'attached',timeout:70000});
  if(remote){
   const version=JSON.parse(await fs.readFile(path.join(root,'release.json'),'utf8')).version;
   const app=await q('script[src*="app.js"]').first().getAttribute('src');
   console.log('public app',app);assert.ok(app.includes(version),'expected '+version);
  }
  const block={...defaults,kind:'extrusion',id:'test',name:'試験片 A',width:40,height:40,depth:15};
  async function design(features){
   const file=out+'/input.forma';await fs.writeFile(file,JSON.stringify({format:'forma-cad',version:1,features}));
   await loadPlate(file);
  }
  const save=async(id,file)=>{
   const wait=page.waitForEvent('download',{timeout:36000});
   await tool(id);
   const down=await wait;await down.saveAs(out+'/'+file);
   console.log('downloaded',down.suggestedFilename(),(await fs.stat(out+'/'+file)).size);
   return out+'/'+file;
  };
  const wait=ms=>page.waitForTimeout(ms);
  const dw=id=>q('#drawing-'+id);
  const draw=async id=>{await dw(id).click({timeout:12000});};
  const expand=async(id,on=true)=>{if(await dw(id).evaluate(n=>n.open)!==on)await dw(id).locator('> summary').click();};
  const ready=()=>page.waitForFunction(()=>!document.getElementById('drawing-generate').disabled&&!!document.querySelector('#drawing-preview svg'),null,{timeout:145000});
  const status=async msg=>console.log(msg,await dw('status').innerText(),await dw('workshop-message').textContent(),await dw('svg').isEnabled());
  async function openDrawing(){await tool('drawing-tool');await ready();await wait(130);}
  async function clickModel(view,x,y){
   const pos=await q('#drawing-preview [data-view="'+view+'"] > g[transform]').last().evaluate((node,p)=>{
    const point=new DOMPoint(...p).matrixTransform(node.getScreenCTM());return {x:point.x,y:point.y};
   },[x,y]);
   await page.mouse.move(pos.x,pos.y);await page.mouse.click(pos.x,pos.y);await wait(120);
  }
  const exact=(a,b)=>assert.ok(Math.abs(a-b)<.001,a+' != '+b);
  async function project(point){const r=await page.locator('#canvas-host canvas').boundingBox(),s=JSON.parse(await page.locator('#canvas-host').getAttribute('data-camera-state'));const c=new THREE.OrthographicCamera(-100*r.width/r.height,100*r.width/r.height,100,-100,.1,100000);c.position.fromArray(s);c.quaternion.fromArray(s,3);c.zoom=s[7];c.updateProjectionMatrix();c.updateMatrixWorld(true);const p=point.clone().project(c);return {x:r.x+(p.x+1)*r.width/2,y:r.y+(1-p.y)*r.height/2};}

  if(['snap','all'].includes(scenario)){
   await design([block]);await q('#reference-plane').selectOption('XY');await tool('new-rect');
   await page.waitForFunction(()=>document.getElementById('canvas-host').dataset.sketchViewAlignment==='1');
   await wait(240);
   const p=await project(new THREE.Vector3(-22,-15,0)),end=await project(new THREE.Vector3(-20,2.16,0));
   await page.mouse.click(p.x,p.y);await page.mouse.move(end.x,end.y);await wait(150);
   const input=i=>q('#sketch-dim-'+i);
   const report=async tag=>console.log(tag,await input(0).inputValue(),await input(1).inputValue(),await q('#snap-readout').innerText(),await q('#canvas-host').getAttribute('data-rect-snap'));
   await report('adjacent');await capture('adjacent');
   await page.screenshot({path:out+'/size-snap.png',clip:{x:Math.round(p.x)-46,y:Math.round(end.y)-58,
    width:292,height:Math.round(p.y-end.y)+115}});
   exact(await input(0).inputValue(),2);exact(await input(1).inputValue(),17);
   assert.equal(await q('#canvas-host').getAttribute('data-snap-kind'),'boundary');
   await page.keyboard.down('Alt');await wait(100);await report('alt');
   assert.ok(Math.abs(Number(await input(1).inputValue())-17.16)<.08);
   await page.keyboard.up('Alt');await wait(80);exact(await input(1).inputValue(),17);
   await q('#snap-enabled').evaluate(box=>box.click());
   await page.mouse.move(end.x,end.y-1);await page.mouse.move(end.x,end.y);await wait(100);
   assert.ok(Math.abs(Number(await input(1).inputValue())-17.16)<.08);
   assert.equal(await q('#canvas-host').getAttribute('data-rect-snap'),null);
   await q('#snap-enabled').evaluate(box=>box.click());
   await page.mouse.move(end.x,end.y-1);await page.mouse.move(end.x,end.y);await wait(100);
   exact(await input(1).inputValue(),17);
   await input(0).fill('2.125');
   await page.mouse.move(end.x,end.y-1);await page.mouse.move(end.x,end.y);await wait(100);
   await report('typed');exact(await input(0).inputValue(),2.125);exact(await input(1).inputValue(),17);
   await page.mouse.click(end.x,end.y);await wait(300);
   const file=await save('save','snap.forma'),saved=JSON.parse(await fs.readFile(file,'utf8'));
   const added=saved.features.at(-1);exact(added.width,2.125);exact(added.height,17);
   await page.keyboard.press('Escape');await wait(180);
   await design([block]);await q('#reference-plane').selectOption('XY');await tool('new-center-rect');
   await page.waitForFunction(()=>document.getElementById('canvas-host').dataset.sketchViewAlignment==='1');
   await wait(240);
   const middle=await project(new THREE.Vector3(3.33,-4.42,0));
   const opposite=await project(new THREE.Vector3(-1.75,4.16,0));
   await page.mouse.click(middle.x,middle.y);await page.mouse.move(opposite.x,opposite.y);await wait(130);
   await report('centered');exact(await input(0).inputValue(),10);exact(await input(1).inputValue(),17);
   await page.mouse.click(opposite.x,opposite.y);await wait(250);
   const other=JSON.parse(await fs.readFile(await save('save','centered.forma'),'utf8')).features.at(-1);
   exact(other.width,10);exact(other.height,17);
   await page.keyboard.press('Escape');await wait(180);
   console.log('PASS snapshot dimensions');
  }

  if(['batch','all'].includes(scenario)){
   const second={...block,id:'second',name:'試験片 B',x:80,width:26,height:51,depth:12};
   await design([block,second]);await openDrawing();await expand('export-tools');
   console.log('parts',await dw('parts-list').textContent());
   assert.equal(await dw('parts-list').locator('input:checked').count(),2);
   await draw('parts-start');await dw('pdf-preview').waitFor({timeout:65000});
   assert.equal(await dw('pdf-preview-page').locator('option').count(),2);
   await capture('bodies');await draw('pdf-preview-next');
   assert.match(await dw('pdf-preview-host').innerText(),/試験片 B/);
   await save('drawing-pdf-preview-save','parts.pdf');await draw('pdf-preview-close');
   await dw('parts-list').locator('input').first().uncheck();await draw('parts-start');await dw('pdf-preview').waitFor({timeout:65000});
   assert.equal(await dw('pdf-preview-page').locator('option').count(),1);await draw('pdf-preview-close');await tool('drawing-close');
   console.log('PASS parts');
  }

  // Optional 31 mm high G1/2 fixture with a 10 mm bore and a saved A-A section.
  const file=process.argv.find(a=>a.startsWith('--model='))?.slice(8);
  if(scenario==='sensor'&&!file)throw Error('Supply the saved drawing with --model=...');
  if(file&&['sensor','all'].includes(scenario)){
   await loadPlate(file);await openDrawing();await status('sensor');
   await capture('sensor');
   if(!await dw('chain-tools').isVisible())await tool('drawing-settings-toggle');
   await expand('chain-tools');await wait(140);
   const list=dw('chain-list');console.log('chains',await list.innerText());
   assert.match(await list.innerText(),/31 ＝ 10 ＋ 9 ＋ 12|31 ＝ 12(?: ねじ長さ)? ＋ 9 ＋ 10/);
   await list.getByText('参考にする',{exact:true}).first().click();
   assert.ok(await q('#drawing-preview [data-dimension] text').filter({hasText:'(31)'}).count());
   await expand('chain-tools',false);
   await expand('datum-tools');await draw('datum-start');await clickModel('front',0,-31);
   await status('datum');console.log(await dw('datum-list').innerText());await capture('datum');
   assert.match(await dw('datum-list').innerText(),/19 mm/);
   assert.equal(await dw('datum-list').locator('input:checked').count(),1);
   await draw('datum-add');await status('after datum');
   assert.ok(await q('#drawing-preview [data-dimension] text').filter({hasText:/^19$/}).count());
   await draw('undo');await ready();await expand('datum-tools',false);
   await draw('link-model');await q('#drawing-preview [data-dimension] text').filter({hasText:/^Ø10$/}).first().click({force:true});
   await wait(300);await capture('model');
   console.log('3D',await q('#drawing-model-link small').innerText());
   assert.match(await q('#drawing-model-link small').innerText(),/Ø10/);
   await draw('link-model');await expand('quality-tools');await dw('group-type').selectOption('hole');await dw('group-upper').fill('0.2');
   console.log('group',await dw('group-info').innerText());await draw('group-apply');
   await dw('inspection').check();await status('inspected');await capture('inspection');
   const csv=await save('drawing-inspection-csv','inspect.csv'),contents=await fs.readFile(csv,'utf8');
   console.log(contents.slice(0,590));assert.match(contents,/"9\.9","10\.2"/);assert.doesNotMatch(contents,/\(31\)/);
   await draw('inspection-pdf');await dw('pdf-preview').waitFor();await save('drawing-pdf-preview-save','inspect.pdf');await draw('pdf-preview-close');
   await expand('quality-tools',false);await expand('revision-tools');
   await dw('cloud-text').fill('段差の深さとねじ穴を変更');await dw('cloud-code').fill('R2');
   await draw('cloud-start');await clickModel('front',-11,-27);await clickModel('front',6,-19);await status('cloud');
   assert.equal(await q('#drawing-preview [data-revision-cloud]').count(),1);await capture('cloud');
   await expand('revision-tools',false);await expand('export-tools');
   await save('drawing-dxf','assembly.dxf');await dw('dxf-view').selectOption('top');await save('drawing-dxf','top.dxf');
   await expand('export-tools',false);
   await draw('pdf-preview-open');await dw('pdf-preview').waitFor();
   console.log('pages',await dw('pdf-preview-page').innerText());
   assert.equal(await dw('pdf-preview-page').locator('option').count(),3);
   await draw('pdf-preview-next');await draw('pdf-preview-next');await capture('revision');await save('drawing-pdf-preview-save','reports.pdf');
   await draw('pdf-preview-close');
   await tool('drawing-close');await dw('dialog').waitFor({state:'hidden'});
   await save('save','sensor-doc.forma');
   await loadPlate(out+'/sensor-doc.forma');await openDrawing();await status('reopen');
   assert.equal(await q('#drawing-preview [data-revision-cloud]').count(),1);
   assert.ok(await q('#drawing-preview [data-inspection]').count()>8);
   await expand('section-tools');const sec=await dw('window-view').locator('[value^="section-"]').first().getAttribute('value');
   await dw('window-view').selectOption(sec);await dw('window-type').selectOption('right');await draw('window-apply');await ready();await status('half');await capture('half');
   assert.equal(await q('#drawing-preview [data-cut-window="half"]').count(),1);
   await save('drawing-dxf','half.dxf');
   const region=dw('window-type');await region.selectOption('local');await draw('window-apply');
   await clickModel(sec,7,-20);await clickModel(sec,14,-20);await ready();await status('region');await capture('region');
   assert.equal(await q('#drawing-preview [data-cut-window="local"]').count(),1);
   await draw('undo');await ready();assert.equal(await q('#drawing-preview [data-cut-window="half"]').count(),1);
   await tool('drawing-close');
   console.log('PASS sensor drawing');
  }

  if(remote){
   const results=await Promise.all(comparisons);
   console.log('assets',results);
   for(const name of ['app.js','kernel-worker.js','style.css'])assert.ok(results.some(r=>r.name===name&&r.match),name);
  }
  assert.deepEqual(errors,[]);
 }catch(error){
  await capture('failure').catch(()=>{});
  console.error('error',error.message,await q('#drawing-status').textContent().catch(()=>''));throw error;
 }finally{await browser.close();}
}
try{await verify();}finally{server.close();}
