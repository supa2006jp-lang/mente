import * as THREE from 'three';
import {decodeProjectDocument} from '../src/project-codec.js';
import {planeCoordinates,sketchPoints} from '../src/regions.js';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import {chromium} from 'playwright';
import {defaults} from '../src/geometry.js';

const project={format:'forma-cad',version:1,units:'mm',features:[
 {...defaults,kind:'extrusion',id:'box',name:'検証部品',x:30,y:20,width:60,height:40,depth:20}
]};

const dist=path.resolve(process.argv[2]||'dist');
const types={'.html':'text/html;charset=utf-8','.js':'text/javascript','.css':'text/css','.wasm':'application/wasm','.json':'application/json'};
const server=http.createServer(async(req,res)=>{
 try{
  const name=new URL(req.url,'http://localhost').pathname;
  const file=path.resolve(dist,'.'+(name==='/'?'/index.html':name));
  assert.ok(file.startsWith(dist+path.sep));
  res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');
  res.end(await readFile(file));
 }catch{res.writeHead(404);res.end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--in-process-gpu','--renderer-process-limit=1','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const errors=[];
 const page=await browser.newPage({viewport:{width:1440,height:830}});
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message,e.stack?.slice(0,230));});
 page.on('dialog',d=>d.type()==='prompt'?d.accept('projection-test'):d.accept());
 page.setDefaultTimeout(30000);
 await page.addInitScript(()=>{window.showSaveFilePicker=undefined;});
 await page.goto(process.env.FORMA_TEST_URL||'http://127.0.0.1:'+server.address().port+'/');
 await page.waitForFunction(()=>document.querySelector('#canvas-host canvas')&&document.getElementById('file')?.onchange);
 const version=await page.locator('script[src*="app.js"]').first().getAttribute('src');
 if(process.env.VERSION)assert.equal(version,'app.js?v='+process.env.VERSION);
 const click=id=>page.evaluate(id=>document.getElementById(id).click(),id);
 const host=page.locator('#canvas-host'),canvas=host.locator('canvas').first();
 const panel=page.locator('#sketch-projection-dialog'),tool=page.locator('#sketch-projection-tool');
 const get=id=>page.locator('#projection-'+id);
 const screen=async point=>{
  const r=await canvas.boundingBox(),s=JSON.parse(await host.getAttribute('data-camera-state')),clip=JSON.parse(await host.getAttribute('data-camera-clip'));
  const c=new THREE.OrthographicCamera(-100*r.width/r.height,100*r.width/r.height,100,-100,...clip);
  c.position.fromArray(s);c.quaternion.fromArray(s,3);c.zoom=s[7];c.updateProjectionMatrix();c.updateMatrixWorld(true);
  const p=new THREE.Vector3(...point).project(c);
  return [r.x+(p.x+1)*r.width/2,r.y+(1-p.y)*r.height/2];
 };
 async function pick(point){await page.mouse.click(...await screen(point));}
 async function loadFixture(name,features,bodyCount){
  await page.locator('#file').setInputFiles({name,mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...project,features}))});
  await page.locator('#project-preview-open').click();
  await page.waitForFunction(n=>Number(document.getElementById('body-count').textContent)===n&&document.getElementById('project-save-state').dataset.state==='loaded',bodyCount);
 }
 async function saveDocument(){
  const download=page.waitForEvent('download');await page.locator('#save').click();
  return (await decodeProjectDocument(await readFile(await (await download).path(),'utf8'))).document;
 }
 async function checkDimension(axis,from,to){
  await page.waitForFunction(axis=>document.getElementById('rectangle-dimension-edges')?.dataset.dimension===axis,axis,{timeout:3200});
  const info=await page.evaluate(()=>{const el=document.getElementById('rectangle-dimension-edges');const path=el.lastElementChild,box=path.ownerSVGElement.getBoundingClientRect();
   return {d:path.getAttribute('d'),x:box.x,y:box.y,stroke:path.getAttribute('stroke'),shown:!!el.getClientRects().length};});
  const p=info.d.match(/-?[0-9.]+(?:e[+-]?\d+)?/g).map(Number);
  assert.equal(p.length,8);
  assert.ok(info.shown);assert.equal(info.stroke,'#f07800');
  for(let j=0;j<8;j+=4){
   const dx=Math.abs(p[j]-p[j+2]),dy=Math.abs(p[j+1]-p[j+3]);
   assert.ok(axis==='width'?dy<.2&&dx>15:dx<.2&&dy>15,info.d);
  }
  if(from)for(const [x,y] of [from,to])assert.ok([0,2,4,6].some(i=>Math.hypot(p[i]+info.x-x,p[i+1]+info.y-y)<3),info.d+' '+[x,y]);
 }
 for(const centered of [false,true]){
  await page.locator('#reference-plane').selectOption('XY');
  await page.locator(centered?'#new-center-rect':'#new-rect').click();
  await page.waitForFunction(()=>document.querySelector('#canvas-host').dataset.sketchViewAlignment==='1');
  const a=await screen([0,0,0]),b=await screen(centered?[-20,-10,0]:[40,20,0]);
  await page.mouse.click(...a);await page.mouse.move(...b);await page.waitForTimeout(150);
  await checkDimension('width',centered?null:a,b);
  await page.locator('#sketch-dim-0').focus();
  await checkDimension('width');
  if(process.env.EDGE_SHOT&&!centered)await page.screenshot({path:process.env.EDGE_SHOT+'-width.png'});
  await page.keyboard.press('Tab');await checkDimension('height');
  await page.locator('#sketch-dim-1').fill('12.21');await checkDimension('height');
  if(process.env.EDGE_SHOT&&!centered)await page.screenshot({path:process.env.EDGE_SHOT+'-height.png'});
  await page.keyboard.press('Shift+Tab');await checkDimension('width');
  await page.locator('#sketch-dim-1').focus();await checkDimension('height');
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>document.getElementById('sketch-dimensions').hidden,null,{timeout:4000});
  await click('finish-sketch-tool');
 }
 console.log('Rectangle width and height on the two matching sides, centre rectangle, focus, Tab and Shift+Tab verified');
 const outline={id:'rectangle-rim',plane:'XY',offset:0,outer:[[-30,-20],[30,-20],[30,20],[-30,20]],holes:[[[-28,-18],[-28,18],[28,18],[28,-18]]],area:384,sourceIds:[]};
 const box={...defaults,id:'frame',name:'2 mmの枠',kind:'extrusion',profile:'region',region:outline,depth:20};
 await loadFixture('frame.forma.json',[box],1);
 await page.locator('[data-view=top]').first().dispatchEvent('keydown',{key:'Enter'});
 await click('fit');await page.waitForTimeout(240);
 await page.locator('#selection-mode').selectOption('face');
 await pick([1,19,20]);
 const picker=page.locator('#selection-candidates');
 if(await picker.isVisible()){
  if(await picker.locator('[data-toggle]').getAttribute('aria-expanded')==='false')await picker.locator('[data-toggle]').click();
  const top=picker.locator('[data-kind=face]').filter({hasText:'Z＋'}).first();
  if(await top.count())await top.click();else await picker.locator('[data-kind=face]').first().click();
  await picker.locator('[data-close]').click();
 }
 const band=page.locator('#face-extrude-shortcut-rim');
 await band.waitFor({timeout:5500}).catch(async e=>{console.error(await page.evaluate(()=>['measurement','status','selection-candidates','toast'].map(id=>document.getElementById(id)?.textContent.slice(0,120))));throw e;});
 assert.match(await band.getAttribute('title'),/60 × 板厚 2 mm/);
 await band.hover();await page.waitForTimeout(200);
 if(process.env.RELIEF_SHOT)await page.screenshot({path:process.env.RELIEF_SHOT+'-band.png'});
 await band.click({timeout:5500});
 await page.locator('#viewport-depth').waitFor({timeout:5000});
 await page.locator('#viewport-depth').fill('5');
 await page.waitForTimeout(220);
 if(process.env.RELIEF_SHOT)await page.screenshot({path:process.env.RELIEF_SHOT+'-band-preview.png'});
 assert.equal(await page.locator('#viewport-operation').inputValue(),'join');
 await page.locator('#extrude-distance button[type=submit]').click({timeout:8000});
 await page.waitForFunction(()=>document.getElementById('status').textContent.includes('押し出し加工を確定'),null,{timeout:13000})
 .catch(async e=>{console.error(await page.evaluate(()=>['status','toast','viewport-depth-error','error'].map(id=>document.getElementById(id)?.textContent)));throw e;});
 const added=(await saveDocument()).features.at(-1);
 assert.equal(added.region.area,120);assert.equal(added.region.holes.length,0);assert.equal(added.depth,5);
 assert.equal(added.region.cadFace,undefined);assert.equal(added.target,'frame');
 assert.equal(added.operation,'join');
 const expected=7680+60*2*5;
 assert.ok(Math.abs(added.cadResult.outputs[0].shapeMetrics.volume-expected)<1e-5);
 await page.locator('.view-cube-home').click();await click('fit');await page.waitForTimeout(800);
 if(process.env.RELIEF_SHOT)await page.screenshot({path:process.env.RELIEF_SHOT+'-band-result.png'});
 console.log('Single 60 × 2 mm band extruded without a sketch',added.cadResult?.outputs?.[0]?.shapeMetrics?.volume);

 const tube={...defaults,id:'solid',name:'円柱',kind:'extrusion',profile:'circle',diameter:40,depth:30};
 const drawing={...defaults,id:'drawing',name:'長方形',kind:'sketch',plane:'XZ',y:-33,z:15,width:22,height:12,groupNumber:1,groupId:'group'};
 await loadFixture('empty.forma.json',[drawing],0);
 await loadFixture('tube.forma.json',[tube,drawing],1);
 await page.locator('#selection-mode').selectOption('auto');
 await page.locator('[data-view=front]').first().dispatchEvent('keydown',{key:'Enter'});
 await click('fit');await page.waitForTimeout(220);
 await tool.click();await get('sketch').click();await get('sketch-list').selectOption('group');
 await get('pick-plane').click();await pick([5,-Math.sqrt(375),15]);
 await page.waitForFunction(()=>document.querySelector('#projection-apply')?.disabled===false,null,{timeout:5800});
 await get('apply').click();await panel.waitFor({state:'hidden',timeout:5500});
 const data=(await saveDocument()).features;
 assert.equal(data.at(-1).surfaceProjection.bodyId,'solid');
 assert.equal(data.at(-1).surfaceProjection.directions.length,1);
 const curve=page.locator('#sketches [data-surface-projection] .row-label');
 const relief=page.locator('#surface-relief-dialog');
 async function startRelief(operation){
  await curve.evaluate(el=>el.click());
  await page.locator('#surface-sketch-details [data-'+operation+']').click({timeout:4500});
  await relief.waitFor({timeout:5500});
  assert.equal(await page.locator('#relief-operation').inputValue(),operation);
  assert.equal(await page.locator('#relief-target').inputValue(),'solid');
 }
 async function applyRelief(){
  await page.locator('#relief-apply').click({timeout:4500});
  await relief.waitFor({state:'hidden',timeout:16500}).catch(async e=>{console.error(await relief.allInnerTexts());throw e;});
 }
 const before=Math.PI*400*30;
 await page.locator('.view-cube-home').click();await click('fit');
 await startRelief('join');
 await page.locator('#relief-distance').fill('3');
 await page.locator('#relief-preview').click();
 await page.waitForFunction(()=>document.querySelector('#surface-relief-dialog [role=status]')?.textContent.includes('加工後'),null,{timeout:16000})
  .catch(async e=>{console.error(await relief.allInnerTexts());throw e;});
 if(process.env.RELIEF_SHOT)await page.screenshot({path:process.env.RELIEF_SHOT+'-join.png'});
 await page.locator('#relief-cancel').click();
 assert.equal(await page.locator('#features [data-history-feature]').count(),3);
 await startRelief('join');await applyRelief();
 const embossed=(await saveDocument()).features;
 const raised=embossed.at(-1);assert.equal(raised.spec.type,'surfaceRelief');assert.equal(raised.spec.operation,'join');
 assert.ok(Math.abs(raised.outputs[0].shapeMetrics.volume-before-555.8164)<.02);
 await loadFixture('clear.forma.json',[drawing],0);await loadFixture('saved.forma.json',embossed,1);
 await page.locator('#features [data-history-feature="'+raised.id+'"] .row-label').evaluate(el=>el.click());
 await page.locator('#relief-distance').fill('1.25');await applyRelief();
 assert.equal((await saveDocument()).features.at(-1).spec.distance,1.25);
 await click('undo');assert.equal((await saveDocument()).features.at(-1).spec.distance,2);
 // Last public version saved only the 3D paths. It must still support cutting.
 delete data.at(-1).surfaceProjection.bodyId;delete data.at(-1).surfaceProjection.directions;
 await loadFixture('clear-again.forma.json',[drawing],0);await loadFixture('legacy.forma.json',data,1);
 await startRelief('cut');
 await page.locator('#relief-distance').fill('35');await page.locator('#relief-preview').click();
 await page.locator('#surface-relief-dialog [data-error]').waitFor({timeout:9000});
 await page.locator('#relief-distance').fill('2');await applyRelief();
 const pocket=(await saveDocument()).features.at(-1);
 assert.equal(pocket.spec.operation,'cut');assert.ok(Math.abs(before-pocket.outputs[0].shapeMetrics.volume-563.2542)<.02);
 await click('undo');assert.equal(await page.locator('#features [data-history-feature]').count(),3);
 await click('redo');assert.equal(await page.locator('#features [data-history-feature]').count(),4);
 console.log('Projection metadata, preview, cancel, join, cut, invalid depth, legacy paths, reload, edit and undo/redo verified');
 assert.deepEqual(errors,[]);
 console.log('Projection machining and dimension highlighting verified',version);
}finally{
 await browser.close();server.close();
}
