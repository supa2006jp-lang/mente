// Exercise a release build with an isolated browser profile. No user data.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {validateProject} from '../src/geometry.js';
import {encodeProjectDocument,decodeProjectDocument} from '../src/project-codec.js';

const dir=path.resolve(process.env.TEST_BUILD||'dist'),remote=process.env.FORMA_TEST_URL;
const server=http.createServer(async(req,res)=>{
 try{
  const pathname=new URL(req.url,'http://localhost').pathname;
  const file=path.resolve(dir,'.'+(pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(dir+path.sep))throw Error();
  const bytes=await fs.readFile(file);
  res.writeHead(200,{'Content-Type':{'.js':'text/javascript','.html':'text/html','.wasm':'application/wasm','.css':'text/css'}[path.extname(file)]||'application/octet-stream'});
  res.end(bytes);
 }catch{res.writeHead(404).end();}
});
if(!remote)await new Promise(done=>server.listen(0,'127.0.0.1',done));
const browser=await chromium.launch({channel:process.env.FORMA_BROWSER||'chrome',headless:true});
const page=await browser.newPage({viewport:{width:1440,height:920},acceptDownloads:true});
page.setDefaultTimeout(remote?.startsWith("https:")?65000:30000);
const errors=[],q=s=>page.locator(s);
page.on('pageerror',err=>errors.push(err.message));
page.on('dialog',d=>d.accept(d.defaultValue()));
await page.addInitScript(()=>{
 const Base=window.Worker,stats=window.checks={repair:0,file:0,buffers:0,picking:0,hits:0,sent:0,refs:0,requests:[],earlyMeshes:0};
 window.Worker=class extends Base{
  constructor(url,options){
   super(url,options);
   this.addEventListener('message',event=>{
    const data=event.data,part=data.progress?.displayPart;
    if(window.dropResident&&part?.resident){
     window.dropResident=false;event.stopImmediatePropagation();return;
    }
    if(part?.mesh)stats.earlyMeshes++;
    if(data.result?.chunks?.length)stats.buffers+=data.result.chunks.length;
    for(const row of data.result?.viewportResults||[data.result])if(row?.picking?.indirectBuffer){
     stats.picking++;
     if(row.reused)stats.hits++;
    }
   });
  }
  postMessage(data,...rest){
   if(data.spec?.type==='repairProjectDisplay'){
    stats.repair++;
    for(const e of data.displayEntries){
     if(e.reference)stats.refs++;
     if(e.output.brep&&e.output.vertices&&e.output.triangles)stats.sent++;
    }
    if(window.loseOneEntry&&data.displayEntries.some(e=>e.reference)){
     window.loseOneEntry=false;
     data.displayEntries.find(e=>e.reference).reference.key='part:evicted';
    }
    if(window.pauseCheck){
     window.startCheck=()=>super.postMessage(data,...rest);
     return;
    }
   }
   if(data.payload?.positions&&!data.payload.drawOnly){
    const p=data.payload.positions;
    stats.requests.push(Math.round(p[0]/24)+4*Math.round(p[1]/24));
   }
   if(data.payload?.action==='decode'&&data.payload.text instanceof Blob)stats.file++;
   return super.postMessage(data,...rest);
  }
 };
});
const go=async()=>{
 await page.goto(remote||'http://127.0.0.1:'+server.address().port+'/');
 await page.waitForFunction(()=>document.getElementById('file')?.onchange&&document.getElementById('history-organizer-open'));
 const tag=await q('script[src*="app.js"]').first().getAttribute('src');
 if(process.env.VERSION)assert.ok(tag.endsWith('?v='+process.env.VERSION));
};

async function open(name,doc,sameTab=false){
 const {text}=await encodeProjectDocument(doc,{compress:true});
 if(!sameTab)await go();
 else await page.evaluate(()=>Object.assign(window.checks,{repair:0,file:0,buffers:0,picking:0,hits:0,sent:0,refs:0,requests:[],earlyMeshes:0}));
 const prioritize=name==='first.forma';
 if(prioritize)await page.evaluate(()=>window.pauseCheck=true);
 if(name==='eviction.forma')await page.evaluate(()=>window.loseOneEntry=true);
 await q('#file').setInputFiles({name,mimeType:'application/json',buffer:Buffer.from(text)});
 await q('#project-preview-open').waitFor({state:'visible'});
 await q('#project-preview-open').evaluate(el=>el.click());
 if(prioritize){
  await page.waitForFunction(()=>window.startCheck&&checks.requests.length>0);
  await q('#project-file-name').dispatchEvent('pointerdown',{button:0});
  const id=await page.evaluate(()=>[0,3,8,11].find(i=>!checks.requests.includes(i)));
  const target=q('#bodies [data-body-id="b'+id+'"] .row-label');
  await target.dispatchEvent('pointerdown',{button:0});
  await page.waitForFunction(i=>checks.requests.includes(i),id);
  assert.ok(await page.evaluate(()=>checks.requests.length<=3));
  await page.evaluate(()=>window.startCheck());
 }
 await page.waitForFunction(({name,n})=>{
  const h=document.getElementById('canvas-host');
  return document.getElementById('project-file-name').textContent===name&&
   !h.dataset.projectDetail&&JSON.parse(h.dataset.projectDisplayRepair||'{}').count===n;
 },{name,n:doc.features.length});
 const data=await page.evaluate(()=>({
  modified:document.querySelector('#project-save-state').dataset.state,...window.checks,...JSON.parse(document.getElementById('canvas-host').dataset.projectDisplayRepair),
  triangles:document.getElementById('triangles').textContent,
  skipped:Number(document.getElementById('canvas-host').dataset.rebuildSkipped),
  cores:navigator.hardwareConcurrency,memory:navigator.deviceMemory||4
 }));
 assert.equal(data.file,1);
  assert.equal(data.modified,'loaded','display checks must not dirty a project');
 assert.ok(data.buffers>0);
 assert.deepEqual(data.warnings,[]);
 console.log(name,data);
 return data;
}

// Run the shipped worker and use a new page (and new memory cache) each
// time. Only the browser's disposable drawing store survives between runs.
async function draw(features,options={}){
 await go();
 return page.evaluate(async({features,options})=>{
  const base=new URL(document.querySelector('script[src*="app.js"]').src);
  const url=new URL('kernel-worker.js',base);url.search=base.search;
  const worker=new Worker(url,{type:'module'}),stats=[];
  try{return await new Promise((resolve,reject)=>{
   worker.onerror=e=>reject(Error(e.message));
   worker.onmessage=({data})=>{
    if(data.error){reject(Error(data.error));return;}
    if(data.progress?.projectionReuse)stats.push(data.progress.projectionReuse);
    if(data.result)resolve({stats,views:data.result.views});
   };
   worker.postMessage({id:1,features,spec:{type:'orthographic',targets:features.flatMap(f=>f.outputs.map(o=>o.id)),views:['front','right','top'],...options}});
  });}finally{worker.terminate();}
 },{features,options});
}
try{
 R.setOC(await init({wasmBinary:await fs.readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
 const parts=[];
 for(let i=0;i<12;i++){
  const shape=R.makeCylinder(7+i/5,10,[24*(i%4),24*Math.floor(i/4),0]);
  const brep=shape.serialize();
  const saved=shape.mesh({angularTolerance:.006,tolerance:.005});
  const output={id:'b'+i,...saved,brep};
  shape.delete();
  output.vertices=output.vertices.map((v,i)=>i%3===2?v*2:v);
  parts.push({kind:'cadop',name:'part '+i,id:'f'+i,spec:{type:'importSTL'},remove:[],outputs:[output]});
 }
 const doc={format:'forma-cad',version:1,units:'mm',features:parts};
 validateProject(doc);
 const triangles=parts.reduce((sum,f)=>sum+f.outputs[0].triangles.length/3,0);
 assert.ok(triangles>=100000,'dense project '+triangles);
 const first=await open('first.forma',doc);
 assert.equal(first.repair,1);assert.equal(first.reusedParts,0);assert.equal(first.fallbacks,0);
 if(first.cores>=4&&first.memory>=4)assert.ok(first.lanes>=2);
 assert.ok(first.picking>0);
  assert.equal(first.shown,12);
  assert.ok(first.held>=10);
  assert.equal(first.requested,1);assert.equal(first.sent,12);
 const changed=structuredClone(doc);
 changed.features.reverse();
 const last=changed.features[0].outputs[0];
 last.vertices=last.vertices.map((v,i)=>i%3===2?v*1.1:v);
 const second=await open('one-change.forma',changed);
 assert.equal(second.repair,1);assert.equal(second.reusedParts,11);assert.equal(second.lanes,1);
 assert.equal(second.triangles,first.triangles);assert.ok(second.hits>0);
 assert.equal(second.sent,1);assert.equal(second.refs,11);
 const again=await open('rename.forma',changed);
 assert.equal(again.repair,0);assert.equal(again.wholeFile,true);
 assert.equal(again.triangles,first.triangles);
 // Saving the repaired model writes different vertices and triangles.
 // Its new file key must still reuse the independently verified clean parts.
 const download=page.waitForEvent('download');
 await q('#save').click();
 const file=await download;
 let resaved;
 try{resaved=(await decodeProjectDocument(await fs.readFile(await file.path(),'utf8'))).document;}
 finally{await file.delete();await q('#save:enabled').waitFor();}
 validateProject(resaved);
 await go();
 await q('#file').setInputFiles({name:'repaired.forma',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(resaved))});
 await q('#project-preview-open').waitFor({state:'visible'});
 await q('#project-preview-open').evaluate(el=>el.click());
 await page.waitForFunction(()=>document.getElementById('project-file-name').textContent==='repaired.forma');
 const proof=await page.evaluate(()=>JSON.parse(document.getElementById('canvas-host').dataset.projectDisplayRepair));
 assert.equal(proof.count,0);assert.equal(proof.reusedParts,12);assert.equal(proof.lanes,0);
 console.log('PASS Save As / reuse repaired parts',proof.reusedParts);
 const renamed=structuredClone(changed);
 renamed.features[0].name='retry after eviction';
 const retry=await open('eviction.forma',renamed);
 assert.equal(retry.repair,2);
 assert.equal(retry.sent,12);
 assert.equal(retry.refs,12);
 assert.equal(retry.triangles,first.triangles);
 assert.equal(retry.reusedParts,12);
 // Reopen in this tab. The shape changed in one original saved tessellation
 // only, so its native cost can be reused while its display cannot.
 const warm=await open('same-tab.forma',changed,true);
 assert.equal(warm.residentParts,12);
 assert.equal(warm.repair,0);
 assert.ok(warm.skipped>0,'compatible already-displayed bodies should survive a verified reopen');
 const edited=structuredClone(changed);
 const edit=edited.features[1].outputs[0];
 edit.vertices=edit.vertices.map((v,i)=>i%3===2?v*1.15:v);
 const delta=await open('same-tab-edit.forma',edited,true);
 assert.equal(delta.reusedParts,11);assert.equal(delta.residentParts,11);
 assert.equal(delta.learnedParts,1);
 assert.equal(delta.sent,1);assert.equal(delta.earlyMeshes,1);
 assert.equal(delta.shown+delta.alreadyShown,12);
 assert.equal(delta.alreadyShown,11);assert.equal(delta.triangles,first.triangles);
 assert.ok(delta.skipped>0,'the changed file must retain compatible verified mesh data');
 // Lose one memory-only reply after the IDB lookup. The authoritative
 // response must fall back to a full packet with the correct face count.
 edited.features[0].name='cold retry';
 await page.evaluate(()=>window.dropResident=true);
 const lost=await open('lost-resident.forma',edited,true);
 assert.equal(lost.repair,2);
 assert.equal(lost.triangles,first.triangles);
 assert.equal(await page.evaluate(()=>window.dropResident),false);
 console.log('PASS cost history, same-tab residents, one changed mesh and recovery after a dropped packet');
 const model=parts.slice(0,1);
 const a=await draw(model),b=await draw(model);
 assert.equal(a.stats.length,3);assert.equal(b.stats.length,3);
 assert.ok(a.stats.every(r=>r.rebuilt===1));assert.ok(b.stats.every(r=>r.stored===1&&r.rebuilt===0));
 assert.deepEqual(a.views,b.views);
 const forced=await draw(model,{refreshProjection:true});
 assert.ok(forced.stats.every(r=>r.rebuilt===1&&!r.stored));assert.deepEqual(a.views,forced.views);
 const multi=await draw(parts.slice(0,2)),hit=await draw(parts.slice(0,2));
 // The cylinders are 24 mm apart in X. Their right views overlap, so only
 // the top and front paths of the first cylinder can survive the addition.
 for(const view of multi.stats){
  const common=view.name==='right';
  assert.equal(view.rebuilt,common?2:1);
  assert.equal(view.stored||0,common?0:1);
 }
 assert.ok(hit.stats.every(r=>r.stored===2&&r.rebuilt===0));assert.deepEqual(multi.views,hit.views);
 const different=await draw(parts.slice(1,2));
 for(const view of different.stats)assert.equal(view.stored||0,view.name==='right'?0:1);
 // New page and worker for every call. Identical extents do not prove a
 // projection match. Drill the first cylinder without changing its bounds.
 const blank=R.makeCylinder(7,10),cut=R.makeCylinder(2,12,[0,0,-1]);
 const drilled=blank.cut(cut),changedModel=structuredClone(parts.slice(0,2));
 try{changedModel[0].outputs[0].brep=drilled.serialize();}
 finally{drilled.delete();blank.delete();cut.delete();}
 const partial=await draw(changedModel);
 for(const view of partial.stats){
  assert.equal(view.stored||0,view.name==='right'?0:1);
  assert.equal(view.rebuilt,view.name==='right'?2:1);
 }
 assert.notDeepEqual(partial.views.top.visible,hit.views.top.visible);
 const fresh=await draw(changedModel,{refreshProjection:true});
 assert.deepEqual(partial.views,fresh.views);
 console.log('PASS partial drawing after restart, including changed hidden lines',JSON.stringify(partial.stats));
 assert.deepEqual(errors,[]);
 console.log('PASS exact 3-view paths after reload, refreshed paths, 1 and 2 bodies',JSON.stringify(hit.stats));
}finally{await browser.close();server.close();}
