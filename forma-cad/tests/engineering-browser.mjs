import assert from 'node:assert/strict';
import path from 'node:path';
import {findRegions} from '../src/regions.js';
import {zipSync,strToU8} from 'three/addons/libs/fflate.module.js';

export async function exerciseEngineering({scenario,load,desk,press,two,close,source,shot,command,open,apply,fileFor,reopen,retrieve}){
 async function fork(p,features=two(),name='別の設計.forma.json'){
  await p.locator('#file').setInputFiles({name,mimeType:'application/json',buffer:Buffer.from(JSON.stringify({format:'forma-cad',version:1,features}))});
  await p.locator('#project-preview-tab').click();
  await p.waitForFunction(n=>document.querySelector('#project-file-name')?.textContent===n&&!!document.querySelector('#project-tabs:not([hidden])'),name);
 }
 const tab=(p,key)=>p.locator('#project-tabs [data-tab-id="'+key+'"]');
 const bodies=(p,n)=>p.waitForFunction(n=>Number(document.querySelector('#body-count')?.textContent)===n,n);
 await (await import('./iteration-browser.mjs')).exerciseIteration({scenario,load,desk,press,two,close,source,shot,command,open,apply,fileFor,reopen,fork,bodies,retrieve});
 await scenario('engineeringHelp',async p=>{
  await load(p,two());
  const items={
   targetSize:'目標寸法からの逆算',mates:'関連部品の自動追従',gears:'歯車の自動生成',
   gasket:'パッキン・Oリング溝',flex:'ロック爪・板ばねのたわみ',pinch:'配線の挟み込み検査',cost:'印刷コストと多色印刷の節約',
   reference:'部品コピー・外部連動',stack:'累積公差',drive:'回転・直線の連動',
   route:'配線・チューブの取り回し',strength:'印刷方向と折れやすさ',embed:'磁石・ナットの途中封入',coverage:'スライス後の形状消失チェック'};
  const reader=p.locator('#forma-manual');
  for(const [key,title] of Object.entries(items)){
   const d=await open(p,key);
   await d.locator('button[data-manual]').click();
   await reader.waitFor({state:'visible'});
   assert.equal(await reader.locator('h2').innerText(),title);
   await p.keyboard.press('Escape');await reader.waitFor({state:'hidden'});
   assert(await d.isVisible());assert.equal(await d.locator('.dd-view h3').first().innerText(),title);
   await d.locator('.dd-all-tools').click();
  }
  await close(p);
 },[655,812]);
 await scenario('partCopy',async p=>{
  await load(p,[{...source,width:48}]);await fork(p);
  const d=await open(p,'reference');
  await d.getByText(/元の寸法.*48 × 50 × 80/).waitFor({timeout:60000});
  await d.getByLabel('X 移動 mm').fill('64');
  await shot(p,'part-copy');await apply(p,d,'比較してコピー');await bodies(p,3);
  const {doc}=await fileFor(p),f=doc.features.at(-1);
  assert.equal(f.fileReference,undefined);assert(f.outputs[0].brep);
  assert(Math.abs(f.outputs[0].shapeMetrics.bounds[0][0]-40)<.01);
  await tab(p,1).click();await bodies(p,1);
  await tab(p,2).click();await bodies(p,3);
  await p.locator('#undo').click();await bodies(p,2);
 },[1580,978]);
 await scenario('reference',async p=>{
  await load(p);const d=await open(p,'reference');
  const choose=async(width,name='連動元.forma.json',id='external')=>{
   const data={format:'forma-cad',version:1,features:[{...source,id,width,name:'リンク元'}]};
   await d.locator('input[aria-label="参照するFORMAファイル"]').setInputFiles({name,mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
  };
  await choose(24);
  await d.getByText(/元の寸法.*24 × 50 × 80/).waitFor();
  await d.getByLabel('X 移動 mm').fill('84');
  await apply(p,d,'比較して連動');await bodies(p,2);
  const first=await fileFor(p),prior=first.doc.features.at(-1);
  assert.equal(prior.fileReference.body,'external');assert.equal(prior.fileReference.hash.length,64);
  await reopen(p,first.data);await bodies(p,2);
  await open(p,'reference');
  await choose(40,'間違い.forma.json');await d.getByText(/参照元の「連動元.forma.json」/).waitFor();
  await choose(40,'連動元.forma.json','other');await d.getByText(/同じ部品IDが見つかりません/).waitFor();
  await choose(36);await d.getByText(/元の寸法.*36 × 50 × 80/).waitFor();
  assert.equal(await d.getByLabel('X 移動 mm').inputValue(),'84');
  await shot(p,'reference');await apply(p,d,'比較して更新');
  const latest=(await fileFor(p)).doc.features;
  assert.equal(latest.length,2);
  assert.equal(prior.id,latest[1].id);assert.notEqual(prior.fileReference.hash,latest[1].fileReference.hash);
  assert(Math.abs(latest[1].outputs[0].shapeMetrics.bounds[0][0]-66)<.01);
  await p.click('#undo');await p.waitForTimeout(350);assert.equal((await fileFor(p)).doc.features[1].fileReference.hash,prior.fileReference.hash);
 },[1480,966]);
 await scenario('tabs',async p=>{
  await load(p);
  await fork(p);await bodies(p,2);
  assert(await p.locator('#undo').isDisabled());
  await p.locator('#clear').evaluate(e=>e.click());await bodies(p,0);
  await tab(p,1).click();await bodies(p,1);
  assert(await p.locator('#undo').isDisabled());
  await tab(p,2).click();await bodies(p,0);
  await p.locator('#undo').click();await bodies(p,2);
  await tab(p,1).click();await bodies(p,1);
  await p.locator('#project-tab-plus').click();await bodies(p,0);
  assert.equal(await p.locator('#project-tabs [role="tab"]').count(),3);
  assert(await p.locator('#undo').isDisabled());
  await tab(p,2).click();await bodies(p,2);
  await shot(p,'tabs');
  await p.locator('#redo').click();await bodies(p,0);
  await tab(p,1).click();await bodies(p,1);
  assert.equal((await fileFor(p)).doc.features.length,1);
 });
 await scenario('tabSave',async p=>{
  // Isolated browser storage: use two real handles, never a file on the user's desktop.
  await p.evaluate(async feature=>{
   const dir=await navigator.storage.getDirectory();
   const items=[];
   for(const [index,name] of ['A.forma.json','B.forma.json'].entries()){
    const handle=await dir.getFileHandle(name,{create:true}),out=await handle.createWritable();
    await out.write(JSON.stringify({format:'forma-cad',version:1,units:'mm',features:[{...feature,depth:index?90:20}]}));await out.close();
    items.push(handle);
   }
   let i=0;
   window.showOpenFilePicker=async()=>[items[i++]];
   window.tabFiles=async()=>Promise.all(items.map(async h=>JSON.parse(await (await h.getFile()).text()).features[0].depth));
  },source);
  const state=(name,value)=>p.waitForFunction(([name,value])=>document.querySelector('#project-file-name').textContent===name+'.forma.json'&&document.querySelector('#project-save-state').dataset.state===value,[name,value]);
  const change=async (name,depth)=>{
   await p.locator('#features .row-label').first().click();await p.locator('#depth').fill(String(depth));await p.locator('#apply').click();
   await state(name,'unsaved');
  };
  await p.click('#load');await p.click('#project-preview-open');await state('A','loaded');await change('A',23);
  await p.click('#load');await p.click('#project-preview-tab');await state('B','loaded');await change('B',76);
  assert.deepEqual(await p.evaluate(()=>window.tabFiles()),[20,90]);
  await tab(p,1).click();await state('A','unsaved');
  await p.click('#save-overwrite');await state('A','saved');
  assert.deepEqual(await p.evaluate(()=>window.tabFiles()),[23,90]);
  await tab(p,2).click();await state('B','unsaved');
  await p.keyboard.press('Control+s');await state('B','saved');
  assert.deepEqual(await p.evaluate(()=>window.tabFiles()),[23,76]);
  await tab(p,1).click();await state('A','saved');await p.click('#undo');await state('A','unsaved');
  await tab(p,2).click();await state('B','saved');assert(await p.locator('#redo').isDisabled());
  await tab(p,1).click();await state('A','unsaved');assert(await p.locator('#redo').isEnabled());
 },[1580,978]);
 await scenario('sketchFreedom',async p=>{
  const a={...source,kind:'sketch',profile:'line',mode:'thin',id:'guide',width:46,groupId:'g',name:'拘束線'};
  a.sketchConstraints=[{type:'fixed',id:'left',first:{featureId:a.id,index:0},position:[-23,0,0]},
   {type:'horizontal',id:'h',first:{featureId:a.id,index:0}}];
  await load(p,[a]);
  const b=p.locator('#sketch-freedom'),layer=p.locator('#sketch-freedom-overlay');
  await b.click();await layer.waitFor({state:'visible'});
  assert.equal(await layer.getAttribute('data-total'),'2');
  assert(!/undefined/.test(await p.locator('.timeline').innerText()));
  assert.equal(await layer.getAttribute('data-free'),'1');
  assert.equal(await layer.locator('svg rect').count(),1);
  assert.equal(await layer.locator('svg path[transform]').count(),2);
  await shot(p,'sketch-freedom');await b.click();await layer.waitFor({state:'hidden'});
 });
 await scenario('drawingDrive',async p=>{
  await load(p,[{...source,width:42,height:30,depth:17}]);
  await p.locator('#drawing-tool').evaluate(e=>e.click());
  const host=p.locator('#drawing-preview'),dialog=p.locator('#drawing-drive');
  await host.locator('svg').waitFor({timeout:90000});
  await p.locator('#drawing-dimension-auto').click();
  const text=host.locator('[data-dimension] text');
  const first=text.filter({hasText:/^42$/}).first();
  await first.dblclick({force:true});
  await dialog.waitFor({state:'visible'});
  await shot(p,'drawing-drive');
  await dialog.locator('input').fill('58');
  await press(dialog,'モデルに反映');
  await dialog.waitFor({state:'hidden',timeout:75000});
  await text.filter({hasText:/^58$/}).first().waitFor();
  await p.locator('#drawing-close').click();
  const {doc}=await fileFor(p);
  assert.equal(doc.features[0].width,58);assert.equal(doc.features[0].height,30);
  await p.locator('#undo').evaluate(e=>e.click());
  await p.waitForTimeout(400);
  const undo=await fileFor(p);assert.equal(undo.doc.features[0].width,42);
 },[1580,970]);
 await scenario('drawingSketchDrive',async p=>{
  const sketch={...source,kind:'sketch',name:'幅スケッチ',id:'sk',width:56,height:31};
  const solid={...source,region:findRegions([sketch])[0],depth:11};
  const cut={...source,operation:'cut',target:solid.id,id:'bore',name:'丸い穴',z:11,depth:-11,x:4,y:1,profile:'circle',diameter:8};
  await load(p,[sketch,solid,cut]);
  await p.locator('#drawing-tool').evaluate(e=>e.click());
  const host=p.locator('#drawing-preview'),dialog=p.locator('#drawing-drive');
  await host.locator('svg').waitFor({timeout:90000});
  await p.locator('#drawing-dimension-auto').click();
  const text=host.locator('[data-dimension] text');
  async function change(re,mm){
   const label=text.filter({hasText:re}).first();
   await label.waitFor({timeout:12000});await label.dblclick({force:true});
   await dialog.waitFor({state:'visible'});await dialog.locator('input').fill(String(mm));
   await press(dialog,'モデルに反映');
   await p.waitForFunction(()=>!document.getElementById('drawing-drive').open||!document.querySelector('#drawing-drive input').disabled,null,{timeout:90000});
   if(await dialog.isVisible())throw Error(await dialog.innerText());
  }
  await change(/^56$/,64);
  await text.filter({hasText:/^64$/}).first().waitFor();
  await change(/[φΦ⌀Ø] *8/,10);
  await text.filter({hasText:/[φΦ⌀Ø] *10/}).first().waitFor();
  await p.locator('#drawing-close').click();
  const {doc}=await fileFor(p);
  assert.equal(doc.features[0].width,64);assert.equal(doc.features[1].region.area,64*31);
  assert.equal(doc.features[2].diameter,10);assert.equal(doc.features[2].x,4);
 },[1580,970]);
 await scenario('stack',async p=>{
  await load(p,two());const d=await open(p,'stack');
  await d.getByText('0.1 mm',{exact:true}).waitFor();
  const count=d.getByLabel('個数',{exact:true}).last();
  await count.fill('3');await d.getByText(/すべての組み合わせ/).waitFor();
  await press(d,'計算条件を保存');await close(p);
  const {data,doc}=await fileFor(p);
  assert.equal(doc.production.chain[1].count,3);await reopen(p,data);
  await open(p,'stack');await d.getByText(/すべての組み合わせ/).waitFor();await shot(p,'chain');
 });
 await scenario('drive',async p=>{
  await load(p,two());const d=await open(p,'drive');
  await d.getByLabel('入力角 °',{exact:true}).fill('180');
  assert.equal(await d.getByLabel('出力角 °',{exact:true}).inputValue(),'-90');
  await d.getByRole('combobox',{name:'連動方法'}).selectOption('screw');
  await d.getByLabel('出力距離 mm',{exact:true}).fill('2.5');
  assert.equal(await d.getByLabel('入力角 °',{exact:true}).inputValue(),'720');
  await press(d,'連動条件を保存');await shot(p,'drive');await close(p);
  const {doc,data}=await fileFor(p);assert.equal(doc.production.drive.mode,'screw');
  await reopen(p,data);const saved=await open(p,'drive');
  await saved.getByLabel('出力距離 mm',{exact:true}).waitFor();
  assert.equal(await saved.getByRole('combobox',{name:'連動方法'}).inputValue(),'screw');
  await saved.getByLabel('入力角 °',{exact:true}).fill('720');
  assert.equal(await saved.getByLabel('出力距離 mm',{exact:true}).inputValue(),'2.5');
 });
 await scenario('route',async p=>{
  await load(p,[{...source,width:26,height:30,depth:24}]);const d=await open(p,'route');
  await d.getByRole('combobox',{name:'種類'}).selectOption('tube');
  await press(d,'経路を計算');await d.getByText('中心線の長さ').waitFor();await shot(p,'route');
  await apply(p,d,'比較して立体を追加');
  const {data,doc}=await fileFor(p);const path=doc.features.at(-1);
  assert.equal(path.spec.type,'cablePath');assert.equal(path.spec.wall,.8);assert(path.analysis.cable.bends>=2);
  await reopen(p,data);assert.equal(await p.locator('#body-count').innerText(),'2');
 });
 await scenario('embed',async p=>{
  await load(p);const d=await open(p,'embed');
  await d.getByRole('combobox',{name:'封入物'}).selectOption('nut');
  await press(d,'空洞を確認');await d.getByText(/周囲の肉厚を確認しました/).waitFor();await shot(p,'embed');
  await apply(p,d,'比較して空洞を作る');
  const {data,doc}=await fileFor(p);const cut=doc.features.at(-1);
  assert.equal(cut.spec.type,'insertCavity');assert(cut.analysis.insert.removed>60);
  await reopen(p,data);await open(p,'embed');await d.getByText(/登録済み　六角ナット/).waitFor();
 });
 await scenario('strength',async p=>{
  await load(p);const d=await open(p,'strength');
  await press(d,'6方向を比較');await d.getByText('40 / 40').waitFor();
  await shot(p,'strength');await press(d,'この向きで印刷配置を確認');
  await d.getByText(/使用範囲/).waitFor();
 });
 await scenario('coverage',async p=>{
  await load(p);const d=await open(p,'coverage');
  const choose=d.locator('input[type=file]').first();
  const sample=zipSync({'3D/3dmodel.model':strToU8('<model unit="millimeter"><resources><object id="1"><mesh><vertices><vertex x="0" y="0" z="0"/><vertex x="10" y="0" z="0"/><vertex x="0" y="10" z="0"/><vertex x="0" y="0" z="1"/></vertices><triangles><triangle v1="0" v2="1" v3="2"/><triangle v1="0" v2="3" v3="1"/><triangle v1="0" v2="2" v3="3"/><triangle v1="1" v2="3" v3="2"/></triangles></mesh></object></resources><build><item objectid="1"/></build></model>'),
   'Metadata/plate_1.gcode':strToU8('; Z_HEIGHT: 0.2\n; LAYER_HEIGHT: 0.2\n; FEATURE: Outer wall\nG1 X0 Y0 Z0.2\nG1 X7 Y0 E1\n')});
  await choose.setInputFiles({name:'test.gcode.3mf',mimeType:'model/3mf',buffer:Buffer.from(sample)});
  await press(d,'全層を照合');await d.getByText(/赤い部分は/).waitFor();
  for(const [name,missing] of [['Thin',true],['Thick',false],['Runner',false]]){
   if(!process.env.FORMA_SLICE_DIR)break;
   await choose.setInputFiles(path.join(process.env.FORMA_SLICE_DIR,name+'.gcode.3mf'));
   await press(d,'全層を照合');await d.getByText(missing?/赤い部分は/:/候補はありません/).waitFor();
   if(missing){await press(d,'次の候補');await shot(p,'coverage');}
  }
 });
}
