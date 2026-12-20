import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import {chromium} from 'playwright';
import {STLLoader} from 'three/addons/loaders/STLLoader.js';
import {inspectStlMesh} from '../src/stl-mesh-health.js';
import {binaryStlReport} from './stl-topology.mjs';
import {decodeProjectDocument} from '../src/project-codec.js';
import {defaults} from '../src/geometry.js';

const root=path.resolve('dist'),remote=process.argv[2],out='.sites-runtime/hinge-options'+(remote?'-pages':'');
await mkdir(out,{recursive:true});
const types={'.html':'text/html;charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.wasm':'application/wasm'};
const server=http.createServer(async(req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(root+path.sep))throw Error();
  const bytes=await readFile(file);
  res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(bytes);
 }catch{res.writeHead(404);res.end();}
});
if(!remote)await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const url=remote||'http://127.0.0.1:'+server.address().port+'/';
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1500,height:1000},acceptDownloads:true});
const errors=[],dialog=page.locator('#part-workshop-dialog'),key=k=>dialog.locator('[data-key="'+k+'"]'),action=k=>dialog.locator('[data-action="'+k+'"]');
page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept(d.defaultValue()));
page.setDefaultTimeout(45000);
async function ready(){
 await page.waitForFunction(()=>!!document.querySelector('#canvas-host').dataset.workshopPreview||!!document.querySelector('#part-workshop-dialog [data-role=error]').textContent);
 assert.equal(await dialog.locator('[data-role=error]').textContent(),'');
 assert.ok(await action('apply').isEnabled());
 return JSON.parse(await page.locator('#canvas-host').getAttribute('data-workshop-preview'));
}
async function compareDirections(){
 const summary=dialog.locator('[data-role=print-summary]');
 await summary.click();
 await page.waitForFunction(()=>{
  const current=JSON.parse(document.querySelector('#canvas-host').dataset.workshopPreview||'{}');
  return current.printCheck&&!current.printCheck.pending;
 });
 const {printCheck}=await ready();
 await summary.click();
 return printCheck;
}
async function download(click){
 const [file]=await Promise.all([page.waitForEvent('download'),click()]);
 return readFile(await file.path());
}
async function save(){
 const bytes=await download(()=>page.locator('#save').click());
 return (await decodeProjectDocument(bytes.toString())).document;
}
async function load(project){
 await page.locator('#file').setInputFiles({name:'hinge.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(project))});
 await page.locator('#project-preview-open').click();
 await page.waitForFunction(()=>!document.getElementById('project-load-preview').open);
 await page.locator('#fit').click();
}
async function closeBy(name){await action(name).click();await dialog.waitFor({state:'hidden'});}
// The selection mesh is independent of the body mesh. Check the rendered
// viewport so a leftover blue silhouette fails even when the solid is hidden.
async function selectionPixels(){
 await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
 const png=await page.locator('#canvas-host canvas').first().screenshot();
 return page.evaluate(async data=>{
  const image=new Image();image.src='data:image/png;base64,'+data;await image.decode();
  const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;
  const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0);
  const rgba=ctx.getImageData(0,0,image.width,image.height).data;
  let count=0;
  for(let i=0;i<rgba.length;i+=4)if(rgba[i]===0x38&&rgba[i+1]===0x68&&rgba[i+2]===0xad)count++;
  return count;
 },png.toString('base64'));
}
async function exportPair(name,feature){
 await page.locator('#export').click();await page.locator('#export-format').selectOption('stl');
 const bytes=await download(()=>page.locator('#export-confirm').click()),stl=binaryStlReport(bytes);
 for(const key of ['boundary','nonmanifold','orientation','degenerate'])assert.equal(stl[key],0,key);
 const expected=feature.outputs.reduce((total,o)=>total+o.shapeMetrics.volume,0);
 // The two large cylindrical faces are tessellated on STL export.
 // Bound their chord error separately from the analytic B-rep volume.
 const error=Math.abs(stl.volume-expected);
 const h=feature.analysis.offsetHinge;
 // A larger barrel has more curved surface. Bound chord loss to 0.1%
 // of its cylindrical envelope, with the old floor for smaller hinges.
 const envelope=Math.PI*(h.outerDiameter/2)**2*h.totalLength;
 const tolerance=name.startsWith('cylinder-case')?expected*.001:Math.max(2,envelope*.001);
 assert.ok(error<tolerance,'STL volume drift '+error+' mm³ out of '+expected);
 assert.ok(feature.analysis.offsetHinge.capacity>5000,'empty interior retained in STL');
 const mesh=new STLLoader().parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
 try{
  const vertices=Array.from(mesh.attributes.position.array),triangles=Array.from({length:vertices.length/3},(_,i)=>i);
  const inspection=inspectStlMesh({vertices,triangles},{includeComponents:true});
  assert.ok(inspection.ok);assert.equal(inspection.components.length,2);
 }finally{mesh.dispose();}
 await writeFile(out+'/'+name+'.stl',bytes);
 console.log(name,stl.triangles,'triangles, 2 watertight parts');
}
try{
 await page.addInitScript(()=>{delete window.showSaveFilePicker;});
 if(remote)await page.route('https://**',route=>['GET','HEAD'].includes(route.request().method())&&new URL(route.request().url()).origin===new URL(url).origin?route.continue():route.abort());
 await page.goto(url);await page.locator('#canvas-host canvas').waitFor();
 assert.equal(await page.locator('#offsetHinge-tool').textContent(),'ヒンジ接合');
 assert.equal(await page.locator('#cad-command option[value=offsetHinge]').textContent(),'ヒンジ接合');
 await page.keyboard.press('Control+k');
 const picker=page.locator('#workspace-commands');
 for(const term of ['オフセットヒンジ','ヒンジ接合']){
  await picker.locator('[data-query]').fill(term);
  assert.equal(await picker.locator('[data-results] button').count(),1);
  assert.match(await picker.locator('[data-command=offsetHinge-tool]').textContent(),/^ヒンジ接合/);
 }
 await page.keyboard.press('Escape');
 await picker.waitFor({state:'hidden'});
 const a={...defaults,id:'a',name:'左ボディ',kind:'extrusion',width:20,height:30,depth:12,x:-10},b={...a,id:'b',name:'右ボディ',x:10};
 await load({format:'forma-cad',version:1,features:[a,b]});
 await page.locator('[data-task-mode=assembly]').click();
 await page.locator('#bodies [data-body-id=a] .row-label').click();
 await page.locator('#bodies [data-body-id=b] .row-label').click({modifiers:['Control']});
 assert.ok(await selectionPixels()>1000);
 await page.locator('[data-task-command=offsetHinge-tool]').click();
 assert.equal(await page.locator('[data-task-command=offsetHinge-tool]').textContent(),'ヒンジ接合');
 assert.equal(await dialog.locator('[data-role=title]').textContent(),'ヒンジ接合');
 const size=dialog.locator('[data-role=hinge-size]');
 const enterLegacyDimensions=async()=>{
  // Keep regression coverage for old designs via the custom fields.
  await key('pinDiameter').evaluate(el=>el.closest('details').open=true);
  await key('pinDiameter').fill('2.6');await key('wall').fill('1.2');
  const info=await ready();assert.equal(await size.inputValue(),'custom');return info;
 };
 const standard=await ready();assert.equal(standard.pinDiameter,3.9);assert.equal(await size.inputValue(),'standard');
 assert.deepEqual(await size.locator('option').evaluateAll(opts=>opts.map(o=>o.value)),['standard','large','custom']);
 assert.deepEqual(await dialog.locator('.aid-choice').allTextContents(),['標準','強度重視']);
 await dialog.locator('[data-guide-view=detail]').click();
 assert.ok(Math.abs(standard.outerDiameter-9.6)<.001&&standard.reinforced);
 assert.equal(await key('rootFillet').inputValue(),'2');
 assert.ok(standard.rootFillets.length>0);
 await key('rootFillet').fill('0');assert.equal((await ready()).rootFillets,undefined);
 await key('rootFillet').fill('2');await ready();
 assert.equal(standard.clearance,.35);assert.equal(standard.bodyWall,2);
 await size.selectOption('large');
 const large=await ready();assert.equal(large.pinDiameter,5.2);assert.equal(await size.inputValue(),'large');
 assert.equal(await selectionPixels(),0);
 assert.ok(large.outerDiameter>12.8&&large.outerDiameter<13);
 assert.equal(large.clearance,.35);assert.equal(large.bodyWall,2);assert.ok(large.reinforced);
 const first=await enterLegacyDimensions();assert.equal(first.type,'offsetHinge');assert.ok(first.thickness<6.5&&first.projection<7);
 assert.equal(first.pinDiameter,2.6);assert.ok(Math.abs(first.capacity-large.capacity)<.001);
 assert.equal(first.bodyMode,'container');assert.equal(first.bodyWall,2);
 assert.ok(Math.abs(first.capacity-7488)<.01);
 assert.ok(await key('printPose').isChecked());
 assert.equal(first.foundation,'side');assert.equal(first.printAngle,0);
 assert.equal(first.extensionMode,'single');assert.equal(await key('extensionMode').inputValue(),'single');
 assert.ok(first.reinforced);assert.equal(first.overlap,.32);assert.equal(first.latch,null);
 assert.equal(first.printCheck.rows.length,1);
 assert.ok(first.printCheck.pending);
 const compared=await compareDirections();
 assert.equal(compared.rows.length,3);
 assert.ok(compared.rows.every(r=>r.bed>0&&r.floating===0));
 assert.equal(compared.recommended,'flat');
 assert.equal(await key('mount').inputValue(),'side');assert.ok(Math.abs(first.axis[2])>.999);
 await key('bedEnd').selectOption('positive');assert.equal((await ready()).bedEnd,'positive');
 const priorHits=await page.locator('#canvas-host').evaluate(el=>JSON.parse(el.dataset.workshopPerformance).cacheHits);
 await key('bedEnd').selectOption('nearest');assert.deepEqual((await ready()).printCheck,compared);
 assert.ok(await page.locator('#canvas-host').evaluate(el=>JSON.parse(el.dataset.workshopPerformance).cacheHits)>priorHits);
 assert.equal(first.rampAngle,45);assert.ok(first.footWidth>1);
 const angle=dialog.locator('[data-role=hinge-angle]');
 assert.equal(await angle.textContent(),'0°');
 await action('hinge-flat').click();assert.equal(await angle.textContent(),'180°');
 assert.equal(await selectionPixels(),0);
 await action('hinge-closed').click();assert.equal(await angle.textContent(),'0°');
 await action('hinge-result').click();assert.equal(await angle.textContent(),'0°');
 await dialog.locator('[data-role=print-summary]').click();await action('use-pose').click();
 assert.equal((await ready()).printAngle,180);assert.ok(await key('rootFillet').isHidden());assert.ok(await key('bedEnd').isHidden());assert.ok(await key('extensionMode').isHidden());assert.ok(await key('retention').isHidden());
 await key('mount').selectOption('side');assert.equal((await ready()).printAngle,0);
 await key('bodyWall').fill('6');await dialog.locator('[data-role=error]').getByText(/開口が残りません/).waitFor();
 assert.ok(await action('apply').isDisabled());
 await key('bodyWall').fill('2.5');const thick=await ready();
 assert.ok(Math.abs(thick.capacity-6125)<.01);
 assert.equal(thick.thickness,first.thickness);
 await key('bodyMode').selectOption('keep');assert.ok(await key('bodyWall').isHidden());assert.ok(await key('latch').isHidden());assert.equal((await ready()).capacity,0);
 await key('bodyMode').selectOption('container');await key('bodyWall').fill('2');await ready();
 await key('recess').uncheck();const full=await ready();assert.ok(full.projection>first.projection+1);
 await key('recess').check();await ready();
 assert.ok(await key('sides').isHidden());
 await action('swap').click();await ready();assert.equal(await key('target').inputValue(),'b');
 await dialog.locator('[data-role=hinge-section]').check();
 await action('fit').click();await page.waitForTimeout(350);await page.screenshot({path:out+'/round.png'});
 assert.equal(await selectionPixels(),0);
 await closeBy('cancel');assert.equal((await save()).features.length,2);
 await page.locator('#fit').click();
 assert.ok(await selectionPixels()>1000);
 assert.equal(await page.locator('#canvas-host').getAttribute('data-selected-body-count'),'2');
 await page.locator('[data-task-mode=all]').click();await page.locator('#advanced-tools').click();
 await page.locator('#cad-command').selectOption('offsetHinge');await ready();
 await enterLegacyDimensions();
 await key('length').fill('2');
 await dialog.locator('[data-role=error]').getByText(/長さ/).waitFor();
 assert.ok(await action('apply').isDisabled());
 await key('length').fill('18');await ready();
 await key('rootFillet').fill('1.5');await ready();
 await closeBy('apply');
 const doc=await save(),f=doc.features.at(-1);
 assert.equal(f.name,'ヒンジ接合');assert.equal(f.spec.rootFillet,1.5);
 assert.equal(f.spec.type,'offsetHinge');assert.equal(f.outputs.length,2);
 assert.equal(f.spec.bodyWall,2);assert.equal(f.spec.wall,1.2);assert.equal(f.spec.bodyMode,'container');
 assert.deepEqual(f.outputs.map(o=>o.id),['a','b']);
 await writeFile(out+'/round.forma.json',JSON.stringify(doc));
 await exportPair('round',f);
 f.name='オフセットヒンジ'; // Previously saved default label
 await load(doc);
 assert.match(await page.locator('[data-history-feature="'+f.id+'"] .row-label').textContent(),/ヒンジ接合/);
 await page.locator('[data-history-feature="'+f.id+'"] .row-label').click();
 await ready();assert.equal(await key('bodyWall').inputValue(),'2');
 assert.equal(await size.inputValue(),'custom');assert.equal(await key('pinDiameter').inputValue(),'2.6');
 assert.equal(await key('rootFillet').inputValue(),'1.5');
 await key('bodyWall').fill('1.8');
 const opened=await ready();assert.equal(opened.bodyMode,'container');
 assert.ok(opened.capacity>first.capacity);
 await key('profile').selectOption('polygon');
 assert.equal(await key('sides').inputValue(),'6');
 const hex=await ready();assert.ok(hex.projection>first.projection&&hex.recess===0);
 await action('hinge-closed').click();
 await action('fit').click();await page.waitForTimeout(250);await page.screenshot({path:out+'/hex-closed.png'});
 const slider=dialog.locator('[data-role=hinge-open]');await slider.fill('90');
 assert.equal(await dialog.locator('[data-role=hinge-angle]').textContent(),'90°');
 await action('fit').click();await page.waitForTimeout(300);await page.screenshot({path:out+'/hex.png'});
 await closeBy('apply');
 const edited=await save();assert.equal(edited.features.at(-1).spec.profile,'polygon');
 assert.equal(edited.features.at(-1).spec.bodyMode,'container');assert.equal(edited.features.at(-1).spec.bodyWall,1.8);
 await page.locator('#undo').click();assert.equal((await save()).features.at(-1).spec.profile,'round');
 await page.locator('#redo').click();assert.equal((await save()).features.at(-1).spec.profile,'polygon');
 await writeFile(out+'/hex.forma.json',JSON.stringify(edited));
 await exportPair('hex',edited.features.at(-1));
 const old=structuredClone(doc);
 delete old.features.at(-1).spec.rootFillet;
 delete old.features.at(-1).spec.reinforce;delete old.features.at(-1).spec.retention;delete old.features.at(-1).spec.latch;
 delete old.features.at(-1).spec.bodyMode;delete old.features.at(-1).spec.bodyWall;delete old.features.at(-1).spec.extensionMode;
 await load(old);await page.locator('[data-history-feature="'+f.id+'"] .row-label').click();
 assert.equal((await ready()).bodyMode,'keep');assert.ok(await key('bodyWall').isHidden());
 assert.equal(await key('extensionMode').inputValue(),'single');
 assert.equal(await key('rootFillet').inputValue(),'0');
 assert.ok(!await key('reinforce').isChecked());assert.equal(await key('retention').inputValue(),'standard');
 await closeBy('cancel');
 // A box with a shallow lid. The single cavity crosses the horizontal seam.
 const box={...a,id:'base',name:'本体',width:36,height:26,depth:16,x:0,z:0};
 const lid={...box,id:'lid',name:'ふた',depth:7,z:16};
 await load({format:'forma-cad',version:1,features:[box,lid]});
 await page.locator('[data-task-mode=assembly]').click();
 await page.locator('[data-task-command=offsetHinge-tool]').click();
 const stacked=await ready();assert.ok(Math.abs(stacked.capacity-13376)<.01);
 assert.equal(stacked.printAngle,0);assert.equal(stacked.axisShift,0);assert.ok(Math.abs(stacked.extension-9)<.001);
 assert.equal(stacked.pinDiameter,3.9);
 await key('extensionMode').selectOption('center');
 const centre=await ready();
 assert.equal(centre.hingeCount,1);assert.equal(centre.totalLength,18);assert.equal(centre.extension,0);
 assert.ok(centre.onBed&&Math.abs(centre.supportHeight-9)<.001);
 assert.equal(centre.printCheck.rows.length,1);
 assert.equal((await compareDirections()).rows.length,2);
 assert.ok(await key('hingeCount').isHidden());assert.ok(await key('position').isHidden());
 assert.match(await dialog.locator('[data-role=center-warning]').textContent(),/要サポート.*9 mm/);
 await key('extensionMode').selectOption('single');await ready();
 assert.ok(await key('hingeCount').isVisible());
 await action('fit').click();await page.waitForTimeout(300);await page.screenshot({path:out+'/print.png'});
 await key('printPose').uncheck();assert.equal((await ready()).printAngle,0);
 assert.equal(await angle.textContent(),'0°');
 await slider.fill('105');await action('fit').click();await page.waitForTimeout(350);
 await page.screenshot({path:out+'/opened.png'});
 await closeBy('apply');
 const assembled=await save();await writeFile(out+'/box.forma.json',JSON.stringify(assembled));
 assert.equal(assembled.features.at(-1).spec.openAngle,105);
 assert.equal(assembled.features.at(-1).analysis.offsetHinge.printAngle,105);
 const hingeId=assembled.features.at(-1).id;
 await page.locator('[data-history-feature="'+hingeId+'"] .row-label').click();await ready();
 const degrees=dialog.locator('[data-role=hinge-degrees]');
 assert.equal(await degrees.inputValue(),'105');
 await degrees.fill('181');assert.ok(await action('apply').isDisabled());
 await degrees.fill('72.5');assert.equal(await slider.inputValue(),'72.5');
 await action('hinge-half').click();assert.equal(await degrees.inputValue(),'90');
 await action('hinge-result').click();
 await key('printPose').check();assert.ok((await ready()).aligned);
 assert.equal(await angle.textContent(),'0°');
 await closeBy('apply');
 const printed=await save();await writeFile(out+'/box-print.forma.json',JSON.stringify(printed));
 await exportPair('box-print',printed.features.at(-1));
 await load(printed);
 await page.locator('[data-history-feature="'+hingeId+'"] .row-label').click();
 assert.equal((await ready()).printAngle,0);
 await key('offset').fill('1.5');
 const moved=await ready();assert.ok(Math.abs(moved.footWidth-stacked.footWidth-1.5)<.001);
 await action('hinge-closed').click();await action('hinge-flat').click();
 assert.equal(await angle.textContent(),'180°');
 await closeBy('cancel');
 // A deep polygonal case and shallow lid must keep the pivot on the split.
 const outer=[[-16,-10],[0,-20],[16,-10],[16,10],[0,20],[-16,10]];
 for(const [name,features] of [
  ['hex-case',[box,lid].map((f,i)=>({...f,z:i?70:0,depth:i?13:70,profile:'region',region:{plane:'XY',offset:i?70:0,outer:outer.map(p=>p.map(v=>2*v)),holes:[]}}))],
  ['cylinder-case',[box,lid].map(f=>({...f,profile:'circle',diameter:36}))]
 ]){
  await load({format:'forma-cad',version:1,features});
  await page.locator('[data-task-mode=assembly]').click();
  await page.locator('[data-task-command=offsetHinge-tool]').click();
  await ready();await size.selectOption('large');await ready();
  await key('retention').selectOption('firm');assert.equal((await ready()).overlap,.48);
  assert.equal(await key('cover').isChecked(),false);
  assert.ok(await key('coverRidge').isHidden());
  if(name==='hex-case'){
   await key('cover').check();
   const covered=await ready();
   assert.equal(covered.cover.insertion,4);assert.equal(covered.bodyWall,4.2);
   assert.equal(covered.latch,null);assert.ok(await key('bodyWall').isHidden());
   assert.match(await dialog.locator('[data-role=cover-size]').textContent(),/1.55 mm/);
   await action('cover-view').click();
   assert.ok(await dialog.locator('[data-role=hinge-section]').isChecked());
   await action('cover-view').click();
   assert.equal(await dialog.locator('[data-role=hinge-section]').isChecked(),false);
   await key('cover').uncheck();
   assert.equal((await ready()).cover,undefined);
   assert.equal(await key('bodyWall').inputValue(),'2');
  }
  assert.ok(await key('latchMode').isHidden());
  assert.ok(await key('roundEdges').isChecked());
  assert.ok(await key('guideClearance').isHidden());
  assert.ok(await key('latchEngagement').isHidden());
  await key('latch').check();
  assert.equal((await ready()).latch.count,1);
  assert.ok(await key('latchWidth').isHidden());
  const fit=dialog.locator('[data-role=latch-fit]');
  assert.equal(await fit.inputValue(),'standard');
  assert.ok(await key('latchGrip').isChecked()&&await key('latchReinforce').isChecked());
  if(name==='hex-case'){
   await key('lidGuide').check();
   const guided=await ready();assert.equal(guided.guide.closedPlay,.22);
   await action('guide-view').click();assert.ok(await dialog.locator('[data-role=hinge-section]').isChecked());
   await action('guide-view').click();
   for(const [setting,value] of [['shallow',1.46],['deep',2.46]]){
    await fit.selectOption(setting);assert.equal((await ready()).latch.overlap,value);
   }
   await fit.selectOption('custom');await key('latchEngagement').fill('1.72');
   assert.equal((await ready()).latch.overlap,1.72);assert.equal(await fit.inputValue(),'custom');
   await fit.selectOption('standard');await ready();
  }
  assert.equal(await key('latchArmThickness').inputValue(),'1.8');
  assert.equal(await key('axialClearance').inputValue(),'0.3');
  if(name==='hex-case'){
   await key('latchMode').selectOption('symmetric');
   assert.equal((await ready()).latch.width,27);
   assert.match(await dialog.locator('[data-role=latch-size]').textContent(),/上端幅 27 mm/);
   await key('latchWidth').fill('20');
   await key('latchArmThickness').fill('1.9');
   await key('axialClearance').fill('0.32');
  }
  const locked=await ready();assert.ok(locked.latch.release>locked.latch.overlap);
  assert.equal(locked.latch.mounting,'wall');
  assert.equal(locked.latch.rootRadius,1.4);assert.equal(locked.latch.gripLength,2.4);
  assert.equal(locked.roundEdges,true);
  assert.equal(locked.latch.spring,name==='hex-case'?'central':'transverse');
  assert.match(await dialog.locator('[data-role=latch-help]').textContent(),/サポート/);
  assert.equal(locked.extensionMode,'single');
  assert.equal(locked.latch.count,1);
  assert.equal(locked.latch.tipLength,2.05);assert.equal(locked.latch.armThickness,name==='hex-case'?3.4:3.3);
  assert.equal(locked.axialClearance,name==='hex-case' ? .32 : .30);
  assert.ok(Math.abs(locked.latch.toothDepth-2.41)<1e-6);
  assert.match(await dialog.locator('[data-role=latch-size]').textContent(),/爪の掛かり 1\.96 mm・ふた側への突き出し 2\.41 mm・背板厚 3\.[34] mm/);
  assert.ok(locked.reinforced);
  if(name==='hex-case'){
   assert.ok(locked.printCheck.rows[0].bridge>35);
   await action('latch-view').click();await page.waitForTimeout(300);
   await page.screenshot({path:out+'/latch.png'});
   await dialog.locator('[data-role=print-summary]').click();
   await dialog.locator('[data-role=print-check]').evaluate(el=>el.scrollIntoView({block:'center'}));
   await page.screenshot({path:out+'/check.png'});
   await dialog.locator('[data-role=print-summary]').click();
   await key('printPose').uncheck();
   const closed=await ready();assert.ok(Math.abs(closed.pivot[2]-70.175)<.001);
   await action('fit').click();await page.waitForTimeout(250);await page.screenshot({path:out+'/tall-closed.png'});
   await action('hinge-flat').click();await page.waitForTimeout(250);await page.screenshot({path:out+'/tall-open.png'});
   await action('hinge-result').click();
   await key('printPose').check();
  }
  const shown=await ready();
  if(name==='hex-case')assert.ok(Math.abs(shown.totalLength-42.1)<.001);
  assert.equal(shown.pinDiameter,5.2);assert.ok(Math.abs(shown.outerDiameter-12.9)<.001);
  assert.equal(shown.printAngle,0);assert.ok(shown.aligned);assert.ok(Math.abs(shown.axis[2])>.9999);
  await action('fit').click();await page.waitForTimeout(300);await page.screenshot({path:out+'/'+name+'.png'});
  await closeBy('apply');
  const sample=await save();await writeFile(out+'/'+name+'.forma.json',JSON.stringify(sample));
  await exportPair(name,sample.features.at(-1));
  const last=sample.features.at(-1);
  await page.locator('[data-history-feature="'+last.id+'"] .row-label').click();await ready();
  assert.ok(await key('latch').isChecked());assert.equal(await key('retention').inputValue(),'firm');
  await key('retention').selectOption('strong');assert.equal((await ready()).overlap,.64);
  await key('extensionMode').selectOption('symmetric');
  const twin=await ready();
  assert.equal(twin.pinDiameter,5.2);assert.ok(Math.abs(twin.outerDiameter-12.92)<.001);
  assert.equal(await size.inputValue(),'large');
  assert.equal(twin.extensionMode,'symmetric');
  assert.ok(Math.abs(twin.totalLength-shown.length-2*shown.extension)<.001);
  assert.ok(Math.abs(twin.capacity-shown.capacity)<.001);
  assert.ok((await dialog.locator('[data-role=status]').textContent()).includes('両側に各'));
  if(name==='hex-case'){
   assert.ok(Math.abs(twin.totalLength-64)<.001);
   await key('printPose').uncheck();await ready();
   await action('hinge-flat').click();await page.waitForTimeout(300);
   await page.screenshot({path:out+'/tall-open-symmetric.png'});
   await action('hinge-result').click();
   await key('printPose').check();await ready();
  }
  await action('fit').click();await page.waitForTimeout(300);await page.screenshot({path:out+'/'+name+'-symmetric.png'});
  await closeBy('apply');
  const updated=await save();assert.equal(updated.features.at(-1).spec.extensionMode,'symmetric');
  assert.equal(updated.features.at(-1).spec.latchWidth,name==='hex-case'?20:undefined);
  assert.equal(updated.features.at(-1).spec.latchSpacing,undefined);
  await writeFile(out+'/'+name+'-symmetric.forma.json',JSON.stringify(updated));
  await exportPair(name+'-symmetric',updated.features.at(-1));
  await load(updated);await page.locator('[data-history-feature="'+last.id+'"] .row-label').click();
  const restored=await ready();
  assert.equal(restored.latch.mounting,'wall');
  assert.equal(!!restored.guide,name==='hex-case');
  assert.equal(restored.latch.gripLength,2.4);assert.equal(restored.latch.rootRadius,1.4);
  assert.equal(restored.latch.overlap,1.96);assert.equal(restored.roundEdges,true);
  assert.equal(restored.extensionMode,'symmetric');assert.equal(await key('retention').inputValue(),'strong');
  assert.equal(restored.latch.width,name==='hex-case'?20:3);
  assert.equal(restored.latch.flexThickness,name==='hex-case'?1.9:1.8);
  assert.equal(restored.axialClearance,locked.axialClearance);
  assert.equal(await key('latchMode').inputValue(),name==='hex-case'?'symmetric':'single');
  if(name==='hex-case'){
   await key('latchMode').selectOption('single');
   assert.equal((await ready()).latch.count,1);assert.ok(await key('latchWidth').isHidden());
   assert.equal(await key('extensionMode').inputValue(),'symmetric');
  }
  await key('retention').selectOption('firm');await ready();
  await key('extensionMode').selectOption('single');assert.equal((await ready()).totalLength,shown.totalLength);
  await closeBy('cancel');
 }
 // One row of independent bearings, a single cam, and view-only risk colours.
 {
  page.setDefaultTimeout(140000);
  const base={...defaults,id:'case',name:'試験用の本体',kind:'extrusion',width:128,height:54,depth:34,x:0,y:0,z:0};
  const top={...base,id:'lid',name:'試験用のふた',depth:14,z:34};
  await load({format:'forma-cad',version:1,features:[base,top]});
  await page.locator('[data-task-mode=assembly]').click();
  await page.locator('[data-task-command=offsetHinge-tool]').click();
  const role=k=>dialog.locator('[data-role="'+k+'"]');
  assert.equal(await key('hingeCount').inputValue(),'1');
  assert.ok(await key('hingePitch').isHidden());
  assert.ok(!await key('hingeDetent').isChecked());
  await key('hingeCount').selectOption('3');
  await key('hingePitch').fill('41');
  await key('hingeDetent').check();
  const h=await ready();
  assert.deepEqual(h.hingeCentres,[-41,0,41]);assert.equal(h.hingeCount,3);
  assert.deepEqual(h.detent.angles,[0,45,90,135,180]);assert.ok(h.poseGap>.2);
  await action('fit').click();
  await page.screenshot({path:out+'/triple.png'});
  await action('detent-view').click();
  assert.ok(await role('hinge-section').isChecked());
  await page.screenshot({path:out+'/detent.png'});
  await action('detent-view').click();
  await role('hinge-support').check();
  await role('support-report').getByText(/浮き/).waitFor();
  await page.screenshot({path:out+'/support.png'});
  assert.ok(await action('apply').isEnabled());
  await role('detent-after').getByText('135°').click();
  assert.equal(await role('hinge-angle').textContent(),'135°');
  await role('support-report').getByText(/浮き/).waitFor();
  await role('hinge-support').uncheck();assert.ok(await role('support-legend').isHidden());
  await action('hinge-closed').click();
  await closeBy('apply');
  const doc=await save(),feature=doc.features.at(-1);
  assert.equal(feature.spec.hingePitch,41);assert.equal(feature.spec.hingeCount,3);
  assert.equal(feature.spec.detentStep,45);assert.ok(feature.spec.hingeDetent);
  assert.equal(feature.spec.hingeSupport,undefined);
  await exportPair('indexed-hinge',feature);
  await load(doc);await page.locator('[data-history-feature="'+feature.id+'"] .row-label').click();
  assert.equal((await ready()).hingeCount,3);
  assert.ok(!await role('hinge-support').isChecked());
  assert.equal(await key('hingePitch').inputValue(),'41');
  await key('hingeCount').selectOption('2');await key('hingePitch').fill('0');
  await key('detentStep').selectOption('60');await key('detentStrength').selectOption('light');
  const edited=await ready();assert.ok(edited.hingePitch>50);assert.equal(edited.hingeCount,2);
  assert.ok(await action('hinge-half').isHidden());
  assert.deepEqual(edited.detent.angles,[0,60,120,180]);assert.equal(edited.detent.depth,.35);
  await role('detent-before').getByText('60°').click();
  await closeBy('apply');assert.equal((await save()).features.at(-1).spec.openAngle,60);
 }
 // Review is temporary. The sweep and cutting use the closed geometry,
 // including while editing a project saved in an open printing pose.
 {
  page.setDefaultTimeout(160000);
  const outline=[[-32,-20],[0,-40],[32,-20],[32,20],[0,40],[-32,20]];
  const features=[0,70].map((z,i)=>({...defaults,id:i?'lid':'case',name:i?'ふた':'本体',kind:'extrusion',
   profile:'region',depth:i?13:70,z,region:{plane:'XY',offset:z,outer:outline,holes:[]}}));
  await load({format:'forma-cad',version:1,features});
  await page.locator('[data-task-mode=assembly]').click();
  await page.locator('[data-task-command=offsetHinge-tool]').click();
  const field=k=>dialog.locator('[data-role="'+k+'"]');
  const preset=field('hinge-embed');
  const original=await ready();assert.equal(original.swing.rigid.length,0);
  await key('polygonMount').selectOption('edge');await ready();
  await key('cover').check();
  assert.ok(await key('coverAutoFit').isChecked());
  await key('coverAutoFit').uncheck();
  const raw=await ready();
  assert.ok(raw.swing.rigid.some(r=>r.from<=10&&r.to>=10));assert.ok(raw.swing.flex.length);
  console.log('before cut',raw.swing.rigid);
  await field('swing-positions').getByText(/干渉/).first().click();
  await field('swing-check').scrollIntoViewIfNeeded();await page.waitForTimeout(300);
  assert.ok(await action('swing-return').isVisible());
  assert.equal(await field('hinge-degrees').inputValue(),'0');
  await page.screenshot({path:out+'/swing-contact.png'});
  await action('swing-return').click();assert.ok(await action('swing-return').isHidden());
  await key('autoRelief').check();
  const cleared=await ready();
  assert.equal(cleared.swing.rigid.length,0);assert.ok(cleared.swing.relief.removed>0);
  assert.equal(cleared.cover.retention,raw.cover.retention);assert.ok(cleared.swing.flex.length);
  console.log('cut',cleared.swing.relief);
  await field('hinge-open').fill('10');await field('swing-check').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);await page.screenshot({path:out+'/swing-cut.png'});
  await closeBy('apply');
  const trimmed=await save(),saved=trimmed.features.at(-1);
  assert.equal(saved.spec.autoRelief,true);assert.equal(saved.spec.openAngle,10);
  await exportPair('clearance',saved);
  await load(trimmed);await page.locator('[data-history-feature="'+saved.id+'"] .row-label').click();
  assert.ok((await ready()).swing.relief.removed>0);assert.ok(await key('autoRelief').isChecked());
  await action('hinge-result').click();await preset.selectOption('auto');
  const optimised=await ready();
  assert.equal(optimised.optimisation.percent,100);assert.equal(optimised.projection,0);
  assert.equal(optimised.swing.rigid.length,0);assert.ok(optimised.swing.flex.length);
  await field('swing-positions').getByText(/掛かり/).first().click();
  await field('auto-depth').scrollIntoViewIfNeeded();await page.waitForTimeout(300);
  await page.screenshot({path:out+'/swing-optimised.png'});
  await closeBy('apply');const autoDoc=await save(),auto=autoDoc.features.at(-1);
  assert.ok(auto.spec.autoEmbed);assert.equal(auto.spec.openAngle,undefined);
  assert.equal(auto.spec.embedPercent,undefined);
  await exportPair('optimised',auto);
  await load(autoDoc);await page.locator('[data-history-feature="'+auto.id+'"] .row-label').click();
  assert.equal((await ready()).optimisation.percent,100);assert.equal(await preset.inputValue(),'auto');
  await preset.selectOption('25');await key('autoRelief').uncheck();
  const manual=await ready();assert.equal(manual.embedding.percent,25);
  assert.equal(manual.optimisation,undefined);assert.ok(manual.swing.rigid.length);
  await closeBy('cancel');
  console.log('swing checks, cuts, automatic depth and reopening passed');
 }
 // Recess the original barrel without shrinking it or opening the wall.
 {
  page.setDefaultTimeout(140000);
  const outline=[[-40,0],[-20,-32],[20,-32],[40,0],[20,32],[-20,32]];
  const features=[0,52].map((z,i)=>({...defaults,id:i?'lid':'case',name:i?'ふた':'本体',kind:'extrusion',
   profile:'region',depth:i?14:52,z,region:{plane:'XY',offset:z,outer:outline,holes:[]}}));
  await load({format:'forma-cad',version:1,features});
  await page.locator('[data-task-mode=assembly]').click();
  await page.locator('[data-task-command=offsetHinge-tool]').click();
  const preset=dialog.locator('[data-role=hinge-embed]');
  const old=await ready();
  assert.equal(await preset.inputValue(),'0');assert.equal(old.embedding,undefined);
  assert.ok(await action('embed-view').isHidden());
  await page.screenshot({path:out+'/outside.png'});
  await preset.selectOption('25');
  const partial=await ready();
  assert.equal(partial.embedding.percent,25);assert.ok(partial.capacity<old.capacity);
  assert.ok(Math.abs(old.projection-partial.projection-old.outerDiameter*.25)<1e-5);
  await preset.selectOption('50');
  const half=await ready();assert.equal(half.pinDiameter,old.pinDiameter);assert.equal(half.outerDiameter,old.outerDiameter);
  assert.ok(half.capacity<partial.capacity);
  assert.ok(Math.abs(old.projection-half.projection-old.outerDiameter*.50)<1e-5);
  assert.ok(half.onBed&&half.poseGap>.2);
  await preset.selectOption('75');
  const reduced=await ready();
  assert.ok(reduced.embedding.swing>0&&reduced.projection>0&&reduced.projection<half.projection);
  await preset.selectOption('100');
  const flush=await ready();
  assert.equal(flush.projection,0);assert.ok(flush.embedding.swing>reduced.embedding.swing);
  assert.equal(flush.pinDiameter,old.pinDiameter);assert.equal(flush.outerDiameter,old.outerDiameter);
  assert.ok(flush.capacity>0&&flush.capacity<reduced.capacity&&flush.onBed);
  assert.match(await dialog.locator('[data-role=embed-result]').textContent(),/→ 0\.00 mm/);
  await page.waitForTimeout(300);
  await page.screenshot({path:out+'/embedded.png'});
  const mode=key('polygonMount'),place=dialog.locator('[data-role=polygon-place]');
  assert.equal(await mode.inputValue(),'auto');assert.ok(await place.isHidden());
  await mode.selectOption('edge');
  const edge=await ready();assert.equal(edge.polygonMount.mode,'edge');
  assert.equal(await place.locator('option').count(),6);
  assert.equal(edge.polygonMount.angles[edge.polygonMount.selected],0);
  await page.screenshot({path:out+'/edge.png'});
  await place.selectOption({index:3});
  assert.equal((await ready()).polygonMount.selected,3);
  await place.selectOption({index:0});
  assert.equal((await ready()).polygonMount.selected,0);
  await mode.selectOption('corner');
  const vertex=await ready();assert.equal(vertex.polygonMount.mode,'corner');
  assert.equal(vertex.polygonMount.angles.length,6);
  assert.ok(Math.abs(vertex.polygonMount.angles[vertex.polygonMount.selected]-32.00538)<.001);
  const plan=dialog.locator('[data-role=polygon-plan]');
  await plan.click({position:{x:14,y:50}});
  const selectedCorner=await ready();
  assert.equal(selectedCorner.polygonMount.selected,1);
  assert.equal(selectedCorner.projection,0);
  await page.screenshot({path:out+'/corner.png'});
  await action('embed-view').click();
  assert.ok(await dialog.locator('[data-role=hinge-section]').isChecked());
  await page.waitForTimeout(350);await page.screenshot({path:out+'/section.png'});
  await action('embed-view').click();
  assert.ok(!await dialog.locator('[data-role=hinge-section]').isChecked());
  await action('hinge-flat').click();await action('hinge-result').click();
  await closeBy('apply');
  const doc=await save(),feature=doc.features.at(-1);
  assert.equal(feature.spec.embedPercent,100);
  assert.equal(feature.spec.polygonMount,'corner');assert.equal(feature.spec.azimuth,90);
  await exportPair('recessed',feature);
  console.log('recess (mm)',old.projection,partial.projection,half.projection,reduced.projection,flush.projection);
  await load(doc);await page.locator('[data-history-feature="'+feature.id+'"] .row-label').click();
  assert.equal((await ready()).embedding.percent,100);
  assert.equal(await preset.inputValue(),'100');
  assert.equal(await mode.inputValue(),'corner');assert.equal(await place.inputValue(),'90');
  await mode.selectOption('auto');assert.equal((await ready()).polygonMount,undefined);
  await preset.selectOption('custom');
  await key('embedPercent').fill('100.1');
  await dialog.locator('[data-role=error]').getByText(/埋め込み量/).waitFor();
  assert.ok(await action('apply').isDisabled());
  await key('embedPercent').fill('87.5');
  const inset=await ready();assert.equal(inset.embedding.percent,87.5);
  assert.ok(inset.projection>0&&inset.projection<reduced.projection);
  await key('embedPercent').fill('37.5');
  const custom=await ready();assert.equal(custom.embedding.percent,37.5);
  assert.ok(custom.projection>half.projection&&custom.projection<partial.projection);
  await preset.selectOption('0');
  const restored=await ready();
  assert.equal(restored.projection,old.projection);
  assert.ok(Math.abs(restored.capacity-old.capacity)<.001);
  await closeBy('cancel');
 }
 assert.deepEqual(errors,[]);console.log('offset hinge browser OK',url);
}catch(error){
 await page.screenshot({path:out+'/failure.png'});console.error(errors,await dialog.locator('[data-role=error]').textContent().catch(()=>''));throw error;
}finally{await browser.close();if(!remote)await new Promise(ok=>server.close(ok));}
