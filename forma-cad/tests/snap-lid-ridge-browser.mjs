import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import {chromium} from 'playwright';
import {decodeProjectDocument} from '../src/project-codec.js';
import {defaults} from '../src/geometry.js';

const root=path.resolve('dist'),remote=process.argv[2],out='.sites-runtime/lid-468/browser'+(remote?'-pages':'');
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
page.setDefaultTimeout(100000);
async function ready(){
 await page.waitForFunction(()=>!!document.querySelector('#canvas-host').dataset.workshopPreview||!!document.querySelector('#part-workshop-dialog [data-role=error]').textContent);
 assert.equal(await dialog.locator('[data-role=error]').textContent(),'');
 assert.ok(await action('apply').isEnabled());
 return JSON.parse(await page.locator('#canvas-host').getAttribute('data-workshop-preview'));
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
try{
 await page.addInitScript(()=>{delete window.showSaveFilePicker;});
 if(remote)await page.route('https://**',route=>['GET','HEAD'].includes(route.request().method())&&new URL(route.request().url()).origin===new URL(url).origin?route.continue():route.abort());
 await page.goto(url);await page.locator('#canvas-host canvas').waitFor();
 const a={...defaults,kind:'extrusion',id:'body',name:'本体',width:80,height:50,depth:30};
 const project={format:'forma-cad',version:1,features:[a,{...a,id:'lid',name:'蓋',z:30,depth:12}]};
 const field=k=>page.locator('#snap-lid-'+k);
 async function snapReady(){
  await page.waitForFunction(()=>!document.getElementById('snap-lid-apply').disabled);
  assert.match(await field('info').textContent(),/干渉なし/);
 }
 const close=(v,x)=>assert.ok(Math.abs(v-x)<1e-6,v+' != '+x);
 await load(project);
 await page.locator('[data-task-mode=all]').click();
 await field('tool').click();
 await snapReady();
 await field('dialog').locator('[data-guide-view=detail]').click();
 assert.equal(await field('ridge').inputValue(),'0.4');
 assert.match(await field('ridgeWidth').getAttribute('placeholder'),/1.10/);
 assert.ok(!await field('leadIn').isChecked()&&!await field('playPads').isChecked());
 await field('leadIn').check();await field('playPads').check();
 await field('lockGroove').check();
 await field('ridge').fill('0.50');
 await field('ridgeWidth').fill('1.40');
 await snapReady();
 await field('section').click();
 const panel=field('section-panel');
 await panel.waitFor({state:'visible'});
 assert.match(await panel.textContent(),/根元幅 1.40 mm/);
 assert.match(await panel.textContent(),/山先のすき間 0.15 mm/);
 assert.match(await panel.textContent(),/0.40 \/ 1.60 mm/);
 console.log('Snap section',await panel.locator('svg title').textContent());
 await field('ridge').evaluate(el=>el.scrollIntoView({block:'center'}));
 await page.screenshot({path:out+'/fit.png'});
 await panel.screenshot({path:out+'/section.png'});
 await panel.locator('[data-snap-focus=entry]').click();
 assert.match(await panel.textContent(),/片側すき間 0.13 mm/);
 assert.match(await panel.textContent(),/本体 C 0.30 mm/);
 assert.match(await panel.textContent(),/蓋 C 0.30 mm/);
 assert.match(await panel.locator('.snap-section-metrics').textContent(),/0.12 \/ 0.13 mm/);
 assert.ok(await panel.evaluate(el=>el.scrollHeight<=el.clientHeight+1),'all entry dimensions should fit the panel');
 await field('leadIn').evaluate(el=>el.scrollIntoView({block:'center'}));
 await page.screenshot({path:out+'/controls.png'});
 await panel.screenshot({path:out+'/entry.png'});
 await panel.locator('.snap-section-close').click();
 if(!remote){
  await field('preset-name').fill('PETG A1 mini');
  await field('preset-save').click();
  assert.match(await field('preset-status').textContent(),/保存しました/);
  await field('playPadHeight').fill('0.25');
  await page.waitForFunction(()=>document.getElementById('snap-lid-error').textContent.includes('突起の出幅'));
  assert.ok(await field('apply').isDisabled());
  await field('playPads').uncheck();await field('leadIn').uncheck();
  await field('ridge').fill('0.65');
  await page.waitForFunction(()=>document.getElementById('snap-lid-error').textContent.includes('溝の底'));
  assert.ok(await field('apply').isDisabled());
  await field('ridge').fill('0.50');
  await field('ridgeWidth').fill('3.30');
  await page.waitForFunction(()=>document.getElementById('snap-lid-error').textContent.includes('斜面'));
  assert.ok(await field('apply').isDisabled());
  await field('lockGroove').uncheck();
  await field('ridgeWidth').fill('');
  await snapReady();
  assert.match(await field('ridgeWidth').getAttribute('placeholder'),/1.30/);
  await field('preset-apply').click();await snapReady();
  assert.equal(await field('ridgeWidth').inputValue(),'1.4');
  assert.ok(await field('lockGroove').isChecked());
  assert.ok(await field('leadIn').isChecked()&&await field('playPads').isChecked());
  assert.equal(await field('playPadHeight').inputValue(),'0.12');
  console.log('Preset, height, width and collision messages OK');
 }
 await field('apply').click();await field('dialog').waitFor({state:'hidden'});
 const saved=await save(),feature=saved.features.at(-1);
 assert.equal(feature.spec.ridgeWidth,1.4);assert.equal(feature.spec.grooveDepth,.4);
 close(feature.spec.grooveWidth,1.6);close(feature.analysis.ridgeFit.retention,.25);
 assert.equal(feature.spec.entryChamfer,.3);assert.equal(feature.spec.playPadHeight,.12);
 assert.equal(feature.analysis.entry.pad.sites.length,8);
 await load(saved);
 await page.locator('[data-history-feature="'+feature.id+'"] .row-label').click();await snapReady();
 assert.ok(await field('lockGroove').isChecked());assert.equal(await field('ridgeWidth').inputValue(),'1.4');
 assert.equal(await field('entrySide').inputValue(),'both');
 assert.equal(await field('entryChamfer').inputValue(),'0.3');
 assert.ok(await field('playPads').isChecked());
 await field('cancel').click();
 console.log('Reopened saved snap lid with frozen groove');
 const box={...a,id:'base',width:36,height:26,depth:16,x:0,z:0};
 const lid={...box,id:'lid',name:'ふた',depth:7,z:16};
 await load({format:'forma-cad',version:1,features:[box,lid]});
 await page.locator('[data-task-mode=assembly]').click();
 await page.locator('[data-task-command=offsetHinge-tool]').click();
 await ready();
 const ribs=key('coverSupportless'),status=dialog.locator('[data-role=supportless-result]');
 const fit=key('coverAutoFit'),repair=dialog.locator('[data-role=cover-repair-result]');
 assert.ok(await ribs.isHidden()&&await fit.isHidden());
 await key('cover').check();
 const first=await ready(),firstCover=first.cover;
 assert.ok(await fit.isVisible()&&await fit.isChecked()&&first.coverAutoFit);
 assert.ok(await key('autoRelief').isHidden());
 // On this shallow box the available bevel cannot clear the entire swing.
 // The default must report the residual collision without a partial cut.
 assert.ok(first.swing.rigid.length>0);
 assert.equal(first.swing.relief,undefined);
 assert.match(await repair.textContent(),/干渉が残るため未加工/);
 await fit.uncheck();
 const unfitted=await ready();
 assert.equal(unfitted.coverAutoFit,undefined);
 assert.deepEqual(unfitted.swing.rigid,first.swing.rigid);
 assert.equal(await repair.textContent(),'');
 assert.ok(await key('autoRelief').isEnabled()&&await ribs.isChecked());
 assert.ok(await ribs.isVisible()&&await ribs.isChecked()&&firstCover.supportless.applied);
 assert.ok((await status.textContent()).includes('リブ '+firstCover.supportless.count+' 本'));
 await ribs.uncheck();assert.equal((await ready()).cover.supportless,undefined);
 assert.equal(await status.textContent(),'');
 await ribs.check();assert.ok((await ready()).cover.supportless.applied);
 await dialog.locator('[data-guide-view=detail]').click();
 assert.ok(await ribs.isVisible()&&await ribs.isChecked());
 assert.ok(await fit.isVisible()&&!await fit.isChecked());
 await fit.check();assert.equal((await ready()).coverAutoFit,true);
 const lock=dialog.locator('#hinge-cover-lockGroove'),width=dialog.locator('#hinge-cover-ridgeWidth');
 await lock.check();await key('coverRidge').fill('0.48');await width.fill('1.32');
 const option=k=>dialog.locator('#hinge-cover-'+k);
 assert.equal(await option('frontRidge').count(),0);
 const layout=option('ridgeLayout');
 assert.equal(await layout.inputValue(),'all');
 assert.match(await dialog.locator('[data-layout-help]').textContent(),/ヒンジ側を含む全周/);
 await option('leadIn').check();await option('playPads').check();
 const paired=await ready();
 assert.equal(paired.cover.entry.layout.mode,'all');
 assert.equal(paired.cover.entry.ridgeEnd,undefined);
 close(paired.cover.entry.pad.gap,.13);
 if(!remote){
  await layout.selectOption('face');
  assert.equal((await ready()).cover.entry.layout.mode,'face');
  await layout.selectOption('all');
  const restored=(await ready()).cover;
  assert.equal(restored.entry.layout.mode,'all');
  assert.equal(restored.ridgeDirection,undefined);
  assert.equal(restored.entry.ridgeEnd,undefined);
 }
 close(paired.cover.ridgeFit.width,1.32);close(paired.cover.ridgeFit.tipGap,.17);
 await option('leadIn').evaluate(el=>el.scrollIntoView({block:'center'}));
 await page.screenshot({path:out+'/hinge.png'});
 await closeBy('apply');
 const projectWithCover=await save(),hinged=projectWithCover.features.at(-1);
 assert.equal(hinged.spec.coverEntryChamfer,.30);assert.equal(hinged.spec.coverPlayPadHeight,.12);
 assert.equal(hinged.spec.coverFrontRidge,undefined);
 assert.equal(hinged.spec.coverSupportless,true);
 assert.equal(hinged.spec.coverAutoFit,true);
 assert.equal(hinged.spec.coverRidgeWidth,1.32);assert.equal(hinged.spec.coverGrooveDepth,.4);
 // Simulate a project written with the former default. Editing must use
 // the selected layout and shed the obsolete flag when saving.
 hinged.spec.coverFrontRidge=true;
 delete hinged.spec.coverSupportless;
 delete hinged.spec.coverAutoFit;
 delete hinged.analysis.offsetHinge.cover.supportless;
 delete hinged.analysis.offsetHinge.coverAutoFit;
 await load(projectWithCover);
 await page.locator('[data-history-feature="'+hinged.id+'"] .row-label').click();
 const reopened=await ready();
 assert.equal(await layout.inputValue(),'all');
 assert.equal(reopened.cover.entry.ridgeEnd,undefined);
 assert.equal(reopened.cover.frontRidge,undefined);
 assert.equal(await ribs.isChecked(),false);
 assert.equal(reopened.cover.supportless,undefined);
 assert.equal(await fit.isChecked(),false);
 assert.equal(reopened.coverAutoFit,undefined);
 assert.ok(await lock.isChecked());assert.equal(await width.inputValue(),'1.32');
 assert.ok(await option('playPads').isChecked()&&await option('leadIn').isChecked());
 await key('cover').uncheck();assert.equal((await ready()).cover,undefined);
 await key('cover').check();assert.equal((await ready()).cover.entry.layout.mode,'all');
 await closeBy('apply');
 const savedCover=(await save()).features.at(-1).spec;
 assert.equal(savedCover.coverFrontRidge,undefined);
 assert.equal(savedCover.coverSupportless,false);
 assert.equal(savedCover.coverAutoFit,false);
 assert.deepEqual(errors,[]);
 console.log('Hinged mode retained body-only fit in history',url);
}catch(e){
 console.error('Page errors',errors,await page.locator('#snap-lid-error').allTextContents(),await dialog.locator('[data-role=error]').allTextContents());
 await page.screenshot({path:out+'/failure.png'});throw e;
}finally{await browser.close();if(!remote)await new Promise(ok=>server.close(ok));}
