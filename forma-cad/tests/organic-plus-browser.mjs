// Run via node tests/organic-browser.mjs --plus[=layers|photos|rig|color|layout].
export async function organicPlus({page,assert,q,key,ready,preset,save,show,load,panel,opt,tap,frame,brush,direct,shot,slider,at,canvas,path,stroke,confirm,close,edit,box}){
 const arg=process.argv.find(k=>k.startsWith('--plus='))?.split('=')[1],run=k=>!arg||arg===k;
 const hit=async(x,y)=>{await page.mouse.click(...await canvas(x,y));await ready();};
 const source=async()=>{
  await show();await ready();await panel('surface');await opt('source').selectOption('sample');await tap('useBody');await ready();await frame('top');
 };
 if(run('layers')){
  await show();await ready();await preset('torso');await ready();await frame('front');
  await panel('surface');await brush('fur');await opt('brushMirror').check();
  await slider('radius',4);await opt('spacing').fill('3.5');await opt('reliefDepth').fill('0.45');
  for(const [i,k] of ['fur','feather','scales'].entries()){
   if(i)await brush(k);
   await stroke(.54,.435+i*.059,34,12);
  }
  await shot('patterns');
  await brush('scale');await slider('radius',14);await opt('scaleDepth').fill('6');await slider('localScale',112);await hit(.5,.47);
  await brush('rebuild');await slider('radius',4);await hit(.5,.48);
  await panel('layers');assert.equal(await q('.og-layer').count(),5);
  await tap('layerPick-surface1');await opt('layerName').fill('右の羽');await opt('layerName').press('Tab');
  await slider('layerPower',42);await ready();await opt('layerMirror').uncheck();await ready();
  await tap('layerShow-surface0');await ready();assert.equal(await q('[data-extra=layerShow-surface0]').getAttribute('aria-pressed'),'false');
  await tap('layerRemove');await ready();assert.equal(await q('.og-layer').count(),4);
  await direct('undo');await ready();assert.equal(await q('.og-layer').count(),5);
  await tap('layerPick-surface1');assert.equal(await opt('layerName').inputValue(),'右の羽');
  await opt('layerFollow').uncheck();await ready();await opt('layerFollow').check();await ready();
  await shot('layer-panel');await panel('base');await q('.og-values summary').click();
  await key('blobs.0.3').fill('30');await ready();
  const f=await confirm(),s=f.spec.surface;
  assert.equal(s.length,5);assert.equal(s[1].strength,.42);assert.equal(s[1].mirror,false);
  assert.equal(s[1].name,'右の羽');assert.equal(s[0].hidden,true);assert.equal(s[0].mirror,true);
  assert.equal(s[3].scale,1.12);assert.equal(s[4].brush,'rebuild');assert.ok(s[2].pins.length);
  await load((await save()).features);await edit(f);await panel('layers');
  assert.equal(await q('.og-layer').count(),5);await close();
  console.log('PASS skin tracking, three direction brushes, scale, remesh, mirrored layers, hide, delete, undo, change base, save and reopen');
 }
 if(run('photos')){
  await show();await ready();await panel('outlines');
  const raster=await page.evaluate(()=>{
   const c=document.createElement('canvas');c.width=300;c.height=360;
   const ctx=c.getContext('2d');ctx.fillStyle='#cc925b';ctx.beginPath();ctx.ellipse(148,185,99,152,0,0,2*Math.PI);ctx.fill();
   return c.toDataURL().split(',')[1];
  });
  for(const k of ['front','side']){
   const pad='[data-outline='+k+']';
   await q('[data-photo-file='+k+']').setInputFiles({name:'sample.png',mimeType:'image/png',buffer:Buffer.from(raster,'base64')});
   await q(pad+' image').waitFor();
   await q('[data-photo=opacity][data-for='+k+']').evaluate(e=>{e.value='35';e.dispatchEvent(new Event('input',{bubbles:true}));});
   assert.equal(await q(pad+' image').getAttribute('opacity'),'0.35');
   await q('[data-photo-button=wide][data-for='+k+']').click();
   await q(pad).scrollIntoViewIfNeeded();
   const outline=[[.49,.08],[.27,.14],[.16,.43],[.22,.74],[.49,.91],[.74,.83],[.87,.43],[.75,.16],[.49,.08]];
   await path(await Promise.all(outline.map(p=>at(pad,...p))));
   await q('[data-photo-button=wide][data-for='+k+']').click();
  }
  await shot('references');assert.equal(await opt('keepPhotos').isChecked(),false);
  await tap('buildPads');await ready();await frame('front');
  await tap('overlay-front');const overlay=q('.og-reference');await overlay.waitFor({state:'visible'});
  assert.equal(await overlay.locator('image').getAttribute('opacity'),'0.35');
  assert.equal(await overlay.locator('polygon').count(),1);
  const before=(await overlay.boundingBox()).width;
  await page.mouse.move(...await canvas(.5,.5));await page.mouse.wheel(0,-130);
  await page.waitForFunction(w=>document.querySelector('.og-reference').getBoundingClientRect().width>w,before);
  await frame('side');await shot('overlaid-photo');assert.equal(await overlay.getAttribute('data-orientation'),'side');
  await frame('iso');await overlay.waitFor({state:'hidden'});await frame('front');
  await opt('overlayLine').uncheck();assert.equal(await overlay.locator('polygon').count(),0);
  await q('.og-overlay-off').click();await overlay.waitFor({state:'hidden'});
  await opt('keepPhotos').check();await tap('buildPads');await ready();
  const f=await confirm();assert.equal(f.spec.referencePictures.front.opacity,35);
  await load((await save()).features);await edit(f);await panel('outlines');
  assert.equal(await q('[data-outline] image').count(),2);
  await opt('keepPhotos').uncheck();await tap('buildPads');await ready();
  const f2=await confirm();assert.equal(f2.spec.referencePictures,undefined);
  console.log('PASS load two raster underlays, adjust, trace, opt in, reload and remove embedded photos');
 }
 if(run('rig')){
  await show();await ready();await preset('limb');await ready();await frame('side');await panel('move');
  await opt('ik').check();await opt('ikPole').selectOption('Y');
  await q('[data-tip="points.3"]').waitFor();
  const [x,y]=await at('[data-handle="points.3"]');
  await path([[x,y],[x-63,y-74]]);await ready();await shot('reach');
  const f=await confirm(),a=f.spec.points;
  const lengths=rows=>rows.slice(1).map((p,i)=>Math.hypot(...p.slice(0,3).map((x,k)=>x-rows[i][k])));
  const start=[[0,0,31],[0,0,19],[0,-1,9],[0,-5,6]],len=lengths(start);
  assert.ok(lengths(a).every((n,i)=>Math.abs(len[i]-n)<.001));
  assert.ok(Math.abs(a[3][2]-6)>1);assert.ok(Math.abs(a[1][1])>.1);
  console.log('PASS drag endpoint and keep each limb segment length');
 }
 if(run('color')){
  await load([box]);await source();
  await brush('guard');await opt('guardKind').selectOption('auto');await opt('guardMargin').fill('1.4');
  await hit(.5,.5);await opt('guardIndex').waitFor();await shot('auto-protect');
  assert.equal(await opt('guardIndex').locator('option').count(),1);await tap('guardRemove');await ready();
  await panel('colors');await slider('ink1','#16436c');
  await opt('regionInk').selectOption('1');await brush('region');await hit(.39,.5);
  await opt('partName').fill('目');await opt('partName').press('Tab');
  await opt('regionMode').selectOption('lasso');await opt('regionInk').selectOption('2');
  await path(await Promise.all([[.48,.48],[.54,.43],[.54,.56],[.5,.52],[.48,.48]].map(p=>canvas(...p))));await ready();
  assert.equal(await opt('regionIndex').locator('option').count(),2);
  await opt('regionInk').selectOption('3');await opt('regionMode').selectOption('oval');await hit(.625,.54);
  assert.equal(await opt('regionIndex').locator('option').count(),3);
  await tap('partShow');await ready();await tap('partShow');await ready();await shot('colors');
  const f=await confirm();assert.equal(f.outputs.length,4);assert.equal(f.spec.regions[1].kind,'lasso');
  assert.equal(f.spec.regions[0].name,'目');assert.equal(f.spec.inks[1],'#16436c');
  assert.deepEqual(f.outputs.map(o=>o.materialColor.color),f.spec.inks);
  await load((await save()).features);await edit(f);await panel('colors');assert.equal(await opt('regionIndex').locator('option').count(),3);
  await tap('partRemove');await ready();assert.equal(await opt('regionIndex').locator('option').count(),2);await close();
  console.log('PASS CAD surface detection, oval and lasso, four coloured BREP bodies, save, reopen and edit');
 }
 if(run('layout')){
  await show();await ready();await panel('surface');await brush('fur');await frame('front');await stroke(.49,.51,17,0);
  for(const [width,height] of [[1366,768],[930,600],[375,734],[320,640]]){
   await page.setViewportSize({width,height});
   for(const p of ['surface','outlines','layers','colors','move']){
    await panel(p);if(p==='surface')await brush('feather');
    assert.ok(await q('.og-edit').evaluate(e=>e.scrollWidth<=e.clientWidth+1),p+' overflow '+width);
    assert.ok(await q('.og-nav button').evaluateAll(a=>a.every(e=>e.scrollWidth<=e.clientWidth+1)),p+' nav '+width);
    if(width===375&&p==='colors')await shot('colors-mobile');
   }
  }
  await close();console.log('PASS new panels at 320–1366 CSS pixels');
 }
}
