import assert from 'node:assert/strict';
import path from 'node:path';

export async function exerciseIteration({scenario,load,desk,press,two,close,source,shot,command,open,apply,fileFor,reopen,fork,bodies,retrieve}){
 const field=(d,key)=>d.getByLabel(key,{exact:true});
 const choice=(d,title)=>d.locator('label').filter({hasText:new RegExp('^'+title)}).locator('select');
 await scenario('tabRecovery',async p=>{
  await load(p);
  await fork(p);await bodies(p,2);
  await p.locator('#project-tab-plus').click();await bodies(p,0);
  await p.locator('#project-tabs [role=tab]').nth(1).click();await bodies(p,2);
  await p.locator('#clear').evaluate(e=>e.click());await bodies(p,0);
  await p.locator('#project-tabs [role=tab]').first().click();await bodies(p,1);
  const restore=p.locator('#tab-recovery-dialog');
  const request=()=>p.locator('#project-tab-recovery').evaluate(e=>e.click());
  // Inspect the automatically written group without triggering a manual save.
  const readHead=()=>p.evaluate(()=>new Promise((resolve,reject)=>{
   const r=indexedDB.open('forma-cad-workspaces');
   r.onsuccess=()=>{
    const t=r.result.transaction('heads'),s=t.objectStore('heads').getAll();
    s.onsuccess=()=>resolve(s.result.sort((a,b)=>b.time-a.time)[0]);r.result.close();
   };r.onerror=()=>reject(r.error);
  }));
  const until=Date.now()+16000;
  let first;
  do{
   first=await readHead();
   if(first?.rows.length===3&&first.rows[0].key===first.active&&first.rows[1].modified)break;
   await p.waitForTimeout(170);
  }while(Date.now()<until);
  assert(first,'confirmed design not autosaved');
  assert.equal(first.rows.length,3);assert.equal(first.active,first.rows[0].key);
  assert(first.rows[0].view?.zoom>0);
  assert(first.rows[1].modified);
  await p.reload({waitUntil:'domcontentloaded'});
  const quick=p.locator('#project-restore-previous');
  await quick.click();await restore.locator('[data-restore]').first().waitFor();
  await shot(p,'restore');await restore.locator('[data-restore]').first().click();
  await bodies(p,1);
  const tabs=p.locator('#project-tabs [role=tab]');
  assert.equal(await tabs.count(),3);
  assert.equal(await tabs.first().getAttribute('aria-selected'),'true');
  assert.equal(await tabs.nth(1).getAttribute('data-unsaved'),'true');
  await request();await press(restore,'今すぐ記録');await restore.getByText('3 タブを記録しました。',{exact:true}).waitFor();
  const next=await readHead();
  assert.notEqual(next.id,first.id);
  assert.equal(next.rows[0].view.zoom,first.rows[0].view.zoom);
  assert.deepEqual(next.rows[0].view.target,first.rows[0].view.target);
  await p.keyboard.press('Escape');
  await tabs.nth(1).click();await bodies(p,0);
  assert(await p.locator('#undo').isDisabled());
  await tabs.first().click();await bodies(p,1);
  assert.equal((await fileFor(p)).doc.features[0].width,50);
  await request();await restore.locator('input[type=checkbox]').uncheck();
  await press(restore,'記録をすべて削除');await restore.getByText(/復元できる記録はありません/).waitFor();
  await p.keyboard.press('Escape');
  assert.equal(await tabs.count(),3);
 });
 await scenario('smartConstraints',async p=>{
  const line={...source,kind:'sketch',profile:'line',mode:'thin',width:46,groupId:'g',name:'水平線'};
  await load(p,[line,{...line,id:'second',name:'平行線',y:15}]);
  await p.click('#sketch-freedom');await p.click('#sketch-auto-constraints');
  const modal=p.locator('#sketch-suggestions');
  await modal.getByText(/動きの自由度/).waitFor();await shot(p,'constraints');
  await press(modal,'すべて外す');
  assert(await modal.getByText('選んだ拘束を反映').isDisabled());
  await press(modal,'すべて選択');await press(modal,'選んだ拘束を反映');
  await modal.waitFor({state:'hidden'});
  const {doc}=await fileFor(p);
  const after=doc.features.flatMap(f=>f.sketchConstraints||[]);
  assert.equal(after.filter(c=>c.type==='horizontal').length,2);
  assert(after.some(c=>c.type==='equal'));
  await p.click('#undo');
  assert(!(await fileFor(p)).doc.features.some(f=>f.sketchConstraints?.length));
 });
 await scenario('sizeGoal',async p=>{
  await load(p);const d=await open(p,'targetSize');
  const goal=field(d,'目標寸法 mm');
  await goal.fill('63.25');await press(d,'寸法を逆算');
  await d.getByText('比較して反映').waitFor();await shot(p,'goal');
  await goal.fill('61.5');assert(!await d.getByText('比較して反映').isVisible());
  await press(d,'寸法を逆算');await apply(p,d,'比較して反映');
  const result=(await fileFor(p)).doc;
  assert(Math.abs(result.features[0].width-61.5)<.002);
  await p.click('#undo');assert.equal((await fileFor(p)).doc.features[0].width,50);
 });
 await scenario('mateFollow',async p=>{
  const ax={...source,profile:'circle',name:'軸',diameter:10,depth:8};
  await load(p,[ax,{...ax,id:'one',name:'穴1',x:30},{...ax,id:'two',name:'穴2',x:60}]);
  const d=await open(p,'mates');
  await field(d,'基準の寸法 mm').fill('12');
  for(const i of [1,2])await d.getByRole('checkbox',{name:new RegExp('穴'+i+'.*直径')}).check();
  await press(d,'追従結果を確認');await d.getByText('比較して反映').waitFor();
  await shot(p,'mates');await apply(p,d,'比較して反映');
  const {doc,data}=await fileFor(p);
  assert.deepEqual(doc.features.map(o=>o.diameter),[12,12.3,12.3]);
  assert.equal(doc.features[1].mateDimensions[0].sides,2);
  await reopen(p,data);
  await open(p,'targetSize');
  await field(d,'目標寸法 mm').fill('14');
  await press(d,'寸法を逆算');await apply(p,d,'比較して反映');
  const dims=(await fileFor(p)).doc.features.map(o=>o.diameter);
  assert(Math.abs(dims[0]-14)<.002);
  for(const v of dims.slice(1))assert(Math.abs(v-dims[0]-.3)<1e-7);
 });
 await scenario('gears',async p=>{
  const d=await open(p,'gears');
  await field(d,'出力歯数').fill('32');
  await press(d,'歯車をプレビュー');
  const turn=field(d,'歯車の回転角');await turn.fill('80');
  await d.getByText(/入力 80°.*出力 -50°/).waitFor();
  await turn.scrollIntoViewIfNeeded();await shot(p,'gears');
  await press(d,'作成して連動を確認');
  await p.click('#forma-chat-preview [data-accept]');await bodies(p,2);
  await field(d,'出力の歯数').waitFor();
  assert.equal(await field(d,'出力の歯数').inputValue(),'32');await close(p);
  const {doc,data}=await fileFor(p);
  assert.equal(doc.features[0].spec.type,'spurGears');
  assert.equal(doc.features[0].outputs.length,2);
  assert.equal(doc.features[0].analysis.gears.spacing,39);
  await reopen(p,data);
  await open(p,'gears');await choice(d,'作成・再編集').selectOption({index:1});
  assert.equal(await field(d,'出力歯数').inputValue(),'32');
  await field(d,'出力歯数').fill('36');await press(d,'歯車をプレビュー');
  await apply(p,d,'比較して反映');
  const edited=(await fileFor(p)).doc.features;
  assert.equal(edited.length,1);assert.equal(edited[0].analysis.gears.spacing,42);
  await p.click('#undo');assert.equal((await fileFor(p)).doc.features[0].spec.teethB,32);
 },[1366,920]);
 await scenario('gasket',async p=>{
  await load(p,[{...source,depth:6}]);
  const d=await open(p,'gasket');
  await press(d,'底厚を確認して溝をプレビュー');await d.getByText('比較して溝を加工').waitFor();
  await choice(d,'溝の形').selectOption('roundBox');
  assert(!await d.getByText('比較して溝を加工').isVisible());
  await press(d,'底厚を確認して溝をプレビュー');
  await d.getByText('比較して溝を加工').waitFor();
  await shot(p,'seal');await apply(p,d,'比較して溝を加工');
  const {doc,data}=await fileFor(p);
  assert.equal(doc.features.at(-1).spec.type,'gasketGroove');
  assert.equal(doc.features.at(-1).spec.shape,'roundBox');
  await reopen(p,data);await bodies(p,1);
 });
 await scenario('flex',async p=>{
  const d=await open(p,'flex');await d.getByText('1.35 mm',{exact:true}).waitFor();
  await press(d,'材料の数値が分かる場合');
  await field(d,'許容ひずみ %').fill('0.3');
  await field(d,'曲げ弾性率 MPa').fill('1900');
  await d.getByText('先端の曲げ力',{exact:true}).waitFor();
  const rerun=d.getByRole('button',{name:/で再試算/});
  await rerun.click();assert(+await field(d,'腕の長さ mm').inputValue()>25);
  await choice(d,'部品の形').selectOption('spring');await shot(p,'flex');
 },[620,892]);
 await scenario('pinch',async p=>{
  await load(p,[{...source,z:4,width:12,height:6,depth:3,name:'フタ'},
   {...source,id:'wire',width:2,height:24,depth:2,z:-1,name:'ケーブル'}]);
  const d=await open(p,'pinch');
  await choice(d,'動き').selectOption('slide');
  await field(d,'移動量 mm').fill('-4');
  await field(d,'検査位置数').fill('7');await field(d,'必要なすき間 mm').fill('0.2');
  await press(d,'動かして検査');
  await press(d,'可動部品の逃げ加工を試す');
  await press(d,'加工後を表示');await press(d,'加工後を再検査');
  await d.getByText('加工後の再検査',{exact:true}).waitFor();
  await d.getByText(/確認した位置の最小すき間.*0\.2 mm/).waitFor();await shot(p,'pinch');
  await apply(p,d,'比較して逃げ加工を反映');
  const {doc}=await fileFor(p);
  assert.equal(doc.features.at(-1).spec.type,'motionRelief');
  assert(doc.features.at(-1).analysis.motionRelief.removed>0);await bodies(p,2);
 });
 await scenario('sliceCost',async p=>{
  const d=await open(p,'cost');
  const file=d.locator('input[type=file]');
  const sample='; filament: 1\n; filament weight [g] : 20\n; filament_density: 1.27\n; filament_diameter: 1.75\n; filament_type = PETG\n; filament_colour = #146d98\nM83\nT0\n; FEATURE: Outer wall\nG1 X0 Y0 Z0.2\nG1 X7 Y0 E1\n';
  await file.setInputFiles({name:'print.gcode',mimeType:'text/plain',buffer:Buffer.from(sample)});
  await field(d,'共通の材料単価 円/kg').fill('2500');
  await press(d,'印刷コストを集計');
  await d.getByText('50 円',{exact:true}).first().waitFor();
  await field(d,'共通の材料単価 円/kg').fill('1900');
  await d.getByText('38 円',{exact:true}).first().waitFor();
  if(process.env.FORMA_COLOUR_DIR){
   await file.setInputFiles(path.join(process.env.FORMA_COLOUR_DIR,'Colour.gcode.3mf'));
   await press(d,'印刷コストを集計');
   await d.getByText('10.79 g',{exact:true}).first().waitFor();
   await d.getByText('16 回',{exact:true}).first().waitFor();
   await shot(p,'cost');
  }
 });
 if(process.env.FORMA_SLICE_DIR)await scenario('strokeRepair',async p=>{
  const d=await open(p,'coverage');
  await d.locator('input[type=file]').first().setInputFiles(path.join(process.env.FORMA_SLICE_DIR,'Thin.gcode.3mf'));
  await press(d,'全層を照合');
  await press(d,'部分補強をプレビュー');
  await press(d,'補強後');await shot(p,'stroke');
  const {file,data}=await retrieve(p,()=>press(d,'補強した部品をSTL保存'));
  assert(file.endsWith('reinforced.stl'));
  const n=new DataView(data.buffer,data.byteOffset).getUint32(80,true);
  assert.equal(data.length,84+50*n);assert(n>12);
  await press(d,'このファイルの印刷費用を確認');
  await d.getByText('全プレートの材料費',{exact:true}).waitFor();
  await d.getByText(/照合中のファイル.*Thin/).waitFor();
 });
}
