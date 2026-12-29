import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import {chromium} from 'playwright';
import {unzipSync} from 'three/addons/libs/fflate.module.js';
import {defaults} from '../src/geometry.js';

// Exercise the built release with a real path prefix, storage, workers,
// native file input and download. The same tests can target Pages.
const root=path.resolve('dist'),prefix='/mente/forma-cad/';
const server=http.createServer(async(req,res)=>{
 try{
  const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(!name.startsWith(prefix))throw Error();
  const file=path.resolve(root,name.slice(prefix.length)||'index.html');
  if(!file.startsWith(root+path.sep))throw Error();
  const data=await fs.readFile(file);
  res.writeHead(200,{'Content-Type':({'.js':'application/javascript','.html':'text/html;charset=utf-8','.css':'text/css','.json':'application/json','.wasm':'application/wasm'})[path.extname(file)]||'application/octet-stream'});
  res.end(data);
 }catch{res.writeHead(404);res.end();}
});
const remote=process.env.FORMA_TEST_URL;
if(!remote)await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url=remote||'http://127.0.0.1:'+server.address().port+prefix;
const errors=[];
let browser;
const source={...defaults,id:'source',kind:'extrusion',name:'試験用角柱',profile:'rect',width:50,height:50,depth:80};
async function load(p,features=[source]){
 await p.locator('#file').setInputFiles({name:'測定用.forma.json',mimeType:'application/json',
  buffer:Buffer.from(JSON.stringify({format:'forma-cad',version:1,features}))});
 await confirmLoad(p);
}
async function confirmLoad(p){
 await p.evaluate(()=>{
  window.designOpened=false;
  addEventListener('forma-design-replaced',()=>{window.designOpened=true;},{once:true});
 });
 await p.click('#project-preview-open');
 await p.waitForFunction(()=>window.designOpened);
 await p.waitForFunction(()=>!document.getElementById('project-load-preview').open&&Number(document.getElementById('body-count').textContent)>0);
}
async function desk(p,key){
 const d=p.locator('#design-desk');
 if(!await d.isVisible())await p.click('#design-desk-open');
 if(key)await d.locator('[data-key="'+key+'"]').click();
 return d;
}
async function close(p){
 await p.locator('#design-desk .dd-header button').click();
}
async function command(p,name,values={},background=false){
 await p.click('#advanced-tools');await p.selectOption('#cad-command',name);
 for(const [id,value] of Object.entries(values)){
  const pick=p.locator('#cad-'+id);
  if(await pick.evaluate(e=>e.matches('select')))await pick.selectOption(value);
  else await pick.fill(value);
 }
 await p.click(background?'#cad-background':'#cad-apply');
 await p.locator('#tools-dialog').waitFor({state:'hidden'});
}
async function scenario(name,fn,size=[1366,768]){
 if(process.argv.length>2&&!process.argv.includes(name))return;
 const context=await browser.newContext({viewport:{width:size[0],height:size[1]},acceptDownloads:true});
 context.setDefaultTimeout(20000);
 context.on('page',p=>{
  p.on('pageerror',e=>errors.push([name,e.message]));
  p.on('dialog',d=>d.accept(d.defaultValue()));
 });
 const p=await context.newPage();
 const t=Date.now();
 try{
  await p.goto(url,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>document.querySelector('#design-desk-open')&&document.querySelector('#file')?.onchange);
  await fn(p);
  assert.equal(errors.length,0,JSON.stringify(errors));
  console.log('PASS',name,Date.now()-t,'ms');
 }catch(error){
  for(const open of context.pages())console.error(name,open.url(),await open.evaluate(()=>[...document.querySelectorAll('#design-practice,dialog[open],#toast')].map(el=>[el.id,el.innerText.slice(-350)])).catch(()=>null));
  throw error;
 }finally{await context.close();}
}
try{
 browser=await chromium.launch({channel:process.env.FORMA_BROWSER||'msedge',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 await scenario('layout',async p=>{
  await load(p);
  const canvas=await p.locator('#canvas-host canvas').first().boundingBox();
  assert(canvas.width>=900&&canvas.height>=480,JSON.stringify(canvas));
  await p.mouse.click(canvas.x+canvas.width/2,canvas.y+canvas.height/2);
  await p.waitForFunction(()=>document.querySelector('#top-menu-solid-bar')?.dataset.recommend==='face'&&
   document.querySelector('#cut-tool').getBoundingClientRect().left<document.querySelector('#thin-tool').getBoundingClientRect().left);
  const ids=()=>p.locator('#top-menu-solid-bar button[id]').evaluateAll(els=>els.map(e=>e.id).sort());
  const all=await ids();assert(all.length>25);
  await p.keyboard.press('Escape');
  const d=await desk(p,'settings');
  await d.getByLabel('選択や使用頻度に合わせて並べる').uncheck();
  await close(p);
  await p.waitForFunction(()=>document.querySelector('#top-menu-solid-bar').dataset.recommend==='manual');
  assert.deepEqual(await ids(),all);
  await p.setViewportSize({width:1280,height:720});
  await p.click('#direct-coil-joint');
  await p.locator('#cad-background').waitFor();
  const bottom=await p.locator('#cad-background').evaluate(e=>e.getBoundingClientRect().bottom);
  assert(bottom<=720&&bottom>0,String(bottom));
  const check=await p.locator('#cad-apply').boundingBox();assert(check&&check.y+check.height<=720);
  await p.reload();
  await p.waitForSelector('#top-menu-solid-bar[data-recommend=manual]');
 });
 await scenario('versions',async p=>{
  await load(p);
  const d=await desk(p,'history');
  await d.getByLabel('版のコメント').fill('初期');
  await d.getByText('現在の版を保存',{exact:true}).click();
  await d.getByText('初期',{exact:true}).waitFor();
  await p.waitForFunction(()=>document.querySelector('#design-desk .dd-revision img')?.naturalWidth===192);
  await close(p);
  await command(p,'sphere',{x:'95'});
  await desk(p,'history');
  await d.getByText('現在と比較',{exact:true}).click();
  await p.locator('#forma-chat-preview [data-accept]').click();
  await d.getByText('開いて分岐',{exact:true}).first().click();
  await confirmLoad(p);
  assert.equal(await p.locator('#body-count').innerText(),'1');
  assert(await p.locator('#undo').isDisabled(),'loading another design starts a fresh undo stack');
  await desk(p,'history');
  await d.getByText('現在の版を保存',{exact:true}).click();
  await d.getByText(/R02 ← R01/).waitFor();
  await p.reload();
  await desk(p,'history');
  await d.getByText(/R02 ← R01/).waitFor();
 });
 await scenario('package',async p=>{
  await load(p);
  const d=await desk(p,'package');
  await d.getByLabel('一括出力のコメント').fill('初回試作');
  const pending=p.waitForEvent('download',{timeout:60000});
  await d.getByText('版を保存してZIPを作成').click();
  const download=await pending;
  const name=download.suggestedFilename();
  assert.match(name,/測定用_R01\.zip$/);
  const files=unzipSync(new Uint8Array(await fs.readFile(await download.path())));
  await download.delete();
  const keys=Object.keys(files),decode=data=>new TextDecoder().decode(data);
  assert.equal(keys.length,6);
  const base=name.slice(0,-4);
  for(const filename of keys)assert(filename.startsWith(base));
  const manifest=JSON.parse(decode(files[base+'-manifest.json']));
  const project=JSON.parse(decode(files[base+'.forma.json']));
  assert.equal(manifest.id,project.designRevision.id);
  assert.equal(manifest.revision,'R01');assert.equal(manifest.comment,'初回試作');
  assert.deepEqual(manifest.targets,['source']);assert.equal(project.features[0].width,50);
  for(const entry of manifest.files)assert.equal(files[entry.file].length,entry.bytes);
  const stl=Buffer.from(files[base+'.stl']);
  assert(stl.length>84);assert.equal(stl.length,84+50*stl.readUInt32LE(80));
  const model=unzipSync(files[base+'.3mf']);
  assert.match(decode(model['3D/3dmodel.model']),/<(?:\w+:)?triangle\b/);
  const svg=decode(files[base+'-三面図.svg']);
  assert.match(svg,/<svg/);assert.doesNotMatch(svg,/NaN|undefined|Infinity/);
  assert.match(decode(files[base+'-部品表.csv']),/試験用角柱/);
  await close(p);
  const open=p.locator('#design-desk-open');
  assert.equal(await open.getAttribute('data-stale'),null);
  await command(p,'sphere',{x:'95'});
  await p.waitForSelector('#design-desk-open[data-stale]');
  await open.click();
  await d.getByText(/印刷前に再出力/).waitFor();
 });
 await scenario('jobs',async p=>{
  await load(p);
  await command(p,'sphere',{x:'95'},true);
  const d=await desk(p,'jobs');
  await d.getByText('比較して適用').click();
  assert.equal(await p.locator('#body-count').innerText(),'1');
  await p.click('#forma-chat-preview [data-accept]');
  await d.getByText(/を適用しました/).waitFor();
  assert.equal(await p.locator('#body-count').innerText(),'2');
  await close(p);await p.click('#undo');
  await p.waitForFunction(()=>document.querySelector('#body-count').innerText==='1');
  await command(p,'split',{plane:'XY',offset:'25'},true);
  await command(p,'sphere',{x:'100'});
  await desk(p,'jobs');
  await d.getByText('比較して適用').waitFor();
  await close(p);
  await command(p,'move',{target:'source',x:'15'});
  await desk(p,'jobs');
  await d.getByText('再計算が必要',{exact:true}).waitFor();
  assert.equal(await d.getByText('比較して適用').count(),0);
  await d.getByText('破棄',{exact:true}).click();
  await d.getByText(/待機中の計算はありません/).waitFor();
 });
 await scenario('learning',async p=>{
  await load(p);
  const d=await desk(p,'learning');
  await d.locator('select').selectOption('coilJoint');
  await d.getByLabel('印刷した寸法 (mm)').fill('0.4');
  await d.getByRole('button',{name:'きつい',exact:true}).click();
  await close(p);
  await p.click('#direct-coil-joint');
  const tip=p.locator('#tools-dialog [data-fit-tip] button');
  await tip.waitFor();
  assert.match(await tip.innerText(),/0\.45/);
  await tip.click();assert.equal(Number(await p.locator('#cad-jointGap').inputValue()),0.45);
 });
 await scenario('reuse',async p=>{
  await load(p);await p.click('#direct-fillet');
  for(const value of ['2.25','3.5','2.25']){
   await p.fill('#cad-radius',value);
   await p.waitForFunction(()=>document.querySelector('#canvas-host').dataset.machiningPreviewPhase==='precise');
  }
  assert.equal(await p.locator('#canvas-host').getAttribute('data-preview-reuse'),'true');
  await p.click('#cad-apply');
  await p.locator('#tools-dialog').waitFor({state:'hidden'});
  assert.equal(await p.locator('#canvas-host').getAttribute('data-machining-cache-applied'),'true');
 });
 await scenario('rescue',async p=>{
  await load(p);
  await p.click('#direct-fillet');await p.fill('#cad-radius','80');
  const inspection=p.locator('#tools-dialog .design-rescue');
  await inspection.getByText('一時停止',{exact:true}).click();
  await inspection.getByText('続きから探す',{exact:true}).waitFor({timeout:30000});
  assert.match(await inspection.innerText(),/未確認です/);
  assert.equal(await p.locator('#cad-radius').inputValue(),'80');
  await inspection.getByText('続きから探す',{exact:true}).click();
  const accept=p.getByText('この値でプレビュー',{exact:true});
  await accept.waitFor({timeout:45000});
  assert.equal(await p.locator('#cad-radius').inputValue(),'80');
  await accept.click();
  const radius=Number(await p.locator('#cad-radius').inputValue());
  assert(radius>20&&radius<=25,String(radius));
  await p.click('#cad-apply');
  await p.locator('#tools-dialog').waitFor({state:'hidden'});
  assert(await p.locator('#undo').isEnabled());
 });
 await scenario('assembly',async p=>{
  await load(p,[{...source,depth:30},{...source,id:'obstacle',name:'上の板',width:60,height:60,depth:12,z:40}]);
  const d=await desk(p,'assembly');
  await d.locator('select').first().selectOption('source');
  await d.locator('select').last().selectOption('+Z');
  await d.getByText('干渉と経路を検査',{exact:true}).click();
  await d.getByText(/検査を終了しました/).waitFor({timeout:50000});
  const text=await d.innerText();
  assert.match(text,/現在位置の干渉\s*0 組/);assert.match(text,/干渉あり\s*10[.\d]*\s*mm/);
  assert.match(text,/位置で干渉なし/);assert.match(text,/接触・干渉あり/);
 });
 await scenario('practice',async p=>{
  await load(p);
  const d=await desk(p,'practice');
  for(const [index,kind] of ['extrusion','hole','fillet'].entries()){
   const pending=p.context().waitForEvent('page');
   await d.getByRole('button',{name:/別タブで練習/}).nth(index).click();
   const tab=await pending;await tab.waitForURL(u=>u.searchParams.get('practice')===kind);
   const press=async selector=>tab.locator(selector+'[data-practice-focus]').click();
   const aim=async()=>{
    const mark=tab.locator('.design-aim');
    await mark.waitFor();const rect=await mark.boundingBox();
    const x=rect.x+rect.width/2,y=rect.y+rect.height/2;
    await tab.mouse.move(x,y);await tab.mouse.click(x,y);
   };
   if(kind==='extrusion'){
    await aim();await tab.click('#solid-tool');
    await tab.locator('#viewport-depth[data-practice-focus]').fill('6');
    await press('#extrude-distance button[type=submit]');
   }else if(kind==='hole'){
    await press('#cut-tool');await aim();
    await tab.locator('#hole-diameter[data-practice-focus]').fill('8');
    await press('#hole-apply');
   }else{
    await press('#direct-fillet');
    await tab.locator('#cad-radius').fill('2');await press('#cad-apply');
   }
   await press('#undo');await press('#redo');
   await tab.waitForSelector('#design-practice[data-step="完了"]');
   await tab.close();
   assert.equal(await p.locator('#body-count').innerText(),'1');
   assert(await p.locator('#undo').isDisabled());
   assert(await d.isVisible());
  }
 });
}finally{await browser?.close();if(server.listening)server.close();}
