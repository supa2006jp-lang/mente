import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import {chromium} from 'playwright';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';

R.setOC(await init({wasmBinary:await readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
const shape=R.makeBox([0,0,0],[60,40,20]);
const box={id:'box',brep:shape.serialize(),...shape.mesh({tolerance:.1,angularTolerance:.2})};
shape.delete();
const project={format:'forma-cad',version:1,units:'mm',features:[{kind:'cadop',id:'fixture',name:'検証部品',remove:[],outputs:[box]}]};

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
 const click=id=>page.evaluate(id=>document.getElementById(id).click(),id);
 await page.locator('#file').setInputFiles({name:'first-open.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(project))});
 await page.locator('#project-preview-open').click();
 await page.waitForFunction(()=>document.getElementById('project-save-state').dataset.state==='loaded'&&Number(document.getElementById('body-count').textContent)>0,null,{timeout:30000}).catch(async e=>{
  console.error(await page.evaluate(()=>[document.getElementById('body-count')?.textContent,document.getElementById('toast')?.textContent]));
  throw e;
 });

 await click('drawing-tool');
 await page.locator('#drawing-dialog [data-guide-view=detail]').click();
 await page.locator('#drawing-preview [data-view="front"]').waitFor({timeout:60000});
 await page.locator('#drawing-pdf-preview-open').click();
 await page.locator('#drawing-pdf-preview').waitFor();
 assert.ok(!requests.some(p=>p.endsWith('drawing-pdf-engine.js')));
 assert.ok(await page.locator('#drawing-pdf-preview-save').isEnabled(),await page.locator('#drawing-pdf-preview-check-summary').textContent());
 const [pdf,res]=await Promise.all([page.waitForEvent('download',{timeout:45000}),page.waitForResponse(r=>r.url().includes('/drawing-pdf-engine.js?')),page.locator('#drawing-pdf-preview-save').click()]);
 assert.equal(res.status(),200);
 assert.equal(new URL(res.url()).search,new URL(version,page.url()).search);
 const bytes=await readFile(await pdf.path());
 assert.equal(bytes.subarray(0,5).toString(),'%PDF-');
 assert.ok(bytes.length<100000,'Expect losslessly compressed label images');
 // The second save must succeed without native compression too.
 await page.evaluate(()=>{window.CompressionStream=undefined;});
 const [again]=await Promise.all([page.waitForEvent('download'),page.locator('#drawing-pdf-preview-save').click()]);
 const plain=await readFile(await again.path());
 assert.equal(plain.subarray(0,5).toString(),'%PDF-');
 assert.ok(plain.length>bytes.length);
 assert.equal(requests.filter(p=>p.endsWith('drawing-pdf-engine.js')).length,1);
 assert.deepEqual(errors,[]);console.log('First PDF, plain fallback and module reuse verified',bytes.length,plain.length);
}finally{await browser.close();server.closeAllConnections();server.close();}
