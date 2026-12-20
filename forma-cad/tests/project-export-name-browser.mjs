import {chromium} from 'playwright';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {exportFileStem} from '../src/project-save-name.js';
import {defaults} from '../src/geometry.js';

const remote=process.argv[2];
const root=path.resolve('dist'),out='.sites-runtime/countersunk-holes/export-names'+(remote?'-pages':'');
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

const browser=await chromium.launch({channel:'msedge',headless:true,args:[
 '--renderer-process-limit=1','--disable-extensions','--disable-background-networking',
 '--js-flags=--max-old-space-size=256','--use-angle=swiftshader','--enable-unsafe-swiftshader',
]});
const page=await browser.newPage({viewport:{width:1440,height:920}});
page.setDefaultTimeout(25000);
const errors=[],q=selector=>page.locator(selector);
page.on('pageerror',e=>errors.push(e.message));
let requestedName;
const prompts=[];
page.on('dialog',async dialog=>{
 if(dialog.type()!=='prompt')return dialog.accept();
 prompts.push(dialog.defaultValue());
 const answer=requestedName;requestedName=undefined;
 if(answer===null)return dialog.dismiss();
 return dialog.accept(answer??dialog.defaultValue());
});
async function downloadFrom(selector){
 const pending=page.waitForEvent('download',{timeout:70000});
 await q(selector).click();
 return pending;
}
async function saveAs(name){
 requestedName=name;
 const file=await downloadFrom('#save');
 const expected=exportFileStem(name)+'.forma.json';
 assert.equal(file.suggestedFilename(),expected);
 assert.equal(await q('#project-file-name').textContent(),expected);
}
async function output(){
 await q('#export').click();
 await q('#export-format').selectOption('stl');
 await page.waitForFunction(()=>!document.querySelector('#export-confirm').disabled);
}
const loadPlate=async sample=>{
  await q('#file').setInputFiles({name:'countersink-test.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(sample))});
 await q('#project-preview-open').click();await q('#project-load-preview').waitFor({state:'hidden'});
 await q('#fit').click();
 await page.waitForTimeout(450);
};
 try{
 await page.addInitScript(()=>window.showSaveFilePicker=undefined);
 if(remote)await page.route('https://**',route=>['GET','HEAD'].includes(route.request().method())&&new URL(route.request().url()).origin===new URL(remote).origin?route.continue():route.abort());
 await page.goto(remote||'http://127.0.0.1:'+server.address().port+'/');
 await q('#forma-manual-style').waitFor({state:'attached',timeout:70000});

 const box={...defaults,id:'b',name:'試験板',kind:'extrusion',width:60,height:40,depth:10};
 await loadPlate({format:'forma-cad',version:1,features:[box]});

 assert.equal(exportFileStem('部品.03.FORMA.JSON'),'部品.03');
 assert.equal(exportFileStem('sample.json'),'sample');
 assert.equal(exportFileStem('.forma.json'),'design');
 await saveAs('取付板.v2');
 await output();
 const file=await downloadFrom('#export-confirm');
 assert.equal(prompts.at(-1),'取付板.v2.stl');
 assert.equal(file.suggestedFilename(),'取付板.v2.stl');
 const bytes=await fs.readFile(await file.path());
 assert.ok(bytes.length>84);
 assert.equal(84+50*bytes.readUInt32LE(80),bytes.length);
 console.log('PASS project name and STL download',file.suggestedFilename());
 await page.keyboard.press('Escape');
 await saveAs('交換用 R3.forma.json');
 requestedName=null;
 await q('#save').click();
 assert.equal(await q('#project-file-name').textContent(),'交換用 R3.forma.json');
 await page.evaluate(()=>{
  window.showSaveFilePicker=async options=>{
   window.proposedFileName=options.suggestedName;
   throw new DOMException('cancelled','AbortError');
  };
 });
 await output();await q('#export-confirm').click();
 await page.waitForFunction(()=>!!window.proposedFileName);
 assert.equal(await page.evaluate(()=>window.proposedFileName),'交換用 R3.stl');
 console.log('PASS picker uses new name after Save As, cancel keeps name');
 await page.keyboard.press('Escape');
 await q('#drawing-tool').evaluate(b=>b.click());
 await q('#drawing-dialog').waitFor();
 await page.waitForFunction(()=>!document.querySelector('#drawing-svg').disabled,null,{timeout:75000});
 assert.equal(await q('#drawing-name').inputValue(),'');
 assert.equal((await downloadFrom('#drawing-svg')).suggestedFilename(),'交換用 R3.svg');
 await q('#drawing-pdf').click();
 const pdfFile=await downloadFrom('#export-confirm');
 assert.equal(pdfFile.suggestedFilename(),'交換用 R3.pdf');
 assert.equal((await fs.readFile(await pdfFile.path())).subarray(0,5).toString(),'%PDF-');
 console.log('PASS PDF name inherited from Save As');
 await q('#drawing-name').fill('プレート');
 await q('#drawing-revision').fill('02');
 assert.equal((await downloadFrom('#drawing-svg')).suggestedFilename(),'プレート_Rev02.svg');
 console.log('PASS SVG fallback and explicit part title with revision');
 assert.deepEqual(errors,[]);
 }catch(e){console.log('Errors',errors.slice(0,4));console.error(e);await page.screenshot({path:out+'/failure.png'});throw e}
 finally{await browser.close();if(!remote)await new Promise(r=>server.close(r));}
