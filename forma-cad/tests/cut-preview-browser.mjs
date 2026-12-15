import {chromium} from 'playwright';import http from 'node:http';import fs from 'node:fs/promises';import path from 'node:path';import assert from 'node:assert/strict';
import * as R from 'replicad';
import * as THREE from 'three';

import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
R.setOC(await init({wasmBinary:await fs.readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));


const remote=process.argv[2];
const root=path.resolve('dist'),out='.sites-runtime/cut-preview/live'+(remote?'-pages':'');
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
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--disable-extensions','--disable-background-networking','--js-flags=--max-old-space-size=256','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),page=await browser.newPage({viewport:{width:1480,height:970},acceptDownloads:true}),errors=[];page.setDefaultTimeout(30000);page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept(d.defaultValue()));const q=s=>page.locator(s);
const body=(id,s)=>{try{return {kind:'cadop',id,name:id,outputs:[{id,brep:s.serialize(),...s.mesh()}],remove:[]};}finally{s.delete();}};

const sample={format:'forma-cad',version:1,features:[
 body('base',R.makeBox([-25,-25,0],[25,25,60])),
]};
async function load(model){
 await page.locator('#file').setInputFiles({name:'cut-preview.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(model))});
 await page.locator('#project-preview-open').click();
 await page.waitForFunction(()=>!document.getElementById('project-load-preview').open);
 await page.locator('#fit').click();
}
try{
 await page.addInitScript(()=>window.showSaveFilePicker=undefined);
 if(remote)await page.route('https://**',route=>['GET','HEAD'].includes(route.request().method())&&new URL(route.request().url()).origin===new URL(remote).origin?route.continue():route.abort());
 await page.goto(remote||'http://127.0.0.1:'+server.address().port+'/');
 // The Pages entry redirects to dist/. The static file input exists before
 // the module attaches its change listener on a cold start.
 await q('#forma-command-guide-style').waitFor({state:'attached',timeout:65000});

 const openTool=async id=>q('#'+id).evaluate(b=>b.click());

 const wait=ms=>page.waitForTimeout(ms);

 const host=q('#canvas-host'),canvas=q('#canvas-host canvas').first();
 async function screen(point){const r=await canvas.boundingBox(),s=JSON.parse(await host.getAttribute('data-camera-state')),clip=JSON.parse(await host.getAttribute('data-camera-clip')),c=new THREE.OrthographicCamera(-100*r.width/r.height,100*r.width/r.height,100,-100,...clip);c.position.fromArray(s);c.quaternion.fromArray(s,3);c.zoom=s[7];c.updateProjectionMatrix();c.updateMatrixWorld(true);const q=new THREE.Vector3(...point).project(c);return [r.x+(q.x+1)*r.width/2,r.y+(1-q.y)*r.height/2];}
 async function capture(name){
  await page.mouse.move(10,10);await wait(230);
  const [x,y]=await screen([0,0,56]),box=await canvas.boundingBox();
  const clip={x:Math.floor(x-286),y:Math.floor(Math.max(box.y,y-183)),width:572,height:366};
  const png=await page.screenshot({clip,path:out+'/'+name+'.png'});
  const colors=await page.evaluate(async data=>{
   const img=await createImageBitmap(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type:'image/png'}));
   const ctx=new OffscreenCanvas(img.width,img.height).getContext('2d');
   ctx.drawImage(img,0,0);const pixels=ctx.getImageData(0,0,img.width,img.height).data,counts=new Map();
   for(let i=0;i<pixels.length;i+=4){
    const rgb=pixels[i]+','+pixels[i+1]+','+pixels[i+2];
    counts.set(rgb,(counts.get(rgb)||0)+1);
   }
   return [...counts].sort((a,b)=>b[1]-a[1]).slice(0,18);
  },png.toString('base64'));
  console.log(name,JSON.stringify(colors.slice(0,9)));
  return colors;
 }
 await load(sample);await wait(550);
 await q('#selection-mode').selectOption('face');
 await page.mouse.click(...await screen([0,0,60]));
 await page.waitForFunction(()=>document.getElementById('canvas-host').dataset.selectedFaceCount==='1',null,{timeout:7000});
 await openTool('direct-chamfer');
 await q('#cad-distance').fill('6');
 await q('#cad-command').focus();
 await wait(300);
 async function ready(kind){
  await page.waitForFunction(k=>{
   const d=document.getElementById('canvas-host').dataset;
   return d.machiningPreview===k&&d.machiningPreviewPhase==='precise'&&+d.removedPreviewCount>0;
  },kind,{timeout:45000});
 }
 await ready('chamfer');const chamfer=await capture('chamfer');
 await q('#cad-command').selectOption('fillet');await q('#cad-radius').fill('6');await q('#cad-command').focus();await wait(300);
 await ready('fillet');const fillet=await capture('fillet');
 await q('#cad-cancel').click();
 for(const colors of [chamfer,fillet]){
  const samples=colors.filter(([,count])=>count>500).map(([key])=>key.split(',').map(Number));
  assert(samples.some(([r,g,b])=>r>245&&g>177&&g<225&&b<g&&b>173),'removed strip remains visible through two overlapping faces');
  assert(!samples.some(([r,g,b])=>r>186&&g<139&&b<139),'no opaque red strip');
 }
 console.log('Lightened chamfer and fillet previews OK');

 // A non-grid value is valid on direct entry. Dragging snaps the actual
 // distance from the reference plane, not the delta since pointerdown.
 await openTool('advanced-tools');await q('#cad-command').selectOption('split');
 await q('#cad-plane').selectOption('XY');
 const numeric=q('#split-viewport-offset'),offset=q('#cad-offset'),handle=q('#split-offset-handle');
 await handle.waitFor({state:'visible',timeout:5000});
 const drag=async (delta,normal=[0,0,1],edge=false)=>{
  const before=await host.getAttribute('data-camera-state');
  const [x,y]=await screen([0,0,0]),[u,v]=await screen(normal);
  const r=await handle.boundingBox();
  const [cx,cy]=edge?await q('#enclose-split-edge').evaluate(path=>{
   for(let i=1;i<40;i++){
    const pt=path.getPointAtLength(path.getTotalLength()*i/40).matrixTransform(path.getScreenCTM());
    if(document.elementFromPoint(pt.x,pt.y)===path)return [pt.x,pt.y];
   }
   throw Error('enclosure rim not draggable');
  }):[r.x+r.width/2,r.y+r.height/2];
  await page.mouse.move(cx,cy);await page.mouse.down();
  await page.mouse.move(cx+delta*(u-x),cy+delta*(v-y),{steps:5});await page.mouse.up();
  const after=JSON.parse(await host.getAttribute('data-camera-state'));
  assert(JSON.parse(before).every((v,i)=>Math.abs(v-after[i])<1e-8),'camera must stay still');
  const value=Number(await numeric.inputValue());
  assert.equal(+await q('#cad-offset,#cad-splitOffset').inputValue(),value);
  return value;
 };
 assert.equal(await q('#snap-enabled').isChecked(),true);
 assert.equal(await q('#snap-step').inputValue(),'10');
 await numeric.fill('12.075');assert.equal(await offset.inputValue(),'12.075');
 assert.equal(await drag(6),20);
 assert.match(await q('#split-distance small').textContent(),/10 mm/);
 await page.screenshot({path:out+'/split.png'});
 assert.equal(await drag(-8),10);
 assert.equal(await drag(-21),-10);
 await q('#snap-step').selectOption('5');
 await offset.fill('7.5');assert.equal(+await numeric.inputValue(),7.5);
 assert.equal(await drag(7),15);
 await q('#snap-enabled').evaluate(e=>e.click());
 const free=await drag(7.25);
 assert(Math.abs(free-22.25)<.8,'unsnapped value '+free);
 await q('#snap-step').selectOption('10');await q('#snap-enabled').evaluate(e=>e.click());
 assert.equal(await drag(11),30);
 await q('#cad-apply').click();
 await page.waitForFunction(()=>!document.getElementById('tools-dialog').open,null,{timeout:45000});
 assert.equal(await q('#body-count').textContent(),'2');
 console.log('Split plane drag, manual offset, disabled snap and split OK');

 // The enclosure tool splits at an absolute X, Y or Z position and
 // must keep both its precise result and its on-canvas field in sync.
 await load(sample);await wait(450);
 await openTool('direct-enclose');
 const seam=q('#cad-splitOffset'),axis=q('#cad-enclosureSplit');
 await q('#cad-boxMode').check();
 await axis.selectOption('分割しない');
 assert(await handle.isHidden());
 await axis.selectOption('XY');await handle.waitFor({state:'visible',timeout:5000});
 assert.equal(+await seam.inputValue(),30);
 assert.equal(await q('#split-distance label').textContent(),'分割平面の位置');
 await numeric.fill('12.075');assert.equal(await seam.inputValue(),'12.075');
 assert.equal(await drag(9),20);
 await q('#enclose-center').click();await wait(100);assert.equal(+await numeric.inputValue(),30);
 await seam.fill('22.75');assert.equal(+await numeric.inputValue(),22.75);
 await q('#enclose-pick').evaluate(b=>b.click());await handle.waitFor({state:'hidden',timeout:3000});
 await q('#enclose-pick').evaluate(b=>b.click());await handle.waitFor({state:'visible',timeout:3000});
 await axis.selectOption('XZ');await wait(120);assert.equal(await drag(-9,[0,1,0]),-10);
 await axis.selectOption('YZ');await wait(120);assert.equal(await drag(8,[1,0,0]),10);
 await axis.selectOption('XY');await wait(120);
 assert.equal(await drag(12,[0,0,1],true),40);
 await page.waitForFunction(()=>{
  const d=document.getElementById('canvas-host').dataset;
  return d.machiningPreview==='enclose'&&d.machiningPreviewPhase==='precise';
 },null,{timeout:50000});
 await page.mouse.move(6,6);await wait(180);await page.screenshot({path:out+'/enclose.png'});
 await q('#cad-apply').click();
 await page.waitForFunction(()=>!document.getElementById('tools-dialog').open,null,{timeout:60000});
 await handle.waitFor({state:'hidden',timeout:5000});
 const enclosureDownload=page.waitForEvent('download');await openTool('save');
 const enclosure=JSON.parse(await fs.readFile(await(await enclosureDownload).path(),'utf8')).features.at(-1);
 assert.equal(enclosure.spec.splitOffset,40);assert.equal(enclosure.outputs.length,2);
 const limits=enclosure.outputs.map(o=>{
  const z=o.vertices.filter((_,i)=>i%3===2);
  return [Math.min(...z),Math.max(...z)];
 }).sort((a,b)=>a[0]-b[0]);
 assert(Math.abs(limits[0][1]-40)<.01&&Math.abs(limits[1][0]-40)<.01,JSON.stringify(limits));
 console.log('Enclosure XY/XZ/YZ drag, rim, face picking, numeric sync and saved seam OK',limits);

 await load({format:'forma-cad',version:1,features:[body('shaft',R.makeCylinder(5,10))]});
 await q('[data-view=front]').first().dispatchEvent('click');await q('#fit').click();await wait(400);
 await q('#selection-mode').selectOption('face');
 await page.mouse.click(...await screen([0,0,5]));
 await page.waitForFunction(()=>document.getElementById('canvas-host').dataset.selectedFaceCount==='1',null,{timeout:7000});
 await openTool('direct-thread');
 const auto=q('#thread-auto-pull'),distance=q('#thread-pull-distance');
 await auto.waitFor({state:'visible',timeout:7000});
 assert.equal(await q('#tools-dialog').getAttribute('data-command-view'),'basic');
 assert.equal(await q('#thread-direction').isVisible(),false);
 assert(await distance.isVisible());assert(await distance.isDisabled());assert(!await auto.isChecked());
 await auto.check();assert(await distance.isEnabled());await distance.fill('-0.12');
 await q('#tools-dialog [data-guide-view=detail]').click();
 assert(await q('#thread-direction').isVisible());assert(await auto.isChecked());
 await q('#tools-dialog [data-guide-view=basic]').click();
 assert(await auto.isChecked());assert.equal(await distance.inputValue(),'-0.12');
 await distance.scrollIntoViewIfNeeded();await wait(150);
 await page.screenshot({path:out+'/thread.png'});
 await q('#cad-cancel').click();
 await openTool('direct-thread');await auto.check();
 assert.equal(await distance.inputValue(),'-0.12');
 await q('#cad-apply').click();
 await page.waitForFunction(()=>!document.getElementById('tools-dialog').open,null,{timeout:90000});
 const download=page.waitForEvent('download');await openTool('save');
 const saved=JSON.parse(await fs.readFile(await(await download).path(),'utf8'));
 assert.deepEqual(saved.features.at(-1).spec.threadFaceOffsets,[-.12,-.12,-.12,0]);
 console.log('Thread auto pull in basic view, switching, saved value and actual thread offsets OK');
 assert.deepEqual(errors,[]);
}catch(e){
 console.error('CAD',await q('#cad-error').textContent());
 console.error('Errors',errors,e.message.slice(0,185));
 await page.screenshot({path:out+'/failure.png'});throw e;
}finally{await browser.close();if(!remote)await new Promise(r=>server.close(r));}
