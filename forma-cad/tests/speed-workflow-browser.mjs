// Exercise a release build with an isolated browser profile. No user data.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {defaults} from '../src/geometry.js';
import {decodeProjectDocument} from '../src/project-codec.js';

const dir=path.resolve(process.env.TEST_BUILD||'dist'),remote=process.env.FORMA_TEST_URL;
const output=process.env.FORMA_SPEED_OUTPUT;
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
page.setDefaultTimeout(30000);
const errors=[],requests=[],q=s=>page.locator(s);
page.on('pageerror',err=>errors.push(err.message));
page.on('request',r=>requests.push(new URL(r.url()).pathname));
page.on('dialog',d=>d.accept(d.defaultValue()));
await page.addInitScript(()=>Object.defineProperty(window,'showSaveFilePicker',{value:undefined,configurable:true}));
const features=Array.from({length:100},(_,i)=>({...defaults,kind:'extrusion',
 id:'id'+i,name:'ブロック '+i,width:9,height:9,x:(i%10-4.5)*11,y:(Math.floor(i/10)-4.5)*11,depth:i%5+3}));
const row=(i,what='.row-label')=>q('#bodies [data-body-id="id'+i+'"] '+what);
const status=q('#project-draft-status');
async function change(i,text,mode){
 const before=await status.getAttribute('data-save-revision');
 // Off-screen bodies keep a focusable name, with controls created near the viewport.
 await row(i).scrollIntoViewIfNeeded();
 await row(i,'.body-rename-button').click();
 await q('#body-rename-name').fill(text);
 await q('#body-rename-dialog button[type=submit]').click();
 await page.waitForFunction(({i,text,mode,before})=>{
  const out=document.querySelector('#project-draft-status');
  return !out.hidden&&out.dataset.saveRevision&&out.dataset.saveRevision!==before&&out.dataset.saveMode===mode&&out.textContent==='下書き保存済み'&&
   document.querySelector('#bodies [data-body-id="id'+i+'"] .row-label').textContent===text;
 },{i,text,mode,before});
 return Number(await status.getAttribute('data-written-bytes'));
}
async function openSpeed(){
 await q('#workspace-speed-open').evaluate(b=>b.click());
 await q('#workspace-speed[open]').waitFor();
}
try{
 await page.goto(remote||'http://127.0.0.1:'+server.address().port+'/');
 await page.waitForFunction(()=>document.getElementById('file')?.onchange&&document.getElementById('workspace-speed-open'));
 const release=await q('script[src*="app.js"]').first().getAttribute('src');
 if(process.env.VERSION)assert.ok(release.endsWith('?v='+process.env.VERSION));
 assert.ok(!requests.some(p=>/lazy-(ball-joint-dialog|rib-auto-layout-dialog|slide-lid-dialog|print-layout-dialog|color-3mf)-/.test(p)));
 await q('#file').setInputFiles({name:'speed.forma.json',mimeType:'application/json',
  buffer:Buffer.from(JSON.stringify({format:'forma-cad',version:1,features}))});
 await q('#project-preview-open').click();
 await page.waitForFunction(()=>document.querySelector('#body-count').textContent==='100'&&!document.querySelector('#canvas-host').dataset.projectDetail);
 await q('#selection-mode').selectOption('body');
 await page.waitForTimeout(400);
 for(const [root,attribute] of [['#bodies','data-body-id'],['#features','data-history-feature']]){
  assert.equal(await q(root).getAttribute('data-windowed'),'');
  const rows=q(root+' ['+attribute+'] .row-label');
  assert.equal(await rows.count(),100);
  const skipped=await rows.evaluateAll(items=>items.filter(n=>!n.checkVisibility({contentVisibilityAuto:true})).length);
  assert.ok(skipped>0,root+' should skip distant rows');
  await rows.last().focus();
  await page.waitForTimeout(150);
  assert.ok(await rows.last().evaluate(el=>el.checkVisibility({contentVisibilityAuto:true})&&document.activeElement===el));
  await rows.first().focus();
  console.log(root,'outside rendering buffer',skipped);
 }
 const names=await q('#bodies [data-body-id] .row-label').allTextContents();
 await row(0).click();await q('#solid-actions').waitFor();
 await page.evaluate(()=>{
  window.originalCommands=[...document.querySelectorAll('#solid-command-list .solid-row')];
  window.updates=0;
  const watcher=new MutationObserver(r=>window.updates+=r.length);
  for(const prefix of ['','viewport-'])for(const id of ['barrier-bodies','unextruded-target-bodies']){
   watcher.observe(document.getElementById(prefix+id),{childList:true,attributes:true,subtree:true});
  }
 });
 for(let i=1;i<=12;i++)await row(i%3).click();
 await page.waitForTimeout(200);
 const reuse=await page.evaluate(()=>({
  rows:window.originalCommands.length,reused:window.originalCommands.filter(n=>n.isConnected).length,
  updates:window.updates,owner:document.querySelector('#solid-actions .solid-owner').textContent
 }));
 console.log('reuse',reuse);
 assert.equal(reuse.updates,0);assert.ok(reuse.reused>0&&reuse.reused>=reuse.rows*.7);
 assert.equal(reuse.owner,names[0]);
 await openSpeed();
 const speed=q('#workspace-speed');
 await speed.locator('[data-baseline]:enabled').waitFor();
 assert.match(await speed.locator('[data-clicks]').innerText(),/部品一覧から選択/);
 await speed.locator('[data-baseline]').click();
 await speed.locator('[data-forget]').waitFor();
 console.log('responses',await speed.locator('[data-clicks]').innerText());
 if(output){await fs.mkdir(output,{recursive:true});await speed.screenshot({path:path.join(output,'speed.png')});}
 await speed.locator('[data-clear]').click();assert.equal(await speed.locator('tbody tr').count(),0);
 await page.keyboard.press('Escape');
 const full=await change(0,'基準名','full'),delta=await change(99,'更新後','changes');
 assert.ok(delta>0&&delta<full);
 await change(1,'更新後 2','changes');
 await page.waitForFunction(()=>document.querySelector('#project-draft-status').textContent==='下書き保存済み');
 await page.reload();
 await q('#project-draft-open').click();
 await q('#project-draft-dialog').getByRole('button',{name:'この作業を復元'}).first().click();
 await q('#project-draft-dialog').waitFor({state:'hidden'});
 await page.waitForFunction(()=>document.querySelector('#body-count').textContent==='100');
 const restored=await q('#bodies [data-body-id] .row-label').allTextContents();
 assert.deepEqual(restored,names.map((name,i)=>({0:'基準名',1:'更新後 2',99:'更新後'}[i]||name)));
 // A restore is already backed up. The timer must not replace it until
 // the first real edit; that edit must survive another cold reload.
 await page.waitForTimeout(900);
 assert.equal(await status.getAttribute('data-save-mode'),'restored');
 assert.equal(await status.getAttribute('data-written-bytes'),'0');
 await change(4,'復元して変更','full');
 await page.reload();await q('#project-draft-open').click();
 await q('#project-draft-dialog').getByRole('button',{name:'この作業を復元'}).first().waitFor();
 assert.equal(await q('#project-draft-dialog').getByRole('button',{name:'この作業を復元'}).count(),1);
 await q('#project-draft-dialog').getByRole('button',{name:'この作業を復元'}).click();
 await q('#project-draft-dialog').waitFor({state:'hidden'});
 assert.equal(await row(4).textContent(),'復元して変更');
 await openSpeed();await speed.locator('[data-forget]').click();
 assert.equal(await page.evaluate(()=>localStorage.getItem('forma.interaction.medians.v1')),null);
 await page.keyboard.press('Escape');
 const download=page.waitForEvent('download');await q('#save').click();
 const doc=(await decodeProjectDocument(await fs.readFile(await(await download).path(),'utf8'))).document;
 assert.equal(doc.features.length,100);assert.ok(!('draftChanges' in doc));
 assert.deepEqual(doc.features.map(f=>[f.id,f.x,f.y,f.depth]),features.map(f=>[f.id,f.x,f.y,f.depth]));
 assert.deepEqual(errors,[]);
 console.log('PASS',JSON.stringify({release,full,delta,reuse,features:doc.features.length}));
}catch(error){
 console.error(errors,await page.evaluate(()=>({status:document.querySelector('#project-draft-status')?.outerHTML,
  toast:document.querySelector('#toast')?.textContent,dialogs:[...document.querySelectorAll('dialog[open]')].map(d=>d.id)})));
 if(output){await fs.mkdir(output,{recursive:true});await page.screenshot({path:path.join(output,'failure.png')});}
 throw error;
}finally{await browser.close();server.closeAllConnections();server.close();}
