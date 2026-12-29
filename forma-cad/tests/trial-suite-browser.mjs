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
 await confirmLoad(p,features.some(f=>f.kind!=='sketch'));
}
async function confirmLoad(p,hasBodies=true){
 await p.evaluate(()=>{
  window.designOpened=false;
  addEventListener('forma-design-replaced',()=>{window.designOpened=true;},{once:true});
 });
 await p.click('#project-preview-open');
 await p.waitForFunction(()=>window.designOpened);
 await p.waitForFunction(required=>!document.getElementById('project-load-preview').open&&(!required||Number(document.getElementById('body-count').textContent)>0),hasBodies);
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
 context.setDefaultTimeout(30000);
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
  if(process.env.SHOT_DIR)await p.screenshot({path:path.join(process.env.SHOT_DIR,"trial-error-"+name+".png")}).catch(()=>{});
  for(const open of context.pages())console.error(name,open.url(),await open.evaluate(()=>[...document.querySelectorAll('#design-practice,dialog[open],#toast')].map(el=>[el.id,el.innerText.slice(-350)])).catch(()=>null));
  throw error;
 }finally{await context.close();}
}
try{
 browser=await chromium.launch({channel:process.env.FORMA_BROWSER||'msedge',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const two=(n=32)=>[{...source,width:46,height:38,depth:n,name:'本体'},{...source,id:'lid',name:'ふた',width:46,height:38,depth:6,z:32.25}];
const press=(d,s)=>d.getByText(s,{exact:true}).click();
async function shot(p,n){
 if(process.env.SHOT_DIR)await p.screenshot({path:path.join(process.env.SHOT_DIR,'trial-'+n+'.png')});
}
async function retrieve(p,action){
 const waiting=p.waitForEvent('download',{timeout:55000});
 await action();const download=await waiting;
 try{return {file:download.suggestedFilename(),data:new Uint8Array(await fs.readFile(await download.path()))};}
 finally{await download.delete();}
}
async function verifyOutput(p,d,expected){
 const {data,file}=await retrieve(p,()=>d.locator('[data-trial-export]').click());
 assert(file.endsWith('.zip'));
 const zip=unzipSync(data),keys=Object.keys(zip);
 assert.equal(keys.filter(f=>f.endsWith('.stl')).length,expected);
 const out=JSON.parse(new TextDecoder().decode(zip[keys.find(f=>f.endsWith('.json'))]));
 assert.equal(out.parts.length,expected);
 for(const pt of out.plates){
  const model=unzipSync(zip[pt.file]);assert(model['3D/3dmodel.model'].length>120);
 }
 assert(out.plates.length);return out;
}
await scenario('exchange',async p=>{
 await load(p,two(30));
 const d=await desk(p,'history');
 await press(d,'現在の版を保存');
 await d.locator('.dd-revision').waitFor();await close(p);
 await load(p,two());
 await desk(p,'history');
 await press(d,'差分・交換');
 await d.getByText(/交換する部品　1 \/ 2 点/).waitFor();
 await shot(p,'exchange');
 await press(d,'旧部品と検査');
 await d.getByText('指定範囲内',{exact:true}).waitFor();
 assert.match(await d.innerText(),/0\.25/);
 await shot(p,'fit');
 const out=await verifyOutput(p,d,1);
 assert.deepEqual(out.parts.map(p=>p.id),['source']);
 await press(d,'全解除');assert(await d.locator('[data-trial-export]').isDisabled());
 await press(d,'変更分を選択');assert(await d.locator('[data-trial-export]').isEnabled());
 await close(p);assert.equal(await p.locator('#body-count').innerText(),'2');
});
await scenario('poses',async p=>{
 await load(p,two());
 await p.click('#trial-pose-open');
 const d=p.locator('#design-desk');
 await d.getByText(/使用範囲/).waitFor();
 await shot(p,'poses');await press(d,'組立状態');
 await d.getByText(/薄い部品は印刷対象外/).waitFor();
 await d.getByLabel('上向き').selectOption('x+');
 await d.getByText(/使用範囲/).waitFor();
 await verifyOutput(p,d,2);await close(p);
 assert.equal(await p.locator('#body-count').innerText(),'2');
 assert(await p.locator('#undo').isDisabled());
});
await scenario('sample',async p=>{
 await load(p,two());const d=await desk(p,'sample');
 await d.locator('.dd-orbit canvas').waitFor();
 await press(d,'選択部品の境目に合わせる');
 await press(d,'箱で切り出す');await d.getByText(/2 点を切り出しました/).waitFor();
 await shot(p,'sample');
 await press(d,'印刷配置で見る');
 const out=await verifyOutput(p,d,2);assert.equal(out.range.center[2],32.125);
 await d.getByLabel('幅',{exact:true}).fill('3');
 assert(await d.locator('[data-trial-export]').isDisabled());
 await close(p);assert.equal(await p.locator('#body-count').innerText(),'2');
});

await scenario('limits',async p=>{
 await load(p,two());
 const d=await desk(p,'limits');
 await press(d,'監視する寸法を追加');
 await d.getByLabel('監視項目').selectOption('gap');
 await d.getByLabel('メモ').fill('蓋の遊び');
 await d.getByLabel('最小 mm').fill('0.2');await d.getByLabel('最大 mm').fill('0.3');
 await desk(p,'guide');await d.locator('.dd-guide-preview canvas').waitFor();
 await p.keyboard.press('Alt+ArrowLeft');
 assert.equal(await d.getByLabel('メモ').inputValue(),'蓋の遊び');
 assert.equal(await d.getByLabel('最小 mm').inputValue(),'0.2');
 await press(d,'監視を開始');await d.getByText('範囲内',{exact:true}).waitFor();
 await desk(p,'history');await press(d,'現在の版を保存');
 await d.locator('.dd-revision').waitFor();
 const saved=await retrieve(p,()=>press(d,'ファイル保存'));
 const project=JSON.parse(new TextDecoder().decode(saved.data));assert.equal(project.designLimits[0].min,.2);
 await close(p);
 await p.click('#advanced-tools');await p.selectOption('#cad-command','move');
 await p.selectOption('#cad-target','lid');await p.fill('#cad-z','3');await p.click('#cad-apply');
 const guard=p.locator('#production-precheck');
 await guard.waitFor();assert.match(await guard.innerText(),/蓋の遊び\s+0\.25 mm\s+3\.25 mm/);
 await press(guard,'戻って修正');await p.locator('#cad-apply:enabled').waitFor();
 assert.equal(await p.locator('#design-desk-open[data-limits]').count(),0);
 await p.click('#cad-apply');await press(guard,'確認して変更');
 await p.locator('#tools-dialog').waitFor({state:'hidden'});
 await p.waitForSelector('#design-desk-open[data-limits="1"]');
 await p.click('#design-desk-open');await d.getByText('上限超過',{exact:true}).waitFor();
 await shot(p,'dimension');await close(p);await p.click('#undo');
 await p.waitForFunction(()=>!document.querySelector('#design-desk-open[data-limits]'));
 await desk(p,'limits');await d.getByText('範囲内',{exact:true}).waitFor();
 await close(p);await load(p);await desk(p,'limits');
 assert.doesNotMatch(await d.innerText(),/蓋の遊び/);
 await desk(p,'history');await press(d,'開いて分岐');await confirmLoad(p);
 await desk(p,'limits');await d.getByText('蓋の遊び',{exact:true}).waitFor();
 await d.getByText('範囲内',{exact:true}).waitFor();
 await press(d,'監視する寸法を追加');await d.locator('.dd-orbit canvas').click();
 await press(d,'今の寸法を取得');await d.getByText(/現在の値は/).waitFor();
 await press(d,'監視を開始');await d.getByText('範囲内',{exact:true}).nth(1).waitFor();
});
await scenario('timings',async p=>{
 await load(p);
 await command(p,'move',{target:'source',x:'15'});
 await p.locator('[data-history-feature][data-cost] small[data-duration]').last().waitFor({state:'attached'});
 const d=await desk(p,'jobs');
 await d.getByText(/加工にかかった時間/).waitFor();await shot(p,'times');
 await desk(p,'history');await press(d,'現在の版を保存');
 const download=await retrieve(p,()=>press(d,'ファイル保存'));
 const saved=JSON.parse(new TextDecoder().decode(download.data));
 assert(saved.featureTimes.some(t=>t.type==='move'&&t.ms>=0&&t.wait>=0));
 await close(p);await load(p);await desk(p,'jobs');
 assert.doesNotMatch(await d.innerText(),/加工にかかった時間/);
 await desk(p,'history');await press(d,'開いて分岐');await confirmLoad(p);
 await desk(p,'jobs');await d.getByText(/加工にかかった時間/).waitFor();
});
await scenario('conditions',async p=>{
 await load(p);const d=await desk(p,'learning');
 await d.getByLabel('加工',{exact:true}).selectOption('ballJoint');
 await press(d,'球径・軸径・壁厚・印刷方向');
 await d.getByLabel('球径 mm').fill('12');await d.getByLabel('軸径 mm').fill('5');await d.getByLabel('壁厚 mm').fill('2');
 await d.getByLabel('縦向き',{exact:true}).check();
 await d.getByLabel('印刷した寸法 (mm)').fill('0.25');
 await press(d,'きつい');
 await d.getByText(/次回の候補　0.3 mm/).waitFor();
 await d.getByLabel('横向き',{exact:true}).check();
 await d.getByText(/近い条件の記録がありません/).waitFor();
 await d.getByLabel('印刷した寸法 (mm)').fill('0.18');
 await press(d,'ちょうどいい');await d.getByText(/次回の候補　0.18 mm/).waitFor();
 await d.getByLabel('縦向き',{exact:true}).check();await d.getByText(/次回の候補　0.3 mm/).waitFor();
 await shot(p,'conditions');
 await d.getByLabel('球径 mm').fill('7');await d.getByText(/近い条件の記録がありません/).waitFor();
});
await scenario('backup',async p=>{
 await load(p,two());
 await p.evaluate(()=>{localStorage.setItem('forma-command-toolbar-v1',JSON.stringify({favorites:['direct-thread']}));localStorage.setItem('forma.top-menu.size','110');});
 const d=await desk(p,'history');
 await d.getByLabel('版のコメント').fill('保存テスト 1');
 await press(d,'現在の版を保存');await d.locator('.dd-revision').waitFor();
 await d.getByLabel('版のコメント').fill('保存テスト 2');await press(d,'現在の版を保存');
 await d.getByText(/R02 ← R01/).waitFor();
 await desk(p,'learning');await press(d,'ちょうどいい');
 await desk(p,'backup');
 const data=await retrieve(p,()=>press(d,'バックアップを保存'));
 assert.equal(Object.keys(unzipSync(data.data)).length,4);
 const other=await browser.newPage({viewport:{width:1280,height:760}});
 other.setDefaultTimeout(20000);other.on('dialog',d=>d.accept(d.defaultValue()));
 try{
  other.on('pageerror',e=>errors.push(['backup-import',e.message]));
  await other.goto(url);await other.waitForSelector('#design-desk-open');
  const target=await desk(other,'backup');
  const upload=()=>target.locator('input[type=file]').setInputFiles({name:data.file,mimeType:'application/zip',buffer:Buffer.from(data.data)});
  await upload();
  await target.getByText(/追加 2 版/).waitFor();
  await shot(other,'restore');
  await press(target,'選択した内容を復元');await target.getByText(/版を 2 件追加/).waitFor();
  assert.equal(await other.inputValue('#command-size'),'110');
  assert.match(await other.evaluate(()=>localStorage.getItem('forma-command-toolbar-v1')),/direct-thread/);
  assert.equal(await other.evaluate(()=>JSON.parse(localStorage.getItem('forma.design-print-ratings.v1')).length),1);
  await press(target,'続けてバックアップ');await upload();await target.getByText(/同じ版 2 件は除外/).waitFor();
  await desk(other,'history');await target.getByText(/R02 ← R01/).waitFor();
  assert.equal(await target.locator('.dd-revision').count(),2);
  await target.getByText('開いて分岐',{exact:true}).first().click();
  await confirmLoad(other);assert.equal(await other.locator('#body-count').innerText(),'2');
 }catch(e){console.error(await other.locator('#design-desk').innerText().catch(()=>''));throw e;}
 finally{await other.close();}
});
await scenario('guide',async p=>{
 const example=[{...source,id:'base',name:'台座',width:85,height:62,depth:9},
  {...source,id:'pin',name:'シャフト',profile:'circle',diameter:13,depth:28,z:9},
  {...source,id:'top',name:'上板',width:66,height:41,depth:7,z:37},
  {...source,id:'knob',name:'つまみ',profile:'circle',diameter:24,depth:11,z:44}];
 await load(p,example);const d=await desk(p,'guide');
 await d.locator('.dd-guide-preview canvas').waitFor();
 await shot(p,'guide');await d.getByText('編集',{exact:true}).first().click();
 await d.getByLabel('Part name').fill('Foot plate');
 const png=await retrieve(p,()=>press(d,'このページをPNG保存'));
 assert.equal(png.data[0],137);assert.equal(Buffer.from(png.data).readUInt32BE(16),1680);
 if(process.env.SHOT_DIR)await fs.writeFile(path.join(process.env.SHOT_DIR,'trial-page1.png'),png.data);
 await d.getByLabel('説明書のページ').selectOption('1');
 await d.getByLabel('挿入').selectOption('+X');
 await d.getByLabel('04 を前へ').click();
 const zip=await retrieve(p,()=>press(d,'全ページをZIP保存'));
 const info=Object.entries(unzipSync(zip.data));assert.equal(info.length,2);
 for(const [key,data]of info){assert(key.endsWith('.png'));assert(data.length>10000);}
 if(process.env.SHOT_DIR)await fs.writeFile(path.join(process.env.SHOT_DIR,'trial-page2.png'),info[1][1]);
});
await scenario('workflows',async p=>{
 await load(p,two());
 const d=await desk(p,'exchange');
 const compare=async()=>{
  await d.locator('input[type=file]').setInputFiles({name:'before.forma.json',mimeType:'application/json',
   buffer:Buffer.from(JSON.stringify({format:'forma-cad',version:1,features:two(27)}))});
  await d.getByText(/交換する部品　1 \/ 2 点/).waitFor();
 };
 await compare();
 await d.getByLabel('差分の表示').selectOption('removed');
 await d.getByText('該当する形状はありません。',{exact:true}).waitFor();
 await d.getByLabel('差分の表示').selectOption('delta');
 await d.getByLabel('基準の濃さ').fill('100');
 await press(d,'選択分を印刷配置で見る');
 await d.getByText('対象部品　1 / 2 点',{exact:true}).waitFor();
 await press(d,'組立状態');await press(d,'印刷配置');
 await desk(p,'exchange');await compare();await press(d,'選択分からテスト片');
 await d.getByText('対象部品　1 / 2 点',{exact:true}).waitFor();
 await d.locator('.dd-orbit canvas').click();
 await press(d,'箱で切り出す');
 await d.getByText(/1 点を切り出しました/).waitFor();
 await d.getByLabel('形式').selectOption('stl');
 const {file,data}=await retrieve(p,()=>press(d,'テスト片を出力'));
 assert(file.endsWith('.stl'));assert.equal(data.length,84+50*Buffer.from(data).readUInt32LE(80));
});
await scenario('layout',async p=>{
 await load(p,two());
 const d=await desk(p,'history');
 const keys=await d.locator('.dd-nav [data-key]').evaluateAll(rows=>rows.map(r=>r.dataset.key));
 assert(keys.includes('guide'));assert(keys.includes('backup'));
 const issues=[];
 for(const [width,height] of [[1366,768],[1120,720],[900,680],[640,750]]){
  await p.setViewportSize({width,height});
  for(const key of keys){
   await desk(p,key);
   await d.locator('.dd-view h3').waitFor();
   if(['poses','sample'].includes(key))await d.locator('.dd-orbit canvas').waitFor();
   if(key==='guide')await d.locator('.dd-guide-preview canvas').waitFor();
   if(width===640&&['guide','poses','limits','backup'].includes(key))await shot(p,'640-'+key);
   const v=await d.evaluate(el=>{
    const rect=el.getBoundingClientRect(),nav=el.querySelector('.dd-nav').getBoundingClientRect();
    const sel=el.querySelector('[aria-current=true]').getBoundingClientRect(),pane=el.querySelector('.dd-view');
    return [rect.left>=0&&rect.right<=innerWidth+.5&&rect.top>=0&&rect.bottom<=innerHeight+.5,
     sel.right<=nav.right+1&&sel.left>=nav.left-1,pane.scrollWidth-pane.clientWidth];
   });
   if(!v[0]||!v[1]||v[2]>2)issues.push([width,key,...v]);
  }
 }
 assert.deepEqual(issues,[]);
 console.log('Checked '+keys.length+' tools at four window sizes');
});
await scenario('primitive',async p=>{
 await load(p,[{...defaults,kind:'sketch',name:'長方形',id:'rect'}]);
 await p.locator('[data-view=top]').first().click();
 await p.click('#solid-tool');
 const canvas=await p.locator('#canvas-host canvas').first().boundingBox();
 await p.mouse.click(canvas.x+canvas.width/2,canvas.y+canvas.height/2);
 await p.locator('#viewport-depth').fill('12');
 await p.click('#extrude-distance button[type=submit]');
 await p.waitForFunction(()=>document.getElementById('body-count').textContent==='1');
 const count=await p.locator('[data-history-feature][data-cost]').count();
 assert(count>0,'押し出しの時間が表示されていません');
 const d=await desk(p,'jobs');
 await d.getByText(/加工にかかった時間/).waitFor();await shot(p,'extrusion');
});
let layoutKernel;
async function placedPair(){
 if(!layoutKernel){
  const oc=await import('../node_modules/replicad-opencascadejs/dist/replicad_single.js');
  const R=await import('replicad');const {runOperation}=await import('../src/kernel.js');
  R.setOC(await oc.default({wasmBinary:await fs.readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
  layoutKernel=runOperation;
 }
 const input=two(),spec={type:'printLayout',id:'plate',targets:input.map(p=>p.id),margin:2,gap:3,allowRotation:true};
 const f={kind:'cadop',id:'plate',name:'印刷配置',spec,...layoutKernel(input,spec)};
 return {input,f};
}
await scenario('savedLayout',async p=>{
 const {input,f}=await placedPair();
 await load(p,[...input,f]);
 const d=await desk(p,'poses');await d.getByText(/末尾の印刷配置/).waitFor();
 await press(d,'組立状態');await d.getByText(/薄い部品は印刷対象外/).waitFor();
 await press(d,'印刷配置');const out=await verifyOutput(p,d,2);assert.equal(out.plates.length,1);
 await desk(p,'exchange');
 await d.locator('input[type=file]').setInputFiles({name:'previous.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({format:'forma-cad',version:1,features:input}))});
 await d.getByText(/交換する部品　0 \/ 2 点/).waitFor();
 await close(p);assert.equal(await p.locator('#body-count').innerText(),'2');
 await desk(p,'sample');
 await d.getByText('部品を選ぶ',{exact:true}).click();
 await d.locator('.dd-select-parts input').last().uncheck();
 await d.getByText(/対象部品　1 \/ 2 点/).waitFor();
 await d.getByLabel('はめ合いをまとめて試す').check();
 await d.getByLabel('調整する部品').selectOption('lid');
 assert.equal(await d.locator('.dd-select-parts input:checked').count(),2);
 await d.getByRole('combobox',{name:'基準',exact:true}).selectOption('face');
 await press(d,'上');await d.locator('.dd-orbit canvas').click();
 await press(d,'箱で切り出す');
 await d.getByLabel('最適な候補').selectOption('E');
 await press(d,'形を比較して設計に反映');await p.click('#forma-chat-preview [data-accept]');
 await d.waitFor({state:'hidden'});
 const {data}=await retrieve(p,()=>p.click('#save'));
 const model=JSON.parse(new TextDecoder().decode(data));
 assert.equal(model.features.at(-1).spec.type,'printLayout');
 assert.equal(model.features.at(-2).spec.trialFit.code,'E');
 assert.equal(model.features.at(-2).spec.target,'lid');
 await p.click('#undo');
 assert.equal(await p.locator('#body-count').innerText(),'2');
});
await scenario('colorOnly',async p=>{
 const before=two(),after=two();
 after[0].bodyColors={source:'#ff003c'};
 await load(p,after);
 const d=await desk(p,'exchange');
 await d.locator('input[type=file]').setInputFiles({name:'old.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({format:'forma-cad',version:1,features:before}))});
 await d.getByText(/交換する部品　1 \/ 2 点/).waitFor();
 await d.locator('.dd-scroll').getByText('色の変更',{exact:true}).waitFor();
 const out=await verifyOutput(p,d,1);
 assert.deepEqual(out.parts.map(({id})=>id),['source']);assert.equal(out.changes[0].state,'appearance');
});


await scenario('inventory',async p=>{
 await load(p,two(30));
 const d=await desk(p,'history');
 await press(d,'現在の版を保存');await d.locator('.dd-revision').waitFor();
 await close(p);await command(p,'move',{target:'lid',z:'1'});
 await desk(p,'history');await press(d,'現在の版を保存');await d.locator('.dd-revision').nth(1).waitFor();
 await close(p);await load(p,two());
 await desk(p,'exchange');
 const inventory=d.locator('.dd-inventory');await inventory.locator('summary').click();
 const selects=inventory.locator('select');
 await selects.first().selectOption({index:2});
 await selects.nth(1).selectOption({index:1});
 await press(inventory,'記録を保存');
 await d.getByText(/2 点の印刷済みの版を記録/).waitFor();
 await shot(p,'inventory');
 await press(inventory,'印刷済みの組み合わせと比較');
 await d.getByText(/交換する部品　2 \/ 2 点/).waitFor();
 await d.locator('.dd-view tbody input[type=checkbox]').nth(1).uncheck();
 await press(d,'旧部品と検査');
 await d.getByText('広い',{exact:true}).waitFor();
 assert.match(await d.innerText(),/1\.25/);
 await press(d,'新旧部品からテスト片');await d.getByText(/新旧の組み合わせ　現行/).waitFor();
 await press(d,'箱で切り出す');await d.getByText(/2 点を切り出し/).waitFor();
 const output=await verifyOutput(p,d,2);
 assert.equal(output.comparison.printed.length,2);
 assert.equal(output.retained[0],'lid');
 assert(output.parts.some(p=>p.name.includes('R02')));
 await press(d,'← 戻る');await d.getByText('広い',{exact:true}).waitFor();
 await press(d,'進む →');await d.getByText(/2 点を切り出し/).waitFor();
 await press(d,'← 戻る');await press(d,'新旧の面を色分け');
 await press(d,'上');await d.locator('.dd-orbit canvas').click();
 await press(d,'下');await d.locator('.dd-orbit canvas').click();
 await press(d,'すき間を測る');await d.getByText(/最短距離　1\.25 mm/).waitFor();
 await close(p);
 await desk(p,'history');await press(d,'現在の版を保存');
 await d.getByText(/を保存しました。通常のファイル保存/).waitFor();
 const {data}=await retrieve(p,()=>d.getByText('ファイル保存',{exact:true}).first().click());
 const project=JSON.parse(new TextDecoder().decode(data));
 assert.deepEqual(project.production.printed.map(r=>r.number),[1,2]);
 await close(p);
 await p.locator('#file').setInputFiles({name:'履歴.forma.json',mimeType:'application/json',buffer:Buffer.from(data)});
 await confirmLoad(p);await desk(p,'exchange');
 await inventory.locator('summary').click();
 await press(inventory,'印刷済みの組み合わせと比較');
 await d.getByText(/交換する部品　2 \/ 2 点/).waitFor();
});
await scenario('series',async p=>{
 await load(p,[{...source,depth:16,width:30,height:30}]);const d=await desk(p,'sample');
 await d.getByLabel('はめ合いをまとめて試す').check();
 await d.getByRole('combobox',{name:'基準',exact:true}).selectOption('face');
 await press(d,'上');await d.locator('.dd-orbit canvas').click();
 await d.getByText(/調整面を選択済み/).waitFor();
 await press(d,'箱で切り出す');
 await d.getByText(/5 点を切り出し/).waitFor();
 assert.deepEqual(await d.locator('.dd-sample-tag').allTextContents(),[...'ABCDE']);
 await press(d,'切り出した形');
 await d.getByLabel('見る候補').selectOption('E');
 await press(d,'印刷配置で見る');
 await d.getByLabel('最適な候補').selectOption('B');
 await shot(p,'fit-series');
 const output=await verifyOutput(p,d,5);
 assert.equal(output.parts.filter(r=>r.marked).length,5);
 assert.deepEqual(output.parts.map(r=>r.mm),[-.2,-.1,0,.1,.2]);
 assert.equal(output.plates.length,1);
 await press(d,'試し刷りを記録');await close(p);
 const {data}=await retrieve(p,()=>p.click('#save'));
 assert.equal(JSON.parse(new TextDecoder().decode(data)).production.fit.mode,'face');
 await p.locator('#file').setInputFiles({name:'履歴.forma.json',mimeType:'application/json',buffer:Buffer.from(data)});
 await confirmLoad(p);await desk(p,'sample');
 await d.getByText(/記録した試し刷りから反映/).click();
 await d.getByLabel('記録した候補').selectOption('B');
 await press(d,'形を比較して設計に反映');await p.click('#forma-chat-preview [data-accept]');
 await d.waitFor({state:'hidden'});assert(await p.locator('#undo').isEnabled());
 await p.click('#undo');await p.locator('#redo:enabled').waitFor();
});
await scenario('gap',async p=>{
 await load(p,two());
 const d=await desk(p,'assembly');await press(d,'面のすき間を色分け');
 await press(d,'上');await d.locator('.dd-orbit canvas').click();
 await press(d,'下');await d.locator('.dd-orbit canvas').click();
 await press(d,'すき間を測る');await d.getByText(/最短距離　0\.25 mm/).waitFor();
 await d.getByLabel('最大 mm').fill('.21');await d.locator('.dd-orbit canvas').click();
 await d.getByText(/クリック位置の近く　0\.25 mm/).waitFor();
 await shot(p,'local-gap');
 await press(d,'← 戻る');await press(d,'進む →');
 assert.equal(await d.getByLabel('最大 mm').inputValue(),'.21');
 await d.getByText(/最短距離　0\.25 mm/).waitFor();
});
await scenario('motionCut',async p=>{
 await load(p,[{...source,id:'stock',width:40,height:40,depth:6},{...source,id:'arm',name:'レバー',width:11,height:2,depth:6,x:8.5,z:4}]);
 const d=await desk(p,'assembly');await d.getByLabel('動かす部品').selectOption('arm');
 await press(d,'可動範囲の逃げ加工');
 await d.getByRole('combobox',{name:'軸',exact:true}).selectOption('Z');
 await d.getByRole('spinbutton',{name:'X',exact:true}).fill('0');
 await d.getByLabel('すき間 mm').fill('.25');
 await press(d,'削る範囲をプレビュー');await d.getByText(/削る体積/).waitFor();
 const slider=d.getByRole('slider',{name:'動く部品の位置'});
 await slider.fill('50');assert.equal(await slider.getAttribute('aria-valuetext'),'45°');
 await press(d,'加工前を表示');await press(d,'加工後を表示');await shot(p,'relief');
 assert.equal(await slider.getAttribute('aria-valuetext'),'45°');
 await press(d,'比較して適用');await p.click('#forma-chat-preview [data-accept]');
 await d.waitFor({state:'hidden'});
 assert.equal(await p.locator('#body-count').innerText(),'2');
 assert(await p.locator('#undo').isEnabled());
 await desk(p,'history');await press(d,'現在の版を保存');await d.locator('.dd-revision').waitFor();
 const {data}=await retrieve(p,()=>press(d,'ファイル保存'));
 const project=JSON.parse(new TextDecoder().decode(data));
 assert.equal(project.features.at(-1).spec.type,'motionRelief');
 await close(p);await p.click('#undo');await p.locator('#redo:enabled').waitFor();
 await p.locator('#file').setInputFiles({name:'逃げ加工.forma.json',mimeType:'application/json',buffer:Buffer.from(data)});
 await confirmLoad(p);assert.equal(await p.locator('#body-count').innerText(),'2');
 await desk(p,'assembly');
 await d.getByLabel('動かす部品').selectOption('arm');
 await press(d,'可動範囲の逃げ加工');
 await d.getByRole('combobox',{name:'動き',exact:true}).selectOption('slide');
 await d.getByRole('combobox',{name:'軸',exact:true}).selectOption('X');
 assert.equal(await d.getByLabel('移動量 mm').inputValue(),'10');
 await d.getByLabel('移動量 mm').fill('-8');
 await press(d,'終点');assert.equal(await slider.getAttribute('aria-valuetext'),'-8 mm');
});
await scenario('numbering',async p=>{
 await load(p,two());const d=await desk(p,'guide');
 await d.getByText('編集',{exact:true}).first().click();
 await d.getByLabel('部品番号').fill('A17');
 await d.getByLabel('取付方法').fill('平らな面を下に置きます');
 await d.getByLabel('Instruction').fill('Place the flat side down');
 await d.getByLabel('02 を前へ').click();
 await press(d,'番号と手順を記録');
 await close(p);
 await desk(p,'guide');await d.getByText(/02　A17/).waitFor();
 await shot(p,'numbered');
 await desk(p,'package');
 const {data,file}=await retrieve(p,()=>press(d,'版を保存してZIPを作成'));
 const files=unzipSync(data),base=file.slice(0,-4),text=b=>new TextDecoder().decode(b);
 assert(files[base+'-A17.stl'].length>85);
 const doc=JSON.parse(text(files[base+'.forma.json']));
 assert.deepEqual(doc.production.guide.steps.map(s=>s.id),['lid','source']);
 assert.equal(doc.production.guide.steps[1].noteEn,'Place the flat side down');
 for(const key of ['-三面図.svg','-部品表.csv','-manifest.json'])assert.match(text(files[base+key]),/A17/);
 const model=unzipSync(files[base+'.3mf']);assert(Object.values(model).some(bytes=>text(bytes).includes('A17')));
 await close(p);await load(p);await desk(p,'guide');
 await d.locator('.dd-guide-preview canvas').waitFor();assert.doesNotMatch(await d.innerText(),/A17/);
 await close(p);await p.locator('#file').setInputFiles({name:'番号付き.forma.json',mimeType:'application/json',buffer:Buffer.from(files[base+'.forma.json'])});
 await confirmLoad(p);await desk(p,'guide');
 await d.getByText(/02　A17/).waitFor();await d.getByText('編集',{exact:true}).nth(1).click();
 assert.equal(await d.getByLabel('Instruction').inputValue(),'Place the flat side down');
});
await (await import('./production-workshop-browser.mjs')).exerciseWorkshop({scenario,placedPair,load,desk,press,two,close,source,shot,retrieve,verifyOutput,confirmLoad,command});
// end of scenarios
}finally{await browser?.close();if(!remote)server.close();}
