export async function tutorialUI({page,assert,q,ready,show,save,commit}){
 const modal=page.locator('.og-tutorial');
 const find=s=>modal.locator(s),button=k=>find('[data-tutor="'+k+'"]:visible'),tap=k=>button(k).click();
 const wait=async(k,phase='question')=>{
  await page.waitForFunction(([k,p])=>{
   const d=document.querySelector('.og-tutorial');
   return d&&!d.querySelector('[aria-busy=true]')&&(d.dataset.phase==='failed'||
    (d.dataset.phase===p&&(!k||d.dataset.lesson===k)));
  },[k,phase],{timeout:90000});
  assert.equal(await modal.getAttribute('data-phase'),phase,await find('.ot-lesson').innerText());
 };
 const shot=k=>modal.screenshot({path:'tmp/tutorial-'+k+'.png'});
 const select=k=>q('[data-beginner="'+k+'"]').click();
 const open=async()=>{await q('[data-tutor=open]').click();await modal.waitFor();};
 const advance=async k=>{await wait(null,'passed');await tap('next');await wait(k,k?'question':'end');};
 const widths=async w=>{
  const over=await modal.evaluate(d=>[...d.querySelectorAll('header,.ot-home,.ot-lesson,.ot-stage,.ot-tools,footer,button,.ot-action,label')]
   .filter(e=>e.offsetWidth&&e.scrollWidth>e.clientWidth+2).map(e=>[e.className,e.innerText,e.scrollWidth,e.clientWidth]));
  assert.deepEqual(over,[],w+'px overflow '+JSON.stringify(over));
 };
 const marker=async i=>{
  const marker=find('.ot-marks i').nth(i);await marker.waitFor();
  const rect=await marker.boundingBox();return [rect.x+rect.width/2,rect.y+rect.height/2];
 };
 const brushStroke=async()=>{
  const [x,y]=await marker(0);await page.mouse.move(x,y);await page.mouse.down();
  await page.mouse.move(x+8,y-2,{steps:6});await page.mouse.up();
 };
 const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('forma.organic.tutorial.v1')));
 const set=async(width,height)=>{await page.setViewportSize({width,height});};
 try{
  await set(1420,900);
  if(process.argv.includes('--options')){
   await page.keyboard.press('Control+k');
   await page.locator('dialog[open] [data-query]:visible').fill('うさぎ');
   await page.locator('dialog[open] [data-results] button').filter({hasText:'有機造形'}).first().click();
   await ready();
   for(const [w,h] of [[320,634],[375,700],[620,360],[670,790],[780,670],[1280,800]]){
    await set(w,h);const entry=q('[data-tutor=open]');
    const ok=await entry.evaluate(b=>{
     const r=b.getBoundingClientRect(),d=b.closest('dialog').getBoundingClientRect();
     return r.width>0&&r.x>=d.x&&r.right<=d.right&&r.top>=d.top&&r.bottom<=d.bottom;
    });
    assert.ok(ok,'practice opens inside '+w);
   }
   await select('switch');await ready();await open();
   await tap('start-cub');await tap('menu');await button('start-rabbit').waitFor();
   await tap('start-rabbit');await wait('sample');await tap('pick-rabbit');await advance('front');
   await tap('view-front');await advance('ears');
   await set(620,360);await widths(620);
   await tap('view-top');await tap('demo');await wait('ears','demo');await tap('next');await wait('ears');
   const selectPart=find('[data-tutor-field=part]');
   await selectPart.selectOption('head');assert(await button('next').isDisabled());
   await selectPart.selectOption('ears');await advance('angle');await widths(620);
   await page.emulateMedia({reducedMotion:'no-preference'});
   await tap('demo');await find('.ot-finger').waitFor();await tap('menu');await button('start-cub').waitFor();
   await tap('start-cub');await wait('inflate');await widths(620);await shot('landscape');
   await find('[data-brush=inflate]').click();await advance('dab');
   await set(320,634);await widths(320);await shot('narrow');
   await tap('demo');await wait('dab','demo');assert.equal((await saved()).cub.cursor,1);
   await tap('next');await wait('dab');await tap('dot');await advance('undo');
   await tap('undo');await advance('redo');await page.keyboard.press('Control+Shift+z');await advance('smooth');
   await tap('back');await wait('redo');await tap('menu');
   await tap('restart-cub');await tap('yes');await wait('inflate');
   assert.equal((await saved()).cub.cursor,0);assert.equal((await saved()).rabbit.cursor,3);
   await page.keyboard.press('Escape');await modal.waitFor({state:'detached'});await ready();
   console.log('PASS full editor, compact and landscape, menu during demo, dropdown, keyboard, one press and course reset');
   await set(1220,800);
   await page.emulateMedia({reducedMotion:'reduce'});
   await page.evaluate(()=>{
    const original=Storage.prototype.setItem;
    Storage.prototype.setItem=function(k,v){
     if(k==='forma.organic.tutorial.v1')throw new Error('Storage unavailable');
     return original.call(this,k,v);
    };
   });
   await open();await tap('start-kakapo');await wait('height');await tap('demo');await wait('height','demo');
   await tap('next');await wait('height');await find('[data-tutor-field=height]').fill('80');await tap('height');await advance('lock');
   await tap('menu');assert.match(await find('.ot-home .ot-storage').innerText(),/保存できません/);
   await tap('start-kakapo');await wait('lock');await tap('close');await ready();
   console.log('PASS no motion and session progress when browser storage is unavailable');
   return;
  }
  await show();await ready();
  await page.locator('#organic-dialog').screenshot({path:'tmp/tutorial-entry.png'});
  await select('sample-cat');await ready();await select('next');await select('next');
  const size=q('[data-beginner-size]');await size.fill('83.5');
  await open();await shot('home');assert.equal(await find('.ot-card').count(),3);
  for(const w of [320,360,760,1280]){await set(w,w<740?690:834);await widths(w);}
  await tap('start-rabbit');await wait('sample');await shot('sample');
  await tap('pick-cat');assert(await button('next').isDisabled());await tap('hint');assert(await find('.ot-tip').isVisible());
  await tap('pick-rabbit');await advance('front');
  await tap('view-side');assert(await button('next').isDisabled());await tap('view-front');await advance('ears');
  await shot('ears');
  const [x,y]=await marker(0);await page.mouse.click(x,y);await advance('angle');
  await tap('demo');await wait('angle','demo');assert.equal((await saved()).rabbit.cursor,3);
  assert.equal(await find('output').innerText(),'20°');await tap('before');
  assert.equal(await button('before').getAttribute('aria-pressed'),'true');
  await tap('before');assert.equal(await button('before').getAttribute('aria-pressed'),'false');
  await tap('next');await wait('angle');const slide=find('[data-tutor-field=angle]');
  assert.equal(await slide.inputValue(),'11');await slide.fill('12');assert(await button('next').isDisabled());
  await slide.fill('18');await advance('smile');await tap('smile');await advance('wave');
  await tap('wave');await wait('wave','passed');await tap('before');await advance(null);await shot('rabbit-finished');
  await tap('use');await tap('cancel');await tap('close');await modal.waitFor({state:'detached'});
  assert.equal(await size.inputValue(),'83.5');assert(await q('#organic-apply').isDisabled());
  console.log('PASS ear hit, hints, replay without credit, required actions, pending size untouched');
  await open();await tap('start-cub');await wait('inflate');await find('[data-brush=inflate]').click();await advance('dab');
  await shot('brush');await brushStroke();await wait('dab','passed');
  await tap('view-side');await tap('before');await shot('undo-compare');await tap('before');await advance('undo');
  await page.keyboard.press('Control+z');await advance('redo');await tap('redo');await advance('smooth');
  await find('[data-brush=smooth]').click();await advance('polish');await brushStroke();await advance('stop');
  await tap('stop');await advance(null);
  assert.equal((await saved()).cub.finished,true);await tap('menu');await tap('start-kakapo');await wait('height');
  const height=find('[data-tutor-field=height]');await height.fill('8');await tap('height');assert(await button('next').isDisabled());
  await height.fill('80');await height.press('Enter');await advance('lock');
  await find('[data-tutor-field=lock]').check();await advance('mono');await tap('close');
  assert.equal(await size.inputValue(),'83.5');
  console.log('PASS two real brush strokes, undo and redo within practice, saved checkpoint');
  await page.reload();await page.locator('canvas[data-engine]').waitFor();
  await show();await ready();await q('[data-copy=continue]').waitFor();
  await set(360,742);await open();await widths(360);await shot('resume');
  assert.match(await button('start-kakapo').innerText(),/続き/);
  await tap('restart-kakapo');await page.keyboard.press('Escape');assert(await modal.isVisible());
  await tap('start-kakapo');await wait('mono');await widths(360);await shot('mono');
  await find('[data-tutor-field=mono]').check();await advance('check');
  await tap('check');await wait('check','passed');
  assert(await find('.ot-scan section').count()>=4);await shot('diagnosis');
  await advance('create');await tap('create');await advance(null);await shot('completed-mobile');await widths(360);
  await tap('menu');assert.match(await find('.ot-count').innerText(),/3 \/ 3/);
  await set(1430,940);await tap('start-rabbit');await wait('sample');await tap('menu');
  assert.equal((await saved()).rabbit.completed.angle,18);await tap('review-rabbit');await wait(null,'end');await tap('use');await tap('yes');
  await modal.waitFor({state:'detached'});await ready();
  await q('[data-beginner-part]').selectOption('ears');
  assert.equal(await q('[data-beginner-range=ear-angle]').inputValue(),'18');
  await q('[data-direct=undo]').click();await ready();await q('[data-direct=redo]').click();await ready();
  await select('next');await ready();await commit();
  const actual=await save();assert.equal(actual.features.length,1);
  const feature=actual.features[0];assert.equal(feature.spec.animal,'rabbit');assert.equal(feature.spec.ears.angle,18);
  assert.equal(feature.spec.quickPose.name,'wave');assert.ok(!feature.spec.tutorial);assert.ok(feature.outputs.every(o=>o.brep));
  console.log('PASS progress on reload, compact 360px, 80mm, preflight, practice solid isolated, confirmed transfer and real editable CAD output');
 }catch(e){
  console.log('Tutorial status',await modal.allInnerTexts().then(rows=>rows.join(' ').slice(-621)));
  await page.screenshot({path:'tmp/tutorial-error.png'}).catch(()=>{});throw e;
 }
}
