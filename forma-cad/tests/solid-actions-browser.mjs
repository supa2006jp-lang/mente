import {chromium} from 'playwright';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {defaults} from '../src/geometry.js';

const remote=process.argv[2];
const root=path.resolve('dist'),out='.sites-runtime/solid-actions/live'+(remote?'-pages':'');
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
 const page=await browser.newPage({viewport:{width:1440,height:920},deviceScaleFactor:.65});
 page.setDefaultTimeout(25000);
 const errors=[],q=selector=>page.locator(selector);
 page.on('pageerror',e=>{errors.push(e.message);console.log('page',e.message);});
 page.on('dialog',d=>d.type()==='confirm'?d.dismiss():d.accept(d.defaultValue()));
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
  if(remote)await page.route('https://**',route=>['GET','HEAD'].includes(route.request().method())&&new URL(route.request().url()).origin===new URL(remote).origin?route.continue():route.abort());
  await page.goto(remote||'http://127.0.0.1:'+server.address().port+'/');
  await q('#forma-manual-style').waitFor({state:'attached',timeout:70000});

  const box={...defaults,id:'b',name:'試験板',kind:'extrusion',width:60,height:40,depth:10};
  const h=id=>q('#hole-'+id), sample=(...features)=>({format:'forma-cad',version:1,features});
  const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-4,x+' != '+y);
  const capture=async name=>{await page.waitForTimeout(200);await page.screenshot({path:out+'/'+name+'.png'});};
  const menu=q('#solid-actions'),search=menu.locator('input'),group=id=>menu.locator('[data-category="'+id+'"]');
  const action=id=>menu.locator('.solid-command-list [data-command="'+id+'"]');
  const primary=menu.locator('.solid-hole-link button').first();
  const click=async (p,opts)=>{await page.mouse.click(...await screen(p),opts);await page.waitForTimeout(220);};
  const escape=async()=>{await page.keyboard.press('Escape');await page.waitForTimeout(130);};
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
   await click([0,0,10]);assert.match(await guide.innerText(),/別の部品/);
   await capture('second-body');await click([-57,0,10]);
   await q('#tools-dialog').waitFor();
   assert.equal(await q('#cad-command').inputValue(),'join');assert.equal(await q('#cad-target').inputValue(),'b');
   assert.equal(await q('#cad-other').inputValue(),'other');
   await q('#cad-cancel').click();
   console.log('PASS second-part guidance rejects same body and preselects the other');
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
   assert.equal(await action('slide-lid-tool').count(),1);
   for(const id of ['ball-joint-tool','cylinder-hinge-tool','assembly-tool','offsetHinge-tool','dovetail-tool'])
    assert.equal(await action(id).count(),0,id);
   await escape();await row('b').click();await noSnap();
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
   for(const id of ['extrude','hole','body-quick-move','split-tool','export','hole-'+cap.id])assert.ok(ids.includes(id),id);
   for(const id of ['join-tool','body-quick-cut','offsetHinge-tool'])assert.ok(!ids.includes(id),id);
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
   await group('shape').click();await capture('face');
   assert.ok(await action('join-tool').isVisible());
   await action('split-tool').click();await q('#tools-dialog').waitFor();
   assert.equal(await q('#cad-command').inputValue(),'split');
   assert.equal(await q('#cad-target').inputValue(),'b');
   await q('#cad-cancel').click();await escape();
   await q('#selection-mode').selectOption('face');
   await click([0,3,10]);await group('shape').click();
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
   console.log('PASS face → split and whole-body move, edge → chamfer, original selection mode kept');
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
 for(const scenario of ['lids','selection','holes','thread','extras','edge-series'])await verify(scenario);
}finally{if(!remote)await new Promise(r=>server.close(r));}
