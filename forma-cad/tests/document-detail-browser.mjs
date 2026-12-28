// Exercise a release build with an isolated browser profile. No user data.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import * as THREE from 'three';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {defaults,validateProject} from '../src/geometry.js';
import {decodeProjectDocument,encodeProjectDocument} from '../src/project-codec.js';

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
 Object.defineProperty(window,'showSaveFilePicker',{value:undefined,configurable:true});
 const Base=window.Worker;
 let next=0;
 window.performanceChecks={small:[],lanes:[],repairs:0,saves:[],hits:0,planes:[],batches:0};
 window.Worker=class extends Base{
  constructor(url,options){
   super(url,options);
   const viewport=String(url).includes('viewport-analysis-worker'),lane=++next;
   this.addEventListener('message',event=>{
    const result=event.data.result;
    if(result?.viewportResults)window.performanceChecks.batches++;
    if(result?.smallOutlines)window.performanceChecks.small.push(result.smallOutlines.map(r=>r?.positions?.length));
    if(viewport)for(const row of result?.viewportResults||[result])if(row?.positions){
     window.performanceChecks.lanes.push(lane);
     if(row.reused)window.performanceChecks.hits++;
    }
    if(Number.isInteger(result?.savedToken))window.performanceChecks.saves.push([result.reusedFeatures,result.reusedFields]);
   });
  }
  postMessage(data,...rest){
   if(data.spec?.type==='repairProjectDisplay')window.performanceChecks.repairs++;
   if(data.spec?.type==='sketchRegionAnalysis')window.performanceChecks.planes.push({
    ids:data.spec.bodies.map(b=>b.id),transfers:rest[0]?.length
   });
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
const host=q('#canvas-host'),click=s=>q(s).evaluate(el=>el.click());
const evidence=()=>page.evaluate(()=>({stats:window.performanceChecks,cores:navigator.hardwareConcurrency,
 memory:navigator.deviceMemory,triangles:document.getElementById('triangles').textContent,
 ...document.getElementById('canvas-host').dataset}));
async function open(name,text){
 await q('#file').setInputFiles({name,mimeType:'application/json',buffer:Buffer.from(text)});
 await q('#project-preview-open').waitFor({state:'visible'});
 await click('#project-preview-open');
 await page.waitForFunction(n=>document.getElementById('project-file-name').textContent===n&&
  !document.getElementById('canvas-host').dataset.projectDetail&&document.getElementById('body-count').textContent==='9',name);
 await page.waitForFunction(()=>Number(document.getElementById('canvas-host').dataset.reducedBodies)>0);
 return evidence();
}
async function save(){
 const download=page.waitForEvent('download');await q('#save').click();
 const file=await download;
 try{
  const {document:doc}=await decodeProjectDocument(await fs.readFile(await file.path(),'utf8'));
  validateProject(doc);
  assert.ok(doc.preview?.dataUrl?.startsWith('data:image/jpeg'));
  return doc;
 }finally{await file.delete();await q('#save:enabled').waitFor();}
}

try{
 R.setOC(await init({wasmBinary:await fs.readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
 const shape=R.makeBox([0,0,0],[18,12,7]);
 // An intentionally stale, valid display of a native box plus eight dense
 // mesh bodies. Never use private files in either local or public checks.
 const box={id:'box',...shape.mesh(),brep:shape.serialize()};shape.delete();
 box.vertices=box.vertices.map((n,i)=>i%3===2?n*2:n);
 const part=(n,mesh)=>({kind:'cadop',id:'f'+n,name:'部品'+n,spec:{type:'importSTL'},remove:[],outputs:[mesh]});
 const features=[part(0,box)];
 for(let i=0;i<8;i++){
  const g=new THREE.SphereGeometry(8+.25*i,72,48).translate(35*(i%4)-55,50*Math.floor(i/4)-25,0);
  features.push(part(i+1,{id:'mesh'+i,vertices:Array.from(g.attributes.position.array),triangles:Array.from(g.index.array),
   normals:Array.from(g.attributes.normal.array)}));
  g.dispose();
 }
 const doc={format:'forma-cad',version:1,units:'mm',features};
 validateProject(doc);
 const {text,compressed}=await encodeProjectDocument(doc,{compress:true});
 assert.ok(compressed);
 await go();
 const first=await open('parts.forma',text);
 assert.equal(first.stats.repairs,1);
 assert.equal(JSON.parse(first.projectDisplayRepair).count,1);
 if(first.cores>2&&(first.memory||4)>2)assert.ok(new Set(first.stats.lanes).size>1);
 assert.ok(+first.savedTriangles>10000);
 await q('#interaction-detail-enabled').uncheck();
 await page.waitForFunction(()=>document.getElementById('canvas-host').dataset.reducedBodies==='0');
 assert.equal((await evidence()).triangles,first.triangles);
 await q('#interaction-detail-enabled').check();
 await page.waitForFunction(()=>Number(document.getElementById('canvas-host').dataset.reducedBodies)>0);
 await host.locator('canvas').first().hover();
 for(let i=0;i<12;i++){await page.mouse.wheel(0,-260);await page.waitForTimeout(55);}
 await page.waitForFunction(n=>Number(document.getElementById('canvas-host').dataset.reducedBodies)<n,+first.reducedBodies);
 await click('#fit');
 const one=await save(),two=await save();
 assert.deepEqual(one.features,two.features);
 for(let i=1;i<features.length;i++)assert.deepEqual(two.features[i].outputs[0].vertices,features[i].outputs[0].vertices);
 assert.equal(Math.max(...two.features[0].outputs[0].vertices.filter((_,i)=>i%3===2)),7);
 const saved=await evidence();
 assert.deepEqual(saved.stats.saves.slice(-2),[[0,0],[9,0]]);
 await go();
 const hit=await open('renamed.forma',text);
 assert.equal(hit.displayReuse,'repaired');
 assert.equal(hit.stats.repairs,0);assert.equal(hit.triangles,first.triangles);
 assert.ok(hit.stats.hits>=8);
 assert.ok(hit.stats.batches>0,'A warm assembly should read multiple saved results together');
 assert.equal(JSON.parse(hit.projectDisplayRepair).count,1);
 const miss=await open('changed.forma',text+' ');
 assert.equal(miss.stats.repairs,1);assert.equal(miss.triangles,hit.triangles);
 const sketch={...defaults,id:'slice',kind:'sketch',name:'断面',plane:'XZ',profile:'rect',x:48,y:25,z:0,width:24,height:30,angle:0};
 const sectionDoc={...doc,features:[...features,sketch]};
 validateProject(sectionDoc);
 await go();
 await open('section.forma',(await encodeProjectDocument(sectionDoc,{compress:true})).text);
 await page.waitForFunction(()=>window.performanceChecks.planes.length&&document.getElementById('canvas-host').dataset.sketchRegionAnalysis==='ready');
 const stats=(await evidence()).stats;
 for(const job of stats.planes){
  assert.deepEqual(job.ids,['mesh4','mesh5','mesh6','mesh7']);
  assert.equal(job.transfers,8);
 }
 assert.equal((await evidence()).triangles,first.triangles);
 // Ordinary extrusions lack a native BREP pass. They still benefit from
 // collecting short outline jobs. All 12 edges must return for each box.
 await go();
 const boxes=Array.from({length:48},(_,i)=>({...defaults,kind:'extrusion',id:'p'+i,name:'Box '+i,
  x:i%8*20,y:(i>>3)*18,width:1+i*.033,height:3+i*.009,depth:5+i*.002}));
 const sample={format:'forma-cad',version:1,features:boxes};
 validateProject(sample);
 await q('#file').setInputFiles({name:'boxes.forma',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(sample))});
 await q('#project-preview-open').click();
 await page.waitForFunction(()=>document.querySelector('#body-count').textContent==='48'&&
  !document.getElementById('canvas-host').dataset.projectDetail);
 const {small}= (await evidence()).stats;
 assert.equal(small.flat().length,boxes.length);
 assert.ok(small.every(row=>row.length>0&&row.length<=8&&row.every(n=>n===72)));
 assert.ok(small.length<boxes.length);
 console.log('Verified simple outlines',boxes.length,'in',small.length,'worker replies');
 assert.deepEqual(errors,[]);
 console.log('Verified sketch section candidates',stats.planes.length,stats.planes[0],'reading batches',hit.stats.batches);
 console.log('Verified',first.triangles,{workers:new Set(first.stats.lanes).size,reduced:first.reducedBodies,
  saved:first.savedTriangles,hits:hit.stats.hits,repairs:hit.stats.repairs,ordinarySaves:saved.stats.saves});
}finally{await browser.close();server.close();}
