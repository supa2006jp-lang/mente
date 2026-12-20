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
 await page.locator('#file').setInputFiles({name:'projection.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(project))});
 await page.locator('#project-preview-open').click().catch(async e=>{
  console.error(await page.evaluate(()=>[document.getElementById('toast')?.textContent,document.getElementById('body-count')?.textContent,document.getElementById('project-save-state')?.dataset.state,document.querySelector('dialog[open]')?.id,document.getElementById('error')?.textContent]));throw e;
 });
 await page.waitForFunction(()=>document.getElementById('project-save-state').dataset.state==='loaded'&&Number(document.getElementById('body-count').textContent)>0,null,{timeout:30000}).catch(async e=>{
  console.error(await page.evaluate(()=>[document.getElementById('body-count')?.textContent,document.getElementById('toast')?.textContent]));
  throw e;
 });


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
 async function save(){
  const promise=page.waitForEvent('download');
  await page.locator('#save').click();
  const data=(await decodeProjectDocument(await readFile(await (await promise).path(),'utf8'))).document;
  return data.features.filter(f=>f.kind==='sketch');
 }
 async function checkCount(n){
  await page.waitForFunction(n=>document.querySelector('#projection-count')?.textContent.startsWith(n+' 件選択'),n,{timeout:4500})
   .catch(async e=>{console.error('Pick',await panel.allInnerTexts(),await screen([30,20,20]),await canvas.boundingBox());throw e;});
 }
 async function apply(){
  assert.ok(await get('apply').isEnabled(),await panel.innerText({timeout:1300}));
  await get('apply').click();
  await panel.waitFor({state:'hidden',timeout:4000}).catch(async e=>{console.error(await panel.innerText({timeout:1300}));throw e;});
 }
 await page.locator('[data-view=top]').first().dispatchEvent('keydown',{key:'Enter'});
 await click('fit');
 await page.waitForFunction(()=>document.getElementById('canvas-host').dataset.cameraState);
 await page.waitForTimeout(180);
 const center=[30,20,20],edge=[30,40,20];
 await tool.click();
 await panel.waitFor({timeout:6000});
 await get('face').click();
 await pick(center);await checkCount(1);
 if(process.env.PROJECTION_PREVIEW)await page.screenshot({path:process.env.PROJECTION_PREVIEW});
 await pick(center);await checkCount(0);
 assert.equal(await get('apply').isEnabled(),false);
 await pick(center);await checkCount(1);
 await page.keyboard.press('Escape');
 await panel.waitFor({state:'hidden'});
 assert.equal((await save()).length,0);
 console.log('Face toggle and cancel verified');

 await page.locator('#selection-mode').selectOption('face');
 await pick(center);
 const picker=page.locator('#selection-candidates');
 await picker.waitFor({timeout:5500});
 if(await picker.locator('[data-toggle]').getAttribute('aria-expanded')==='false')await picker.locator('[data-toggle]').click();
 const top=picker.locator('[data-kind=face]').filter({hasText:'Z＋'}).first();
 if(await top.count())await top.click();else await picker.locator('[data-kind=face]').first().click();
 await picker.locator('[data-close]').click();
 await page.waitForFunction(()=>document.getElementById('canvas-host').dataset.selectedFaceCount==='1',null,{timeout:5000});
 await tool.click();await checkCount(1);
 assert.equal(await get('face').getAttribute('aria-pressed'),'true');
 await get('clear').click();await checkCount(0);
 await get('edge').click();
 await pick(edge);await checkCount(1);
 await pick([0,20,20]);await checkCount(2);
 await pick([60,20,20]);await checkCount(3);
 await pick([30,0,20]);await checkCount(4);
 await get('target').selectOption('YZ');
 await checkCount(4);
 assert.ok(await get('apply').isEnabled());
 await get('cancel').click();
 assert.ok(await page.locator('.navigation').first().isVisible());
 await page.keyboard.press('Escape');
 await page.locator('#selection-mode').selectOption('auto');
 console.log('Preselected face and multiple edges verified');

 await page.keyboard.press('p');
 await panel.waitFor();
 await get('pick-plane').click();
 await pick(center);
 await page.waitForFunction(()=>document.getElementById('projection-target')?.value==='picked',null,{timeout:5000});
 await pick(edge);await checkCount(1);
 await apply();
 const [line]=await save();
 assert.equal(line.profile,'line');
 assert.ok(Math.abs(line.width-60)<1e-6);
 assert.ok(Math.abs(line.z-20)<1e-6);
 assert.equal(line.plane,'CUSTOM');
 console.log('P, picked target and 60 mm edge verified');

 await tool.click();
 assert.equal(await get('target').inputValue(),'active');
 await get('face').click();
 await pick(center);await checkCount(1);
 await apply();
 const [a,b]=await save();
 assert.equal(a.groupId,b.groupId);
 assert.equal(b.profile,'polyline');
 assert.equal(b.closed,true);
 assert.equal(sketchPoints(b).length,5);
 assert.ok(Math.abs(planeCoordinates(b).offset-20)<1e-6);
 assert.equal(b.solidBoundaryLink,undefined);
 await click('finish-sketch-tool');
 await click('undo');
 await page.waitForTimeout(450);
 assert.equal((await save()).length,1);
 await click('redo');
 await page.waitForTimeout(450);
 assert.equal((await save()).length,2);
 const withoutSource={...project,features:[a,b]};
 await page.locator('#file').setInputFiles({name:'independent.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(withoutSource))});
 await page.locator('#project-preview-open').click();
 await page.waitForFunction(()=>Number(document.getElementById('body-count').textContent)===0&&document.getElementById('project-save-state').dataset.state==='loaded');
 const standalone=await save();
 assert.equal(standalone.length,2);
 assert.deepEqual(sketchPoints(standalone[0]),sketchPoints(a));
 assert.deepEqual(sketchPoints(standalone[1]),sketchPoints(b));
 console.log('Sketch geometry reopened without its source body');
 assert.deepEqual(errors,[]);
 console.log('Active sketch, closed outline, save and undo/redo verified',version);
}finally{
 await browser.close();server.close();
}
