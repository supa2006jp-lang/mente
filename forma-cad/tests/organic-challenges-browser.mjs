export async function challengesUI({page,assert,q,ready,show,commit,save}){
 const modal=page.locator('.og-tutorial'),loc=k=>modal.locator(k);
 const tap=k=>loc('[data-tutor="'+k+'"]:visible').click();
 const b=k=>loc('[data-ws="'+k+'"]');
 const f=k=>loc('[data-ws-field="'+k+'"]');
 const set=(width,height)=>page.setViewportSize({width,height});
 const shot=n=>modal.screenshot({path:'tmp/lesson-'+n+'.png'});
 const open=async()=>{await q('[data-tutor=open]').click();await modal.waitFor();};
 const wait=async()=>{
  await page.waitForFunction(()=>{const d=document.querySelector('.og-tutorial');return d&&d.dataset.workshop&&!d.querySelector('[aria-busy=true]')&&d.querySelector('.ow-report,.ow-error');},null,{timeout:75000});
  const error=loc('.ow-error:visible');assert.ok(!await error.count(),await loc('.ot-lesson').innerText());
 };
 const change=async(k,x)=>{
  if((await f(k).getAttribute('type'))==='range')
   await f(k).evaluate((e,n)=>{e.value=String(n);for(const ev of ['input','change'])e.dispatchEvent(new Event(ev,{bubbles:true}));},x);
  else await f(k).selectOption(x);
  await wait();
 };
 const press=async k=>{await b(k).click();await wait();};
 const check=async pass=>{await wait();assert.equal(await loc('.ow-report').getAttribute('data-cleared'),String(pass),await loc('.ot-lesson').innerText());};
 const sizes=async()=>{
  const over=await modal.evaluate(d=>[...d.querySelectorAll('header,.ot-home,.ot-lesson,.ot-stage,.ot-tools,.ow-choices,button,label,.ow-fields')]
    .filter(e=>e.offsetWidth&&e.scrollWidth>e.clientWidth+2).map(e=>[e.className,e.innerText,e.scrollWidth,e.clientWidth]));
  assert.deepEqual(over,[]);
 };
 try{
  await set(1420,900);await show();await ready();await open();
  for(const g of ['build','repair','free']){
   await b('group-'+g).click();assert.equal(await loc('.ot-card').count(),3);await shot(g);
  }
  await press('start-greet');await check(false);
  await b('hint').click();await loc('.ow-hint').waitFor();
  await loc('[data-ws-height]').fill('70');await page.keyboard.press('Enter');await wait();
  await change('pose','wave');await change('face','smile');await check(true);await shot('cat');
  await tap('undo');await check(false);await tap('redo');await check(true);
  await press('next');await change('left',21);await tap('close');await modal.waitFor({state:'hidden'});await open();
  await b('group-free').click();await press('start-listen');assert.equal(await f('left').inputValue(),'21');
  await change('pose','sit');await check(true);
  await press('next');await change('shape','round');await change('belly',115);await change('pose','raise');await check(true);
  await shot('penguin');console.log('PASS three free challenges in non-linear order, undo, redo, resume and measured goals');
  await press('next');await press('add-ball');await press('add-ears');await change('earSize',17);await press('add-face');await check(true);await shot('bear');
  await press('next');
  const pad=loc('.ow-pad svg');await pad.waitFor();const r=await pad.boundingBox();await shot('draw');
  await page.mouse.move(r.x+.2*r.width,r.y+.58*r.height);await page.mouse.down();
  for(let n=1;n<=36;n++)await page.mouse.move(r.x+(.2+n/60)*r.width,r.y+(.55-.12*Math.sin(n*.21))*r.height);
  await page.mouse.up();await check(false);await change('tip',5);await check(true);await shot('tail');
  await press('next');await press('add-axis');await change('length',120);await change('arch',9);await change('lip',5);await check(true);
  await shot('grip');console.log('PASS ball, drawn 3D path with taper and custom curved grip');
  await press('next');await check(false);await tap('view-side');await shot('eye');
  await change('gap',0);await check(true);await press('next');await check(false);await change('depth',8);await check(true);
  await press('next');await check(false);await shot('balance');
  await press('level');await check(true);
  await b('reset').click();await tap('yes');await check(false);await press('level');await check(true);
  for(const [w,h] of [[320,634],[390,844],[700,380],[1100,820]]){await set(w,h);await sizes();if(w===390)await shot('mobile');}
  await b('use').click();await tap('cancel');await check(true);
  console.log('PASS floating eye, thin ear and physical balance exercises, retry, narrow layout and transfer cancellation');
  await tap('menu');await b('group-free').click();await press('start-greet');await check(true);
  await b('use').click();await tap('yes');await modal.waitFor({state:'hidden'});await ready();
  await q('[data-beginner=next]').click();await ready();
  assert.equal(+(await q('[data-beginner-size]').inputValue()),70);
  await commit();const file=await save(),s=file.features.at(-1).spec;
  assert.equal(s.animal,'cat');assert.equal(s.quickPose.name,'wave');assert.equal(s.sizeLock.mm,70);
  assert.ok(file.features.at(-1).outputs.length>=5);
  console.log('PASS course hand-off to an editable multicolour CAD solid with height lock');
 }catch(err){
  console.log((await modal.innerText({timeout:1200}).catch(()=>'' )).slice(-860));await shot('error').catch(()=>{});throw err;
 }
}
