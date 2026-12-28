import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {defaults,validateProject} from '../src/geometry.js';
import {decodeProjectDocument} from '../src/project-codec.js';
import {coilMotionWorkerCount} from '../src/coil-motion-pool.js';

const root=path.resolve(process.argv[2]||'dist'),label=process.argv[3]||'normal';
const out=process.argv[4]||'outputs/coil-performance-20261209';await fs.mkdir(out,{recursive:true});
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.wasm':'application/wasm','.json':'application/json'};
let workerRequests=0,peak=0;const workerIds=new Set(),live=new Set();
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
 const cdp=await browser.newBrowserCDPSession();
 const observe=({targetInfo})=>{if(targetInfo.type==='worker'&&targetInfo.url.includes('/coil-motion-worker.js')){workerIds.add(targetInfo.targetId);workerRequests=workerIds.size;live.add(targetInfo.targetId);peak=Math.max(peak,live.size);}};
 cdp.on('Target.targetDestroyed',({targetId})=>live.delete(targetId));
 cdp.on('Target.targetCreated',observe);cdp.on('Target.targetInfoChanged',observe);await cdp.send('Target.setDiscoverTargets',{discover:true});
 const page=await browser.newPage({viewport:{width:1700,height:1150},acceptDownloads:true}),errors=[];
 page.setDefaultTimeout(180000);page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept(d.defaultValue()));
 page.on('console',m=>{if(m.type()==='error')console.log(label+': browser '+m.text());});
 monitor=setInterval(async()=>{try{const state=JSON.stringify({phase,...await page.evaluate(()=>({error:document.getElementById('cad-error')?.textContent,preview:document.getElementById('canvas-host')?.dataset.machiningPreview,count:document.getElementById('body-count')?.textContent,disabled:document.getElementById('cad-apply')?.disabled}))});if(state!==lastState){lastState=state;console.log(label+': '+state);}}catch{}},5000);monitor.unref();
 await page.addInitScript(()=>{
  Object.defineProperty(window,'showSaveFilePicker',{value:undefined,configurable:true});window.coilJobs=[];window.coilStages=[];
  const send=Worker.prototype.postMessage;Worker.prototype.postMessage=function(message,...args){window.coilJobs.push(message.spec?.type);if(!this.coilMonitor){this.coilMonitor=true;this.addEventListener('message',event=>{if(event.data?.progress?.stage)window.coilStages.push(event.data.progress.stage);if(event.data?.error)console.error('CAD worker error',JSON.stringify(event.data));});}return send.call(this,message,...args);};
 });
 await page.goto(process.env.FORMA_COIL_TEST_URL||'http://127.0.0.1:'+server.address().port);
 if(process.env.FORMA_COIL_TEST_URL?.endsWith('/forma-cad/'))await page.waitForURL('**/forma-cad/dist/**');
 await page.waitForFunction(()=>document.querySelector('#file')?.onchange&&document.querySelector('#canvas-host canvas'));
 const device=await page.evaluate(()=>({cores:navigator.hardwareConcurrency,memory:navigator.deviceMemory})),expectedWorkers=coilMotionWorkerCount({turns:2,radius:10},device);assert(expectedWorkers>=2);
 if(label.startsWith('public-'))assert.equal(await page.locator('#forma-chat-toggle').count(),0);
 const source={format:'forma-cad',version:1,features:[{...defaults,id:'source',kind:'extrusion',name:'試験用円柱',profile:'circle',diameter:20,depth:14}]};
 const load=async document=>{
  await page.locator('#file').setInputFiles({name:'coil.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(document))});
  await page.locator('#project-preview-open').click();
  await page.waitForFunction(()=>!document.getElementById('project-load-preview').open&&Number(document.getElementById('body-count').textContent)>0);
 };
 const save=async()=>{const event=page.waitForEvent('download');await page.locator('#save').click();const {document}=await decodeProjectDocument(await fs.readFile(await(await event).path(),'utf8'));validateProject(document);return document;};
 phase='load source';await load(source);phase='configure';await page.locator('#direct-coil-joint').evaluate(e=>e.click());
 await page.evaluate(()=>{
  const values={jointLatch:false,verifyMotion:true,rimSeat:false,alignStop:false,autoFillet:false,wire:.4,pitch:1,turns:2,wall:.6,bodyBoreWall:0,jointGap:.05,jointSeam:.1,jointSplit:4,latchFirm:false,latchExtraFirm:false};
  for(const [name,value] of Object.entries(values)){const e=document.getElementById('cad-'+name);if(typeof value==='boolean')e.checked=value;else e.value=value;}
  document.getElementById('cad-wire').dispatchEvent(new Event('input',{bubbles:true}));
 });
 phase='preview';await page.waitForFunction(()=>document.getElementById('canvas-host').dataset.machiningPreview==='coilJoint'&&document.getElementById('cad-error').textContent.includes('半透明'));
 const readStages=()=>page.evaluate(()=>window.coilStages.splice(0));
 const checkReuse=async()=>{
  const stages=await readStages();
  assert(!stages.some(s=>/オスのコイルを作成|メスの受け溝を作成/.test(s)),'OK must reuse the preview solids, including a plain extrusion without a BREP input');
  assert(stages.some(s=>s.includes('開閉の干渉')),'OK must complete motion validation');
 };
 assert((await readStages()).some(s=>s.includes('メスの受け溝を作成')));
 phase='apply';
 await page.locator('#cad-apply').click();await page.waitForFunction(()=>!document.getElementById('tools-dialog').open);
 await checkReuse();
 phase='save';const created=await save();assert.equal(created.features.at(-1).analysis.motion.status,'clear');
 await fs.writeFile(out+'/'+label+'-created.forma.json',JSON.stringify(created));
 assert.equal(created.features.at(-1).spec.jointPose,'分けて並べる');
 assert.equal(workerRequests,expectedWorkers,'creation uses device-appropriate parallel workers');console.log(label+': verified parallel creation and save');
 phase='opening edit';await page.locator('#features .tree-row').last().locator('button.row-label').click();
 await page.waitForFunction(()=>document.getElementById('tools-dialog').open&&document.getElementById('cad-error').textContent.includes('半透明'));
 const beforeSwitch=await page.evaluate(()=>window.coilJobs.filter(t=>t==='preview'||t==='coilInspection').length);
 for(const value of ['閉じた状態','1回転開く','分けて並べる','開閉スライダー']){
  await page.locator('#cad-jointPose').selectOption(value);
  assert.equal(await page.locator('#canvas-host').getAttribute('data-machining-preview'),'coilJoint','a pose change must keep the real preview visible');
 }
 await page.waitForFunction(()=>!!document.getElementById('canvas-host').dataset.coilOpening);
 assert.equal(await page.evaluate(()=>window.coilJobs.filter(t=>t==='preview'||t==='coilInspection').length),beforeSwitch,'a pose change must not restart the kernel');
 const jobs=await page.evaluate(()=>window.coilJobs.length);
 await page.locator('#cad-jointOpenTurns').fill('.375');
 await page.waitForFunction(()=>JSON.parse(document.getElementById('canvas-host').dataset.coilOpening).turns===.375);
 assert.equal(await page.evaluate(()=>window.coilJobs.length),jobs,'opening slider reuses geometry');
 await page.locator('#cad-apply').click();await page.waitForFunction(()=>!document.getElementById('tools-dialog').open);
 assert.equal(await page.locator('#body-count').textContent(),'2');
 const saved=await save(),joint=saved.features.at(-1);
 assert.equal(joint.analysis.motion.status,'clear');assert.ok(joint.analysis.motion.checks.length>=7);
 assert.equal(joint.analysis.coilViewFrames,undefined);assert.equal(joint.spec.previewPlacement,undefined);
 assert.equal(joint.spec.jointOpenTurns,.375);assert.equal(joint.outputs.length,2);
 assert.ok(joint.analysis.geometryHealth.rows.every(row=>row.valid));
 console.log(label+': verified opening edit and save');
 await page.locator('#features .tree-row').last().locator('button.row-label').click();
 await page.waitForFunction(()=>!!document.getElementById('canvas-host').dataset.coilOpening);
 await page.locator('#cad-jointOpenTurns').fill('1');await page.locator('#cad-apply').click();
 await page.waitForFunction(()=>!document.getElementById('tools-dialog').open);
 const edited=await save();assert.equal(edited.features.at(-1).spec.jointOpenTurns,1);
 assert.deepEqual(edited.features.at(-1).outputs.map(o=>o.id),joint.outputs.map(o=>o.id));
 await page.locator('#undo').click();assert.equal((await save()).features.at(-1).spec.jointOpenTurns,.375);
 await load(saved);await page.locator('#features .tree-row').last().locator('button.row-label').click();
 await page.waitForFunction(()=>!!document.getElementById('canvas-host').dataset.coilOpening);
 assert.equal(await page.locator('#cad-jointOpenTurns').inputValue(),'0.375');
 await page.locator('#cad-cancel').click();assert.deepEqual(errors,[]);
 const beforeEdit=workerRequests;peak=live.size;phase='geometry replay';
 await page.locator('#features .tree-row').last().locator('button.row-label').click();
 await page.waitForFunction(()=>!!document.getElementById('canvas-host').dataset.coilOpening);
 await readStages();
 await page.locator('#cad-pitch').fill('1.2');
 await page.waitForFunction(()=>window.coilStages.some(s=>s.includes('メスの受け溝を作成'))&&document.getElementById('cad-error').textContent.includes('半透明'));
 await readStages();await page.locator('#cad-apply').click();
 await page.waitForFunction(()=>!document.getElementById('tools-dialog').open);
 await checkReuse();
 const changed=await save();assert.equal(changed.features.at(-1).spec.pitch,1.2);
 assert.equal(changed.features.at(-1).analysis.motion.status,'clear');
 // An idle engine can serve both runs, so count concurrent engines too.
 assert.equal(peak,expectedWorkers,'geometry replay keeps the device-appropriate pool');
 assert.ok(workerRequests-beforeEdit<=expectedWorkers,'replay must not create redundant engines');assert.deepEqual(errors,[]);
 const release=await page.evaluate(async()=>{const url=new URL('release.json',location.href);url.search='check='+Date.now();return(await fetch(url)).json();});
 assert.equal(release.version,JSON.parse(await fs.readFile(path.join(root,'release.json'),'utf8')).version);
 await fs.writeFile(out+'/'+label+'-browser.json',JSON.stringify({passed:true,release,device,expectedWorkers,checks:joint.analysis.motion.checks.length,previewApplySaveEditUndoReload:true,parallelWorkerRequests:workerRequests,editedGeometryParallel:true,errors},null,2));
 console.log('PASS '+label+' preview, slider without worker jobs, verified apply, save, edit, undo and reload.');
}finally{clearInterval(monitor);await browser?.close();await new Promise(resolve=>server.close(resolve));}
