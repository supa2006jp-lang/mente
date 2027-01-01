import {chromium} from 'playwright';import http from 'node:http';import fs from 'node:fs/promises';import path from 'node:path';import assert from 'node:assert/strict';
import * as R from 'replicad';

import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
R.setOC(await init({wasmBinary:await fs.readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));


const remote=process.argv[2];
const root=path.resolve('dist'),out='.sites-runtime/command-progress/live'+(remote?'-pages':'');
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
 await page.addInitScript(()=>{if(!localStorage.getItem('forma.view-tools.open.v1'))localStorage.setItem('forma.view-tools.open.v1','on');});await page.goto(remote||'http://127.0.0.1:'+server.address().port+'/');
 // The Pages entry redirects to dist/. The static file input exists before
 // the module attaches its change listener on a cold start.
 await q('#forma-command-guide-style').waitFor({state:'attached',timeout:65000});

 const openTool=async id=>q('#'+id).evaluate(b=>b.click());

 const wait=ms=>page.waitForTimeout(ms);
 const shot=async name=>{await wait(130);await page.screenshot({path:out+'/'+name+'.png'});};
 const open=async(tool,root)=>{await openTool(tool);await q(root+' .command-guide').waitFor({state:'visible'});};
 const show=async(root,mode)=>q(root+' [data-guide-view='+mode+']').click();
 const cmd='#tools-dialog',parts='#part-workshop-dialog',snap='#snap-lid-dialog';

 const current=async(root,step)=>{
  const selector=root+' .command-steps[data-step="'+step+'"] [aria-current=step]';
  try{await q(selector).waitFor({state:'attached',timeout:45000});}
  catch(e){console.log('Step',root,step,await q(root).evaluate(r=>[r.querySelector('.command-steps')?.dataset.step,r.querySelector('.command-guard')?.textContent.slice(0,155),r.querySelector('.command-finish')?.textContent.slice(0,100)]));throw e;}
  assert.equal(await q(root+' .command-steps [aria-current=step]').count(),1);
 };
 const guard=(root,kind)=>q(root+' .command-guard[data-kind='+kind+']:not([hidden])');
 const measure=async(root,name)=>q(root+' .finish-list').evaluate((dl,key)=>[...dl.querySelectorAll('dt')].find(n=>n.textContent===key)?.nextElementSibling?.firstChild?.textContent,name);
 const clean=async(root)=>{
  const info=await q(root).evaluate(el=>{
   const bar=el.querySelector('.command-guide');
   return [bar.scrollWidth-bar.clientWidth,el.scrollWidth-el.clientWidth,bar.querySelectorAll('.command-steps').length,bar.querySelector('.command-finish')?.textContent.slice(0,400)];
  });
  assert(info[0]<=2&&info[1]<=3,root+' overflow '+JSON.stringify(info.slice(0,2)));
  assert.equal(info[2],1);assert.doesNotMatch(info[3],/NaN|undefined|Infinity/);
 };
 const footer=async(root,selector)=>{
  const points=await q(root).evaluate((r,selector)=>{
   const box=r.querySelector('.command-guard'),submit=r.querySelector(selector);
   const b=box.getBoundingClientRect(),s=submit.getBoundingClientRect();
   const visible=n=>{const rect=n.getBoundingClientRect();return n.contains(document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height/2));};
   return [b.height>0,b.bottom<=s.top+1,s.bottom<=innerHeight+1,visible(box),visible(submit)];
  },selector);
  assert(points.every(Boolean),root+' obstructed footer '+JSON.stringify(points));
 };
 const snapShot=async(root,file)=>{
  await q(root).evaluate(r=>{r.scrollTop=0;});await wait(130);
  await q(root).screenshot({path:out+'/'+file+'.png'});
 };
 const dismiss=async(root)=>{
  await q(root+' [data-action=cancel]').evaluate(el=>el.click());
  await q(root).waitFor({state:'hidden'});
 };
 await open('direct-sphere',cmd);
 await q('#cad-radius').fill('18.5');
 assert.match(await q('.dimension-aid .aid-result').textContent(),/直径 37\.00 mm/);
 assert.equal(await measure(cmd,'直径'),'37.00 mm');await clean(cmd);
 await q('#cad-radius').fill('-2');
 await current(cmd,1);
 await guard(cmd,'fix').waitFor();
 await q(cmd+' .command-guard .aid-correct').click();
 assert(Number(await q('#cad-radius').inputValue())>0);
 await q('#cad-command').selectOption('pipe');await current(cmd,0);
 assert.equal(await measure(cmd,'最下点 Z'),undefined);
 await q('#cad-command').selectOption('coil');
 await q('#cad-pitch').fill('2');await current(cmd,1);
 await guard(cmd,'fix').locator('.aid-correct').click();
 assert(Number(await q('#cad-pitch').inputValue())>3.15);
 await q('#cad-cancel').click();
 console.log('Direct dimensions, selection, validation and switching OK');
 await load(sample);
 await open('snap-lid-tool',snap);
 await q('#snap-lid-apply:enabled').waitFor({timeout:45000});await current(snap,3);
 await q(snap+' .command-finish[data-source=preview]').waitFor();
 await q(snap+' .command-finish summary').click();
 assert.equal(await measure(snap,'実際の掛かり量'),'0.15 mm');
 assert.equal(await measure(snap,'差し込み部の肉厚'),'1.55 mm');
 assert.equal(await measure(snap,'本体壁厚'),'4.20 mm');
 assert(!await q(snap+' .command-guard').isVisible());
 await clean(snap);await snapShot(snap,'snap');
 await q(snap+' .aid-choice').last().click();
 assert.equal(await measure(snap,'実際の掛かり量'),'0.25 mm');
 assert.equal(await measure(snap,'差し込み部の肉厚'),'1.60 mm');
 await q(snap+' .aid-choice').nth(1).click();
 await q('#snap-lid-lidTarget').selectOption('base');
 await current(snap,0);await guard(snap,'select').waitFor();
 assert(await q('#snap-lid-apply').isDisabled());
 await guard(snap,'select').locator('.guard-action').click();
 assert(await q('#snap-lid-lidTarget').evaluate(n=>n===document.activeElement));
 await q('#snap-lid-lidTarget').selectOption('lid');
 await current(snap,2);
 await q('#snap-lid-bodyWall').fill('2.4');
 await current(snap,1);
 assert.equal(await measure(snap,'差し込み部の肉厚'),'-0.25 mm');
 assert.match(await q('.dimension-aid .aid-result').textContent(),/差し込み部の肉厚 -0\.25 mm/);
 assert.match(await guard(snap,'fix').innerText(),/3\.85/);
 await q(snap+' .finish-alert').first().waitFor({state:'attached'});
 await q('#cad-failure-panel:not([hidden])').waitFor({state:'attached',timeout:15000});
 await clean(snap);await footer(snap,'#snap-lid-apply');await shot('blocked');
 await guard(snap,'fix').locator('.aid-correct').click();
 assert.equal(await q('#snap-lid-bodyWall').inputValue(),'3.85');
 await current(snap,3);assert.equal(await measure(snap,'差し込み部の肉厚'),'1.20 mm');
 assert.equal(await q(snap+' .finish-alert').count(),0);
 assert(!await q(snap+' .command-guard').isVisible());
 await q('.dimension-aid .aid-reset').click();
 await show(snap,'detail');
 await q('#snap-lid-lockGroove').evaluate(e=>e.click());
 await q('#snap-lid-ridge').fill('0.45');
 assert.equal(await measure(snap,'溝の深さ'),'0.40 mm');
 await q('#snap-lid-lockGroove').evaluate(e=>e.click());
 await q('#snap-lid-roundRidge').evaluate(e=>e.click());
 // Use a manual height so profiles with and without automatic rounding
 // compensation evaluate the same cross-section.
 await q('#snap-lid-ridge').fill('0.45');
 await q('#snap-lid-ridgeRadius').fill('0.15');
 await page.waitForFunction(()=>!document.getElementById('snap-lid-apply').disabled||!!document.querySelector('#snap-lid-dialog .command-guard[data-kind=error]'));
 if(await q('#snap-lid-apply').isDisabled()){
  // A rejected fillet must take the user back to the radius, not leave
  // them stuck in the advanced section or alter the radius automatically.
  assert.match(await guard(snap,'error').innerText(),/山先のR/);
  await show(snap,'basic');
  await guard(snap,'error').locator('.guard-action').click();
  assert(await q('#snap-lid-ridgeRadius').evaluate(el=>el===document.activeElement));
  assert.equal(await q('#snap-lid-ridgeRadius').inputValue(),'0.15');
  console.log('Rejected crest radius returns directly to its input');
 }
 await q('#snap-lid-ridgeRadius').fill('0.10');
 const rounded=await measure(snap,'実際の掛かり量');
 assert.notEqual(Number.parseFloat(rounded),Number((Number(await q('#snap-lid-ridge').inputValue())-.25).toFixed(2)));
 await current(snap,3);
 assert.equal(await measure(snap,'実際の掛かり量'),rounded);
 await q('#snap-lid-cancel').click();await q(snap).waitFor({state:'hidden'});
 await open('snap-lid-tool',snap);
 assert.equal(await q(snap+' .command-finish[open]').count(),0);
 assert.equal(await q(snap+' .command-guard').count(),1);
 await q('#snap-lid-cancel').click();
 console.log('Snap lid: real geometry, presets, rounding, fixed groove, select, block, fix, recompute and reopen OK');
 await open('storageTray-tool',parts);
 await current(parts,2);await guard(parts,'preview').waitFor();
 await clean(parts);await footer(parts,'[data-action=apply]');
 const checks=q(parts+' [data-body]');
 for(const item of await checks.all())await item.uncheck();
 await current(parts,0);await checks.first().check();await current(parts,2);
 await guard(parts,'preview').locator('.guard-action').click();
 await current(parts,3);
 assert(Number.parseFloat(await measure(parts,'外幅'))>0);
 await q(parts+' [data-key=depth]').fill('13');
 await current(parts,2);
 assert.equal(await measure(parts,'外幅'),undefined);
 assert.equal(await measure(parts,'本体の高さ'),'15.00 mm');
 await snapShot(parts,'tray');await dismiss(parts);
 await open('offsetHinge-tool',parts);await current(parts,3);
 const expected=await q('#canvas-host').evaluate(el=>JSON.parse(el.dataset.workshopPreview));
 assert.equal(await measure(parts,'軸受け外径'),expected.outerDiameter.toFixed(2)+' mm');
 assert.equal(await measure(parts,'左右の遊び合計'),(expected.axialClearance*2).toFixed(2)+' mm');
 await q(parts+' .aid-choice').last().click();
 await current(parts,2);assert.equal(await measure(parts,'本体からの出幅'),undefined);
 await current(parts,3);
 assert.notEqual(await measure(parts,'軸受け外径'),expected.outerDiameter.toFixed(2)+' mm');
 await clean(parts);await dismiss(parts);
 console.log('Manual preview, no stale tray or hinge measurements OK');
 await page.setViewportSize({width:1024,height:640});
 await open('ratchet-tool',parts);
 await q(parts+' .aid-choice').last().click();
 assert.equal(await measure(parts,'1クリックの角度'),'15.00°');
 await current(parts,3);await clean(parts);await snapShot(parts,'ratchet');
 await dismiss(parts);
 const slide='#slide-lid-dialog';
 await open('slide-lid-tool',slide);
 await q('#slide-lid-wall').fill('1.2');
 await current(slide,1);await guard(slide,'fix').waitFor();await clean(slide);
 await footer(slide,'#slide-lid-apply');
 await guard(slide,'fix').locator('.aid-correct').click();
 assert.equal(await q('#slide-lid-wall').inputValue(),'2.4');
 await q('#slide-lid-cancel').click();
 await open('cut-tool','#hole-panel');await current('#hole-panel',0);
 await clean('#hole-panel');await footer('#hole-panel','#hole-apply');
 assert.match(await guard('#hole-panel','select').innerText(),/中心/);
 await q('#hole-cancel').click();
 await open('direct-fillet',cmd);
 await q(cmd+' .command-finish[data-source=preview]').waitFor({timeout:35000});
 assert.equal(await measure(cmd,'外形 X（約）'),'50.00 mm');
 assert.equal(await measure(cmd,'外形 Y（約）'),'40.00 mm');
 assert.equal(await measure(cmd,'外形 Z（約）'),'38.00 mm');
 await q('#cad-command').selectOption('shell');
 await current(cmd,0);assert.match(await guard(cmd,'select').innerText(),/開口面/);
 await clean(cmd);await q('#cad-cancel').click();
 await open('print-layout-tool','#print-layout-dialog');
 await q('#print-layout-dialog .command-finish[data-source=preview]').waitFor({timeout:30000});
 assert((await measure('#print-layout-dialog','配置幅')).includes('mm'));
 await q('#print-layout-cancel').click();
 await q('.navigation .precision-preview-mode').selectOption('manual');
 await open('snap-lid-tool',snap);
 await q(snap+' .precision-preview-confirm:enabled').waitFor({state:'attached'});
 await guard(snap,'preview').locator('.guard-action').click({timeout:9000});
 await current(snap,3);await q('#snap-lid-cancel').click();
 await q('.navigation .precision-preview-mode').selectOption('automatic');
 console.log('Output bounds exclude visual overlays, print layout and manual precision OK');
 assert.deepEqual(errors,[]);
 console.log('Compact layout, ratchet, slide lid, hole and shell selection OK',remote?'Pages':'local');
}catch(e){
 console.error('State',await page.evaluate(()=>[document.querySelector('.dimension-aid')?.textContent,document.querySelector('dialog[open] [data-role=error]')?.textContent,document.querySelector('#snap-lid-error')?.textContent]).catch(()=>null));
 console.error('Errors',errors,e.message.slice(0,185));
 await page.screenshot({path:out+'/failure.png'});throw e;
}finally{await browser.close();if(!remote)await new Promise(r=>server.close(r));}
