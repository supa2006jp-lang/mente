// Exercise the actual bundled application and workers with in-memory fixtures.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import * as R from 'replicad';
import {printSupportDefaults} from '../src/print-support.js';
import {printSupportFailureFromDocument} from '../src/print-support-failure.js';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';

const root=path.resolve(process.env.TEST_BUILD||'dist'),remote=process.env.FORMA_TEST_URL;
const server=http.createServer(async(req,res)=>{
 try{
  const name=new URL(req.url,'http://localhost').pathname;
  const p=path.resolve(root,'.'+(name==='/'?'/index.html':name));
  if(!p.startsWith(root+path.sep))throw Error();
  const data=await fs.readFile(p);
  res.setHeader('Content-Type',({'.js':'text/javascript','.html':'text/html','.css':'text/css','.wasm':'application/wasm','.json':'application/json'})[path.extname(p)]||'application/octet-stream');
  res.end(data);
 }catch{res.writeHead(404);res.end();}
});
if(!remote)await new Promise(done=>server.listen(0,'127.0.0.1',done));
const url=remote||'http://127.0.0.1:'+server.address().port+'/';
R.setOC(await init({wasmBinary:await fs.readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
const browser=await chromium.launch({channel:process.env.FORMA_BROWSER||'chrome',headless:true});
function sample(n,offset=0){
 const features=Array.from({length:n},(_,i)=>{
  const x=(i%6)*20+offset,y=Math.floor(i/6)*20;
  const b=R.makeBox([x,y,0],[x+12,y+10,10]);
  try{
   const shape=b.mesh({tolerance:.08,angularTolerance:.15});
   const output={id:'button-'+i,brep:b.serialize(),...shape};
   // Replace a 10 mm saved outline with one 20 mm tall. No change to the CAD solid.
   output.vertices=shape.vertices.map((v,k)=>k%3===2?v*2:v);
   return {kind:'cadop',name:'Fixture '+i,id:'f'+i,remove:[],spec:{type:'importSTL'},outputs:[output]};
  }finally{b.delete();}
 });
 return Buffer.from(JSON.stringify({format:'forma-cad',version:1,units:'mm',features}));
}
const errors=[],requests=[];
async function createPage(){
 const page=await browser.newPage({viewport:{width:1550,height:980},acceptDownloads:true});
 page.setDefaultTimeout(remote?75000:45000);
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',r=>requests.push(new URL(r.url()).pathname));
 page.on('dialog',d=>d.accept(d.defaultValue()));
 await page.addInitScript(()=>{
  // Pause the final reply, not the computations or early geometry. The
  // editor must stay usable and must never misroute an obsolete reply.
  window.holdFinal=true;window.posted=[];window.early=0;
  const Base=Worker;
  window.Worker=class extends Base{
   constructor(url,opts){
    const src=new URL(url,location.href);
    if(sessionStorage.getItem('ui-refresh'))src.search='?v=menu-only';
    super(src,opts);
    this.addEventListener('message',ev=>{
     const data=ev.data;
     if(data.progress?.displayPart?.mesh)window.early++;
     if(window.holdFinal&&data.id===this.repairId&&data.result?.checked){
      ev.stopImmediatePropagation();
      window.resumeDisplay=()=>{window.holdFinal=false;this.onmessage?.(ev);};
     }
    });
   }
   postMessage(data,...args){
    if(data.spec?.type==='repairProjectDisplay'&&data.spec.streamDisplay)this.repairId=data.id;
    window.posted.push(data.spec?.type||data.payload?.action||'mesh');
    super.postMessage(data,...args);
   }
  };
 });
 return page;
}
async function boot(page){
 await page.goto(url);
 await page.waitForFunction(()=>document.getElementById('file')?.onchange&&document.getElementById('new-text'));
 const version=await page.locator('script[src*="app.js"]').first().getAttribute('src');
 if(process.env.VERSION)assert.equal(version,'app.js?v='+process.env.VERSION);
}
async function open(page,name,buffer){
 await page.locator('#file').setInputFiles({name,mimeType:'application/json',buffer});
 await page.locator('#project-preview-open').click();
 await page.waitForFunction(name=>document.getElementById('project-file-name').textContent===name&&
  !document.querySelector('#project-load-preview').open,name);
}
const waiting=page=>page.waitForFunction(()=>window.resumeDisplay&&window.early===36&&
 Number(document.getElementById('canvas-host').dataset.displayStream)>0);
const clean=async page=>{
 await page.waitForTimeout(1050);
 assert.deepEqual(await page.evaluate(()=>[document.querySelector('#project-save-state').dataset.state,
  document.querySelector('#project-draft-status').hidden,window.posted.includes('draft')]),['loaded',true,false]);
};
try{
 const scene=sample(36),small=sample(1,150);
 const page=await createPage();
 let loaded,allow;
 const stopped=new Promise(done=>{loaded=done;}),gate=new Promise(done=>{allow=done;});
 const delayed=/\/lazy-text-sketch-dialog-[^/]+\.js(?:\?.*)?$/;
 await page.route(delayed,async route=>{loaded();await gate;await route.continue();});
 await boot(page);
 const click=id=>page.evaluate(id=>document.getElementById(id).click(),id);
 const newTools=/lazy-(text-sketch-dialog|export-command|free-screw-dialog|simple-boss-dialog|honeycomb-dialog|nut-pocket-dialog)-/;
 assert.deepEqual(requests.filter(p=>newTools.test(p)),[]);
 await click('new-text');
 await Promise.race([stopped,page.waitForTimeout(4000)]);
 assert.ok(requests.some(p=>delayed.test(p)));
 await page.keyboard.press('Escape');allow();
 await page.waitForTimeout(600);
 assert.equal(await page.locator('#text-sketch-dialog[open]').count(),0);
 await click('new-text');
 await page.locator('#text-sketch-dialog[open]').waitFor();
 await page.locator('#text-sketch-text').fill('AB8');
 await page.waitForFunction(()=>JSON.parse(document.querySelector('#canvas-host').dataset.textSketchPreview||'{}').text==='AB8');
 await page.keyboard.press('Escape');await page.locator('#text-sketch-dialog').waitFor({state:'hidden'});
 assert.equal(requests.filter(p=>delayed.test(p)).length,1);
 console.log('PASS lazy text import, cancel, reopen and real glyph layout');
 await open(page,'view.forma',scene);await waiting(page);await clean(page);
 // Finish verification precisely between the first output click and the
 // lazy chunk arriving. Both that click and the final repair must survive.
 let exportStarted,allowExport;
 const loadingExport=new Promise(done=>{exportStarted=done;});
 const exportGate=new Promise(done=>{allowExport=done;});
 const lazyExport=/\/lazy-export-command-[^/]+\.js(?:\?.*)?$/;
 await page.route(lazyExport,async route=>{exportStarted();await exportGate;await route.continue();});
 await click('export');
 await Promise.race([loadingExport,page.waitForTimeout(5000)]);
 assert.ok(requests.some(p=>lazyExport.test(p)));
 await page.evaluate(()=>window.resumeDisplay());
 await page.waitForTimeout(400);
 allowExport();
 await page.locator('#export-dialog[open]').waitFor();
 await page.keyboard.press('Escape');await page.locator('#export-dialog').waitFor({state:'hidden'});
 await page.waitForFunction(()=>JSON.parse(document.getElementById('canvas-host').dataset.projectDisplayRepair||'{}').count===36);
 await clean(page);
 assert.equal(await page.locator('#body-count').textContent(),'36');
 console.log('PASS initial output click survives final display repair');
 assert.ok(requests.some(p=>p.includes('lazy-export-command-')));
 console.log('PASS unchanged cold load, before and after final receipt');
 await page.evaluate(()=>sessionStorage.setItem('ui-refresh','1'));
 await boot(page);await open(page,'again.forma',scene);await clean(page);
 assert.equal(await page.evaluate(()=>JSON.parse(document.getElementById('canvas-host').dataset.projectDisplayRepair).wholeFile),true);
 assert.equal(await page.evaluate(()=>window.posted.includes('repairProjectDisplay')),false);
 console.log('PASS same verified display with a different worker release URL');
 await page.close();
 const switching=await createPage();
 await boot(switching);await open(switching,'busy.forma',scene);await waiting(switching);
 await open(switching,'replacement.forma',small);
 await switching.evaluate(()=>window.resumeDisplay());
 await clean(switching);
 assert.equal(await switching.locator('#project-file-name').textContent(),'replacement.forma');
 assert.equal(await switching.locator('#body-count').textContent(),'1');
 assert.equal(await switching.evaluate(()=>JSON.parse(document.getElementById('canvas-host').dataset.projectDisplayRepair).count),1);
 await switching.close();
 console.log('PASS late old-document reply after switching');
 const editing=await createPage();
 await boot(editing);await open(editing,'rename.forma',scene);await waiting(editing);
 const row=editing.locator('#bodies [data-body-id="button-0"]');
 await row.locator('.body-rename-button').click();
 await editing.locator('#body-rename-name').fill('User edit');
 await editing.locator('#body-rename-dialog button[type=submit]').click();
 await editing.evaluate(()=>window.resumeDisplay());
 await editing.waitForFunction(()=>document.querySelector('#project-draft-status').textContent==='下書き保存済み');
 assert.equal(await row.locator('.row-label').textContent(),'User edit');
 assert.equal(await editing.locator('#project-save-state').getAttribute('data-state'),'unsaved');
 assert.ok(await editing.evaluate(()=>window.posted.includes('draft')));
 await editing.close();
 // A support failure file is the only ordinary opening that should need
 // the support recovery reader. It must restore without retrying the job.
 const support=await createPage(),failureDoc=JSON.parse(small.toString());
 const input={...printSupportDefaults,type:'printSupport',id:'test-support',target:'button-0',wallPitch:11,style:'walls',topGap:.2,layerHeight:.2};
 const saved={version:1,featureId:null,phase:'preview',input,fields:{wallPitch:'11'}};
 failureDoc.failure={createdAt:1000,error:{message:'Preview test'},request:{spec:input,features:failureDoc.features},editing:{support:saved}};
 assert.ok(printSupportFailureFromDocument(failureDoc));
 await boot(support);
 await open(support,'support-test.forma',Buffer.from(JSON.stringify(failureDoc)));
 const dialog=support.locator('#print-support-dialog');
 await dialog.locator('[data-id=preview-retry]').waitFor({state:'visible'});
 assert.equal(await dialog.locator('[data-id=wallPitch]').inputValue(),'11');
 assert.ok(await dialog.locator('[data-id=apply]').isDisabled());
 await support.waitForTimeout(350);
 assert.equal(await support.evaluate(()=>window.posted.includes('printSupport')),false);
 await support.close();
 console.log('PASS on-demand support recovery without running a failed command');
 assert.deepEqual(errors,[]);
 console.log('PASS user edits and autosave survive a late final receipt');
}finally{await browser.close();server.close();}
