import assert from 'node:assert/strict';
import {unzipSync} from 'three/addons/libs/fflate.module.js';

export async function exerciseWorkshop({scenario,placedPair,load,desk,press,two,close,source,shot,retrieve,verifyOutput,confirmLoad,command}){
 const commandButton=(d,key)=>d.locator('.dd-tool-grid [data-tool="'+key+'"]');
 async function verifyWorkshopCommands(d){
  const got=await d.locator('.dd-tool-grid [data-tool]').evaluateAll(buttons=>buttons.map(b=>b.dataset.tool));
  const expected=['reference','restore','guards','section','frame','fit','sequence','stack','drive','route','balance','split','strength','embed','foot','coverage','runner','targetSize','mates','gears','gasket','flex','pinch','cost'];
  assert.deepEqual(got.sort(),expected.sort());
 }
 async function open(p,key){
  const d=await desk(p,'workshop');
  await commandButton(d,key).click();await d.locator('.dd-view h3').waitFor();return d;
 }
 const apply=async(p,d,label)=>{
  await press(d,label);
  await p.click('#forma-chat-preview [data-accept]');
  await d.waitFor({state:'hidden'});
 };
 async function fileFor(p){
  const d=await desk(p,'history');
  await press(d,'現在の版を保存');await d.locator('.dd-revision').first().waitFor();
  await d.getByText(/を保存しました。通常/).waitFor();
  const {data}=await retrieve(p,()=>d.locator('.dd-revision').first().getByText('ファイル保存',{exact:true}).click());
  await close(p);
  return {data,doc:JSON.parse(new TextDecoder().decode(data))};
 }
 async function reopen(p,data){
  await p.locator('#file').setInputFiles({name:'組立.forma.json',mimeType:'application/json',buffer:Buffer.from(data)});
  await confirmLoad(p);
 }
 await (await import('./engineering-browser.mjs')).exerciseEngineering({scenario,load,desk,press,two,close,source,shot,command,open,apply,fileFor,reopen,retrieve});
 await scenario('dualSection',async p=>{
  await load(p,two());
  const d=await desk(p,'workshop');
  await commandButton(d,'section').waitFor();
  await verifyWorkshopCommands(d);await shot(p,'workshop');
  await commandButton(d,'section').click();await d.waitFor({state:'hidden'});
  const pane=p.locator('#live-section'),off=pane.getByLabel('断面位置 mm');
  await p.waitForFunction(()=>+document.querySelector('#live-section input[type=number]')?.value>0);
  assert(Math.abs(+(await off.inputValue())-19.125)<.00001);
  const image=()=>pane.locator('canvas').evaluate(e=>e.toDataURL());
  const initial=await image();
  await off.fill('32.1');await pane.getByText(/断面なし/).waitFor();
  assert.notEqual(await image(),initial);
  await press(pane,'中央');await pane.getByText(/断面なし/).waitFor({state:'hidden'});
  await pane.getByLabel('断面の向き').selectOption('XZ');
  await p.waitForFunction(()=>document.querySelector('#live-section [data-normal]')?.textContent==='Y');
  await shot(p,'dualSection');
  const current=await image();
  await command(p,'move',{target:'lid',x:'50'});
  await p.waitForFunction(img=>document.querySelector('#live-section canvas').toDataURL()!==img,current);
  await p.click('#undo');await p.waitForFunction(img=>document.querySelector('#live-section canvas').toDataURL()===img,current);
  await p.setViewportSize({width:1080,height:930});await p.locator('.dual-viewport.stacked').waitFor();
  await shot(p,'dualNarrow');
  await off.fill('120');await pane.getByText(/断面なし/).waitFor();
  await load(p,[{...source,y:-17,width:42,height:26}]);
  await p.waitForFunction(()=>document.querySelector('#live-section input[type=number]')?.value==='-17');
  await press(pane,'閉じる');await pane.waitFor({state:'detached'});
  await p.click('#dual-section-toggle');await pane.waitFor();await press(pane,'閉じる');
 },[1720,944]);
 await scenario('workOrigin',async p=>{
  await load(p,[{...source,x:3.125,y:9.625,z:5,width:39,height:41,depth:15}]);
  const d=await open(p,'frame');
  await press(d,'上');
  const canvas=d.locator('.dd-orbit canvas');
  const point=(x,y)=>canvas.evaluate(el=>[el.clientWidth/2,el.clientHeight/2]).then(([u,v])=>
    canvas.click({position:{x:u+x,y:v+y}}));
  await point(-42,42);await point(0,53);
  await d.getByText('③ 向きを確認').waitFor();
  await d.getByLabel('平面名').fill('治具の基準');
  await shot(p,'workOrigin');
  await press(d,'この原点でスケッチ');await d.waitFor({state:'hidden'});
  await p.locator('#sketch-banner').waitFor();
  await p.locator('#canvas-host').hover();
  await p.waitForFunction(()=>document.querySelector('#snap-readout').textContent.includes('作業原点から'));
  const readout=await p.locator('#snap-readout').innerText();assert.match(readout,/作業原点から 0 , 0 mm/);
  await shot(p,'datumSketch');
  await p.click('#end-sketch');
  const {doc,data}=await fileFor(p);
  const frame=doc.features.at(-1);
  assert.equal(frame.name,'治具の基準');assert.equal(frame.workOrigin,true);assert.equal(frame.anchor[2],20);
  assert(Math.abs(frame.frame.u[0])>.9999);
  await reopen(p,data);
  await p.locator('#features').getByText(/治具の基準/).click();
  await p.locator('#active-plane').filter({hasText:'治具の基準'}).waitFor();
 },[1550,924]);
 await scenario('tiltedOrigin',async p=>{
  const frame={u:[1,0,0],v:[0,.8,.6],n:[0,-.6,.8]};
  await load(p,[{...source,plane:'CUSTOM',frame,x:4.2345,y:3.653,z:5.725,width:39,height:41,depth:12}]);
  const d=await open(p,'frame');await press(d,'上');
  const canvas=d.locator('.dd-orbit canvas');
  const [u,v]=await canvas.evaluate(el=>[el.clientWidth/2,el.clientHeight/2]);
  await canvas.click({position:{x:u-45,y:v+41}});await canvas.click({position:{x:u,y:v+51}});
  await d.getByText('③ 向きを確認').waitFor();
  await press(d,'この原点でスケッチ');await d.waitFor({state:'hidden'});
  await p.locator('#sketch-banner').waitFor();
  await p.locator('#canvas-host').hover();
  await p.waitForFunction(()=>document.querySelector('#snap-readout').textContent.includes('作業原点から'));
  assert.match(await p.locator('#snap-readout').innerText(),/作業原点から 0 , 0 mm/);
  await p.click('#end-sketch');
  const {doc}=await fileFor(p),plane=doc.features.at(-1);
  assert(Math.abs(plane.frame.n[1]+.6)<.0001&&Math.abs(plane.frame.n[2]-.8)<.0001);
  assert(Math.abs(plane.offset-(5.725*.8-3.653*.6+12))<.0001);
 },[1550,924]);
 await scenario('workshopMobile',async p=>{
  await load(p,two());const d=await desk(p,'workshop');
  await commandButton(d,'runner').waitFor();
  await verifyWorkshopCommands(d);
  assert(await d.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await shot(p,'workshopMobile');
  await commandButton(d,'section').click();await p.locator('.dual-viewport.stacked').waitFor();
  await p.locator('#live-section .cs-readout').getByText(/ホイール/).waitFor();
  await shot(p,'dualMobile');await p.locator('#live-section [data-close]').click();
 },[390,844]);
 await scenario('restorePart',async p=>{
  await load(p,two(27));
  const d=await desk(p,'history');
  await press(d,'現在の版を保存');await d.locator('.dd-revision').waitFor();
  await close(p);
  await load(p,two(32));
  await desk(p,'history');
  await press(d,'部品だけ戻す');
  await d.getByLabel('現在の部品').selectOption('source');
  await d.getByLabel('保存した部品').selectOption('source');
  await shot(p,'restorePart');
  await apply(p,d,'この部品だけ比較して戻す');
  const {doc,data}=await fileFor(p),last=doc.features.at(-1);
  assert.equal(last.outputs.length,1);assert.equal(last.outputs[0].id,'source');
  assert(Math.abs(last.outputs[0].shapeMetrics.bounds[1][2]-27)<.001);
  assert.equal(doc.features[1].z,32.25);
  await p.click('#undo');await p.locator('#redo:enabled').waitFor();
  await reopen(p,data);assert.equal(await p.locator('#body-count').innerText(),'2');
 });
 await scenario('guard',async p=>{
  await load(p,two());
  const d=await open(p,'guards');
  await d.getByPlaceholder('例　ヒンジの軸穴').fill('中央保護');
  await press(d,'領域を登録');await d.getByText('中央保護',{exact:true}).waitFor();await shot(p,'guard');
  await close(p);
  const {doc,data}=await fileFor(p);assert.equal(doc.production.guards[0].target,'source');
  await reopen(p,data);
  await p.click('#advanced-tools');await p.selectOption('#cad-command','move');
  await p.selectOption('#cad-target','source');await p.fill('#cad-x','40');await p.click('#cad-apply');
  const ask=p.locator('#production-precheck');
  await ask.waitFor();assert.match(await ask.innerText(),/中央保護/);
  assert.match(await ask.innerText(),/削除.*mm³/);await shot(p,'guardWarn');
  await press(ask,'戻って修正');await ask.waitFor({state:'hidden'});
  assert.equal(await p.locator('#body-count').innerText(),'2');
 });
 await scenario('fitRange',async p=>{
  await load(p,two());const d=await open(p,'fit');
  await d.getByLabel('穴の直径 mm').fill('4.2');
  assert.match(await d.innerText(),/0\.4 mm/);
  await shot(p,'fitRange');
  await press(d,'モデルの2面を選んで検査');
  await press(d,'上');await d.locator('.dd-orbit canvas').click();
  await press(d,'下');await d.locator('.dd-orbit canvas').click();
  await press(d,'すき間を測る');await d.getByText(/最短距離　0\.25 mm/).waitFor();
  await d.getByLabel('色の基準').selectOption('low');
  await d.getByText('0.05 mm',{exact:true}).waitFor();
  await d.getByText('0.45 mm',{exact:true}).waitFor();
 });
 await scenario('balance',async p=>{
  await load(p,two());const d=await open(p,'balance');await d.getByText(/支持範囲内/).waitFor();
  await d.getByLabel('追加の重さ g').fill('300');
  await d.getByLabel('荷重点 mm X',{exact:true}).fill('75');
  await d.getByLabel('荷重点 mm Z',{exact:true}).fill('70');
  await press(d,'再計算');await d.getByText(/支持範囲の外/).waitFor();await shot(p,'balance');
 });
 await scenario('sequence',async p=>{
  await load(p,two());const d=await open(p,'sequence');
  await d.getByLabel('動かす部品').selectOption('lid');
  await d.getByRole('combobox',{name:/^方向/}).selectOption('Z');
  await d.getByLabel('移動量 mm').fill('10');
  await press(d,'動きを追加');
  await d.getByLabel('移動量 mm').fill('-12');
  await press(d,'動きを追加');await press(d,'全工程の干渉を検査');
  await d.getByText(/最初に検出した干渉位置/).waitFor();await shot(p,'sequence');
  await press(d,'動作を保存');await close(p);
  const {doc,data}=await fileFor(p);
  assert.equal(doc.production.sequence.length,2);await reopen(p,data);
  await open(p,'sequence');await press(d,'終点');
  assert.match(await d.innerText(),/-12 mm/);
 });
 await scenario('divide',async p=>{
  await load(p,[{...source,width:260,height:260,depth:9}]);const d=await open(p,'split');
  await press(d,'分割して配置を確認');await d.getByText('4 枚',{exact:true}).waitFor();
  await shot(p,'divide');
  await press(d,'印刷配置');await d.getByLabel('表示プレート').selectOption('2');
  const output=await verifyOutput(p,d,4);assert.equal(output.plates.length,4);
  assert(output.plates.every(plate=>plate.file.includes('-A1mini-')));
  await press(d,'分割して組立説明書を開く');await p.click('#forma-chat-preview [data-accept]');
  await d.getByText(/分割した部品の接合方向/).waitFor();
  assert.equal(await p.locator('#body-count').innerText(),'4');
  const png=await retrieve(p,()=>press(d,'このページをPNG保存'));
  assert.equal(Buffer.from(png.data).readUInt32BE(16),1680);
  await close(p);
  const {data,doc}=await fileFor(p);
  assert(doc.production.guide.steps.some(s=>s.noteJa.includes('蟻溝')));
  await reopen(p,data);assert.equal(await p.locator('#body-count').innerText(),'4');
 });
 await scenario('kitPlacement',async p=>{
  const {input,f}=await placedPair();
  await load(p,[...input,f]);
  const d=await open(p,'foot');
  await press(d,'補正をプレビュー');await d.getByText(/2 部品 ／ 8 辺/).waitFor();
  await apply(p,d,'比較して補正を適用');
  const {doc,data}=await fileFor(p);
  assert.deepEqual(doc.features.slice(-2).map(f=>f.spec.type),['bedCompensation','printLayout']);
  for(const out of doc.features.at(-1).outputs)assert(Math.abs(out.shapeMetrics.bounds[0][2])<.001);
  await reopen(p,data);
  await open(p,'runner');await press(d,'番号付きの枠を作る');
  await d.getByText(/印刷用の部品構成が変わる/).waitFor();
  await apply(p,d,'比較して設計に反映');
  const updated=await fileFor(p);
  assert.deepEqual(updated.doc.features.slice(-2).map(f=>f.spec.type),['bedCompensation','sprueFrame']);
  assert.equal(updated.doc.features.at(-1).outputs.length,1);
  await p.click('#undo');assert.equal(await p.locator('#body-count').innerText(),'2');
 });
 await scenario('foot',async p=>{
  await load(p,two());
  const d=await open(p,'foot');
  await press(d,'補正をプレビュー');
  await d.getByText(/2 部品 ／ 8 辺/).waitFor();await shot(p,'foot');
  await apply(p,d,'比較して補正を適用');
  const {doc}=await fileFor(p);assert.equal(doc.features.at(-1).spec.type,'bedCompensation');
 });
 await scenario('sprue',async p=>{
  await load(p,two());const d=await open(p,'runner');
  await press(d,'番号付きの枠を作る');
  await d.getByText('02',{exact:true}).waitFor();await shot(p,'runner');
  const out=await verifyOutput(p,d,1);assert.equal(out.members.length,2);
  const format=d.getByRole('combobox',{name:'形式',exact:true});
  assert.equal(await format.inputValue(),'bambuZip');
  await format.selectOption('bambu');
  const project=await retrieve(p,()=>d.locator('[data-trial-export]').click());
  assert(project.file.endsWith('.3mf'));
  const config=JSON.parse(new TextDecoder().decode(unzipSync(project.data)['Metadata/project_settings.config']));
  assert.equal(config.printer_settings_id,'Bambu Lab A1 mini 0.6 nozzle');
  assert.equal(config.layer_height,'0.24');
  assert.deepEqual(config.filament_type,['PETG']);
  await format.selectOption('3mf');
  const generic=await retrieve(p,()=>d.locator('[data-trial-export]').click());
  assert(generic.file.endsWith('.3mf'));
  assert(!unzipSync(generic.data)['Metadata/project_settings.config']);
  await apply(p,d,'比較して設計に反映');
  assert.equal(await p.locator('#body-count').innerText(),'1');
  const {doc,data}=await fileFor(p);
  assert.equal(doc.features.at(-1).spec.type,'sprueFrame');
  await p.click('#undo');await p.locator('#redo:enabled').waitFor();
  assert.equal(await p.locator('#body-count').innerText(),'2');
  await reopen(p,data);assert.equal(await p.locator('#body-count').innerText(),'1');
 });
}
