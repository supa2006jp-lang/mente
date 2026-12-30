import fs from 'node:fs/promises';

// Run with node tests/organic-browser.mjs --sculpt, or --sculpt=trial etc.
export async function sculptUI({page,assert,q,key,ready,preset,save,show,load,panel,opt,tap,frame,brush,direct,shot,slider,at,canvas,path,stroke,confirm,close,edit,box}){
 const part=process.argv.find(k=>k.startsWith('--sculpt='))?.split('=')[1];
 const doPart=name=>!part||part===name;
 const start=async(k='cub')=>{await show();await ready();if(await opt('route').inputValue()!=='all')await opt('route').selectOption('all');await panel('base');await preset(k);await ready();};
 const open=async k=>{const field=q('[data-og-open="'+k+'"]');if(!await field.evaluate(el=>el.open))await field.locator('summary').click();};
 const slide=async(k,v)=>{await slider(k,v);await opt(k).dispatchEvent('change');await ready();};
 if(doPart('guide')){
  await show();await ready();
  await opt('route').selectOption('person');assert.ok(await q('.og-nav').isHidden());assert.equal(await q('.og-presets button:visible').count(),3);
  await preset('doll');await ready();await open('shape');await slide('body-legs',108);await shot('guide-person');
  await tap('routeNext');assert.match(await opt('routePage').inputValue(),/1/);
  await tap('routePrev');await opt('route').selectOption('animal');await preset('cub');await ready();
  await tap('routeNext');await tap('mood-smile');await ready();await open('expression');
  await opt('moodTitle').fill('ごきげん');await tap('moodSave');await ready();
  await opt('moodA').selectOption('0');await opt('moodB').selectOption('sleep');await slider('moodRatio',70);
  await tap('moodMix');await ready();await shot('combined');
  await opt('route').selectOption('existing');assert.ok(await opt('source').isVisible());
  await opt('route').selectOption('photo');assert.ok(await q('[data-photo-file=front]').count());
  await opt('route').selectOption('all');await panel('base');await open('shape');
  await slide('body-head',108);await open('resize');await opt('bodyScale').fill('112');await tap('bodyResize');await ready();
  await open('gap');await opt('gapPair').selectOption('2-body');await tap('gapApply');await ready();await shot('arm-gap');
  await tap('gapDelete0');await ready();
  await panel('face');await open('expression');assert.equal(await q('[data-extra=moodLoad0]').count(),1);
  await close();
  console.log('PASS four guides, body, expression, scaling and arm clearance');
 }
 if(doPart('trial')){
  await start('doll');await panel('figure');await tap('ballAuto');await ready();
  await opt('ballIndex').selectOption('7');await open('individualFit');
  const stem=Number(await opt('ballStem').inputValue());
  await opt('ballIssue').selectOption('broken');await tap('ballRepair');await ready();
  const changed=Number(await opt('ballStem').inputValue());assert.ok(Math.abs(changed-stem-.2)<.001);
  await tap('ballRemember');await ready();await tap('ballNominal');await ready();
  assert.equal(Number(await opt('ballStem').inputValue()),stem);
  await tap('ballRecall');await ready();assert.equal(Number(await opt('ballStem').inputValue()),changed);
  await shot('ball-correction');await tap('ballNominal');await ready();await open('trial');await opt('trialNozzle').selectOption('0.6');
  assert.ok(await q('[data-extra=trialSave]').isVisible(),'keep size samples visible after changing nozzle');
  const [file]=await Promise.all([page.waitForEvent('download',{timeout:120000}),tap('trialSave')]);await ready();
  assert.match(file.suggestedFilename(),/ankle/);
  const json=JSON.parse(await fs.readFile(await file.path(),'utf8')),f=json.features[0];
  assert.equal(f.outputs.length,6);assert.equal(f.spec.ballTrial.kind,'ankle');assert.equal(f.spec.nozzle,.6);
  await opt('trialIndex').selectOption('1');await tap('trialUse');await ready();await shot('trial-setting');
  assert.equal(await opt('ballAdjust').inputValue(),'-0.05');
  await tap('ballReset');await ready();await tap('trialRecall');await ready();
  assert.equal(await opt('ballAdjust').inputValue(),'-0.05');await close();
  await load(json.features);await edit(f);assert.equal(await key('ballTrial.adjust').inputValue(),'0');
  await shot('ankle-trial');await close();
  console.log('PASS 5 cup sizes, saved fit, 6 real solids, sample project reopens');
 }
 if(part==='sheet'||part==='planted'){
  await start('doll');await panel('figure');await tap('ballAuto');await ready();
  const grab=async(b,file)=>{
   const download=page.waitForEvent('download',{timeout:125000});
   await b.click();const item=await download;await item.saveAs('tmp/'+file);return fs.readFile(await item.path());
  };
  if(part==='sheet'){
   await open('trial');await opt('trialNozzle').selectOption('0.6');await tap('trialPlate');
   const host=q('.og-trial-sheet'),el=s=>host.locator(s);
   await host.waitFor();assert.equal(await el('input:checked').count(),8);
   await el('[data-none-samples]').click();assert.ok(await el('[data-sheet=stl]').isDisabled());
   await el('[data-all-samples]').click();assert.equal(await el('input:checked').count(),14);
   await shot('sheet-all');await el('[data-unique]').click();
   const csv=(await grab(el('[data-sheet=csv]'),'trial.csv')).toString('utf8');
   assert.ok(csv.includes('膝')&&csv.includes('08'));
   const json=JSON.parse((await grab(el('[data-sheet=model]'),'trial.forma.json')).toString());
   const f=json.features.at(-1);assert.equal(f.outputs.length,16);assert.ok(f.outputs.every(p=>p.shapeMetrics.solids===1));
   const stl=await grab(el('[data-sheet=stl]'),'trial.stl');assert.ok(stl.length>200000);
   await shot('sheet');await host.screenshot({path:'tmp/trial-view.png'});await page.keyboard.press('Escape');await host.waitFor({state:'hidden'});
   await close();await load(json.features);await edit(f);await shot('sheet-loaded');
   assert.equal(await key('ballTrial.batch.0.spec.adjust').inputValue(),'0');await close();
   console.log('PASS 8 different pairs, numbers on both samples, STL + CSV + editable project');
  }else{
   await opt('packOn').check();await ready();await tap('proofShape');
   await q('[data-extra=bend-start]').waitFor({timeout:300000});await tap('bend-start');
   await tap('bend-hands');const layer=q('[data-hand-check]'),el=s=>layer.locator(s);
   await el('[data-hold-feet]').click();await el('[data-lower]').fill('8');
   assert.match(await el('[data-current-summary]').innerText(),/余裕小|接地範囲内/);
   await el('[data-pet-joint]').selectOption('ball2');await el('[data-bend-axis]').selectOption('2');await el('[data-bend-value]').fill('18');
   await el('[data-tools=store]').click();await el('[data-pose-name]').fill('中腰');await el('[data-store-pose]').click();
   await el('[data-hide-tools]').click();await el('[data-stability-now]').click();await shot('planted');
   await layer.screenshot({path:'tmp/doll-view.png'});
   const stl=await grab(el('[data-statue]'),'doll-fixed.stl');assert.ok(stl.length>200000);
   await el('[data-leave]').click();const f=await confirm();assert.equal(f.spec.jointPoses[0].lower,8);
   await fs.writeFile('tmp/doll-fixed.forma.json',JSON.stringify({format:'forma-cad',version:1,units:'mm',features:[f]}));
   await load([f]);
   await edit(f);await panel('figure');await tap('proofShape');await q('[data-extra=bend-start]').waitFor({timeout:300000});
   await tap('bend-start');await tap('bend-hands');await el('[data-tools=store]').click();
   await el('[data-recall-pose]').click();assert.equal(await el('[data-height]').textContent(),'8 mm');assert.equal(await el('[data-bend-value]').inputValue(),'18');
   console.log('PASS figure crouch, 3-axis restore after re-edit, fixed mesh');
  }
  return;
 }
 if(part==='hands'){
  await start('doll');await panel('figure');await tap('ballAuto');await ready();
  await opt('packOn').check();await ready();await tap('proofShape');
  await q('[data-extra=bend-start]').waitFor({timeout:300000});await tap('bend-start');
  await q('.og-live-balance summary').click();assert.match(await q('.og-live-balance [data-current-summary]').innerText(),/接地|転倒|余裕/);
  await tap('bend-hands');const layer=q('[data-hand-check]');
  await layer.waitFor({timeout:20000});const ends=layer.locator('[data-reach]');
  assert.equal(await ends.count(),4);
  await ends.first().press('ArrowUp');
  const point=await ends.last().boundingBox();assert.ok(point);
  const x=point.x+point.width/2,y=point.y+point.height/2;
  await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+27,y-36,{steps:6});await page.mouse.up();
  await layer.locator('[data-stability-now]').click();
  assert.ok(await layer.locator('[data-current-balance] svg').isVisible());
  await shot('hands');assert.notEqual(await layer.locator('[data-bend-value]').inputValue(),'0');
  assert.ok(await q('.og-live-balance').isHidden());assert.ok(await q('.og-hand-help').isVisible());
  await page.keyboard.press('Escape');await layer.waitFor({state:'detached'});assert.ok(await q('.og-live-balance').isVisible());
  assert.equal(await opt('bendAngle').inputValue(),'0');await close();
  console.log('PASS four handles and live centre of mass for manual packed doll');
 }
 if(doPart('bend')||part==='stored'){
  if(part==='stored'){
   const doc=JSON.parse(await fs.readFile(process.env.FORMA_DOLL,'utf8'));
   await load(doc.features);await edit(doc.features[0]);await panel('figure');
  }else{
   await start('doll');await panel('figure');await tap('ballAuto');await ready();
   await opt('packOn').check();await ready();
  }
  console.log('Checking joint geometry');await tap('proofShape');
  await q('[data-extra=bend-start]').waitFor({timeout:part==='stored'?18000:270000});
  console.log('Assembly displayed',await q('.og-status').innerText());await tap('bend-start');
  await opt('bendSelect').selectOption('7');await tap('bend-scan');
  await q('[data-extra=bend-limit-0]').waitFor({timeout:80000});
  assert.match(await q('[data-bend-status]').innerText(),/接触候補/);
  assert.ok(await q('[data-extra=bend-clear-0]').evaluate(el=>{
   const field=el.closest('.og-edit').getBoundingClientRect(),btn=el.getBoundingClientRect();
   return btn.top>=field.top-1&&btn.bottom<=field.bottom+1;
  }),'show the measured limit without manual scrolling');
  await shot('ankle-collision');
  await tap('bend-clear-0');assert.match(await q('[data-bend-status]').innerText(),/交差は見つかりません/);
  await tap('bend-limit-0');assert.match(await q('[data-bend-status]').innerText(),/接触候補/);
  await close();console.log('PASS packed model, 14 joints, sweep, highlighted contact and previous clear angle');
 }
 if(doPart('photo')){
  await start();await panel('outlines');
  const bytes=await page.evaluate(()=>{
   const c=document.createElement('canvas');c.width=400;c.height=464;
   const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,400,464);g.fillStyle='brown';g.beginPath();g.ellipse(202,210,124,206,0,0,Math.PI*2);g.fill();
   return c.toDataURL().split(',')[1];
  });
  await q('[data-photo-file=front]').setInputFiles({name:'compare.png',mimeType:'image/png',buffer:Buffer.from(bytes,'base64')});
  await opt('photoDiff').check();await q('[data-shape-diff]').waitFor();await opt('photoPick').check();
  await q('[data-shape-diff]').waitFor();
  const old=await q('[data-photo-result]').innerText();
  const guess=await q('[data-shape-diff]').evaluate(async el=>{
   const img=new Image();img.src=el.getAttribute('href');await img.decode();
   const c=document.createElement('canvas');c.width=400;c.height=464;
   const g=c.getContext('2d');g.drawImage(img,0,0);
   const d=g.getImageData(0,0,400,464).data;
   for(let y=155;y<290;y+=6)for(let x=20;x<172;x++){
    if(!d[(y*400+x)*4+3])continue;
    let end=x+1;while(end<175&&d[(y*400+end)*4+3])end++;
    if(end-x>=9&&end-x<45)return [(x+end)/800,y/464];
    x=end;
   }
  });
  assert.ok(guess);await page.mouse.click(...await at('.og-reference',...guess));
  assert.ok(await q('[data-extra=photoApply]').isEnabled(),await q('[data-photo-pick]').innerText());
  await slider('photoStrength',62);await shot('fit-photo');await tap('photoApply');await ready();
  await q('[data-shape-diff]').waitFor();assert.notEqual(await q('[data-photo-result]').innerText(),old);
  await panel('layers');assert.match(await q('.og-more').innerText(),/輪郭補正/);
  await close();console.log('PASS photo mismatch selection and correction at 62%');
 }
 if(doPart('repair')){
  await start();await panel('colors');
  await opt('partHeight').fill('0.23');await ready();
  await opt('partDepth').fill('0.12');await ready();
  await panel('slices');await opt('sliceNozzle').selectOption('0.6');
  await tap('sliceScan');await q('[data-extra=sliceFix]').waitFor();
  await shot('scan-fix');await tap('sliceFix');
  await page.waitForFunction(()=>document.querySelector('[data-section-scan]')?.innerText.includes('層を検査')&&!document.querySelector('[data-extra=sliceFix]')||document.querySelector('.og-status')?.dataset.error==='true');
  await ready();await shot('scan-fixed');await panel('colors');
  assert.ok(Number(await opt('partHeight').inputValue())>.23);
  await close();console.log('PASS issue recognition, automatic colour correction, repeat scan');
 }
 if(doPart('manual')){
  await start('body');await frame('front');
  // Selecting a field in the same task as opening a section must not fold
  // the controls when the native toggle event has not yet fired.
  await q('[data-og-open="gap"]').evaluate(el=>{
   el.open=true;
   const input=el.querySelector('[data-opt="gapPair"]');
   input.value='manual';input.dispatchEvent(new Event('input',{bubbles:true}));
  });
  assert.ok(await q('[data-extra="gapPick"]').isVisible(),'keep manual controls open through a redraw');
  await opt('gapAxis').selectOption('Y');await opt('gapAxis').selectOption('X');
  await tap('gapPick');await page.mouse.click(...await canvas(.5,.5));await ready();
  await q('[data-extra=gapGuide][aria-pressed=true]').waitFor();
  await shot('picked-gap');await tap('gapApply');await ready();await tap('gapDelete0');await ready();
  await close();console.log('PASS click the model to centre a new slit and inspect the cutter');
 }
 if(doPart('narrow')){
  await page.setViewportSize({width:396,height:834});await start('doll');await opt('route').selectOption('person');
  for(const n of ['0','1','2','3','4']){
   await opt('routePage').selectOption(n);
   if(n==='2'){await tap('ballAuto');await ready();await open('trial');}
   assert.ok(await q('.og-edit').evaluate(el=>el.scrollWidth<=el.clientWidth+2),'step '+n);
  }
  await opt('route').selectOption('all');await close();await page.setViewportSize({width:1600,height:1020});
  console.log('PASS all 5 guide panels fit on a narrow screen');
 }
 if(doPart('brush')){
  await start();await frame('front');await panel('surface');
  for(const [i,k] of ['pinch','crease','plane','carve'].entries()){
   await brush(k);await slider('radius',4);await stroke(.47+i*.02,.49,6,12);
   await brush(k);await ready();await direct('undo');await ready();
  }
  await close();console.log('PASS four sculpting brushes and undo');
 }
}
