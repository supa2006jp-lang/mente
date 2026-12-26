// From the package root, after npm run build: node tests/drawing-production-browser.mjs
import {chromium} from 'playwright';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import {defaults} from '../src/geometry.js';

const root=path.resolve(process.argv.find(a=>a.startsWith('--dist='))?.slice(7)||'dist');
const out=await fs.mkdtemp(path.join(os.tmpdir(),'forma-drawing-'));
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
await new Promise(r=>server.listen(0,'127.0.0.1',r));

async function verify(){
 const browser=await chromium.launch({channel:process.env.FORMA_BROWSER||'chrome',headless:true,args:[
  '--renderer-process-limit=1','--disable-gpu-compositing','--disable-gpu-rasterization',
  '--disable-accelerated-2d-canvas','--num-raster-threads=1','--disable-extensions','--disable-background-networking',
  '--disable-search-engine-choice-screen','--use-angle=d3d11','--enable-webgl','--in-process-gpu',
 ]});
 const page=await browser.newPage({viewport:{width:1500,height:1020},deviceScaleFactor:1});
 page.setDefaultTimeout(48000);
 const errors=[],q=selector=>page.locator(selector);
 page.on('pageerror',e=>{errors.push(e.message);console.log('page',e.stack);});
 page.on('dialog',d=>d.accept(d.defaultValue()));
 const tool=id=>q('#'+id).evaluate(b=>b.click());
 const loadPlate=async sample=>{
   await q('#file').setInputFiles(path.resolve(sample));
  await q('#project-preview-open').click({timeout:95000});await q('#project-load-preview').waitFor({state:'hidden'});
  await q('#fit').click();
  await page.waitForTimeout(450);
 };
 try{
  await page.addInitScript(()=>window.showSaveFilePicker=undefined);
  await page.addInitScript(()=>{window.fast=[];new MutationObserver(m=>{for(const r of m)for(const node of r.addedNodes)if(node.dataset?.progressView)window.fast.push(node.dataset.progressView)}).observe(document,{subtree:true,childList:true});});
  await page.goto('http://127.0.0.1:'+server.address().port+'/');
  await q('#forma-manual-style').waitFor({state:'attached',timeout:70000});
  const get=async file=>JSON.parse(await fs.readFile(file,'utf8'));
  const capture=async name=>page.screenshot({path:out+'/'+name+'.png'});
  const format='forma-cad',version=1;
  const p={...defaults,kind:'extrusion',id:'test',name:'試験片',width:60,height:38,depth:15};
  const features=[p,...[[-14,-6],[11,4],[20,-8]].map(([x,y],i)=>({...p,operation:'cut',id:'hole'+i,target:p.id,hole:true,profile:'circle',diameter:6,depth:i?-8:-15,z:15,x,y:-y}))];
  await fs.writeFile(out+'/cut.forma',JSON.stringify({format,version,features}));
  await loadPlate(out+'/cut.forma');
  assert.equal(await q('#body-count').textContent(),'1');
  const ready=()=>page.waitForFunction(()=>!document.getElementById('drawing-generate').disabled&&!!document.querySelector('#drawing-preview svg'),null,{timeout:135000});
  const fileFrom=async (id,file)=>{
   const down=page.waitForEvent('download');
   await q('#'+id).click();
   const dl=await down;await dl.saveAs(out+'/'+file);
   console.log('downloaded',dl.suggestedFilename(),(await fs.stat(out+'/'+file)).size);
  };
  await tool('drawing-tool');await ready();
  const click=async id=>q('#drawing-'+id).click({timeout:12000});
  const open=async id=>{const el=q('#drawing-'+id);if(!await el.evaluate(n=>n.open))await el.locator('> summary').click();};
  const status=async name=>console.log(name,await q('#drawing-status').innerText(),await page.evaluate(()=>[...document.querySelectorAll('#drawing-preview [data-dimension] text')].map(n=>n.textContent).join('|')),await q('#drawing-svg').isEnabled());
  const count=sel=>q('#drawing-preview '+sel).count();
  const sections=()=>count('[data-section]');
  const dims=()=>count('[data-dimension]');
  assert.ok((await page.evaluate(()=>window.fast)).length,'early preview');
  await click('production');await ready();
  await status('automatic');await capture('automatic');
  assert.equal(await sections(),1);
  const n=await dims();assert.ok(n>=6);
  await click('undo');await ready();assert.equal(await sections(),0);
  await click('redo');await ready();assert.equal(await sections(),1);assert.equal(await dims(),n);
  await click('production');await ready();assert.equal(await sections(),1);assert.equal(await dims(),n);
  await open('missing');
  const hits=q('[data-production-hit]');
  await hits.first().locator('text').click();assert.equal(await dims(),n+1);
  await click('undo');await ready();assert.equal(await dims(),n);
  await q('#drawing-missing > summary').click();
  await open('change-tools');await click('change-save');
  await q('#drawing-preview [data-dimension] text').first().click({force:true});
  await q('#drawing-tolerance-mode').selectOption('separate');
  const fill=async(id,v)=>{await q('#drawing-'+id).fill(v);await q('#drawing-'+id).press('Tab');};
  await fill('upper','0.2');await fill('lower','-0.1');
  await status('tolerance');
  assert.match(await q('#drawing-change-list').innerText(),/0\.2.*0\.1/);
  await tool('drawing-close');await q('#drawing-dialog').waitFor({state:'hidden'});
  const down=page.waitForEvent('download');await tool('save');await (await down).saveAs(out+'/saved.forma');
  const saved=await get(out+'/saved.forma');
  assert.equal(saved.drawing.options.sections[0].steps.length,2);
  assert.ok(saved.drawing.options.comparison);
  assert.deepEqual(saved.drawing.dimensions[0].deviations,{upper:.2,lower:-.1});
  saved.features[0].width=68;
  const depth=saved.drawing.dimensions.find(d=>d.measurement==='穴深さ');
  const target=saved.features.find(f=>f.hole&&f.x===depth.a[0]+f.diameter/2);
  assert.equal(target.depth,-8);target.depth=-10;
  await fs.writeFile(out+'/changed.forma',JSON.stringify(saved));
  await loadPlate(out+'/changed.forma');await tool('drawing-tool');await ready();await status('reopen');
  await open('change-tools');await q('#drawing-change-list button').first().waitFor();
  const diff=await q('#drawing-change-list').innerText();console.log(diff);
  await capture('differences');
  assert.match(diff,/線の追加/);assert.match(diff,/60.*68/);
  assert.match(diff,/8 → 10/);assert.ok(await count('[data-change-overlay] > path'));
  await fileFrom('drawing-svg','checked.svg');
  assert.doesNotMatch(await fs.readFile(out+'/checked.svg','utf8'),/data-change-overlay|data-production-overlay/);

  assert.deepEqual(errors,[]);
 }catch(e){
  await capture('error').catch(()=>{});console.error('Browser captures saved under',out);throw e;
 }finally{await browser.close();}
}
try{
 await verify();
 if(path.dirname(path.resolve(out))===path.resolve(os.tmpdir())&&path.basename(out).startsWith('forma-drawing-'))
  await fs.rm(out,{recursive:true,force:true});
}finally{server.close();}
