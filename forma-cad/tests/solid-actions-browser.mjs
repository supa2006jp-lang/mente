import {chromium} from 'playwright';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {defaults} from '../src/geometry.js';
import {verifySelectionAssist} from './selection-assist-browser.mjs';
import {verifySelectionTools} from './selection-toolkit-browser.mjs';
import {verifySelectionScope} from './selection-scope-browser.mjs';

const remote=process.argv.slice(2).find(a=>/^https?:/.test(a));
const only=process.argv.find(a=>a.startsWith('--only='))?.slice(7).split(',');
const root=path.resolve(process.argv.find(a=>a.startsWith('--dist='))?.slice(7)||'dist'),out='.sites-runtime/solid-actions/live'+(remote?'-pages':'');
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

// Release the geometry worker, GPU buffers and document between scenarios.
async function verify(scenario){
 const browser=await chromium.launch({channel:'chrome',headless:true,args:[
  '--renderer-process-limit=1','--disable-gpu-compositing','--disable-gpu-rasterization',
  '--disable-accelerated-2d-canvas','--num-raster-threads=1','--disable-extensions','--disable-background-networking',
  '--js-flags=--max-old-space-size=160 --optimize-for-size --max-semi-space-size=4 --liftoff-only','--use-angle=d3d11','--enable-webgl','--in-process-gpu',
 ]});
 const page=await browser.newPage({viewport:{width:1440,height:920},deviceScaleFactor:process.argv.includes('--full')?1:.65});
 page.setDefaultTimeout(25000);
 const errors=[],q=selector=>page.locator(selector);
 page.on('pageerror',e=>{errors.push(e.message);console.log('page',e.message);});
 let approve=false;
 page.on('dialog',d=>{
  if(d.type()!=='confirm')return d.accept(d.defaultValue());
  if(!approve)return d.dismiss();
  approve=false;return d.accept();
 });
 const tool=id=>q('#'+id).evaluate(b=>b.click());
 async function screen(point){
  const host=q('#canvas-host'),canvas=q('#canvas-host canvas').first();
  const r=await canvas.boundingBox(),pose=JSON.parse(await host.getAttribute('data-camera-state'));
  const clip=JSON.parse(await host.getAttribute('data-camera-clip')),halfWidth=100*r.width/r.height;
  const c=new THREE.OrthographicCamera(-halfWidth,halfWidth,100,-100,...clip);
  c.position.fromArray(pose);c.quaternion.fromArray(pose,3);c.zoom=pose[7];
  c.updateProjectionMatrix();c.updateMatrixWorld(true);
  const p=new THREE.Vector3(...point).project(c);
  return [r.x+(p.x+1)*r.width/2,r.y+(1-p.y)*r.height/2];
 }

 const save=async()=>{
  const download=page.waitForEvent('download');
  await q('#save').click();
  return JSON.parse(await fs.readFile(await (await download).path(),'utf8'));
 };
 const loadPlate=async sample=>{
   await q('#file').setInputFiles({name:'solid-actions-test.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(sample))});
  await q('#project-preview-open').click({timeout:95000});await q('#project-load-preview').waitFor({state:'hidden'});
  await q('#fit').click();
  await page.waitForTimeout(450);
 };
 const openHole=async point=>{
  await tool('cut-tool');
  await q('#hole-panel').waitFor();
  assert.ok(await q('#hole-multi').isEnabled());
  await page.mouse.click(...await screen(point));
  await q('#hole-position').filter({hasText:'中心：'}).waitFor();
 };
 const applyHole=async()=>{
  assert.equal(await q('#hole-error').textContent(),'');
  await q('#hole-apply').click();
  await page.waitForFunction(()=>document.getElementById('hole-panel').hidden||!!document.getElementById('hole-error').textContent,null,{timeout:140000});
  assert.equal(await q('#hole-error').textContent(),'');
 };
 try{
  await page.addInitScript(()=>window.showSaveFilePicker=undefined);
  // Preserve coverage of the grouped navigation alongside the default list.
  if(!/^(brief|flat|assist|scope)-/.test(scenario))await page.addInitScript(()=>localStorage.setItem('forma.solid.menu-view.v2','standard'));
  if(scenario==='flat-frequency')await page.addInitScript(()=>localStorage.setItem('forma.solid-actions.v1',JSON.stringify({
   pins:['photo-selected-face'],recent:['drawing-tool','photo-selected-face'],
   usage:['form-tool','drawing-tool','mirror-join-selected-face','drawing-tool','mirror-join-selected-face']
  })));
  if(remote)await page.route('https://**',route=>['GET','HEAD'].includes(route.request().method())&&new URL(route.request().url()).origin===new URL(remote).origin?route.continue():route.abort());
  await page.goto(remote||'http://127.0.0.1:'+server.address().port+'/');
  await q('#forma-manual-style').waitFor({state:'attached',timeout:70000});

  const box={...defaults,id:'b',name:'試験板',kind:'extrusion',width:60,height:40,depth:10};
  const h=id=>q('#hole-'+id), sample=(...features)=>({format:'forma-cad',version:1,features});
  const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-4,x+' != '+y);
  const capture=async name=>{await page.waitForTimeout(200);await page.screenshot({path:out+'/'+name+'.png'});};
  const menu=q('#solid-actions'),search=menu.locator('input[type=search]'),group=id=>menu.locator('[data-category="'+id+'"]');
  const action=id=>menu.locator('.solid-command-list [data-command="'+id+'"]');
  const primary=menu.locator('.solid-hole-link button').first();
  const click=async (p,opts)=>{await page.mouse.click(...await screen(p),opts);await page.waitForTimeout(220);};
  const escape=async()=>{await page.keyboard.press('Escape');await page.waitForTimeout(130);};
  const quick=id=>menu.locator('.solid-shortcuts [data-feature="'+id+'"]');
  const inlineEdit=menu.locator('.solid-inline'),fieldKey=id=>inlineEdit.locator('[data-key="'+id+'"]');
  const inlineBtn=id=>inlineEdit.locator('[data-inline="'+id+'"]');
  const status=inlineEdit.locator('.solid-inline-status');
  const compare=inlineBtn('compare');
  const applied=async()=>{
   await page.waitForFunction(()=>document.querySelector('.solid-inline').hidden||
    !!document.querySelector('.solid-inline-status[data-error]'),null,{timeout:120000});
   if(await inlineEdit.isVisible())assert.fail(await status.innerText());
  };
  const topView=async()=>{
   await q('[data-view=top]').first().click();await page.waitForTimeout(560);
  };
  const size=menu.locator('.solid-size'),guide=q('.solid-action-guide');
  const copied=async()=>{
   await page.waitForFunction(()=>document.querySelector('.solid-action-guide').hasAttribute('data-error')||
    document.querySelector('.solid-action-guide').innerText.includes('1件'),null,{timeout:110000});
   assert.doesNotMatch(await guide.innerText(),/確認して|調整して/);assert.match(await guide.innerText(),/1件/);
  };
  const testBore=(id,x,y)=>({...box,id,name:'丸穴 '+id,profile:'circle',hole:true,target:'b',operation:'cut',diameter:4,depth:-6,x,y,z:10});
  const snapPlate=()=>sample(box,testBore('first',-14,-7),testBore('second',8,11));
  if(scenario.startsWith('assist-'))await verifySelectionAssist(scenario,{page,q,screen,loadPlate,topView,escape,save,box,sample,testBore,capture,menu,tool});
  if(scenario.startsWith('assist-'))await verifySelectionTools(scenario,{page,q,screen,loadPlate,topView,escape,save,box,sample,testBore,capture,menu,tool});
  if(scenario.startsWith('scope-'))await verifySelectionScope(scenario,{page,q,screen,loadPlate,topView,escape,save,box,sample,testBore,capture,menu,tool});
  if(scenario==='face-hit'){
   const host=q('#canvas-host'),mode=q('#selection-mode');
   const pick=async(tag,[x,y],expected,selection='auto')=>{
    await mode.selectOption(selection);
    await page.mouse.move(x,y);
    await page.waitForTimeout(130);
    const hover=await host.getAttribute('data-hover-edge')==='true';
    await page.mouse.click(x,y);
    await page.waitForTimeout(250);
    const state=await host.evaluate(n=>({faces:n.dataset.selectedFaceCount,edges:n.dataset.selectedEdgeCount}));
    console.log(tag,selection,{hover,...state});
    assert.equal(state[expected==='edge'?'edges':'faces'],'1',tag+' selection');
    assert.equal(hover,expected==='edge',tag+' hover');
    if(tag==='inside'){
     const choices=q('#selection-candidates');
     await choices.locator('[data-toggle]').click();
     await choices.locator('[data-type-filter]').selectOption('edge');
     assert.ok(await choices.locator('[data-candidate-index]').count()>0,'nearby edges retained as alternatives');
    }
    await escape();await page.waitForTimeout(120);
   };
   await loadPlate(sample(box));await topView();
   const [x,y]=await screen([30,8,10]);
   await pick('inside',[x-6,y],'face');
   await pick('near boundary',[x-3,y],'face');
   await pick('on line',[x-1,y],'edge');
   await pick('outside silhouette',[x+6,y],'edge');
   await pick('explicit edge',[x-7,y],'edge','edge');
   await pick('explicit face',[x-1,y],'face','face');
   await pick('near midpoint',[x-6,(await screen([30,0,10]))[1]],'face');
   await page.mouse.move(x-1,y);await page.mouse.move(x-6,y);
   await page.waitForTimeout(110);
   assert.equal(await host.getAttribute('data-hover-edge'),'false','last move leaves the edge');
   for(const [toolId,selection,expected] of [['direct-chamfer','auto','face'],['direct-fillet','edge','edge']]){
    await mode.selectOption(selection);
    await tool(toolId);
    await q('#tools-dialog').waitFor();
    await page.waitForFunction(()=>!document.getElementById('cad-apply').disabled);
    const [cx,cy]=await screen([-30,-8,10]);
    await page.mouse.move(cx+6,cy);await page.waitForTimeout(160);
    assert.equal(await host.getAttribute('data-workflow-hover'),expected,toolId+' hover');
    await page.mouse.click(cx+6,cy);
    await page.waitForFunction(kind=>document.getElementById('canvas-host').dataset[kind]==='1',
     expected==='edge'?'selectedEdgeCount':'selectedFaceCount', {timeout:4500});
    console.log(toolId,selection,expected);
    await escape();await q('#tools-dialog').waitFor({state:'hidden'});
    await escape();
   }
   await loadPlate(sample(box,testBore('hole',5,7)));await topView();
   const rim=await screen([7,7,10]);
   await pick('next to hole',[rim[0]+5,rim[1]],'face');
   await pick('hole rim',[rim[0]+1,rim[1]],'edge');
   await loadPlate(sample({...box,mode:'thin',wall:.45,side:'inside'}));await topView();
   const outer=await screen([30,8,10]),inner=await screen([29.55,8,10]);
   const width=outer[0]-inner[0];console.log('thin wall projected width',width);
   assert.ok(width>1&&width<4,'exercise a face narrower than two edge tolerances');
   await pick('thin wall centre',[(outer[0]+inner[0])/2,outer[1]],'face');
   await pick('thin wall at midpoint',[(outer[0]+inner[0])/2,(await screen([30,0,10]))[1]],'face');
   console.log('PASS automatic face and edge selection on a plate, hole and thin wall');
  }
  if(scenario==='flat-layout'){
   const panel=q('#measurement'),scale=panel.locator('.solid-scale'),edit=panel.locator('.solid-organize-open');
   const arranged=id=>menu.locator('[data-arrange="'+id+'"]'),other=menu.locator('.solid-other-toggle');
   const list=menu.locator('.solid-command-list'),fly=menu.locator('.solid-other-items');
   const organizer=menu.locator('.solid-organize');
   const btn=label=>organizer.getByRole('button',{name:label,exact:true});
   const order=()=>list.locator('.solid-row > button:first-child:visible').evaluateAll(nodes=>nodes.map(b=>b.dataset.command));
   await loadPlate(sample(box));await topView();await q('#selection-mode').selectOption('body');await click([7,4,10]);
   await menu.waitFor();
   assert.equal(await size.locator('.solid-owner').count(),1);
   assert.match(await size.innerText(),/試験板.*60 × 40 × 10/);
   assert.equal(await panel.locator('#measurement-title:visible,#measurement-length:visible,#measurement-face-body:visible').count(),0);
   assert.equal(await action('direct-fillet').locator('.solid-command-icon svg').count(),1);
   await page.mouse.move(1300,500);
   const pin=action('pin-split-tool');
   assert.equal(await pin.evaluate(b=>getComputedStyle(b).opacity),'0');
   await action('split-tool').hover();
   assert.equal(await pin.evaluate(b=>getComputedStyle(b).opacity),'1');
   await pin.click();await page.mouse.move(1300,500);
   assert.equal(await pin.getAttribute('aria-pressed'),'true');
   assert.equal(await pin.evaluate(b=>getComputedStyle(b).opacity),'1');
   await pin.click();
   const w=await q('#canvas-host').evaluate(e=>Math.min(580,Math.max(304,e.clientWidth*.46)));
   assert.equal(await scale.inputValue(),'75');
   for(const percent of [65,100,75,85]){
    await scale.selectOption(String(percent));
    assert.ok(Math.abs((await panel.boundingBox()).width-w*percent/100)<2);
    assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   }
   await other.click();await capture('layout-flyout');
   const side=await fly.boundingBox(),bounds=await panel.boundingBox(),canvas=await q('#canvas-host').boundingBox();
   assert.equal(await fly.getAttribute('popover'),'manual');
   assert.ok(side.x>=bounds.x+bounds.width-1||side.x+side.width<=bounds.x+1,JSON.stringify({bounds,side}));
   assert.ok(side.x>=canvas.x&&side.x+side.width<=canvas.x+canvas.width+1,JSON.stringify({canvas,side}));
   await fly.getByRole('button',{name:'閉じる'}).click();
   assert.equal(await other.getAttribute('aria-expanded'),'false');
   const original=await order();
   await edit.click();
   await arranged('split-tool').dragTo(arranged('body-quick-move'),{targetPosition:{x:4,y:8}});
   assert.equal(await menu.locator('[data-zone=main] button').first().getAttribute('data-arrange'),'split-tool');
   await arranged('body-quick-copy').click();await btn('その他へ').click();
   assert.equal(await menu.locator('[data-zone=other] [data-arrange=body-quick-copy]').count(),1);
   await arranged('drawing-tool').click();await btn('一覧へ').click();
   await btn('前へ').click();await capture('layout-editor');
   await btn('完了').click();
   assert.equal((await order())[0],'split-tool');
   assert.ok(await action('drawing-tool').isVisible());assert.equal(await action('body-quick-copy').count(),0);
   await search.fill('移動（複製）');assert.ok(await action('body-quick-copy').isVisible());await escape();
   await edit.click();await btn('標準に戻す').click();await escape();
   assert.equal((await order())[0],'split-tool');
   await menu.locator('[data-pick=face]').click();await action('extrude').waitFor();
   assert.equal(await action('split-tool').count(),0);
   await menu.locator('[data-pick=body]').click();await action('split-tool').waitFor();
   assert.equal((await order())[0],'split-tool');
   await page.reload();await q('#forma-manual-style').waitFor({state:'attached',timeout:70000});
   await loadPlate(sample({...box,id:'another',name:'別の板'}));await topView();
   await q('#selection-mode').selectOption('body');await click([9,4,10]);await menu.waitFor();
   assert.equal(await scale.inputValue(),'85');assert.equal((await order())[0],'split-tool');
   assert.equal(await action('body-quick-copy').count(),0);
   await edit.click();await btn('標準に戻す').click();await btn('完了').click();
   assert.deepEqual(await order(),original.map(id=>id.replace('edit-b','edit-another')));
   await scale.selectOption('100');await page.setViewportSize({width:990,height:700});await page.waitForTimeout(300);
   await other.click();assert.equal(await fly.getAttribute('popover'),null);
   assert.ok(await action('drawing-tool').isVisible());await escape();
   assert.equal(await fly.isVisible(),false);
   console.log('PASS scale, summary, hover/star, flyout, drag, touch controls, reset, cancel and per-selection persistence');
  }
  if(scenario==='flat-extrusion'){
   await loadPlate(sample(box));await topView();await q('#selection-mode').selectOption('face');
   await click([7,4,10]);await action('extrude').click();await q('#viewport-depth').fill('6');
   await q('#extrude-distance button[type=submit]').click();
   await page.waitForFunction(()=>document.getElementById('extrude-distance').hidden||
    document.getElementById('extrusion-join-preview-confirm')?.getClientRects().length);
   const confirm=q('#extrusion-join-preview-confirm');
   if(await confirm.isVisible())await confirm.click();
   await q('#extrude-distance').waitFor({state:'hidden'});
   const saved=await save();assert.equal(saved.features.at(-1).target,'b');
   await q('#bodies [data-body-id=b] .row-label').click();await menu.waitFor();
   for(const id of ['direct-fillet','direct-chamfer']){
    assert.equal(await menu.locator('.solid-next [data-command="'+id+'"]').count(),1);
    assert.equal(await action(id).count(),1);
   }
   await capture('next-extrusion');
   console.log('PASS extrusion suggests available fillet and chamfer commands once');
  }
  if(scenario==='flat-next'){
   await loadPlate(sample(box));await topView();await q('#selection-mode').selectOption('body');
   await click([7,4,10]);await menu.waitFor();assert.equal(await menu.locator('.solid-next').count(),0);
   await escape();await openHole([0,0,10]);await h('through').check();await h('diameter').fill('8');await applyHole();
   await q('#bodies [data-body-id=b] .row-label').click();await menu.waitFor();
   await capture('next-bore');await menu.locator('[data-next=thread]').click();
   await q('#tools-dialog').waitFor();assert.equal(await q('#cad-command').inputValue(),'thread');
   assert.match(await q('#thread-face').innerText(),/穴の内壁/);
   await q('#thread-full').uncheck();await q('#thread-length').fill('4');
   await q('#thread-auto-pull').check();await q('#thread-pull-distance').fill('-0.08');
   await q('#cad-apply').click();
   await q('#tools-dialog').waitFor({state:'hidden',timeout:130000});
   const saved=await save(),spec=saved.features.at(-1).spec;
   assert.equal(spec.type,'thread');assert.equal(spec.target,'b');
   assert.ok(Math.abs(Math.hypot(...spec.surfacePoint.slice(0,2))-4)<.04);assert.equal(spec.length,4);
   await q('#bodies [data-body-id=b] .row-label').click();await menu.waitFor();
   assert.equal(await menu.locator('[data-next=thread]').count(),0);
   console.log('PASS new bore to actual internal thread, no suggestion on load or after threading');
  }
  if(scenario==='flat-menu'){
   const view=name=>menu.locator('[data-menu-view="'+name+'"]');
   const ids=()=>menu.locator('.solid-overview button[data-command]:visible:not([data-pin])').evaluateAll(buttons=>buttons.map(b=>b.dataset.command));
   const other=menu.locator('.solid-other-toggle');
   const checkList=async()=>{
    await menu.waitFor();assert.equal(await view('all').getAttribute('aria-pressed'),'true');
    assert.equal(await menu.locator('.solid-command-groups').isVisible(),false);
    const initial=await ids();
    assert.equal(await other.getAttribute('aria-expanded'),'false');
    assert.equal(await menu.locator('.solid-other-items').isVisible(),false);
    await other.click();
    assert.equal(await other.getAttribute('aria-expanded'),'true');
    const commands=await ids();
    assert.equal(new Set(commands).size,commands.length,commands.join(','));
    assert.ok(initial.length>0&&initial.length<commands.length,commands.join(','));
    assert.equal(await other.textContent(),'その他（'+(commands.length-initial.length)+'件）');
    const shortcuts=await menu.locator('.solid-shortcuts button:visible:not([data-command])').count();
    assert.equal(await menu.locator('.solid-command-title span').textContent(),(commands.length+shortcuts)+'件');
    assert.ok(!commands.includes('snap-lid-tool')&&!commands.includes('dovetail-tool'));
    assert.ok(await menu.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await other.click();assert.deepEqual(await ids(),initial);
    return commands;
   };
   await loadPlate(sample(box));await topView();await q('#selection-mode').selectOption('body');
   await click([7,4,10]);const commands=await checkList();
   console.log('available body commands',commands.length);await capture('flat-body');
   const width=await q('#canvas-host').evaluate(el=>el.clientWidth);
   const frame=await q('#measurement').boundingBox(),btn=await action('body-quick-move').boundingBox();
   assert.ok(Math.abs(frame.width-Math.min(580,Math.max(304,width*.46))*.75)<2,JSON.stringify({frame,width}));
   assert.ok(btn.height>=21&&btn.height<=23,btn.height);
   assert.equal(await action('form-tool').isVisible(),false);
   await search.fill('フォーム');assert.ok(await action('form-tool').isVisible());
   assert.equal(await other.count(),0);await escape();
   await other.focus();await page.keyboard.press('Enter');assert.ok(await action('form-tool').isVisible());
   await action('pin-form-tool').click();await other.click();assert.ok(await action('form-tool').isVisible());
   await action('pin-form-tool').click();assert.equal(await action('form-tool').isVisible(),false);
   await other.click();await escape();assert.equal(await other.getAttribute('aria-expanded'),'false');
   assert.deepEqual(commands.slice(0,4),['body-quick-move','body-quick-copy','direct-mirror','model-resize-tool']);
   await view('standard').click();await group('all').click();
   const grouped=await ids();
   assert.ok(grouped.every(id=>commands.includes(id)||id.startsWith('selection-')),grouped.join(' '));
   await view('all').click();await action('pin-split-tool').click();
   await group('saved').click();assert.ok(await action('split-tool').isVisible());await escape();
   await checkList();await search.fill('被せ蓋');await menu.locator('.solid-no-match').waitFor();
   await search.fill('分離');assert.ok(await action('split-tool').isVisible());
   await escape();await checkList();await escape();await q('#selection-mode').selectOption('face');
   await click([9,4,10]);const faceCommands=await checkList();assert.ok(await action('extrude').isVisible());await capture('flat-face');
   assert.deepEqual(faceCommands.slice(0,3),['extrude','hole','sketch-on-face-grid']);
   assert.ok(faceCommands.includes('mirror-selected-face'));
   for(const id of ['split-tool','body-quick-move','direct-mirror','delete','export'])assert.ok(!faceCommands.includes(id),id);
   await search.fill('分離');assert.equal(await action('split-tool').count(),0);
   const bodySwitch=menu.locator('[data-search-target=body]');
   assert.match(await bodySwitch.innerText(),/ボディ.*分離/);
   await bodySwitch.click();await action('split-tool').waitFor();
   assert.equal(await search.inputValue(),'分離');assert.equal(await q('#tools-dialog').isVisible(),false);
   await search.fill('押し出し');await menu.locator('[data-search-target=face]').click();
   await action('extrude').waitFor();assert.equal(await search.inputValue(),'押し出し');
   assert.equal(await action('split-tool').count(),0);await escape();
   await escape();await q('#selection-mode').selectOption('edge');await click([4,-20,10]);
   await checkList();await capture('flat-edge');
   await page.setViewportSize({width:990,height:700});await page.waitForTimeout(350);
   await checkList();await capture('flat-narrow');
   await other.click();await action('delete').scrollIntoViewIfNeeded();assert.ok(await action('delete').isVisible());
   await other.click();await page.setViewportSize({width:1680,height:1030});await escape();
   await loadPlate(snapPlate());await topView();await q('#selection-mode').selectOption('body');
   await click([8,11,10]);await checkList();await capture('flat-hole');
   const holes=menu.locator('.solid-overview button[data-hole-id]:visible');
   assert.equal(await holes.count(),1);await other.click();assert.equal(await holes.count(),2);await other.click();
   await quick('position').click();await inlineEdit.waitFor();await escape();await checkList();
   await search.fill('転写');assert.ok(await action('selection-transfer').isVisible());
   await escape();await checkList();
   console.log('PASS direct list, grouped parity, no duplicates, favourites, search, narrow viewport and both holes');
  }
  if(scenario==='flat-frequency'){
   const other=menu.locator('.solid-other-toggle');
   const switchTo=async kind=>{
    await menu.locator('[data-pick="'+kind+'"]').click();
    await menu.locator('[data-pick="'+kind+'"][aria-pressed=true]').waitFor();
    assert.equal(await other.getAttribute('aria-expanded'),'false');
   };
   await loadPlate(sample(box));await topView();await q('#selection-mode').selectOption('body');
   await click([7,4,10]);await menu.waitFor();
   assert.ok(await action('drawing-tool').isVisible());
   assert.equal(await action('form-tool').isVisible(),false);
   await other.click();
   assert.ok(await action('form-tool').isVisible());
   assert.equal(await action('photo-selected-face').count(),0);
   await switchTo('face');
   for(const id of ['photo-selected-face','mirror-join-selected-face'])assert.ok(await action(id).isVisible(),id);
   await other.click();assert.equal(await action('drawing-tool').count(),0);
   await group('recent').click();assert.ok(await action('photo-selected-face').isVisible());
   assert.equal(await action('drawing-tool').count(),0);await escape();
   await switchTo('body');await group('recent').click();
   assert.ok(await action('drawing-tool').isVisible());
   await action('clear-recent').click();assert.equal(await action('drawing-tool').isVisible(),false);
   await other.click();assert.ok(await action('drawing-tool').isVisible());
   await switchTo('face');assert.ok(await action('photo-selected-face').isVisible());
   assert.equal(await action('mirror-join-selected-face').isVisible(),false);
   console.log('PASS usage promotion, clear history, pinned face action, recent and その他 reset on selection switch');
  }
  if(scenario==='flat-priority'){
   const group=menu.locator('.solid-priority');
   const check=async(label,...ids)=>{
    // A reused group can already be visible before the next selection frame.
    await menu.locator('.solid-priority[aria-label="'+label+'"]').waitFor({timeout:6000});
    assert.equal(await group.getAttribute('aria-label'),label);
    const ordered=await menu.locator('.solid-overview button[data-command]:visible:not([data-pin])').evaluateAll(items=>
     items.map(el=>el.dataset.command));
    assert.equal(new Set(ordered).size,ordered.length);
    assert.deepEqual(ordered.slice(0,ids.length),ids);
    const bounds=await group.boundingBox(),frame=await q('#measurement').boundingBox();
    assert.ok(bounds.y>=frame.y&&bounds.y+30<frame.y+frame.height);
    assert.ok(await menu.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   };
   const change=async name=>{
    await menu.locator('[data-pick="'+name+'"]').click();
    await menu.locator('[data-pick="'+name+'"][aria-pressed=true]').waitFor({timeout:6000});
   };
   const face=()=>check('面の操作','extrude','hole','sketch-on-face-grid');
   const body=()=>check('ボディの操作','body-quick-move','body-quick-copy','direct-mirror','model-resize-tool');
   await loadPlate(snapPlate());await topView();await q('#selection-mode').selectOption('face');
   await click([4,3,10]);await face();
   assert.equal(await group.locator('[data-hole-id]').count(),0);
   await capture('priority-face');
   await search.fill('ミラー');
   assert.equal(await menu.locator('.solid-command-list .solid-row button').first().getAttribute('data-command'),'mirror-selected-face');
   await escape();await face();
   await change('body');await body();await capture('priority-body');
   await action('pin-body-quick-move').click();await change('face');await face();
   assert.equal(await action('body-quick-move').count(),0);
   await menu.locator('[data-category=saved]').click();assert.equal(await action('body-quick-move').count(),0);
   await escape();await face();
   await menu.locator('[data-menu-view=standard]').click();
   assert.equal(await menu.locator('.solid-recommend button').first().getAttribute('data-command'),'extrude');
   await menu.locator('[data-menu-view=simple]').click();
   assert.equal(await menu.locator('[data-brief-action="1"]').getAttribute('data-command'),'extrude');
   await menu.locator('.solid-more').click();await face();
   await menu.locator('[data-menu-view=all]').click();await action('extrude').click();
   await q('#extrude-distance').waitFor();await escape();await q('#extrude-distance').waitFor({state:'hidden'});
   await q('#selection-mode').selectOption('body');await click([2,6,10]);await body();
   await action('body-quick-move').click();await q('#move-panel').waitFor();await q('#move-cancel').click();await escape();
   await q('#bodies [data-body-id=b] .row-label').click();await body();
   await page.setViewportSize({width:990,height:700});await page.waitForTimeout(400);
   await body();await capture('priority-narrow');
   await page.setViewportSize({width:1580,height:1000});await escape();
   const row=id=>q('#bodies [data-body-id="'+id+'"] .row-label');
   await loadPlate(sample({...box,y:-20},{...box,id:'other',y:20}));await topView();
   await q('#selection-mode').selectOption('face');await click([6,-13,10]);await face();
   await page.keyboard.down('Control');
   try{await click([8,15,10]);}finally{await page.keyboard.up('Control');}
   await q('#canvas-host[data-selected-face-count="2"]').waitFor({timeout:6000});
   assert.equal(await group.getAttribute('aria-label'),'面の操作');
   assert.equal(await group.locator('[data-command=align]').count(),1);
   await escape();await row('b').click();await row('other').click({modifiers:['Control']});
    await q('#canvas-host[data-selected-body-count="2"]').waitFor({timeout:6000});
   await check('複数ボディの操作','body-quick-move','join');
   assert.equal(await action('split-tool').count(),0);
   await escape();
   await loadPlate(sample({...box,profile:'circle',diameter:30,depth:36}));
   await q('[data-view=front]').first().dispatchEvent('keydown',{key:'Enter'});await page.waitForTimeout(600);
   await q('#selection-mode').selectOption('face');await click([0,-15,14]);
   await check('面の操作','thread-selected-surface','pull','color-selected-faces');
   assert.equal(await action('pattern-selected-cylinder').isVisible(),false);
   await menu.locator('.solid-other-toggle').click();assert.ok(await action('pattern-selected-cylinder').isVisible());
   assert.equal(await action('body-quick-copy').count(),0);
   await menu.locator('.solid-other-toggle').click();
   await capture('priority-cylinder');await escape();
   console.log('PASS face/body priority, pin boundaries, mirror search, inline pick switch, extrusion, move, cylinder and multi-select');
  }
  if(scenario==='flat-dovetail'||scenario==='flat-stop'){
   const left={...box,id:'left',name:'左の箱',x:-15,width:30,depth:26};
   const right={...left,id:'right',name:'右の箱',x:15};
   const extra={...left,id:'extra',name:'反対側の箱',x:-45};
   const host=q('#canvas-host'),dialog=q('#part-workshop-dialog'),field=k=>dialog.locator('[data-key="'+k+'"]');
   const btn=k=>dialog.locator('[data-action="'+k+'"]');
   const preview=async()=>{
    await dialog.waitFor();
    await page.waitForFunction(()=>document.querySelector('#canvas-host').dataset.workshopPreview||
     !!document.querySelector('#part-workshop-dialog [data-role=error]').textContent,null,{timeout:95000});
    assert.equal(await dialog.locator('[data-role=error]').textContent(),'');
    return JSON.parse(await host.getAttribute('data-workshop-preview'));
   };
   await loadPlate(sample(extra,left,right));await topView();await q('#selection-mode').selectOption('edge');
   await click([0,9,26]);await menu.waitFor();if(scenario==='flat-dovetail')await capture('flat-seam');
   assert.equal(await menu.locator('.solid-command-list .solid-row button').first().getAttribute('data-command'),'dovetail-tool');
   await action('dovetail-tool').click();const info=await preview();
   const point=(p,x,y,z)=>[x,y,z].forEach((v,i)=>near(p[i],v));
   point(info.entryPoint,0,0,26);point(info.insertionAxis,0,0,-1);near(info.length,26);
   const mode=field('lengthMode'),run=dialog.locator('[data-role=run-info]');
   assert.equal(await mode.inputValue(),'through');
   for(const key of ['grooveLength','endWall','endGap','reverseEntry'])assert.ok(await field(key).isHidden());
   if(scenario==='flat-stop'){
    await mode.selectOption('length');
    assert.ok(await field('grooveLength').isVisible());assert.ok(await field('endGap').isHidden());
    await field('grooveLength').fill('16');const stopped=await preview();
    near(stopped.grooveLength,16);near(stopped.endWall,10);near(stopped.length,16);
    point(stopped.endPoint,0,0,10);assert.match(await run.innerText(),/溝 16 mm.*残り 10 mm/);
    await field('showExploded').check();await capture('flat-stop-exploded');
    assert.ok(!await field('reverseEntry').isVisible());
    await mode.selectOption('wall');near((await preview()).endWall,10);
    assert.ok(await field('grooveLength').isHidden());assert.ok(await field('endWall').isVisible());
    await field('endWall').fill('26');
    await dialog.locator('.command-guard').filter({hasText:'接合面の長さ'}).waitFor();
    assert.ok(await btn('apply').isDisabled());assert.equal(await run.textContent(),'');
    await field('endWall').fill('4');near((await preview()).grooveLength,22);
    await dialog.locator('[data-guide-view=detail]').click();
    await field('endGap').fill('0.25');near((await preview()).length,21.75);
    await field('showExploded').uncheck();await btn('apply').click();await dialog.waitFor({state:'hidden',timeout:95000});
    const saved=await save(),spec=saved.features.at(-1).spec;
    assert.equal(spec.lengthMode,'wall');near(spec.endWall,4);near(spec.endGap,.25);
    assert.equal(spec.grooveLength,undefined);assert.equal(spec.reverseEntry,undefined);
    await loadPlate(saved);await q('#features .row-label').last().click();
    point((await preview()).endPoint,0,0,4);assert.equal(await mode.inputValue(),'wall');
    assert.ok(await field('endWall').isVisible());assert.ok(await field('grooveLength').isHidden());
    await dialog.locator('[data-role=entry-mode]').selectOption('face');
    near((await preview()).insertionAxis[2],-1);
    await field('reverseEntry').check();point((await preview()).endPoint,0,0,22);
    await field('showExploded').check();await capture('flat-stop-reversed');await field('showExploded').uncheck();
    await mode.selectOption('through');near((await preview()).length,26);
    await btn('apply').click();await dialog.waitFor({state:'hidden',timeout:95000});
    const edited=await save();assert.equal(edited.features.length,saved.features.length);
    for(const k of ['entryEdge','lengthMode','grooveLength','endWall','endGap','reverseEntry'])
     assert.equal(edited.features.at(-1).spec[k],undefined,k);
    console.log('PASS stopped dovetail, two length modes, end gap, invalid depth, exploded preview, reload, reverse and return to through');
    assert.deepEqual(errors,[]);return;
   }
   const first=await field('target').inputValue();
   assert.deepEqual([first,await field('other').inputValue()].sort(),['left','right']);
   assert.ok(!await field('twist').isVisible());
   assert.equal(await q('#edge-overlay').isVisible(),false);
   const shownWidth=await dialog.locator('.finish-values').innerText();
   console.log('dovetail dimensions',shownWidth);assert.match(shownWidth,/11\.70/);
   await capture('flat-dovetail-top');
   await btn('swap').click();const swapped=await preview();
   point(swapped.entryPoint,0,0,26);point(swapped.insertionAxis,0,0,-1);
   assert.equal(await field('other').inputValue(),first);
   const pose=async()=>JSON.parse(await host.getAttribute('data-camera-state'));
   const before=await pose();await field('showExploded').check();await capture('flat-dovetail-separated');
   assert.notEqual(await host.getAttribute('data-machining-preview-phase'),'draft');
   assert.notDeepEqual(await pose(),before);await field('showExploded').uncheck();await page.waitForTimeout(200);
   const restored=await pose();before.forEach((v,i)=>near(v,restored[i]));
   await btn('apply').click();await dialog.waitFor({state:'hidden',timeout:95000});
   const saved=await save(),joint=saved.features.at(-1);
   assert.equal(joint.spec.type,'dovetail');assert.equal(joint.spec.entryEdge.bodyId,first);
   assert.equal(joint.outputs.length,2);
   await fs.writeFile(out+'/dovetail.forma.json',JSON.stringify(saved));
   await capture('flat-dovetail-made');
   await tool('undo');await page.waitForTimeout(450);assert.equal((await save()).features.length,3);
   await escape();await topView();await q('#selection-mode').selectOption('edge');
   await click([0,-12,26]);await menu.waitFor();await tool('dovetail-tool');
   point((await preview()).entryPoint,0,0,26);
   const basis=dialog.locator('[data-role=entry-mode]');
   await basis.selectOption('face');assert.equal((await preview()).entryPoint,undefined);
   await basis.selectOption('edge');point((await preview()).insertionAxis,0,0,-1);
   await btn('cancel').click();await escape();
   await click([30,5,26]);await menu.waitFor();assert.equal(await action('dovetail-tool').count(),0);
   await search.fill('蟻継ぎ');assert.match(await menu.locator('.solid-no-match').innerText(),/境目/);
   await escape();await escape();await loadPlate(saved);
   assert.deepEqual((await save()).features.at(-1).spec.entryEdge,joint.spec.entryEdge);
   await q('#features .row-label').last().click();point((await preview()).entryPoint,0,0,26);
   await dialog.locator('[data-guide-view=detail]').click();assert.ok(!await field('twist').isVisible());
   await field('offset').fill('3');point((await preview()).entryPoint,0,3,26);
   await field('width').fill('45');
   await dialog.locator('.command-guard').filter({hasText:'接触範囲'}).waitFor();
   assert.ok(await btn('apply').isDisabled());assert.equal(await host.getAttribute('data-workshop-preview'),null);
   await field('width').fill('8');near((await preview()).width,8);
   await btn('apply').click();await dialog.waitFor({state:'hidden',timeout:95000});
   const edited=await save();assert.equal(edited.features.length,4);
   const refreshed=edited.features.at(-1);assert.deepEqual(refreshed.spec.entryEdge,joint.spec.entryEdge);
   near(refreshed.spec.offset,3);near(refreshed.spec.width,8);
   console.log('PASS selected seam and toolbar, pair, swap, exploded view, undo, wrong edge, reload, offset, invalid width and edit');
  }
  if(scenario==='brief-menu'){
   const simple=menu.locator('[data-menu-view=simple]'),standard=menu.locator('[data-menu-view=standard]');
   const more=menu.locator('.solid-more'),short=menu.locator('.solid-overview [data-brief-action]:visible');
   const selected=async()=>{
    await menu.waitFor();assert.equal(await simple.getAttribute('aria-pressed'),'true');
    const names=await short.allTextContents();
    assert.ok(names.length>=5&&names.length<=6,JSON.stringify(names));
    assert.ok(!await search.isVisible()&&await more.isVisible());
    assert.equal(await menu.locator('.solid-command-groups').isVisible(),false);
    return names;
   };
   await loadPlate(snapPlate());await topView();await q('#selection-mode').selectOption('body');
   await click([8,11,10]);await simple.click();console.log('hole actions',await selected());await capture('brief-hole');
   assert.ok(await primary.isVisible()&&await quick('copy').isVisible()&&await quick('position').isVisible());
   await quick('position').click();await inlineEdit.waitFor();await escape();await selected();
   await more.click();await search.waitFor();await search.fill('転写');
   assert.ok(await action('selection-transfer').isVisible());await search.fill('');
   await more.click();await selected();await more.click();await escape();await selected();
   await standard.click();await search.waitFor();await group('shape').click();
   await action('pin-split-tool').click();await simple.click();await selected();
   await escape();await q('#selection-mode').selectOption('face');await click([6,1,10]);
   console.log('plane actions',await selected());await capture('brief-face');
   assert.match(await menu.locator('[data-brief-action="1"]').innerText(),/押し出し/);
   assert.equal(await menu.locator('[data-brief-action][data-command=split-tool]').count(),0);
   await escape();await q('#selection-mode').selectOption('edge');await click([1,-20,10]);
   console.log('edge actions',await selected());await capture('brief-edge');
   assert.match(await menu.locator('[data-brief-action="1"]').innerText(),/フィレット/);
   assert.match(await menu.locator('[data-brief-action="2"]').innerText(),/面取り/);
   await standard.click();await search.waitFor();
   await page.reload();await q('#forma-manual-style').waitFor({state:'attached',timeout:70000});
   await loadPlate(sample(box));await q('#bodies [data-body-id=b] .row-label').click();
   await search.waitFor();assert.equal(await standard.getAttribute('aria-pressed'),'true');
   await simple.click();await selected();
   await page.setViewportSize({width:990,height:700});await page.waitForTimeout(260);
   assert.ok(await menu.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   await capture('brief-narrow');
   console.log('PASS optional compact actions for hole, face, edge, search expansion, pin, standard persisted, narrow viewport');
  }
  if(scenario==='brief-snap'){
   await loadPlate(snapPlate());await topView();
   const host=q('#canvas-host'),snap=q('.hole-snap-guide');
   const move=async(x,y)=>{await page.mouse.move(...await screen([x,y,10]));await page.waitForTimeout(110);};
   await tool('cut-tool');await h('panel').waitFor();await h('diameter').fill('3');await h('depth').fill('4');
   for(const [x,y,kind] of [[.45,.4,'face-center'],[.46,-12,'edge-mid'],[8.4,-12,'hole-line'],[-2.6,1.55,'holes-mid']]){
    await move(x,y);
    assert.equal(await host.getAttribute('data-snap-kind'),kind);
    assert.ok(await snap.isVisible());
    assert.ok(!await q('.dimension-aid').isVisible());
    await capture('snap-'+kind);
   }
   await page.keyboard.down('Alt');assert.equal(await host.getAttribute('data-snap-kind'),'free');
   assert.ok(!await snap.isVisible());await page.keyboard.up('Alt');
   assert.equal(await host.getAttribute('data-snap-kind'),'holes-mid');
   await click([-2.6,1.55,10]);assert.match(await h('position').textContent(),/-3, 2, 10/);await applyHole();
   assert.equal(await snap.count(),0);
   const made=(await save()).features.at(-1);
   near(made.x,-3);near(made.y,2);
   await q('#selection-mode').selectOption('body');await click([8,11,10]);await quick('copy').click();
   await move(-13.55,8.2);
   const read=async()=>JSON.parse(await host.getAttribute('data-solid-snap'));
   assert.deepEqual((await read()).uv,[-14,10]);assert.equal((await read()).kind,'hole-line');
   await capture('snap-copy');
   await page.keyboard.down('Alt');assert.equal((await read()).kind,'free');
   await page.keyboard.up('Alt');
   await click([-13.55,8.2,10]);await copied();await escape();
   const last=(await save()).features.at(-1);near(last.x,-14);near(last.y,10);
   assert.equal(await snap.count(),0);
   console.log('PASS new hole at exact non-grid midpoint, edge, centre, hole extension, Alt and copy save');
  }
  if(scenario==='brief-move'){
   await loadPlate(sample(box,testBore('first',-14,-7),testBore('second',8,11),testBore('moving',12,-9)));
   await topView();await q('#selection-mode').selectOption('body');await click([12,-9,10]);await quick('position').click();
   const u=fieldKey('distanceU'),v=fieldKey('distanceV'),center=q('.solid-hole-centre'),arrow=q('[data-move-axis=U]');
   const snap=q('.hole-snap-guide');
   const from=await screen([12,-9,10]);
   const drag=async(el,to)=>{
    const a=await el.boundingBox(),[x,y]=await screen([...to,10]);
    const px=a.x+a.width/2,py=a.y+a.height/2;
    await page.mouse.move(px,py);await page.mouse.down();
    await page.mouse.move(px+x-from[0],py+y-from[1],{steps:8});await page.waitForTimeout(130);
   };
   await center.waitFor();
   await drag(arrow,[8.38,3]);
   near(Number(await u.inputValue()),38);near(Number(await v.inputValue()),11);
   assert.equal(await snap.getAttribute('data-kind'),'hole-line');
   await escape();await page.mouse.up();
   near(Number(await u.inputValue()),42);near(Number(await v.inputValue()),11);
   await drag(center,[-2.6,2.4]);
   assert.equal(await snap.getAttribute('data-kind'),'holes-mid');
   near(Number(await u.inputValue()),27);near(Number(await v.inputValue()),22);
   await capture('snap-move');await page.mouse.up();assert.equal(await snap.count(),0);
   await inlineBtn('apply').click();await applied();
   const saved=await save(),moved=saved.features.find(f=>f.id==='moving');
   near(moved.x,-3);near(moved.y,2);near(moved.z,10);
   assert.deepEqual(saved.features.slice(1,3).map(f=>[f.x,f.y]),[[-14,-7],[8,11]]);
   assert.equal(await center.count(),0);
   console.log('PASS hole move with one-axis line lock, Esc reset, centre handle on diagonal midpoint, saved coordinates');
  }
  if(scenario==='brief-drag'){
   await loadPlate(snapPlate());await topView();
   const host=q('#canvas-host'),snap=q('.hole-snap-guide'),grid=q('#snap-enabled');
   await tool('cut-tool');await h('panel').waitFor();await h('diameter').fill('3');await h('depth').fill('4');
   await grid.uncheck();
   await page.mouse.move(...await screen([-2.6,2.45,10]));await page.waitForTimeout(100);
   assert.equal(await host.getAttribute('data-snap-kind'),'free');
   assert.equal(await snap.count(),0);
   await grid.check();await click([-10,-10,10]);
   assert.match(await h('position').textContent(),/-10, -10, 10/);
   await page.mouse.move(...await screen([-10,-10,10]));await page.mouse.down();
   await page.mouse.move(...await screen([-2.6,2.45,10]),{steps:8});
   assert.equal(await host.getAttribute('data-snap-kind'),'holes-mid');
   await page.mouse.up();assert.match(await h('position').textContent(),/-3, 2, 10/);
   await applyHole();assert.equal(await snap.count(),0);
   const cut=(await save()).features.at(-1);near(cut.x,-3);near(cut.y,2);
   console.log('PASS grid off, dragged hole centre snaps on a diagonal midpoint and saves the same position');
  }
  if(scenario==='dock-shaft'){
   await page.setViewportSize({width:1366,height:820});
   await loadPlate(sample(box));await topView();await q('#selection-mode').selectOption('body');
   const tray=q('#viewport-navigation-toggle'),panel=q('#measurement');
   const where=await screen([-26,0,10]);
   await click([-26,0,10]);await menu.waitFor();
   await page.waitForTimeout(250);
   const rect=await panel.boundingBox();
   assert.ok(rect.x>where[0]||rect.y+rect.height<where[1]||rect.y>where[1]);
   assert.equal(await tray.getAttribute('aria-expanded'),'false');
   await capture('auto-dock');
   await tray.click();await page.waitForTimeout(250);
   assert.equal(await tray.getAttribute('aria-expanded'),'true');
   await escape();await click([8,0,10]);await menu.waitFor();await page.waitForTimeout(220);
   assert.equal(await tray.getAttribute('aria-expanded'),'false');
   await escape();await page.waitForTimeout(240);
   assert.equal(await tray.getAttribute('aria-expanded'),'true');
   await loadPlate(sample({...box,id:'shaft',name:'差し込み軸',profile:'circle',diameter:20,depth:22}));
   await q('#selection-mode').selectOption('face');
   await q('[data-view=front]').first().dispatchEvent('keydown',{key:'Enter'});await page.waitForTimeout(550);
   await click([1,-9.95,12]);await quick('fit').click({timeout:5500});
   await inlineBtn('step-0.2').click();assert.match(await inlineEdit.innerText(),/19\.8/);
   await capture('shaft-fit');await inlineBtn('apply').click();await applied();
   const after=await save();assert.equal(after.features.length,1);near(after.features[0].diameter,19.8);
   console.log('PASS compact viewport dock, manual tray override, auto restoration and loose outer diameter');
  }
  if(scenario==='hole-align'){
   const cut=(id,x,y)=>({...box,id,profile:'circle',operation:'cut',target:'b',diameter:4,x,y,z:10,hole:true,depth:-5});
   await loadPlate(sample(box,cut('a',-16,0),cut('c',-4,-8),cut('d',16,6),cut('e',20,-9)));
   await topView();await q('#selection-mode').selectOption('body');
   await click([-16,0,10]);await quick('align').click();
   const picker=id=>q('[data-align-id="'+id+'"]');
   const fold=q('#measurement-toggle');
   await fold.click();await menu.waitFor({state:'hidden'});
   await picker('e').click();assert.equal(await picker('e').getAttribute('aria-pressed'),'false');
   await fold.click();await inlineEdit.waitFor();
   assert.equal(await picker('e').getAttribute('aria-pressed'),'false');
   assert.equal(await inlineEdit.locator('.solid-batch-list input:checked').count(),3);
   await capture('align-holes');await inlineBtn('apply').click();await applied();
   let model=await save();
   assert.deepEqual(model.features.slice(1).map(f=>[f.id,f.x,f.y]),[['a',-16,0],['c',-4,0],['d',16,0],['e',20,-9]]);
   await click([-4,0,10]);await quick('align').click();await picker('e').click();await inlineBtn('evenU').click();
   await inlineBtn('preview').click();await compare.waitFor({timeout:60000});await inlineBtn('apply').click();await applied();
   model=await save();near(model.features[2].x,0);near(model.features[4].x,20);
   await click([0,0,10]);await quick('position').click();
   const lines=axis=>q('[data-dimension-line="'+axis+'"]');
   await inlineEdit.locator('[data-distance-from]').selectOption('a');
   near(+await lines('center').inputValue(),16);near(+await lines('U').inputValue(),30);
   await fold.click();await menu.waitFor({state:'hidden'});
   await lines('U').fill('32');near(+await lines('center').inputValue(),18);
   await fold.click();await inlineEdit.waitFor();
   near(+await fieldKey('distanceU').inputValue(),32);near(+await lines('center').inputValue(),18);
   await lines('center').fill('20');near(+await fieldKey('distanceU').inputValue(),34);
   await capture('edit-lines');await inlineBtn('apply').click();await applied();
   assert.equal(await lines('U').count(),0);near((await save()).features[2].x,4);
   console.log('PASS select bores on canvas, align, distribute, edit edge and centre dimensions directly');
  }
  if(scenario==='switch-bed'){
   await loadPlate(sample({...box,z:7}));await q('#selection-mode').selectOption('edge');
   await click([0,-20,17]);await menu.waitFor();
   const kind=k=>menu.locator('[data-pick="'+k+'"]');
   const host=q('#canvas-host');
   for(const k of ['edge','point','body','face']){
    if(k!=='edge')await kind(k).click();
    await menu.locator('[data-pick="'+k+'"][aria-pressed=true]').waitFor({timeout:5000});
   }
   await capture('switch-selection');
   await escape();await q('#selection-mode').selectOption('face');await click([4,3,17]);
   const bed=menu.locator('.solid-shortcuts [data-command=selection-print-bed]');
   await bed.waitFor({timeout:5000});
   await capture('bed-ready');
   const pose=await host.getAttribute('data-camera-state');await bed.click();
   await q('#canvas-host[data-selected-body-count="1"]').waitFor({timeout:85000});
   await menu.waitFor();assert.ok(await menu.locator('[data-keep-body]').isChecked());
   await capture('continue-choice');
   const step=(await save()).features.at(-1);
   assert.ok(step.spec?.printBedFace);near(step.spec.z,-7);
   assert.equal(step.spec.groundPlane,'XY');
   const m=step.outputs[0].vertices;
   near(Math.min(...m.filter((_,i)=>i%3===2)),0);
   const after=JSON.parse(await host.getAttribute('data-camera-state'));
   JSON.parse(pose).forEach((v,i)=>assert.ok(Math.abs(v-after[i])<1e-8));
   console.log('PASS one-pick body face edge point, turn selected face downward, ground and continue');
  }
  if(scenario==='transfer-fit'){
   const a={...box,id:'a',profile:'circle',hole:true,target:'b',operation:'cut',diameter:3.4,depth:-10.01,x:-12,z:10,
    holeThrough:true,counterbore:true,capBolt:true,counterboreDiameter:6.5,counterboreDepth:3.3};
   const b={...box,id:'c',profile:'circle',hole:true,target:'b',operation:'cut',diameter:5,depth:-4,x:12,z:10,name:'右の穴'};
   await loadPlate(sample(box,a,b));await topView();await q('#selection-mode').selectOption('body');
   await click([-12,0,10]);await quick('transfer').click();await guide.waitFor();
   await click([-12,0,10]);assert.match(await guide.innerText(),/別の穴/);
   await page.mouse.move(...await screen([12,0,10]));await capture('transfer-guide');
   await click([12,0,10]);await copied();await escape();
   const copiedPlate=await save();
   assert.equal(copiedPlate.features.length,3);
   const dest=copiedPlate.features[2];
   for(const k of ['id','target','name','x','y','z'])assert.equal(dest[k],b[k]);
   for(const k of ['holeThrough','counterboreDiameter','counterboreDepth','capBolt','diameter'])assert.equal(dest[k],a[k]);
   await click([12,0,10]);await menu.locator('[data-keep-body]').uncheck();await quick('fit').click();
   await inlineBtn('step-0.05').click();assert.match(await inlineEdit.innerText(),/3\.45/);
   await inlineBtn('tight').click();assert.match(await inlineEdit.innerText(),/3\.35/);await capture('hole-fit');
   await inlineBtn('preview').click();await compare.waitFor({timeout:90000});await inlineBtn('apply').click();await applied();
   const adjusted=await save();near(adjusted.features[1].diameter,3.4);near(adjusted.features[2].diameter,3.35);
   assert.equal(adjusted.features[2].counterboreDiameter,6.5);
   assert.equal(await q('#canvas-host').getAttribute('data-selected-body-count'),'0');
   console.log('PASS replace existing bore in place, keep ID and seat, tighten by diameter, disable continuation');
  }
  if(scenario==='preset-copy'){
   const bore={...box,id:'a',profile:'circle',hole:true,target:'b',operation:'cut',diameter:3.4,depth:-10.01,x:-12,z:10,
    holeThrough:true,counterbore:true,capBolt:true,counterboreDiameter:6.5,counterboreDepth:3.3};
   await loadPlate(sample(box,bore));await topView();await q('#selection-mode').selectOption('body');
   await click([-12,0,10]);await group('saved').click();
   const preset=menu.locator('.solid-preset-form:visible');
   const register=async label=>{
    await preset.locator('summary').click();await preset.locator('input').fill(label);
    await preset.locator('[data-preset-save]').click();
   };
   await register('M3取付用');
   const use=label=>menu.locator('[data-preset-start="'+label+'"]');
   await use('M3取付用').waitFor();assert.match(await use('M3取付用').innerText(),/6.5 × 3.3/);
   await capture('preset-register');await escape();await escape();
   await loadPlate(sample({...box,id:'new',name:'別の部品',depth:14}));
   await topView();await click([5,2,14]);await search.fill('M3取付');
   await use('M3取付用').click();
   await click([10,0,14]);await copied();await escape();
   const cut=(await save()).features.at(-1);
   for(const k of ['diameter','counterboreDiameter','counterboreDepth','capBolt','holeThrough'])assert.equal(cut[k],bore[k]);
   assert.equal(cut.target,'new');near(cut.x,10);assert.ok(-cut.depth>14);
   await click([0,0,14]);await menu.locator('[data-repeat]').click();await fieldKey('type').selectOption('fillet');
   await fieldKey('radius').fill('2');await register('角丸 2mm');
   assert.match(await preset.innerText(),/保存しました/);await inlineBtn('back').click();
   await group('saved').click();await use('角丸 2mm').waitFor();await capture('preset-use');
   await use('角丸 2mm').click();await click([0,-20,14]);await copied();await escape();
   assert.equal((await save()).features.at(-1).spec.radius,2);
   await click([2,0,14]);await group('saved').click();
   const remove=menu.locator('[data-preset-remove="角丸 2mm"]');await remove.click();assert.ok(await remove.isVisible());
   approve=true;await remove.click();assert.equal(await remove.count(),0);assert.ok(await use('M3取付用').isVisible());
   console.log('PASS register M3, transfer to thicker part, name search, save R2, reuse and delete');
  }
  if(scenario==='edge-loop'){
   await loadPlate(sample(box));await q('#selection-mode').selectOption('edge');
   const host=q('#canvas-host'),loops=menu.locator('.solid-loop-row button');
   await click([10,-20,10]);await menu.waitFor();
   assert.deepEqual(await loops.allTextContents(),['上面を一周（4本）','手前を一周（4本）']);
   await loops.first().hover();assert.equal(await host.getAttribute('data-solid-preview'),'loop');
   await capture('edge-loop');await loops.first().click();
   assert.equal(await host.getAttribute('data-selected-edge-count'),'4');
   assert.match(await size.innerText(),/合計 200/);assert.equal(await loops.count(),0);
   await escape();await click([10,-20,10]);await loops.last().click();
   assert.equal(await host.getAttribute('data-selected-edge-count'),'4');
   assert.match(await size.innerText(),/合計 140/);
   await group('select').click();await action('chamfer').click();await q('#tools-dialog').waitFor();
   assert.equal(await q('#cad-command').inputValue(),'chamfer');
   await q('#cad-apply').click();
   await page.waitForFunction(()=>!document.getElementById('tools-dialog').open||
    (!document.getElementById('cad-apply').disabled&&document.getElementById('cad-error').textContent),null,{timeout:120000});
   assert.ok(!await q('#tools-dialog').isVisible(),await q('#cad-error').textContent());
   const result=await save();
   assert.equal(result.features.length,2);
   assert.equal(result.features.at(-1).spec.edges.length,4);
   console.log('PASS loop path preview, top and front perimeters, 4-edge chamfer');
  }
  if(scenario==='inspect-change'){
   const bore={...box,id:'a',name:'取付穴',profile:'circle',hole:true,target:'b',operation:'cut',diameter:4,depth:-6,x:-12,z:10};
   const initial=sample(box,bore,{...bore,id:'c',name:'右の貫通穴',x:12,depth:-10.01,holeThrough:true});
   await loadPlate(initial);await topView();await q('#selection-mode').selectOption('body');
   const host=q('#canvas-host'),strip=key=>size.locator('[data-dimension="'+key+'"]');
   const cut=q('#section-panel .solid-section-info');
   await click([-12,0,10]);await strip('diameter').waitFor();await capture('direct-size');
   const pose=JSON.parse(await host.getAttribute('data-camera-state'));
   await quick('section').click();await cut.waitFor();
   assert.match(await cut.innerText(),/残り底厚 約 4 mm/);
   assert.equal(await q('#section-plane').inputValue(),'CUSTOM');
   assert.deepEqual(JSON.parse(await host.getAttribute('data-camera-state')),pose);
   await capture('inspect-hole');
   await cut.locator('button').click();await click([12,0,10]);await quick('section').click();
   assert.match(await cut.innerText(),/貫通/);assert.doesNotMatch(await cut.innerText(),/底厚/);
   await cut.locator('button').click();
   await click([-12,0,10]);await strip('depth').click();
   assert.equal(await q('input:focus').getAttribute('data-key'),'depth');
   await page.keyboard.type('5');await inlineBtn('preview').click();await compare.waitFor({timeout:95000});
   const impact=inlineEdit.locator('.solid-impact');
   await impact.locator('summary').click();await page.waitForFunction(()=>document.querySelector('#canvas-host').dataset.solidPreview==='impact');
   assert.equal(await impact.locator('[data-impact=direct]').count(),1);assert.equal(await impact.locator('[data-impact=later]').count(),1);
   await capture('impact');await impact.locator('[data-impact=later]').click();
   await impact.locator('summary').click();await compare.waitFor();await inlineBtn('apply').click();await applied();
   const result=await save();assert.deepEqual(result.features.slice(1).map(f=>f.depth),[-5,-10.01]);
   await loadPlate(result);await topView();await q('#selection-mode').selectOption('body');await click([-12,0,10]);
   await strip('diameter').click();assert.equal(await q('input:focus').getAttribute('data-key'),'diameter');
   await page.keyboard.type('5');await inlineBtn('apply').click();await applied();
   assert.deepEqual((await save()).features.slice(1).map(f=>f.diameter),[5,4]);
   console.log('PASS click dimensions, isolated changes, center section, measured floor, unchanged camera, downstream preview, save');
  }
  if(scenario==='layout-copy'){
   const bore={...box,id:'a',profile:'circle',hole:true,target:'b',operation:'cut',diameter:4,depth:-6,x:-13,y:-8,z:10};
   await loadPlate(sample(box,bore));await topView();await q('#selection-mode').selectOption('body');
   await click([-13,-8,10]);await quick('copy').click();
   const host=q('#canvas-host'),mode=guide.locator('[data-layout]'),relative=guide.locator('[data-grid-origin]');
   const undo=guide.locator('[data-copy-undo]'),add=q('[data-layout-apply]'),param=key=>q('[data-param="'+key+'"]');
   const points=async()=>JSON.parse(await host.getAttribute('data-solid-pattern'));
   const expectCount=async n=>{
    await page.waitForFunction(v=>{
     const g=document.querySelector('.solid-action-guide');
     return g.hasAttribute('data-error')||!g.hidden&&g.innerText.includes('・ '+v+'件');
    },n,{timeout:65000});
    assert.equal(await guide.getAttribute('data-error'),null,await guide.innerText());
   };
   await relative.check();await page.mouse.move(...await screen([.6,3.8,10]));
   assert.deepEqual(JSON.parse(await host.getAttribute('data-solid-snap')).point,[0,2,10]);
   await page.mouse.move(...await screen([-2.1,3.8,10]));
   assert.deepEqual(JSON.parse(await host.getAttribute('data-solid-snap')).point,[-3,2,10]);
   await capture('layout-relative');await click([-2.1,3.8,10]);await expectCount(1);
   await undo.click();await expectCount(0);assert.ok(!await undo.isVisible()&&await relative.isChecked());
   assert.deepEqual(JSON.parse(await host.getAttribute('data-solid-grid-origin')),[-13,-8]);
   await mode.selectOption('mirrorU');assert.deepEqual(await points(),[{uv:[13,-8],invalid:false}]);
   await mode.selectOption('mirrorV');assert.deepEqual(await points(),[{uv:[-13,8],invalid:false}]);
   await mode.selectOption('corners');assert.equal((await points()).length,3);await capture('layout-corners');
   await add.click();await expectCount(3);await capture('layout-undo');await undo.click();await expectCount(0);
   await mode.selectOption('line');await param('count').fill('4');await param('pitch').fill('3');
   assert.ok((await points()).every(p=>p.invalid));assert.ok(await add.isDisabled());
   await param('pitch').fill('16');assert.deepEqual((await points()).map(p=>p.invalid),[false,false,true]);
   await capture('layout-invalid');await param('pitch').fill('10');assert.ok(await add.isEnabled());
   await add.click();await expectCount(3);await page.keyboard.press('Control+z');await expectCount(0);
   await mode.selectOption('circle');assert.deepEqual((await points()).map(p=>p.uv),[[8,-13],[13,8],[-8,13]]);
   await capture('layout-circle');await add.click();await expectCount(3);await undo.click();await expectCount(0);
   await mode.selectOption('matrix');await param('cols').fill('3');await param('du').fill('13');await param('dv').fill('16');
   assert.equal((await points()).length,5);await capture('layout-matrix');await add.click();await expectCount(5);
   await escape();assert.equal(await host.getAttribute('data-solid-pattern'),null);
   const saved=await save();
   assert.deepEqual(saved.features.slice(1).map(f=>[f.x,f.y]),[[-13,-8],[0,-8],[13,-8],[-13,8],[0,8],[13,8]]);
   assert.ok(saved.features.slice(1).every(f=>f.depth===-6&&f.diameter===4));
   await tool('undo');await page.waitForTimeout(460);assert.equal((await save()).features.length,2);
   await tool('redo');await page.waitForTimeout(460);assert.equal((await save()).features.length,7);
   console.log('PASS origin, mirror U/V, corners, collisions, line, circle, grid, partial undo, Ctrl+Z, save and redo');
   assert.ok(saved.features.slice(2).every(f=>f.solidLayout?.mode==='matrix'&&f.solidLayout.sourceId==='a'));
   await loadPlate(saved);await topView();await click([13,8,10]);await quick('layout').click({timeout:7000});
   assert.equal(await fieldKey('layoutMode').inputValue(),'matrix');near(+await fieldKey('cols').inputValue(),3);
   await fieldKey('du').fill('4');assert.ok(await inlineBtn('apply').isDisabled());
   await fieldKey('du').fill('10');await fieldKey('cols').fill('4');await capture('layout-edit');
   await inlineBtn('preview').click();await compare.waitFor({timeout:90000});await inlineBtn('apply').click();await applied();
   const revised=await save();
   assert.deepEqual(revised.features.slice(1).map(f=>[f.x,f.y]),[[-13,-8],[-3,-8],[7,-8],[17,-8],[-13,8],[-3,8],[7,8],[17,8]]);
   assert.equal(revised.features[5].id,saved.features[4].id);
   await click([-13,-8,10]);await quick('layout').click();
   await fieldKey('layoutMode').selectOption('line');await fieldKey('count').fill('3');await fieldKey('pitch').fill('10');await fieldKey('angle').fill('90');
   approve=true;await inlineBtn('apply').click();await applied();
   assert.deepEqual((await save()).features.slice(1).map(f=>[f.x,f.y]),[[-13,-8],[-13,2],[-13,12]]);
   console.log('PASS reopen saved grid via last hole, adjust spacing and count, preserve IDs and change to a vertical line via source');
  }
  if(scenario==='placement'){
   await loadPlate(sample(box));
   await openHole([-10,0,10]);await h('cap-bolt').check();await h('cap-bolt-size').selectOption('M3');
   await h('through').check();await applyHole();
   const before=await save(),hole=before.features[1];
   await topView();await q('#selection-mode').selectOption('body');await click([-10,0,10]);await menu.waitFor();
   assert.match(await size.innerText(),/Ø3.4.*貫通.*座ぐり/);
   await capture('hole-tools');
   await quick('position').click();
   const u=fieldKey('distanceU'),v=fieldKey('distanceV'),arrow=q('[data-move-axis=U]');
   near(Number(await u.inputValue()),20);near(Number(await v.inputValue()),20);
   await arrow.waitFor();const a=await arrow.boundingBox(),from=await screen([-10,0,10]),to=await screen([-2,0,10]);
   const mx=a.x+a.width/2,my=a.y+a.height/2;
   await page.mouse.move(mx,my);await page.mouse.down();await page.mouse.move(mx+to[0]-from[0],my+to[1]-from[1],{steps:9});await page.mouse.up();
   near(Number(await u.inputValue()),30);near(Number(await v.inputValue()),20);
   await capture('hole-position');
   await v.fill('24.25');
   await inlineEdit.locator('[data-ref=U]').selectOption('right');
   await u.fill('26.5');await inlineBtn('preview').click();
   await page.waitForFunction(()=>!!document.querySelector('.solid-inline-status[data-error]')||
    document.querySelector('#canvas-host').dataset.solidPreview==='result',null,{timeout:110000});
   assert.ok(await compare.isVisible(),await status.innerText());
   await compare.hover();await page.mouse.down();
   assert.equal(await q('#canvas-host').getAttribute('data-solid-preview'),'before');
   assert.ok(!await arrow.isVisible());
   await capture('compare-before');await page.mouse.up();
   assert.equal(await q('#canvas-host').getAttribute('data-solid-preview'),'result');
   assert.ok(await arrow.isVisible());
   await capture('compare-after');
   await compare.focus();await page.keyboard.down('Space');
   assert.equal(await q('#canvas-host').getAttribute('data-solid-preview'),'before');
   await page.keyboard.up('Space');
   assert.equal(await q('#canvas-host').getAttribute('data-solid-preview'),'result');
   await inlineBtn('apply').click();await applied();
   const moved=await save(),cut=moved.features[1];
   near(cut.x,3.5);near(cut.y,4.25);near(cut.z,10);assert.equal(cut.id,hole.id);
   assert.equal(cut.counterboreDepth,hole.counterboreDepth);assert.equal(await arrow.count(),0);
   await tool('undo');await page.waitForTimeout(300);near((await save()).features[1].x,-10);
   await loadPlate(moved);await topView();await q('#selection-mode').selectOption('body');
   await click([3.5,4.25,10]);await quick('position').click();
   await u.fill('91');assert.ok(await inlineBtn('apply').isDisabled());
   await inlineBtn('reset-position').click();await u.fill('42');await escape();
   assert.equal(await arrow.count(),0);near((await save()).features[1].x,3.5);
   await search.fill('スポイト');await action('selection-copy').click();await guide.waitFor();await click([-12,-6,10]);await copied();
   await capture('copied-seat');await escape();
   const after=await save();assert.equal(after.features.length,3);
   const copy=after.features.at(-1);assert.notEqual(copy.id,cut.id);
   for(const k of ['diameter','counterboreDiameter','counterboreDepth','capBolt','holeThrough'])assert.equal(copy[k],cut[k]);
   await click([copy.x,copy.y,10]);await quick('remove').click();
   assert.ok(await menu.isVisible());approve=true;await quick('remove').click();await applied();
   assert.deepEqual((await save()).features.map(f=>f.id),['b',cut.id]);
   await tool('undo');await page.waitForTimeout(240);assert.equal((await save()).features.length,3);
   console.log('PASS snapped U drag, edge distances, hold compare, stored position, Esc, cap copy, cancel/remove and undo');
  }
  if(scenario==='copy-tap'){
   await loadPlate(sample(box));
   for(const x of [-12,12]){
    await openHole([x,0,10]);await h('through').check();await h('diameter').fill('8');await applyHole();
   }
   await q('#selection-mode').selectOption('face');await click([-12,0,10]);
   await group('holes').click();await action('thread-selected-surface').click();
   await q('#tools-dialog').waitFor();
   await q('#thread-full').uncheck();await q('#thread-length').fill('4');
   await q('#thread-auto-pull').check();await q('#thread-pull-distance').fill('-0.08');
   await q('#cad-apply').click();await q('#tools-dialog').waitFor({state:'hidden',timeout:120000});
   const tapped=await save(),source=tapped.features.at(-1);
   assert.equal(source.spec.type,'thread');
   await click([-12,0,10]);await menu.waitFor();
   assert.match(await quick('copy').innerText(),/ねじをコピー/);
   await quick('copy').click();await guide.waitFor();
   await click([0,3,10]);assert.ok(await guide.evaluate(el=>el.hasAttribute('data-error')));
   await click([12,0,10]);await copied();await capture('copy-tap');await escape();
   const pair=await save(),newTap=pair.features.at(-1);
   assert.equal(pair.features.length,5);assert.equal(newTap.spec.type,'thread');
   assert.notEqual(newTap.id,source.id);assert.ok(newTap.spec.surfacePoint[0]>0);
   for(const k of ['pitch','length','leftHand','threadFaceOffsets','threadCylinderOffset','designation'])
    assert.deepEqual(newTap.spec[k],source.spec[k]);
   await click([12,0,10]);assert.match(await quick('remove').innerText(),/ねじだけ解除/);
   approve=true;await quick('remove').click();await applied();
   const untap=await save();assert.deepEqual(untap.features.map(f=>f.id),tapped.features.map(f=>f.id));
   console.log('PASS tap copied to matching bore, flat face refused, pull and thread settings retained, thread-only removal');
  }
  if(scenario==='copy-edge'){
   for(const type of ['fillet','chamfer']){
    await loadPlate(sample(box));await q('#selection-mode').selectOption('edge');
    await click([0,-20,10]);await menu.waitFor();await menu.locator('[data-repeat]').click();
    await fieldKey('type').selectOption(type);await fieldKey(type==='fillet'?'radius':'distance').fill('3');
    await inlineBtn('start').click();await click([0,-20,10]);
    await copied();await escape();
    await q('#selection-mode').selectOption('face');
    const pick=type==='fillet'?[0,-19.12,9.12]:[0,-18.5,8.5];
    await click(pick);await menu.waitFor();
    assert.match(await size.innerText(),type==='fillet'?/フィレット 3 mm/:/面取り 3 mm/);
    await quick('copy').click();await guide.waitFor();await click([0,20,10]);await copied();await escape();
    const pair=await save();
    assert.deepEqual(pair.features.slice(1).map(f=>[f.spec.type,f.spec.radius||f.spec.distance]),[[type,3],[type,3]]);
    await click(pick);await capture(type+'-tools');
    approve=true;await quick('remove').click();await applied();
    assert.deepEqual((await save()).features.map(f=>f.id),['b',pair.features[2].id]);
   }
   console.log('PASS direct copy and removal of one of two fillets or chamfers');
  }
  if(scenario==='copy-grid'){
   const plate=q('#canvas-host'),marker=q('.solid-grid-marker'),caption=q('.solid-preview-caption');
   const snap=q('#snap-enabled'),step=q('#snap-step');
   const bore=(id,x,depth)=>({...box,id,profile:'circle',hole:true,target:'b',operation:'cut',diameter:4,depth,x,z:10});
   const source=bore('left',-12,-6);
   await loadPlate(sample(box,source,{...bore('right',12,-10.01),holeThrough:true}));
   await topView();await q('#selection-mode').selectOption('body');
   await click([-12,0,10]);await quick('copy').click();await guide.waitFor();
   const read=async()=>JSON.parse(await plate.getAttribute('data-solid-snap'));
   const aim=async p=>{
    await page.mouse.move(...await screen(p));await marker.waitFor({timeout:5000});
    await page.waitForTimeout(100);return read();
   };
   assert.equal(await plate.getAttribute('data-solid-grid-body'),'b');
   assert.equal(await plate.getAttribute('data-solid-grid-step'),'10');
   const p=[3.8,7.2,10];
   assert.deepEqual((await aim(p)).point,[0,10,10]);
   assert.match(await caption.innerText(),/グリッド吸着 10 mm.*V 10 mm/);
   await capture('copy-grid');
   await page.keyboard.down('Alt');assert.equal((await read()).kind,'free');
   assert.ok(Math.abs((await read()).point[0]-p[0])<.2);
   await page.keyboard.up('Alt');assert.deepEqual((await read()).point,[0,10,10]);
   const invalid=[27.2,2,10];assert.equal((await aim(invalid)).kind,'blocked');
   await click(invalid);assert.match(await guide.innerText(),/端/);
   await aim(p);await click(p);await copied();
   assert.equal((await aim([1,12,10])).kind,'blocked');
   await step.selectOption('5');assert.equal(await plate.getAttribute('data-solid-grid-step'),'5');
   const p2=[6.4,-8.6,10];assert.deepEqual((await aim(p2)).point,[5,-10,10]);
   await click(p2);await page.waitForFunction(()=>document.querySelector('.solid-action-guide').innerText.includes('2件'));
   await snap.uncheck();
   const p3=[17.8,11.6,10];const free=await aim(p3);assert.equal(free.kind,'free');
   assert.ok(Math.abs(free.point[0]-p3[0])<.2);
   await click(p3);await page.waitForFunction(()=>document.querySelector('.solid-action-guide').innerText.includes('3件'));
   await snap.check();await step.selectOption('10');
   assert.deepEqual((await aim([-17.4,8.6,10])).point,[-20,10,10]);
   await escape();assert.ok(!await guide.isVisible()&&!await marker.isVisible()&&!await caption.isVisible());
   for(const key of ['solid-grid-step','solid-grid-body','solid-snap','solid-mode'])assert.equal(await plate.getAttribute('data-'+key),null);
   const result=await save();assert.equal(result.features.length,6);
   assert.deepEqual(result.features.slice(3,5).map(f=>[f.x,f.y,f.depth,f.diameter]),[[0,10,-6,4],[5,-10,-6,4]]);
   assert.ok(Math.abs(result.features.at(-1).x-p3[0])<.2);
   console.log('PASS copy grid appears at source, 10 and 5 mm snap, blocked edge and bore, Alt, free placement, saved centers, Esc cleanup');
   await loadPlate(sample(box,source,{...box,id:'other',x:75,depth:16}));
   await topView();await q('#selection-mode').selectOption('body');
   await click([-12,0,10]);await quick('copy').click();
   const atMid=await aim([73.9,-8.4,16]);
   assert.equal(atMid.kind,'edge-mid');assert.deepEqual(atMid.point,[75,-10,16]);
   const target=[71,-8.4,16],other=await aim(target);
   assert.deepEqual(other.point,[70,-10,16]);assert.equal(other.body,'other');
   assert.equal(await plate.getAttribute('data-solid-grid-body'),'other');
   await click(target);await copied();await guide.getByText(/終了/).click();
   assert.equal(await plate.getAttribute('data-solid-grid-step'),null);
   const copy=(await save()).features.at(-1);
   assert.deepEqual([copy.target,copy.x,copy.y,copy.z,copy.depth],['other',70,-10,16,-6]);
   console.log('PASS grid follows a second part at a different height and is cleared by the End button');
  }
  if(scenario==='manual'){
   const bore=(id,x,depth)=>({...box,id,profile:'circle',hole:true,target:'b',operation:'cut',diameter:4,depth,x,z:10});
   await loadPlate(sample(box,bore('first',-12,-6),{...bore('other',12,-10.01),holeThrough:true}));
   await topView();await q('#selection-mode').selectOption('body');await click([-12,0,10]);
   const book=q('#measurement button[data-manual=choose]'),reader=q('#forma-manual[open]');
   const where=reader.locator('.manual-where');
   const selectors=['.solid-dimensions','[data-feature=position]','[data-feature=copy]',
    '[data-feature=diameter]','[data-feature=remove]','input[type=search]'];
   for(const [i,selector] of selectors.entries()){
    await book.click();await reader.waitFor();
    assert.equal(await where.count(),selectors.length);
    await where.nth(i).click();
    await menu.locator(selector+'[data-manual-highlight]').waitFor({timeout:5000});
    await q('#manual-coach .close').click();
   }
   await quick('position').click();
   const u=fieldKey('distanceU');await u.fill('20.5');
   await book.click();await reader.waitFor();await escape();
   await reader.waitFor({state:'hidden'});near(Number(await u.inputValue()),20.5);
   assert.ok(await q('[data-move-axis=U]').isVisible());
   await inlineBtn('back').click();
   await search.fill('スポイト');await action('selection-copy').waitFor();
   await book.click();await reader.waitFor();await reader.locator('[data-manual-close]').click();
   assert.equal(await search.inputValue(),'スポイト');await action('selection-copy').waitFor();
   await escape();near((await save()).features[1].x,-12);
   console.log('PASS six manual locations, selected hole, draft position and search survive opening help');
  }
  if(scenario==='related'){
   await loadPlate(sample({...box,x:-75,id:'other'},box,{...box,id:'tall',x:75,depth:16}));
   await q('#selection-mode').selectOption('face');
   await click([0,4,10]);await menu.waitFor();assert.match(await size.innerText(),/40 × 60/);
   assert.equal(await q('#selection-commands').isVisible(),false);
   await menu.locator('[data-related=coplanar]').waitFor();
   await search.fill('同じ高さ');await action('selection-coplanar').click();
   assert.equal(await q('#canvas-host').getAttribute('data-selected-face-count'),'2');
   await capture('same-height');await escape();
   await q('#selection-mode').selectOption('edge');await click([10,-20,10]);
   assert.match(await size.innerText(),/長さ 60/);
   await menu.locator('[data-related=parallel]').click();
   assert.equal(await q('#canvas-host').getAttribute('data-selected-edge-count'),'4');
   assert.match(await size.innerText(),/合計 240/);await capture('parallel');
   await loadPlate(sample(box));await q('#selection-mode').selectOption('face');
   await click([0,4,10]);await search.fill('被せ蓋');
   assert.equal(await action('snap-lid-tool').count(),0);
   assert.match(await menu.locator('.solid-no-match').innerText(),/本体と蓋/);
   await capture('explain');await escape();
   const bore=(id,x,depth)=>({...box,id,profile:'circle',hole:true,target:'b',operation:'cut',diameter:4,depth,x,z:10});
   await loadPlate(sample(box,bore('first',-12,-6),{...bore('other',12,-10.01),holeThrough:true}));
   await topView();await q('#selection-mode').selectOption('body');await click([-12,0,10]);
   await quick('diameter').click();
   assert.equal(await inlineEdit.locator('.solid-batch-list input:checked').count(),2);
   await fieldKey('diameter').fill('5.4');await capture('same-diameter');
   await inlineBtn('apply').click();await applied();
   assert.deepEqual((await save()).features.slice(1).map(f=>[f.diameter,f.depth]),[[5.4,-6],[5.4,-10.01]]);
   console.log('PASS size strip, duplicate removal, same height faces, parallel edges, unavailable reason and same-diameter holes');
  }
  if(scenario==='extras'){
   const host=q('#canvas-host'),row=id=>q('#bodies [data-body-id="'+id+'"] .row-label');
   const inline=menu.locator('.solid-inline'),field=id=>inline.locator('[data-key="'+id+'"]');
   const btn=id=>inline.locator('[data-inline="'+id+'"]');
   const hover=async(el,kind)=>{
    await el.hover();
    await q('#canvas-host[data-solid-preview="'+kind+'"]').waitFor({timeout:6000});
   };
   const apply=async()=>{
    await btn('apply').click();
    await page.waitForFunction(()=>document.querySelector('.solid-inline').hidden||
     !!document.querySelector('.solid-inline-status[data-error]'),null,{timeout:120000});
    if(await inline.isVisible())assert.fail(await inline.locator('.solid-inline-status').innerText());
   };
   await loadPlate(sample(box));await q('#selection-mode').selectOption('face');
   await click([0,4,10]);await menu.waitFor();
   const recommended=menu.locator('.solid-recommend [data-command]');
   assert.ok((await recommended.count())>=3&&(await recommended.count())<=5);
   await hover(menu.locator('.solid-recommend [data-command=extrude]'),'example');
   await capture('recommended');
   await menu.locator('[data-pick=body]').click();
   await menu.locator('[data-pick=body][aria-pressed=true]').waitFor();
   await group('shape').click();
   const pin=menu.locator('[data-pin=split-tool]');
   await pin.click();assert.equal(await pin.getAttribute('aria-pressed'),'true');
   await group('saved').click();await action('split-tool').waitFor();
   await action('split-tool').click();await q('#tools-dialog').waitFor();
   await q('#cad-cancel').click();await escape();await row('b').click();await group('recent').click();
   assert.ok(await action('split-tool').isVisible());
   await escape();await escape();
   console.log('PASS relevant favorites, recent commands, hover and top actions');
   for(const [x,d] of [[-13,4],[13,6]]){
    await openHole([x,0,10]);await h('through').uncheck();await h('diameter').fill('4');await h('depth').fill(String(d));
    await applyHole();
   }
   const before=await save(),first=before.features[1],second=before.features[2];
   await row('b').click();await group('holes').click();
   await hover(action('hole-'+first.id),'source');await capture('hole-focus');
   await menu.locator('.solid-command-list [data-edit="'+first.id+'"]').click();
   near(Number(await field('diameter').inputValue()),4);
   await field('diameter').fill('6');
   await inline.locator('.solid-batch-toggle input').check();
   assert.equal(await inline.locator('.solid-batch-list input:checked').count(),2);
   await inline.locator('.solid-batch-list input').last().uncheck();
   assert.equal(await inline.locator('.solid-batch-list input:checked').count(),1);
   await inline.locator('.solid-batch-list input').last().check();
   await btn('preview').click();
   await page.waitForFunction(()=>!!document.querySelector('.solid-inline-status[data-error]')||
    document.querySelector('#canvas-host').dataset.solidPreview==='result',null,{timeout:120000});
   assert.equal(await host.getAttribute('data-solid-preview'),'result',await inline.locator('.solid-inline-status').innerText());
   await capture('batch-edit');
   await apply();
   const changes=await save();
   assert.deepEqual(changes.features.map(f=>f.id),before.features.map(f=>f.id));
   assert.deepEqual(changes.features.slice(1).map(f=>[f.diameter,f.depth]),[[6,-4],[6,-6]]);
   await tool('undo');await page.waitForTimeout(240);
   assert.deepEqual((await save()).features.slice(1).map(f=>f.diameter),[4,4]);
   await tool('redo');await page.waitForTimeout(240);
   await loadPlate(changes);await row('b').click();await group('holes').click();
   await menu.locator('.solid-command-list [data-edit="'+second.id+'"]').click();
   near(Number(await field('depth').inputValue()),6);near(Number(await field('diameter').inputValue()),6);
   await field('diameter').fill('100');await btn('apply').click();await inline.locator('[data-error]').waitFor();
   await escape();await escape();await escape();
   assert.deepEqual((await save()).features.slice(1).map(f=>f.diameter),[6,6]);
   console.log('PASS hover on bore, two separate holes, subset checkboxes, dry run, apply, undo, reload and invalid diameter');
   await row('b').click();await menu.locator('[data-repeat]').click();
   await field('diameter').fill('3');await btn('start').click();
   const guide=q('.solid-action-guide');
   await guide.waitFor();assert.equal(await host.getAttribute('data-solid-mode'),'hole');
   for(const [i,x] of [-7,7].entries()){
    await click([x,9,10]);
    await page.waitForFunction(n=>{
     const panel=document.querySelector('.solid-action-guide');
     return panel.hasAttribute('data-error')||panel.innerText.includes(n+'件');
    },i+1,{timeout:90000});
    assert.match(await guide.innerText(),new RegExp((i+1)+'件'));
   }
   await capture('repeat-holes');await escape();assert.ok(!await guide.isVisible());
   const repeated=await save();assert.equal(repeated.features.length,5);
   assert.deepEqual(repeated.features.slice(-2).map(f=>f.diameter),[3,3]);
   await tool('undo');await page.waitForTimeout(200);assert.equal((await save()).features.length,4);
   console.log('PASS placing a series of holes, Esc, undo just one');
  }
  if(scenario==='edge-series'){
   const row=id=>q('#bodies [data-body-id="'+id+'"] .row-label'),guide=q('.solid-action-guide');
   const inline=menu.locator('.solid-inline'),field=id=>inline.locator('[data-key="'+id+'"]');
   await loadPlate(sample(box));await q('#selection-mode').selectOption('edge');
   await click([0,-20,10]);await menu.waitFor();await menu.locator('[data-repeat]').click();
   assert.equal(await field('type').inputValue(),'fillet');
   await field('radius').fill('3');await inline.locator('[data-inline=start]').click();
   await click([0,-20,10]);
   await page.waitForFunction(()=>document.querySelector('.solid-action-guide').hasAttribute('data-error')||
    document.querySelector('.solid-action-guide').innerText.includes('1件'),null,{timeout:90000});
   assert.match(await guide.innerText(),/1件/);await escape();
   const after=await save(),fillet=after.features.at(-1);assert.equal(fillet.spec.type,'fillet');
   await q('#selection-mode').selectOption('face');
   await click([0,-19.12,9.12]);await menu.waitFor();
   assert.equal(await menu.locator('.solid-origin [data-source]').getAttribute('data-source'),fillet.id);
   await menu.locator('.solid-origin [data-source]').hover();await capture('feature-origin');
   await menu.locator('.solid-origin [data-edit]').click();
   await field('radius').fill('2');await inline.locator('[data-inline=apply]').click();
   await inline.waitFor({state:'hidden',timeout:95000});
   const rounded=await save();
   assert.equal(rounded.features.at(-1).spec.radius,2);
   assert.equal(rounded.features.at(-1).id,fillet.id);
   console.log('PASS continuous edge fillet, native face recognition and inline R change');
   const other={...box,x:-57,id:'other',name:'隣の板'};
   await loadPlate(sample({...box,id:'third',x:140},other,box));await row('b').click();
   await group('shape').click();await action('join-tool').click();await guide.waitFor();
   await q('#canvas-host[data-solid-partners]').waitFor({timeout:60000});
   assert.deepEqual(JSON.parse(await q('#canvas-host').getAttribute('data-solid-partners')),['other']);
   await capture('partner-choices');
   await click([140,0,10]);assert.match(await guide.innerText(),/接して/);
   await click([0,0,10]);assert.match(await guide.innerText(),/別の部品/);
   await capture('second-body');await click([-57,0,10]);
   await q('#tools-dialog').waitFor();
   assert.equal(await q('#cad-command').inputValue(),'join');assert.equal(await q('#cad-target').inputValue(),'b');
   assert.equal(await q('#cad-other').inputValue(),'other');
   await q('#cad-cancel').click();
   console.log('PASS second-part guidance rejects same body and preselects the other');
   await loadPlate(sample(box,{...box,x:-60,id:'touch'},{...box,x:60,y:40,id:'edge'},{...box,id:'overlap',y:-38}));
   await row('b').click();
   await search.fill('ヒンジ接合');await action('offsetHinge-tool').click();await guide.waitFor();
   await q('#canvas-host[data-solid-partners]').waitFor({timeout:60000});
   assert.deepEqual(JSON.parse(await q('#canvas-host').getAttribute('data-solid-partners')),['touch']);
   await capture('hinge-choices');await escape();
   assert.equal(await q('#canvas-host').getAttribute('data-solid-partners'),null);
   console.log('PASS hinge highlights supporting contact only; corner contact and overlap excluded');
  }
  if(scenario==='lids'){
   const base={...box,name:'本体',width:80,height:50,depth:30};
   const lid={...base,id:'lid',name:'蓋',z:30,depth:12};
   const other={...base,id:'other',name:'別部品',x:-94};
   const row=(id,selector='.row-label')=>q('#bodies [data-body-id="'+id+'"] '+selector);
   const snap=action('snap-lid-tool'),toolbar=q('#snap-lid-tool');
   const noSnap=async()=>{
    await group('assemble').click();
    assert.equal(await snap.count(),0);
    await group('all').click();
    assert.equal(await snap.count(),0);
    await search.fill('被せ蓋');
    assert.equal(await snap.count(),0);
    await escape();
   };
   await loadPlate(sample(base));
   await q('#selection-mode').selectOption('face');
   await click([1,0,30]);await menu.waitFor();
   await noSnap();await group('assemble').click();await capture('single');
   assert.equal(await toolbar.getAttribute('aria-disabled'),'true');
   // The body-only command is deliberately excluded from the face menu.
   assert.equal(await action('slide-lid-tool').count(),0);
   for(const id of ['ball-joint-tool','cylinder-hinge-tool','assembly-tool','offsetHinge-tool','dovetail-tool'])
    assert.equal(await action(id).count(),0,id);
   await escape();await row('b').click();await noSnap();
   await group('assemble').click();assert.equal(await action('slide-lid-tool').count(),1);await escape();
   assert.ok(!await q('#body-quick-cut').isVisible());
   assert.ok(!await q('#body-quick-fillet').isVisible());
   await loadPlate(sample(base,other));await row('b').click();await noSnap();
   await loadPlate({...sample(base,lid),workflowState:{version:1,parts:{version:1,locked:['body:lid']}}});
   await row('b').click();await noSnap();assert.equal(await toolbar.getAttribute('aria-disabled'),'true');
   console.log('PASS single body, separate bodies and locked lid excluded from categories, all and search');
   await loadPlate(sample(base,lid));
   await row('lid','.eye').click();await row('b').click();await noSnap();
   assert.equal(await toolbar.getAttribute('aria-disabled'),'true');
   await row('lid','.eye').click();
   await row('lid').click();await row('b').click({modifiers:['Control']});
   await group('assemble').click();await snap.waitFor();await capture('paired');
   await snap.click();await q('#snap-lid-dialog').waitFor();
   const pair=async()=>{
    assert.equal(await q('#snap-lid-target').inputValue(),'b');
    assert.equal(await q('#snap-lid-lidTarget').inputValue(),'lid');
   };
   await pair();
   await q('#snap-lid-cancel').click();await q('#snap-lid-dialog').waitFor({state:'hidden'});
   await loadPlate(sample(other,base,lid));await row('lid').click();
   await search.fill('被せ蓋');await snap.click();await q('#snap-lid-dialog').waitFor();
   await pair();await q('#snap-lid-apply:enabled').waitFor({timeout:100000});
   await q('#snap-lid-apply').click();await q('#snap-lid-dialog').waitFor({state:'hidden',timeout:120000});
   const saved=await save(),spec=saved.features.at(-1).spec;
   assert.equal(spec.type,'snapLid');assert.equal(spec.target,'b');assert.equal(spec.lidTarget,'lid');
   console.log('PASS hide and reshow, reversed pair and correct single lid among three solids, apply and save');
  }
  if(scenario==='holes'){
   await loadPlate(sample(box));
   await openHole([-10,0,10]);await h('countersink').check();
   await h('countersink-size').selectOption('M3');await h('through').check();await applyHole();
   await openHole([10,0,10]);await h('cap-bolt').check();
   await h('cap-bolt-size').selectOption('M3');await h('through').check();await applyHole();
   const original=await save(),[,screw,cap]=original.features;
   await click([0,5,10]);await menu.waitFor();
   assert.match(await primary.innerText(),/既存の穴を変更.*2件/);
   await group('all').click();
   const ids=await menu.locator('.solid-command-list button').evaluateAll(nodes=>nodes.map(el=>el.dataset.command));
   assert.equal(new Set(ids).size,ids.length);
   for(const id of ['extrude','hole','hole-'+cap.id])assert.ok(ids.includes(id),id);
   for(const id of ['body-quick-move','split-tool','export','join-tool','body-quick-cut','offsetHinge-tool'])assert.ok(!ids.includes(id),id);
   await search.fill('ネジ Ｍ３');await action('hole-'+screw.id).waitFor();await capture('search');
   await escape();await menu.waitFor();
   assert.equal(await search.inputValue(),'');
   await primary.click();
   await action('hole-'+screw.id).waitFor();await capture('list');
   assert.match(await action('hole-'+cap.id).innerText(),/キャップボルト穴 M3/);
   await action('hole-'+screw.id).click();await h('panel').waitFor();
   assert.equal(await h('existing').inputValue(),screw.id);
   assert.equal(await h('countersink-size').inputValue(),'M3');
   assert.equal(await h('apply').textContent(),'穴を変更');
   await menu.waitFor({state:'hidden'});
   await h('countersink-size').selectOption('M4');await applyHole();
   const changed=await save();
   assert.deepEqual(changed.features.map(f=>f.id),original.features.map(f=>f.id));
   near(changed.features[1].diameter,4.5);near(changed.features[1].countersinkDiameter,9.4);
   near(changed.features[2].diameter,3.4);near(changed.features[2].counterboreDiameter,6.5);
   console.log('PASS selected-hole list, search, M3 → M4, saved IDs and adjacent cap unchanged');
   for(const [x,id,control,size] of [[10,cap.id,'cap-bolt-size','M3'],[-10,screw.id,'countersink-size','M4']]){
    const target=await screen([x,0,10]);await page.mouse.move(...target);await page.waitForTimeout(125);
    await page.mouse.click(...target);await primary.waitFor();
    assert.equal(await primary.getAttribute('data-hole-id'),id);
    assert.match(await primary.innerText(),/ねじ穴を変更/);
    await capture('quick-'+size);await primary.click();
    assert.equal(await h('existing').inputValue(),id);assert.equal(await h(control).inputValue(),size);
    await escape();
   }
   await q('[data-view=top]').first().click();await page.waitForTimeout(500);
   await q('#selection-mode').selectOption('body');await click([10,0,10]);
   await primary.waitFor();assert.equal(await primary.getAttribute('data-hole-id'),cap.id);
   console.log('PASS centres, point marker and empty bore in body mode');
  }
  if(scenario==='selection'){
   const other={...box,x:-72,id:'other',name:'隣の板'};
   await loadPlate(sample(other,box));await q('#selection-mode').selectOption('face');
   await click([4,3,10]);await menu.waitFor();
   await group('all').click();await capture('face');
   assert.equal(await action('body-quick-move').count(),0);assert.ok(await action('extrude').isVisible());
   await menu.locator('[data-pick=body]').click();
   await menu.locator('[data-pick=body][aria-pressed=true]').waitFor();
   await group('shape').click();
   await action('join-tool').waitFor({timeout:5000});
   await action('split-tool').click();await q('#tools-dialog').waitFor();
   assert.equal(await q('#cad-command').inputValue(),'split');
   assert.equal(await q('#cad-target').inputValue(),'b');
   await q('#cad-cancel').click();await escape();
   await q('#selection-mode').selectOption('face');
   await click([0,3,10]);await menu.locator('[data-pick=body]').click();
   await menu.locator('[data-pick=body][aria-pressed=true]').waitFor();
   await group('shape').click();
   await action('body-quick-move').click();await q('#move-panel').waitFor();
   assert.equal(await q('#selection-mode').inputValue(),'face');
   await q('#move-x').fill('8');await page.waitForTimeout(200);
   assert.match(await q('#canvas-host').getAttribute('data-move-preview'),/"b"/);
   await q('#move-cancel').click();await escape();
   await q('#selection-mode').selectOption('edge');
   await click([10,-20,10]);await group('select').click();await capture('edge');
   await action('chamfer').click();await q('#tools-dialog').waitFor();
   assert.equal(await q('#cad-command').inputValue(),'chamfer');
   assert.equal(await q('#cad-target').inputValue(),'b');
   await q('#cad-cancel').click();await escape();
   console.log('PASS face → body switch → split and move, edge → chamfer, original selection mode kept');
   const row=id=>q('#bodies [data-body-id="'+id+'"] .row-label');
   await row('b').click();await row('other').click({modifiers:['Control']});
   await group('shape').click();await action('join').waitFor();
   assert.equal(await action('split-tool').count(),0);
   await group('view').click();await action('delete').click();
   assert.equal((await save()).features.length,2);
   await escape();
   await page.setViewportSize({width:1230,height:760});
   await row('b').click();await group('all').click();await capture('narrow');
   const panel=await q('#measurement').boundingBox(),viewport=await q('#canvas-host').boundingBox();
   assert.ok(panel.x>=viewport.x-1&&panel.x+panel.width<=viewport.x+viewport.width+1);
   assert.ok(await menu.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   await escape();await q('#measurement-toggle').click();
   assert.equal(await menu.isVisible(),false);await q('#measurement-toggle').click();await menu.waitFor();
   await escape();
   await loadPlate({...sample(box),workflowState:{version:1,parts:{version:1,locked:['body:b']}}});
   await q('#selection-mode').selectOption('body');await click([3,2,10]);
   assert.equal(await menu.isVisible(),false);
   console.log('PASS additive selection, cancel delete, compact viewport, collapse and selection lock');
  }
  if(scenario==='thread'){
   await loadPlate(sample(box));
   await openHole([0,0,10]);await h('through').check();
   await h('diameter').fill('10');await applyHole();
   await q('#selection-mode').selectOption('face');
   await click([0,0,10]);await menu.waitFor();
   await group('holes').click();await capture('thread-bore');
   const field=id=>q('#thread-'+id);
   const apply=async()=>{
    await q('#cad-apply').click();
    await page.waitForFunction(()=>!document.getElementById('tools-dialog').open||
     (!document.getElementById('cad-apply').disabled&&document.getElementById('cad-error').textContent),null,{timeout:140000});
    assert.ok(!await q('#tools-dialog').isVisible(),await q('#cad-error').textContent());
   };
   await action('thread-selected-surface').click();await q('#tools-dialog').waitFor();
   await field('full').uncheck();await field('length').fill('4');
   await field('auto-pull').check();await field('pull-distance').fill('-0.12');
   await apply();
   const before=await save(),thread=before.features.at(-1);
   assert.equal(thread.spec.type,'thread');
   await q('#bodies [data-body-id="b"] .row-label').click();
   await group('holes').click();await capture('thread-list');
   await action('thread-'+thread.id).click();
   await q('#tools-dialog').waitFor();await capture('thread-edit');
   assert.equal(await q('#cad-command').inputValue(),'thread');
   assert.ok(await q('#cad-command').isDisabled());
   assert.equal(await field('full').isChecked(),false);near(Number(await field('length').inputValue()),4);
   assert.ok(await field('auto-pull').isChecked());near(Number(await field('pull-distance').inputValue()),-.12);
   await field('length').fill('5');await apply();
   const after=await save(),replacement=after.features.at(-1);
   assert.deepEqual(after.features.map(f=>f.id),before.features.map(f=>f.id));
   assert.equal(replacement.spec.target,'b');near(replacement.spec.length,5);
   near(replacement.spec.threadCylinderOffset,-.12);
   assert.deepEqual(replacement.spec.surfacePoint,thread.spec.surfacePoint);
   const source=replacement.outputs.find(o=>o.id==='b').threadSource;
   if(source)assert.equal(source.features.length,2);
   await tool('undo');await page.waitForTimeout(250);
   near((await save()).features.at(-1).spec.length,4);
   await loadPlate(after);
   await q('#bodies [data-body-id="b"] .row-label').click();
   await group('holes').click();await action('thread-'+thread.id).click();
   await q('#tools-dialog').waitFor();near(Number(await field('length').inputValue()),5);
   assert.doesNotMatch(await q('#command-selection-context').innerText(),/単独のねじ/);
   await q('#cad-cancel').click();await q('#tools-dialog').waitFor({state:'hidden'});
   await q('#bodies [data-body-id="b"] .row-label').click();
   const inline=menu.locator('.solid-inline'),quickField=id=>inline.locator('[data-key="'+id+'"]');
   await menu.locator('.solid-hole-link [data-edit="'+thread.id+'"]').click();
   near(Number(await quickField('nominal').inputValue()),10);
   await quickField('nominal').selectOption('8');await quickField('pitch').selectOption('1.25');
   await quickField('length').fill('4.5');await quickField('autoPull').uncheck();
   assert.ok(!await quickField('pull').isVisible());
   await quickField('autoPull').check();await quickField('pull').fill('-0.08');await capture('quick-thread');
   await inline.locator('[data-inline=apply]').click();
   await page.waitForFunction(()=>document.querySelector('.solid-inline').hidden||
    !!document.querySelector('.solid-inline-status[data-error]'),null,{timeout:120000});
   if(await inline.isVisible())assert.fail(await inline.locator('.solid-inline-status').innerText());
   const adjusted=await save(),tap=adjusted.features.at(-1);
   assert.deepEqual(adjusted.features.map(f=>f.id),before.features.map(f=>f.id));
   assert.equal(adjusted.features[1].diameter,8);
   near(tap.spec.pitch,1.25);near(tap.spec.length,4.5);near(tap.spec.threadCylinderOffset,-.08);
   console.log('PASS inline nominal size and corresponding bore, pitch, length and auto pull');
   console.log('PASS edit standalone tapped thread, preserve offsets, undo, reload and reopen');
  }
  assert.deepEqual(errors,[]);
 }catch(e){
  console.log('Errors',errors.slice(0,4));
  console.error(e);
  await page.screenshot({path:out+'/failure-'+scenario+'.png',timeout:4000}).catch(()=>{});
  throw e;
 }finally{await browser.close();}
}
try{
 const scenarios=['lids','selection','holes','thread','extras','edge-series','placement','related','copy-tap','copy-edge','manual','copy-grid','layout-copy','inspect-change','edge-loop','preset-copy','switch-bed','transfer-fit','hole-align','dock-shaft'];
 scenarios.push('brief-menu','brief-snap','brief-move','brief-drag');
  scenarios.push('flat-layout','flat-extrusion','flat-next','flat-menu','flat-frequency','flat-priority','flat-dovetail','flat-stop','face-hit');
  scenarios.push('assist-input','assist-depth','assist-edges','assist-lens');
  scenarios.push('assist-session','assist-groups','assist-relations','assist-visibility','assist-shapes');
  scenarios.push('scope-faces','scope-rims','scope-target','scope-range','scope-repair','scope-bores','scope-circular');
 for(const scenario of only||scenarios){assert.ok(scenarios.includes(scenario),scenario);await verify(scenario);}
}finally{if(!remote)await new Promise(r=>server.close(r));}
