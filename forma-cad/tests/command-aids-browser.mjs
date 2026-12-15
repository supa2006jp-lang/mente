import {chromium} from 'playwright';import http from 'node:http';import fs from 'node:fs/promises';import path from 'node:path';import assert from 'node:assert/strict';
import * as R from 'replicad';

import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
R.setOC(await init({wasmBinary:await fs.readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));


const remote=process.argv[2];
const root=path.resolve('dist'),out='.sites-runtime/command-aids/live'+(remote?'-pages':'');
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
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--disable-extensions','--disable-background-networking','--js-flags=--max-old-space-size=256','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),page=await browser.newPage({viewport:{width:1360,height:820},acceptDownloads:true}),errors=[];page.setDefaultTimeout(30000);page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept(d.defaultValue()));const q=s=>page.locator(s);
const body=(id,s)=>{try{return {kind:'cadop',id,name:id,outputs:[{id,brep:s.serialize(),...s.mesh()}],remove:[]};}finally{s.delete();}};

const sample={format:'forma-cad',version:1,features:[
 body('base',R.makeBox([-25,-20,0],[25,20,38])),
 body('lid',R.makeBox([-25,-20,38],[25,20,52])),
]};
async function load(model){
 await page.locator('#file').setInputFiles({name:'command-menu.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(model))});
 await page.locator('#project-preview-open').click();
 await page.waitForFunction(()=>!document.getElementById('project-load-preview').open);
 await page.locator('#fit').click();
}
try{
 await page.addInitScript(()=>window.showSaveFilePicker=undefined);
 if(remote)await page.route('https://**',route=>['GET','HEAD'].includes(route.request().method())&&new URL(route.request().url()).origin===new URL(remote).origin?route.continue():route.abort());
 await page.goto(remote||'http://127.0.0.1:'+server.address().port+'/');
 // The Pages entry redirects to dist/. The static file input exists before
 // the module attaches its change listener on a cold start.
 await q('#forma-command-guide-style').waitFor({state:'attached',timeout:65000});

 const openTool=async id=>q('#'+id).evaluate(b=>b.click());

 const wait=ms=>page.waitForTimeout(ms);
 const shot=async name=>{await wait(130);await page.screenshot({path:out+'/'+name+'.png'});};
 const open=async(tool,root)=>{await openTool(tool);await q(root+' .command-guide').waitFor({state:'visible'});};
 const show=async(root,mode)=>q(root+' [data-guide-view='+mode+']').click();
 const area=async name=>page.waitForFunction(name=>document.querySelector('.dimension-aid')?.dataset.area===name,name,{timeout:30000});
 const assertCard=async(selector,kind)=>{
  const input=q(selector);await input.scrollIntoViewIfNeeded();await input.click();
  await q('.dimension-aid[data-kind='+kind+'] svg').waitFor({state:'visible',timeout:4500});
  await wait(90);
  const b=await input.boundingBox(),c=await q('.dimension-aid').boundingBox();
  assert(c.x+c.width<=b.x||b.x+b.width<=c.x||b.y+b.height<=c.y||c.y+c.height<=b.y,'diagram covers input');
 };
 const cmd='#tools-dialog',parts='#part-workshop-dialog',snap='#snap-lid-dialog';
 await open('direct-sphere',cmd);
 await assertCard('#cad-radius','radius');await area('球の寸法図');
 await q('.dimension-aid .aid-dismiss').click();
 assert.equal(await q('.dimension-aid').count(),0);
 await q('#cad-radius').click();
 const initial=await q('#cad-radius').inputValue();
 await q('#cad-radius').fill('18');
 assert.equal(await q('#cad-radius[data-aid-changed]').count(),1);
 await q('.dimension-aid .aid-reset').click();
 assert.equal(await q('#cad-radius').inputValue(),initial);
 assert.equal(await q('#cad-radius[data-aid-changed]').count(),0);
 await q('#cad-command').selectOption('coil');await show(cmd,'detail');
 assert.equal(await q(cmd+' [data-aid-changed]').count(),0);
 await q('#cad-x').fill('23');
 await q(cmd+' .aid-edits>summary').click();await q(cmd+' .aid-list button').first().click();
 assert.equal(await q('#cad-x').inputValue(),'0');
 await assertCard('#cad-pitch','pitch');await area('コイルの寸法図');
 await q('#cad-pitch').fill('2');
 await q(cmd+' .aid-warning .aid-correct').click();
 assert(Number(await q('#cad-pitch').inputValue())>3.15);
 await q('#cad-cancel').click();
 console.log('Sphere, numeric resets and command switching OK');
 await load(sample);
 await open('snap-lid-tool',snap);
 const fit=q(snap+' .aid-choice');
 assert.deepEqual(await fit.allTextContents(),['軽く閉まる','標準','しっかり固定']);
 await fit.nth(2).click();
 assert.equal(await q('#snap-lid-clearance').inputValue(),'0.2');
 assert.equal(await q('#snap-lid-ridge').inputValue(),'0.45');
 assert.equal(await q('#snap-lid-bodyWall').inputValue(),'4.2');
 await assertCard('#snap-lid-ridge','ridge');await area('本体の固定山');await shot('snap');
 await q('.dimension-aid .aid-reset').click();
 assert.equal(await q('#snap-lid-ridge').inputValue(),'0.4');
 assert.equal(await q('#snap-lid-clearance').inputValue(),'0.2');
 await fit.nth(1).click();
 await q('#snap-lid-bodyWall').fill('2.4');
 await q('.dimension-aid .aid-correct').waitFor();
 assert.match(await q('.dimension-aid .aid-correct').textContent(),/3\.85/);
 await shot('repair');await q('.dimension-aid .aid-correct').click();
 assert.equal(await q('#snap-lid-bodyWall').inputValue(),'3.85');
 await area('本体の壁');
 await q('#snap-lid-apply:enabled').waitFor();
 await q('.dimension-aid .aid-reset').click();
 assert.equal(await q('#snap-lid-bodyWall').inputValue(),'4.2');
 await show(snap,'detail');
 assert.deepEqual(await q(snap+' .aid-fold').allTextContents(),['基本寸法','強度','仕上げ','印刷']);
 const strength=q(snap+' .aid-fold[data-category="1"]');
 await shot('detail');
 await strength.click();assert(!await q('#snap-lid-ridgeWidth').isVisible());
 await q('#snap-lid-ridgeWidth').evaluate(el=>{el.value='-2';el.reportValidity();});
 assert(await q('#snap-lid-ridgeWidth').isVisible());
 await q(snap+' .aid-warning .aid-correct').click();
 assert.equal(await q('#snap-lid-ridgeWidth').inputValue(),'0.05');
 await q('#snap-lid-cancel').click();
 await q('.dimension-aid').waitFor({state:'detached'});
 console.log('Fit presets, ridge surface, one-field correction, numeric minimum and disclosure OK');
 await open('offsetHinge-tool',parts);
 await show(parts,'detail');
 const pin=parts+' [data-key=pinDiameter]';
 await q(pin).evaluate(el=>el.closest('details').open=true);
 await assertCard(pin,'pin');await area('ヒンジ軸');
 await shot('pin');
 const hinge=()=>q('#canvas-host').evaluate(el=>JSON.parse(el.dataset.workshopPreview||'{}'));
 assert.equal((await hinge()).pinDiameter,3.9);
 await q(pin).fill('4.2');
 await page.waitForFunction(()=>JSON.parse(document.getElementById('canvas-host').dataset.workshopPreview||'{}').pinDiameter===4.2);
 await area('ヒンジ軸');
 await q('.dimension-aid .aid-reset').click();assert.equal(await q(pin).inputValue(),'3.9');
 await q(parts+' .aid-choice').last().click();assert.equal(await q(pin).inputValue(),'5.2');
 assert.equal(await q(parts+' [data-key=wall]').inputValue(),'3.5');
 await q(parts+' [data-action=cancel]').click();await q('.dimension-aid').waitFor({state:'detached'});
 console.log('Live hinge pin, precise recalculation and size preset OK');
 await page.setViewportSize({width:1024,height:640});
 await open('ratchet-tool',parts);await q(parts+' .aid-choice').last().click();
 assert.equal(await q(parts+' [data-key=teeth]').inputValue(),'24');
 await assertCard(parts+' [data-key=shaftDiameter]','pin');await area('支軸');await shot('ratchet');
 await q(parts+' [data-action=cancel]').click();
 await open('slide-lid-tool','#slide-lid-dialog');
 await q('#slide-lid-wall').fill('1.2');
 await q('#slide-lid-dialog .aid-warning .aid-correct').click();
 assert.equal(await q('#slide-lid-wall').inputValue(),'2.4');
 await q('#slide-lid-cancel').click();
 await openTool('print-support-tool');
 const rib='#print-support-dialog';
 await q(rib).waitFor({state:'visible'});
 assert.equal(await q(rib+' .command-guide').count(),0);
 const layer=rib+' [data-id=layerHeight]';
 await assertCard(layer,'layer');
 const start=await q(layer).inputValue();
 await q(layer).fill('0.28');
 if(Number(start)!==.28){
  await q('.dimension-aid .aid-reset').click();
  assert.equal(await q(layer).inputValue(),start);
 }
 assert.deepEqual(errors,[]);
 console.log('Compact screen, ratchet and slide lid OK',remote||'local');
}catch(e){
 console.error('State',await page.evaluate(()=>[document.querySelector('.dimension-aid')?.textContent,document.querySelector('dialog[open] [data-role=error]')?.textContent,document.querySelector('#snap-lid-error')?.textContent]).catch(()=>null));
 console.error('Errors',errors,e.message.slice(0,185));
 await page.screenshot({path:out+'/failure.png'});throw e;
}finally{await browser.close();if(!remote)await new Promise(r=>server.close(r));}
