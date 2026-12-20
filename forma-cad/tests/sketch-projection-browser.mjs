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
 // A 40 mm rim projected onto a plane inclined 60 degrees has axes 40 and 20 mm.
 const s=Math.sqrt(3)/2;
 const cylinder={...project,features:[
  {...defaults,kind:'extrusion',id:'rim',name:'円柱',profile:'circle',diameter:40,depth:8},
  {kind:'plane',id:'oblique',name:'傾斜面',plane:'CUSTOM',offset:5,frame:{u:[.5,0,-s],v:[0,1,0],n:[s,0,.5]}}
 ]};
 async function loadFixture(name,features,bodyCount){
  await page.locator('#file').setInputFiles({name,mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...project,features}))});
  await page.locator('#project-preview-open').click();
  await page.waitForFunction(n=>Number(document.getElementById('body-count').textContent)===n&&document.getElementById('project-save-state').dataset.state==='loaded',bodyCount);
 }
 await loadFixture('oblique.forma.json',cylinder.features,1);
 await page.locator('[data-view=top]').first().dispatchEvent('keydown',{key:'Enter'});
 await click('fit');await page.waitForTimeout(220);
 await tool.click();
 await get('target').selectOption('plane-oblique');
 await pick([20,0,8]);await checkCount(1);
 await apply();
 const [ellipse]=await save();
 assert.equal(ellipse.profile,'ellipse');
 assert.equal(ellipse.points,undefined);
 assert.ok(Math.abs(ellipse.width-40)<1e-8&&Math.abs(ellipse.height-20)<1e-8);
 assert.ok(Math.abs(planeCoordinates(ellipse).offset-5)<1e-8);
 assert.ok(Math.abs(Math.abs(ellipse.angle)-90)<1e-8);
 await page.locator('[data-history-feature="'+ellipse.id+'"] .row-label').first().evaluate(el=>el.click(),null,{timeout:5000});
 assert.equal(await page.locator('#profile').inputValue(),'ellipse');
 assert.equal(await page.locator('#width-label').textContent(),'長径');
 assert.equal(await page.locator('#height-label').textContent(),'短径');
 await page.locator('#height').fill('18',{timeout:4500});
 await click('finish-sketch-tool');
 await page.waitForFunction(()=>document.getElementById('finish-sketch-tool').hidden,null,{timeout:8000});
 const [edited]=await save();
 assert.equal(edited.profile,'ellipse');assert.equal(edited.height,18);
 assert.equal(edited.width,ellipse.width);
 await loadFixture('ellipse.forma.json',[ellipse],0);
 const [reopened]=await save();
 assert.equal(reopened.profile,'ellipse');
 for(const key of ['width','height','angle','x','y','z'])assert.equal(reopened[key],ellipse[key]);
 assert.equal(reopened.points,undefined);
 console.log('Analytic 40 × 20 mm ellipse, editable axis fields and source-free reload verified');
 // A rectangular sketch is in front of the solid. Copy the intact outline
 // onto the front face while keeping the source and both history groups.
 const original={...defaults,kind:'sketch',profile:'rect',id:'floating-rect',name:'四角形',
  plane:'XZ',x:28,y:-24,z:10,width:16,height:8,groupId:'source-sketch',groupNumber:1};
 await loadFixture('sketch-face.forma.json',[project.features[0],original],1);
 await page.locator('[data-view=front]').first().dispatchEvent('keydown',{key:'Enter'});
 await click('fit');await page.waitForTimeout(240);
 const inside=[28,-24,10],front=[47,0,12],outline=[28,-24,14];
 await tool.click();
 await get('pick-plane').click();await pick(front);
 await page.waitForFunction(()=>document.querySelector('#projection-target')?.value==='picked',null,{timeout:4500});
 await get('sketch').click();await pick(inside);await checkCount(1);
 assert.equal(await get('target').inputValue(),'picked');
 await pick(inside);await checkCount(0);
 await get('sketch-list').selectOption('source-sketch');await checkCount(1);
 await get('clear').click();await checkCount(0);
 await pick(outline);await checkCount(1);
 await get('cancel').click();
 await pick(outline);await page.waitForTimeout(130);
 await tool.click();
 await checkCount(1);
 assert.equal(await get('sketch').getAttribute('aria-pressed'),'true');
 assert.equal(await get('apply').isEnabled(),false);
 await get('pick-plane').click();await pick(front);
 await page.waitForFunction(()=>document.querySelector('#projection-apply')?.disabled===false,null,{timeout:4500});
 if(process.env.SKETCH_FACE_SCREEN)await page.screenshot({path:process.env.SKETCH_FACE_SCREEN});
 await apply();
 const [source,copy]=await save();
 assert.equal(source.id,original.id);assert.equal(source.y,-24);
 assert.notEqual(copy.groupId,source.groupId);
 assert.equal(copy.profile,'rect');
 for(const k of ['x','z','width','height'])assert.ok(Math.abs(copy[k]-original[k])<1e-8,k);
 assert.ok(Math.abs(copy.y)<1e-8);
 assert.equal(copy.solidBoundaryLink,undefined);
 console.log('Sketch to planar face, preselection, region, outline, list, cancellation and independent 16 × 8 rectangle verified');
 await click('finish-sketch-tool');
 await page.waitForFunction(()=>document.getElementById('finish-sketch-tool').hidden,null,{timeout:4500});
 await pick([28,0,10]);
 await click('solid-tool');
 await page.locator('#viewport-depth').waitFor({timeout:5000});
 await page.locator('#viewport-operation').selectOption('cut');
 await page.locator('#viewport-depth').fill('-4');
 await page.locator('#extrude-distance button[type=submit]').click({timeout:8000});
 await page.waitForFunction(()=>document.getElementById('status').textContent.includes('押し出し加工を確定'),null,{timeout:12000});
 const download=page.waitForEvent('download');
 await page.locator('#save').click();
 const result=(await decodeProjectDocument(await readFile(await(await download).path(),'utf8'))).document;
 const cut=result.features.at(-1);
 assert.equal(cut.depth,-4);
 console.log('4 mm pocket cut from the projected profile verified');
 assert.equal(cut.operation,'cut');
 assert.deepEqual(cut.region.sourceIds,[copy.id]);
 assert.ok(Math.abs(cut.region.area-128)<1e-7);
 const tube={...defaults,id:'surface-test',kind:'extrusion',name:'円柱',profile:'circle',diameter:40,depth:30};
 const drawing={...original,x:0,y:-33,z:15,width:22,height:12};
 await loadFixture('draw.forma.json',[drawing],0);
 await loadFixture('surface.forma.json',[tube,drawing],1);
 await page.locator('[data-view=front]').first().dispatchEvent('keydown',{key:'Enter'});
 await click('fit');await page.waitForTimeout(240);
 const onCylinder=[5,-Math.sqrt(375),15];
 await tool.click();await get('pick-plane').click();await pick(onCylinder);
 await page.waitForFunction(()=>document.querySelector('#projection-sketch')?.getAttribute('aria-pressed')==='true',null,{timeout:4500})
  .catch(async e=>{console.error(await panel.allInnerTexts(),await screen(onCylinder));throw e;});
 assert.equal(await get('apply').isEnabled(),false);
 await get('sketch-list').selectOption('source-sketch');await checkCount(1);
 assert.match(await get('note').innerText(),/3D曲線/);
 await get('edge').click();await checkCount(0);
 assert.notEqual(await get('target').inputValue(),'picked');
 await get('sketch').click();await pick([0,-33,15]);await checkCount(1);
 await get('pick-plane').click();await pick(onCylinder);
 await page.waitForFunction(()=>document.querySelector('#projection-apply')?.disabled===false,null,{timeout:4500})
  .catch(async e=>{console.error(await panel.allInnerTexts());throw e;});
 if(process.env.SURFACE_PREVIEW)await page.screenshot({path:process.env.SURFACE_PREVIEW});
 await apply();
 const row=page.locator('#sketches [data-surface-projection]');
 await row.waitFor({state:'attached',timeout:4000});
 await click('undo');await row.waitFor({state:'detached',timeout:4000});
 await click('redo');await row.waitFor({state:'attached',timeout:4000});
 const savedSurface=page.waitForEvent('download');await page.locator('#save').click();
 const doc=(await decodeProjectDocument(await readFile(await(await savedSurface).path(),'utf8'))).document;
 const projected=doc.features.find(f=>f.surfaceProjection);
 assert.equal(doc.features.length,3);assert.equal(doc.features[0].id,tube.id);assert.equal(doc.features[1].id,drawing.id);
 assert.equal(projected.surfaceProjection.paths.length,1);
 const path3D=projected.surfaceProjection.paths[0];
 assert.ok(path3D.length>32);assert.deepEqual(path3D[0],path3D.at(-1));
 for(const [x,y,z] of path3D){assert.ok(y<0&&Math.abs(Math.hypot(x,y)-20)<1e-6);assert.ok(z>8.999&&z<21.001);}
 await loadFixture('draw-again.forma.json',[drawing],0);
 await loadFixture('restore.forma.json',doc.features,1);
 await row.locator('.eye').evaluate(el=>el.click());
 await page.waitForFunction(()=>document.querySelector('#sketches [data-surface-projection] .eye')?.textContent==='表示',null,{timeout:4000});
 const historyCurve=page.locator('#features [data-history-feature="'+projected.id+'"] .row-label');
 await historyCurve.evaluate(el=>el.click());
 const details=page.locator('#surface-sketch-details');
 await details.locator('[data-visible]').click({timeout:5000});
 assert.equal(await row.locator('.eye').innerText(),'隠す');
 if(process.env.SURFACE_RESULT)await page.screenshot({path:process.env.SURFACE_RESULT});
 await historyCurve.evaluate(el=>el.click());await details.locator('[data-delete]').click({timeout:5000});
 assert.equal(await row.count(),0);
 await click('undo');await row.waitFor({state:'attached',timeout:4000});
 await row.locator('.row-label').evaluate(el=>el.click());
 await details.locator('[data-pipe]').click({timeout:5000});
 assert.equal(await page.locator('#cad-path').inputValue({timeout:4000}),projected.id+'-0');
 console.log('Curved target, 3D path on the selected side, save/reload, visibility, undo/redo, delete and pipe selection verified');
 await page.locator('#cad-operation').selectOption('新規ボディ');
 await page.locator('#cad-diameter').fill('1.5');
 await page.locator('#cad-apply').click();
 await page.waitForFunction(()=>Number(document.getElementById('body-count').textContent)===2,null,{timeout:22000})
  .catch(async e=>{console.error('pipe',await page.evaluate(()=>['cad-error','status','toast','body-count'].map(id=>document.getElementById(id)?.textContent)));throw e;});
 const pipeDownload=page.waitForEvent('download');await page.locator('#save').click();
 const withPipe=(await decodeProjectDocument(await readFile(await(await pipeDownload).path(),'utf8'))).document;
 assert.equal(withPipe.features.at(-1).spec.pathFeature.kind,'surfacePath');
 assert.equal(withPipe.features.at(-1).spec.path,projected.id+'-0');
 console.log('Pipe body created and saved from the projected 3D path');
 assert.deepEqual(errors,[]);
 console.log('Active sketch, closed outline, save and undo/redo verified',version);
}finally{
 await browser.close();server.close();
}
