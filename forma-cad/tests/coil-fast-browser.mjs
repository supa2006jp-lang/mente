import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {defaults,validateProject} from '../src/geometry.js';
import {decodeProjectDocument} from '../src/project-codec.js';

const root=path.resolve(process.argv[2]||'dist'),label=process.argv[3]||'normal';
const out=process.argv[4]||'outputs/coil-fast';await fs.mkdir(out,{recursive:true});
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.wasm':'application/wasm','.json':'application/json'};
const server=http.createServer(async(req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname),file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
  const content=await fs.readFile(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(content);
 }catch{res.writeHead(404);res.end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser,monitor,phase='load',lastState='';
try{
 browser=await chromium.launch({channel:'msedge',headless:true});
 const page=await browser.newPage({viewport:{width:1700,height:1150},acceptDownloads:true}),errors=[];
 page.setDefaultTimeout(110000);page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept(d.defaultValue()));
 page.on('console',m=>{if(m.type()==='error')console.log(label+': browser '+m.text());});
 monitor=setInterval(async()=>{try{const state=JSON.stringify({phase,...await page.evaluate(()=>({error:document.getElementById('cad-error')?.textContent,preview:document.getElementById('canvas-host')?.dataset.machiningPreview,count:document.getElementById('body-count')?.textContent,disabled:document.getElementById('cad-apply')?.disabled}))});if(state!==lastState){lastState=state;console.log(label+': '+state);}}catch{}},5000);monitor.unref();
 await page.addInitScript(()=>{
  Object.defineProperty(window,'showSaveFilePicker',{value:undefined,configurable:true});window.coilJobs=[];window.stages=[];
  const send=Worker.prototype.postMessage;Worker.prototype.postMessage=function(message,...args){window.coilJobs.push(message.spec?.type||message.type);if(!this.coilMonitor){this.coilMonitor=true;this.addEventListener('message',event=>{if(event.data?.progress?.stage)window.stages.push(event.data.progress);if(event.data?.error&&event.data?.details?.code!=='cancelled')console.error('CAD worker error',JSON.stringify(event.data));});}return send.call(this,message,...args);};
 });
 await page.goto(process.env.FORMA_COIL_TEST_URL||'http://127.0.0.1:'+server.address().port);
 if(process.env.FORMA_COIL_TEST_URL?.endsWith('/forma-cad/'))await page.waitForURL('**/forma-cad/dist/**');
 await page.waitForFunction(()=>document.querySelector('#file')?.onchange&&document.querySelector('#canvas-host canvas'));
 if(label.startsWith('public-'))assert.equal(await page.locator('#forma-chat-toggle').count(),0);
 const source={format:'forma-cad',version:1,features:[{...defaults,id:'source',kind:'extrusion',name:'試験用角柱',profile:'rect',width:50,height:50,depth:80}]};
 const load=async document=>{
  await page.locator('#file').setInputFiles({name:'coil.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(document))});
  await page.locator('#project-preview-open').click();
  await page.waitForFunction(()=>!document.getElementById('project-load-preview').open&&Number(document.getElementById('body-count').textContent)>0);
 };
 const save=async()=>{const event=page.waitForEvent('download');await page.locator('#save').click();const {document}=await decodeProjectDocument(await fs.readFile(await(await event).path(),'utf8'));validateProject(document);return document;};
 phase='load source';await load(source);phase='configure';await page.locator('#direct-coil-joint').evaluate(e=>e.click());
 const latch=page.locator('#cad-jointLatch'),verify=page.locator('#cad-verifyMotion');
 const ready=()=>page.waitForFunction(()=>document.getElementById('canvas-host').dataset.machiningPreviewPhase==='precise'&&document.getElementById('cad-error').textContent.includes('半透明'));
 const done=async()=>{
  await page.locator('#cad-apply').click();
  await page.waitForFunction(()=>!document.getElementById('tools-dialog').open);
  const joint=(await save()).features.at(-1);
  assert.ok(joint.analysis.geometryHealth.rows.every(row=>row.valid));
  assert.equal(joint.outputs.length,2);
  return joint;
 };
 const edit=async()=>{
  await page.locator('#features .tree-row').last().locator('button.row-label').click();
  await page.waitForFunction(()=>document.getElementById('tools-dialog').open);
  await ready();
 };
 const inspections=()=>page.evaluate(()=>window.coilJobs.filter(t=>t==='coilInspection').length);
 const detail=async()=>{
  await page.locator('#tools-dialog [data-guide-view="detail"]').click();
  const field=page.locator('#coil-calculation-details');
  if(!await field.evaluate(el=>el.open))await field.locator('summary').click();
 };
 phase='fast default';
 assert.equal(await latch.isChecked(),false);assert.equal(await verify.isChecked(),false);
 assert.equal(await page.locator('#cad-latchStyle').isVisible(),false);
 await page.waitForFunction(()=>document.getElementById('canvas-host').dataset.coilDraft==='true');
 await ready();
 assert.match(await page.locator('#coil-joint-result').textContent(),/検査は省略/);
 const workerMode=await page.evaluate(()=>navigator.hardwareConcurrency>=4&&(navigator.deviceMemory??4)>=4);
 const batch=await page.evaluate(()=>window.stages.filter(p=>p.coilBatch).map(p=>p.coilBatch).sort());
 assert.deepEqual(batch,['body','lid']);
 for(const key of ['coilSleeve','stitchedCoil'])
  assert.deepEqual(await page.evaluate(k=>window.stages.filter(p=>p[k]).map(p=>p[k]).sort(),key),['body','lid'],key);
 assert.ok(await page.evaluate(()=>window.stages.some(p=>p.combinedCoilMouth)),'mouth relief machined with groove');
 if(workerMode){
  assert.ok(await page.evaluate(()=>window.stages.some(p=>p.earlyCoilMesh==='body')));
  assert.deepEqual(await page.evaluate(()=>window.stages.filter(p=>p.transformedCoilMesh).map(p=>p.transformedCoilMesh)),['body','lid']);
 }
 if(workerMode)assert.equal(await page.evaluate(()=>window.stages.some(p=>p.parallelCoilMesh)),true);
 phase='change split';
 const moved=performance.now();
 await page.locator('#cad-jointSplit').fill('40');
 await page.waitForFunction(()=>window.stages.some(p=>p.coilDraft?.split===40));
 await ready();
 const reused=await page.evaluate(()=>window.stages.filter(p=>p.reusedSection).map(p=>p.reusedSection).sort());
 assert.deepEqual(reused,['body','lid']);
 console.log('PASS split position updated with both threaded sections in',Math.round(performance.now()-moved),'ms');
 const initial=await done();
 assert.equal(initial.spec.jointLatch,false);assert.equal(initial.spec.verifyMotion,false);
 assert.equal(initial.analysis.split,40);
 assert.ok(await page.evaluate(()=>window.stages.some(p=>p.coilArchive==='stored')));
 assert.equal(initial.analysis.motion.status,'skipped');assert.deepEqual(initial.analysis.motion.checks,[]);
 assert.equal(await inspections(),0);
 assert.equal(await page.evaluate(()=>window.stages.some(p=>/開閉の干渉|掛かりと解除|縁の締め止め/.test(p.stage))),false);
 assert.equal(await page.evaluate(()=>window.stages.filter(p=>p.reusedDisplay).length),2);
 assert.ok(await page.evaluate(()=>window.stages.some(p=>p.reusedCoilPlacement)));
 console.log('PASS draft, default unlocked and skipped, no motion job, both displays reused');
 phase='manual check';
 await edit();await detail();
 assert.equal(await verify.isVisible(),true);await verify.check();
 await page.waitForFunction(()=>window.coilJobs.includes('coilInspection'));
 await ready();
 await page.waitForFunction(()=>document.getElementById('coil-joint-result').textContent.includes('干渉検査済み'));
 const inspected=await done();
 assert.equal(inspected.spec.jointLatch,false);assert.equal(inspected.spec.verifyMotion,true);
 assert.equal(inspected.analysis.motion.status,'clear');assert.equal(inspected.analysis.motion.checks.length,9);
 assert.equal(await inspections(),1);
 console.log('PASS optional inspection during preview and apply without repeating it');
 phase='cancel lock checks';
 await edit();assert.equal(await verify.isChecked(),true);await detail();
 await verify.uncheck();await ready();
 await latch.check();
 await page.waitForFunction(()=>window.coilJobs.filter(t=>t==='coilInspection').length===2);
 assert.equal(await verify.isVisible(),false);
 await latch.uncheck();
 await page.waitForFunction(()=>window.coilJobs.includes('supersedeCoilInspection'));
 await ready();
 assert.match(await page.locator('#coil-joint-result').textContent(),/検査は省略/);
 const unlocked=await done();
 assert.equal(unlocked.analysis.motion.status,'skipped');assert.equal(unlocked.spec.verifyMotion,false);
 assert.equal(unlocked.spec.jointLatch,false);assert.equal(unlocked.analysis.motion.latch,undefined);
 console.log('PASS changing options while verification is pending cancels stale results');
 phase='lock and apply';
 await edit();await latch.check();await ready();
 await page.waitForFunction(()=>window.coilJobs.filter(t=>t==='coilInspection').length===3);
 const locked=await done();
 assert.equal(locked.spec.jointLatch,true);assert.equal(locked.analysis.verifyMotion,true);
 assert.equal(locked.analysis.motion.status,'clear');assert.equal(locked.analysis.motion.checks.length,29);
 assert.equal(locked.analysis.motion.latch.checks.length,25);
 assert.ok(await page.evaluate(()=>window.stages.filter(p=>p.coilArchive==='stored').length>=2));
 const ranges=await page.evaluate(()=>window.stages.find(p=>p.fixationGroups)?.fixationGroups??0);
 if(workerMode){
  assert.ok(ranges>0);
  const shared=await page.evaluate(()=>window.stages.filter(p=>p.sharedCoilInputs).map(p=>p.sharedCoilInputs));
  assert.ok(shared.some(p=>p.fixed)&&shared.some(p=>p.clearance),'fixed part and envelope shared');
  assert.ok(await page.evaluate(()=>window.stages.some(p=>p.reusedCoilAngle>0)),'early, independently validated angle');
 }
 assert.deepEqual(await page.evaluate(()=>[...new Set(window.stages.map(p=>p.earlyCoilLock).filter(Boolean))].sort()),['body','lid']);
 assert.equal(await inspections(),3);
 await edit();assert.equal(await latch.isChecked(),true);
 phase='reuse lock at a different split';
 await page.evaluate(()=>{
  window.stages.length=0;
  const split=document.getElementById('cad-jointSplit');
  split.value='42';split.dispatchEvent(new Event('input',{bubbles:true}));
 });
 await page.waitForFunction(()=>window.stages.some(p=>p.reusedFixation));
 await ready();
 const shifted=await done();
 assert.equal(shifted.analysis.split,42);
 assert.equal(shifted.analysis.motion.status,'clear');
 assert.equal(shifted.analysis.motion.checks.length,29);
 assert.deepEqual(shifted.analysis.motion.latch.checks,locked.analysis.motion.latch.checks);
 assert.ok(shifted.analysis.motion.latch.actualReceiver);
 assert.equal(await page.evaluate(()=>window.stages.filter(p=>p.stage==='開閉の干渉を確認しています').length),29);
 assert.equal(await inspections(),4);
 console.log('PASS split shift reuses all 25 release samples but rechecks the real lid and all 29 poses');
 // A full reload drops the worker, geometry and UI caches. A hit here
 // must come from persistent storage. Never store or trust a clearance verdict.
 phase='browser cache';
 const openFromStorage=async(change=null,round=false)=>{
  await page.reload();
  await page.waitForFunction(()=>document.querySelector('#file')?.onchange&&document.querySelector('#canvas-host canvas'));
  await load(source);
  await page.evaluate(({change,round})=>{
   document.getElementById('direct-coil-joint').click();
   document.getElementById('cad-autoFillet').checked=round;
   if(change)document.getElementById('cad-'+change[0]).value=change[1];
   const split=document.getElementById('cad-jointSplit');
   split.value='40';split.dispatchEvent(new Event('input',{bubbles:true}));
  },{change,round});
  await ready();
  return page.evaluate(()=>window.stages.some(p=>p.coilArchive==='hit'));
 };
 for(const [key,value,unchanged] of [['bodyBoreWall','2.1','lid'],['closeAngle','0.5','body']]){
  assert.equal(await openFromStorage([key,value]),true);
  const hits=await page.evaluate(()=>window.stages.filter(p=>p.archivedSide).map(p=>p.archivedSide));
  assert.deepEqual(hits,[unchanged],key+' reuses only the other solid');
  assert.deepEqual(await page.evaluate(()=>window.stages.filter(p=>p.coilMeshSource==='archive').map(p=>p.reusedCoilMesh)),[unchanged]);
  // Without reloading, change the same side again. The other mesh is
  // now owned by the in-memory entry. Never reuse the edited mesh.
  const built=await page.evaluate(()=>window.stages.filter(p=>p.coilBatch).map(p=>p.coilBatch));
  assert.deepEqual(built,[unchanged==='lid'?'body':'lid']);
  await page.evaluate(key=>{
   window.stages.length=0;
   const field=document.getElementById('cad-'+key);
   field.value=key==='bodyBoreWall'?'2.2':'0.8';
   field.dispatchEvent(new Event('input',{bubbles:true}));
  },key);
  await page.waitForFunction(()=>window.stages.some(p=>p.coilMeshSource==='memory'));
  await ready();
  assert.deepEqual(await page.evaluate(()=>window.stages.filter(p=>p.reusedCoilMesh).map(p=>p.reusedCoilMesh)),[unchanged]);
  assert.ok(await page.evaluate(side=>!window.stages.some(p=>p.earlyCoilMesh===side||p.coilBatch===side),unchanged));
  await page.locator('#cad-cancel').click();
 }
 console.log('PASS a browser restart and a one-sided edit reuse the correct individual side');
 assert.equal(await openFromStorage(),true);
 const meshHits=()=>page.evaluate(()=>window.stages.filter(p=>p.coilMeshSource==='archive').map(p=>p.reusedCoilMesh).sort());
 assert.deepEqual(await meshHits(),['body','lid']);
 const recalled=await done();
 for(const [i,o] of recalled.outputs.entries())assert.ok(Math.abs(o.shapeMetrics.volume-initial.outputs[i].shapeMetrics.volume)<1e-5);
 assert.equal(recalled.analysis.motion.status,'skipped');
 assert.equal(await inspections(),0);
 phase='rounded cache';
 assert.equal(await openFromStorage(null,true),true);
 const rounded=await done();
 assert.equal(rounded.analysis.fillet.status,'clear');
 assert.equal(await openFromStorage(null,true),true);
 assert.deepEqual(await meshHits(),['body','lid']);
 assert.deepEqual(await page.evaluate(()=>window.stages.filter(p=>p.reusedCoilFillet).map(p=>p.reusedCoilFillet).sort()),['body','lid']);
 const restored=await done();
 assert.deepEqual(restored.analysis.fillet,rounded.analysis.fillet);
 for(const [i,o] of restored.outputs.entries())assert.ok(Math.abs(o.shapeMetrics.volume-rounded.outputs[i].shapeMetrics.volume)<1e-5);
 console.log('PASS rounded sides and both archived display meshes restored at the applied radii');
 await edit();await detail();
 await page.locator('#coil-cache-clear').click();
 await page.waitForFunction(()=>document.getElementById('coil-calculation-details').textContent.includes('消去しました'));
 await page.locator('#cad-cancel').click();
 assert.equal(await openFromStorage(),false);
 console.log('PASS reload restored validated shapes, clearing the cache forces a cold rebuild');
 phase='replace ongoing geometry';
 const setTurns=turns=>page.evaluate(turns=>{
  window.stages.length=0;
  const field=document.getElementById('cad-turns');
  field.value=String(turns);field.dispatchEvent(new Event('input',{bubbles:true}));
 },turns);
 await setTurns(7);
 await page.waitForFunction(()=>window.stages.some(p=>p.coilDraft?.turns===7)&&
  window.stages.some(p=>p.stage==='オスのコイルを作成しています'));
 await setTurns(1);
 await page.waitForFunction(()=>window.coilJobs.includes('supersedeCoilPreview')&&window.stages.some(p=>p.coilDraft?.turns===1));
 await ready();
 const latest=await done();
 assert.equal(latest.spec.turns,1);
 assert.equal(latest.analysis.turns,1);
 assert.equal(latest.analysis.motion.status,'skipped');
 console.log('PASS a superseded seven-turn build cannot replace the one-turn edit');
 assert.deepEqual(errors,[]);
 const release=await page.evaluate(async()=>(await fetch('release.json')).json());
 assert.equal(release.version,JSON.parse(await fs.readFile(path.join(root,'release.json'),'utf8')).version);
 await fs.writeFile(path.join(out,label+'-flow.json'),JSON.stringify({passed:true,release,reused,skipped:initial.analysis.motion,manual:inspected.analysis.motion.checks.length,
  batch,ranges,archive:true,cancelled:true,locked:locked.analysis.motion.checks.length,latch:locked.analysis.motion.latch.checks.length,errors}));
 console.log('PASS lock verification, saving and re-editing');
}finally{clearInterval(monitor);await browser?.close();await new Promise(resolve=>server.close(resolve));}
