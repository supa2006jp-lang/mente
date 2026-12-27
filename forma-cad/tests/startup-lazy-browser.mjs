import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import {chromium} from 'playwright';
import {KernelClient} from '../src/kernel-client.js';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';

R.setOC(await init({wasmBinary:await readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
const shape=R.makeBox([0,0,0],[60,40,20]);
const box={id:'box',brep:shape.serialize(),...shape.mesh({tolerance:.1,angularTolerance:.2})};
shape.delete();
// A single body deliberately disables the snap-lid entry point.
const top=R.makeBox([0,0,20],[60,40,30]);
const lid={id:'lid',brep:top.serialize(),...top.mesh({tolerance:.1,angularTolerance:.2})};
top.delete();
const project={format:'forma-cad',version:1,units:'mm',features:[{kind:'cadop',id:'fixture',name:'Test box',remove:[],outputs:[box,lid]}]};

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
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const errors=[],requests=[];
 const page=await browser.newPage({viewport:{width:1580,height:960}});
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message,e.stack?.slice(0,230));});
 page.on('request',r=>requests.push(new URL(r.url()).pathname));
 page.on('dialog',d=>d.accept());
 await page.goto(process.env.FORMA_TEST_URL||'http://127.0.0.1:'+server.address().port+'/');
 await page.waitForFunction(()=>document.querySelector('#canvas-host canvas')&&document.getElementById('file')?.onchange);
 const version=await page.locator('script[src*="app.js"]').first().getAttribute('src');
 if(process.env.VERSION)assert.equal(version,'app.js?v='+process.env.VERSION);
 const deferred=['drawing','print-support','reinforcement-rib','rib-auto-layout','snap-lid','slide-lid','ball-joint','boss-joint','cylinder-hinge','free-screw','svg-wrap'];
 const present=()=>page.evaluate(ids=>ids.filter(id=>document.getElementById(id+'-dialog')),deferred);
 await page.waitForTimeout(800);
 assert.deepEqual(await present(),[]);
 assert.ok(!requests.some(p=>/\.wasm$|kernel-worker\.js$|drawing-pdf-engine\.js$/.test(p)));
 await page.keyboard.press('Escape');
 assert.deepEqual(errors,[]);
 assert.deepEqual(await present(),[]);
 console.log('Cold startup without CAD downloads or hidden editors',version);
 const click=id=>page.evaluate(id=>document.getElementById(id).click(),id);
 await page.locator('#file').setInputFiles({name:'first-open.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(project))});
 await page.locator('#project-preview-open').click();
 await page.waitForFunction(()=>document.getElementById('project-save-state').dataset.state==='loaded'&&Number(document.getElementById('body-count').textContent)>0,null,{timeout:30000}).catch(async e=>{
  console.error(await page.evaluate(()=>[document.getElementById('body-count')?.textContent,document.getElementById('toast')?.textContent]));
  throw e;
 });
 assert.deepEqual(await present(),[]);
 for(const id of ['drawing','print-support','rib-auto-layout','snap-lid','slide-lid','ball-joint','boss-joint','cylinder-hinge','print-layout']){
  const dialog=page.locator('#'+id+'-dialog');
  for(let pass=0;pass<2;pass++){
   await click(id+'-tool');
   await dialog.waitFor({state:'attached',timeout:5000});
   assert.equal(await dialog.count(),1);
   assert.ok(await dialog.evaluate(el=>el.isConnected));
   if(await dialog.evaluate(el=>el.open)){
    if(['print-support','rib-auto-layout'].includes(id))assert.ok(await dialog.evaluate(el=>el.hasAttribute('data-aid-local')));
    else await dialog.locator('[data-guide-view=detail]').first().waitFor({state:'attached',timeout:5000});
    await dialog.evaluate(el=>el.close());
    await page.waitForTimeout(120);
   }
   assert.deepEqual(errors,[]);
  }
  console.log('First open and reuse',id);
 }
 assert.ok(!requests.some(p=>p.endsWith('drawing-pdf-engine.js')));
 await click('sample');
 await page.waitForFunction(()=>!document.getElementById('sample').disabled);
 assert.match(await page.locator('#toast').textContent(),/サンプルです/);
 assert.equal(await page.locator('#body-count').textContent(),'1');
 console.log('Built-in example prepared after request');
 // Use the shipped worker with real BREP geometry. A changed radius must
 // still be evaluated by the kernel when only the input has been reused.
 const messages=[];
 await page.evaluate(src=>{
  window.testKernel=new Worker('kernel-worker.js'+new URL(src,location.href).search,{type:'module'});
 },version);
 const kernel=new KernelClient(()=>({
  terminate(){},
  postMessage(data){
   messages.push(data);
   page.evaluate(data=>new Promise((resolve,reject)=>{
    const worker=window.testKernel;
    worker.onerror=e=>reject(Error(e.message));
    worker.onmessage=e=>{
     if(!e.data.progress&&!e.data.layoutCheckpoint)resolve(e.data);
    };
    worker.postMessage(data);
   }),data).then(reply=>this.onmessage({data:reply}),error=>this.onerror(error));
  }
 }));
 try{
  const spec={id:'rounded',type:'fillet',target:'box',radius:1};
  const first=await kernel.run(project.features,{type:'preview',operation:spec});
  assert.ok(kernel.canCommitPreview(project.features,spec));
  const revised={...spec,radius:2};
  const result=await kernel.run(project.features,revised);
  assert.ok(messages[1].commitInputs.reused>0);
  assert.equal(messages[1].features[0].outputs[0].brep,null);
  kernel.reset();
  const normal=await kernel.run(project.features,revised);
  assert.equal(messages.at(-1).commitInputs,undefined);
  assert.equal(messages.at(-1).features[0].outputs[0].brep,box.brep);
  assert.ok(result.outputs[0].brep);
  assert.notDeepEqual(result.outputs[0].vertices,first.outputs[0].vertices);
  assert.deepEqual(result.outputs[0].vertices,normal.outputs[0].vertices);
  assert.equal(result.outputs[0].brep,normal.outputs[0].brep);
  console.log('PASS verified BREP reuse for a changed fillet radius',messages[1].commitInputs.reused,'bytes');
 }finally{
  kernel.reset();
  await page.evaluate(()=>window.testKernel.terminate());
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();server.closeAllConnections();server.close();}
