// node tests/organic-browser.mjs --start
// Actual drawer, pointer gestures, kernel, file output and history editor.
export async function startUI({page,q,assert,ready,launch,save,commit,load,defaults}){
 const click=s=>q(s).first().click(),path=k=>click('[data-start="'+k+'"]'),origin=k=>click('[data-origin="'+k+'"]');
 const action=k=>click('[data-beginner="'+k+'"]'),forward=()=>action('next');
 const mm=k=>q('[data-origin-mm="'+k+'"]'),set=(k,v)=>mm(k).fill(String(v));
 const home=q('.og-home'),next=q('[data-beginner=next]'),canvas=q('.og-view > canvas[data-engine]');
 const shot=async name=>{
  if(process.env.FORMA_START_SHOTS)await page.locator('#organic-dialog').screenshot({path:'tmp/entry-'+name+'.png'});
 };
 const stage=async n=>assert.equal(await q('.og-steps button[aria-current=step]').getAttribute('data-beginner'),'step-'+n);
 const fit=async(width,height=844)=>{
  await page.setViewportSize({width,height});
  for(const key of ['.og-title','.og-home','.og-steps','.og-body','.og-foot','.og-edit','.og-stage']){
   const area=q(key);if(!await area.isVisible())continue;
   assert.ok(await area.evaluate(e=>e.scrollWidth<=e.clientWidth+1),key+' overflow at '+width);
  }
 };
 async function gesture(...points){
  const r=await canvas.boundingBox();
  for(const [i,[x,y]] of points.entries()){
   await page.mouse.move(r.x+r.width*x,r.y+r.height*y,{steps:i?6:1});
   if(!i)await page.mouse.down();
  }
  await page.mouse.up();
 }
 const redo=()=>click('[data-direct=redo]'),undo=()=>click('[data-direct=undo]');
 const open=async name=>{await launch();await home.waitFor();await path(name);};
 const reopen=async id=>{
  await page.locator('[data-history-feature="'+id+'"] .row-label').first().dispatchEvent('click');
  await ready();await stage(2);
 };
 const close=()=>click('[data-action=close]');
 const checked=async()=>{
  await commit();
  const p=await save(),f=p.features.at(-1);
  assert.ok(f.outputs.length&&f.outputs.every(o=>o.brep));
  assert.equal(f.spec.type,'organic');assert.ok(!f.spec.lesson&&!f.spec.way);
  return {p,f};
 };
 await launch();await home.waitFor();
 assert.equal(await q('.og-home-way:visible').count(),6);
 await shot('home');await fit(390);await shot('mobile');await fit(320,620);
 await path('solid');await q('.og-home-question').waitFor();
 assert.match(await q('.og-home-question').innerText(),/ソリッドがありません/);
 await page.keyboard.press('Escape');assert.ok(await home.isVisible());
 await fit(1366,920);
 await path('basics');await ready();await stage(1);
 await origin('box');await ready();
 await set('size',-5);await origin('resize');
 assert.equal(await q('.og-status').getAttribute('data-error'),'true');
 await set('size',35);await page.keyboard.press('Enter');await ready();
 assert.equal(await mm('size').inputValue(),'35');
 await origin('empty');if(await q('[data-origin=confirm]').isVisible())await origin('confirm');
 await q('.og-first-cue:visible').waitFor();
 assert.ok(await next.isDisabled());assert.ok(await q('#organic-apply').isHidden());
 await gesture([.62,.41]);await ready();assert.equal(await mm('size').inputValue(),'24');
 await undo();assert.ok(await next.isDisabled());await redo();await ready();
 await origin('cylinder');if(await q('[data-origin=confirm]').isVisible())await origin('confirm');
 await ready();await set('size',32);await set('height',48);
 assert.match(await next.innerText(),/寸法を反映/);await forward();await ready();await stage(1);
 await fit(375);await shot('seed-phone');await fit(1366,920);await shot('seed');
 await path('menu');await path('ink');await path('replace');await q('.og-first-cue').waitFor();
 await close();await page.locator('#organic-dialog').waitFor({state:'hidden'});
 await launch();await click('.og-home [data-copy=continue]');await ready();await stage(1);
 assert.equal(await mm('height').inputValue(),'48');assert.equal(await mm('size').inputValue(),'32');
 await forward();await stage(2);await click('[data-frame=front]');
 await gesture([.59,.44],[.68,.38]);await ready();await forward();await stage(3);
 const {p:project,f:cylinder}=await checked();
 assert.deepEqual(cylinder.spec.blobs[0].slice(3),[32,32,48]);
 assert.deepEqual(cylinder.spec.blobShapes,['cylinder']);
 assert.equal(cylinder.spec.surface.length,1);
 await load(project.features);await reopen(cylinder.id);
 await action('back');assert.equal(await mm('height').inputValue(),'48');
 await close();
 console.log('PASS six entrances, empty plane, base dimensions, creation and re-edit');
 await open('clay');await ready();await stage(2);
 assert.equal(await q('.og-quick [data-brush=grab]').getAttribute('aria-pressed'),'true');
 await fit(375);await shot('clay-phone');await fit(1366,920);await shot('clay');
 await q('[data-origin-range=radius]').fill('14');await q('[data-origin-range=power]').fill('72');
 await q('[data-origin-mirror]').check();
 await gesture([.57,.40],[.62,.30]);await ready();
 await path('menu');await path('ink');await q('[data-start=replace]').waitFor();
 await path('cancel');await path('return');await stage(2);
 await path('menu');await path('clay');await path('continue-clay');await ready();
 await path('menu');await path('basics');await path('replace');await ready();
 await undo();await ready();await stage(2);
 await forward();await stage(3);
 const {f:clay}=await checked();
 assert.deepEqual(clay.spec.blobs[0].slice(3),[40,40,40]);
 assert.equal(clay.spec.surface.length,1);assert.equal(clay.spec.surface[0].radius,14);
 assert.ok(clay.spec.surface[0].mirror);assert.equal(clay.spec.surface[0].strength,.72);
 console.log('PASS direct clay, symmetry, safe path switch and undo');
 await open('ink');await stage(1);
 assert.ok(await next.isDisabled());await set('pen',12);
 await gesture([.3,.37],[.48,.27],[.62,.35],[.58,.44],[.41,.57],[.42,.66],[.55,.72],[.65,.65]);await ready();
 await undo();assert.ok(await next.isDisabled());await redo();await ready();
 await set('first',16);await set('last',5);await forward();await ready();await shot('drawn');
 await forward();await stage(2);
 const ring=q('[data-og-ring]');
 await ring.waitFor();
 await click('.og-quick [data-brush=inflate]');assert.ok(await ring.isHidden());
 await origin('off');await ring.waitFor();
 await click('.og-quick [data-brush=smooth]');await page.keyboard.press('Escape');await ring.waitFor();
 await forward();await stage(3);assert.ok(await ring.isHidden());await shot('finish');
 const {f:ink}=await checked();
 assert.ok(ink.spec.points.length>2);assert.equal(ink.spec.points[0][3],16);assert.equal(ink.spec.points.at(-1)[3],5);
 assert.equal(ink.spec.blobs.length,0);
 await reopen(ink.id);await q('[data-handle]').first().waitFor();await action('back');assert.equal(await mm('first').inputValue(),'16');await close();
 console.log('PASS freehand, taper, blank undo/redo and completion');
 await open('samples');await ready();assert.ok(await q('[data-beginner=sample-cub]').isVisible());
 await action('sample-cat');await ready();await forward();await stage(2);await close();
 const base={...defaults,kind:'extrusion',profile:'rect',width:35,height:24,depth:25};
 await load([{...base,id:'piece1',name:'最初の部品',x:0},{...base,id:'piece2',name:'二番目の部品',x:55}]);
 await open('solid');await ready();await q('[data-origin-source]').selectOption('piece2');await ready();
 assert.ok(await q('[data-origin-keep]').isChecked());await shot('solid');
 await forward();await click('[data-frame=front]');await q('[data-origin-mirror]').check();
 await gesture([.60,.5],[.66,.42]);await ready();
 await forward();const {f:part}=await checked();
 assert.deepEqual(part.spec.targets,['piece2']);
 assert.ok(Math.abs(part.spec.plane.offset-55)<.001);assert.ok(part.spec.surface[0].mirror);assert.ok(part.spec.keep);assert.equal(part.spec.surface.length,1);
 console.log('PASS samples and sculpting only the selected solid');
 await open('photo');await stage(1);
 const img=await page.evaluate(()=>{
  const c=document.createElement('canvas');c.width=260;c.height=300;
  const g=c.getContext('2d');g.fillStyle='#af7132';g.beginPath();g.ellipse(130,150,82,129,0,0,Math.PI*2);g.fill();
  return c.toDataURL().split(',')[1];
 });
 await q('[data-camera=front]').setInputFiles({name:'profile.png',mimeType:'image/png',buffer:Buffer.from(img,'base64')});
 await q('[data-photograph=front] [data-trace-settings]').waitFor();
 await q('[data-trace-color]').selectOption('0');
 await forward();await q('[data-trace-use]').waitFor({timeout:60000});
 assert.match(await next.innerText(),/採用して調整/);
 await shot('photo');await forward();await ready();await stage(2);
 await forward();const {f:photo}=await checked();
 assert.deepEqual(photo.spec.photoRecipe.views,['front']);
 assert.ok(photo.spec.outlines);
 console.log('PASS taking a single front photo through to a saved solid');
 await open('basics');await ready();await origin('cylinder');await ready();
 await set('height',52);await set('size',33);await forward();await ready();
 await forward();await stage(2);
 await gesture([.48,.44],[.45,.4]);await ready();
 for(const [j,k] of ['inflate','deflate','smooth'].entries()){
  await click('.og-quick [data-brush='+k+']');await q('[data-origin-range=power]').fill('30');
  await gesture([.46+j*.04,.49],[.53+j*.04,.51]);await ready();
 }
 await forward();await stage(3);await close();await action('keep');
 await page.locator('#organic-dialog').waitFor({state:'hidden'});
 // Same document, no new CAD feature until the user explicitly commits.
 await launch();await click('.og-home [data-copy=continue]');await ready();await stage(3);
 await action('back');await action('back');assert.equal(await mm('height').inputValue(),'52');
 await forward();await stage(2);await forward();await stage(3);
 const {f:restored}=await checked();
 assert.deepEqual(restored.spec.surface.map(b=>b.brush),['grab','inflate','deflate','smooth']);
 console.log('PASS preserving dimensions, step and all four brushes through draft recovery');
 await launch();await path('full');await ready();await close();
 await launch();await ready();await path('menu');await path('ink');await stage(1);
 await page.keyboard.press('Escape');await q('[data-origin=sketch][aria-pressed=false]').waitFor();
 await forward();await gesture([.33,.44],[.42,.33],[.6,.55],[.67,.47]);await ready();
 await forward();await stage(2);await action('switch');await ready();await action('switch');await ready();
 await stage(2);await ring.waitFor();await forward();await checked();
 console.log('PASS return from full editor, cancelled stroke and resume');
 await open('basics');await ready();await origin('cylinder');await ready();
 await action('switch');await ready();
 await click('[data-preset=cub]');await ready();await action('switch');await ready();await stage(2);
 await action('back');assert.ok(await q('[data-beginner=sample-cub]').isVisible());
 assert.equal(await mm('height').count(),0);
 await close();if(await q('[data-beginner=discard]').isVisible())await action('discard');
 console.log('PASS switching from a cylinder to a preset in the full editor');
}
