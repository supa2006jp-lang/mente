// Run the editor in a fresh browser with node tests/organic-browser.mjs --characters.
export async function characters({page,assert,q,key,ready,preset,save,show,load,panel,opt,tap,frame,brush,direct,shot,slider,at,canvas,path,stroke,confirm,close,edit,box}){
 const part=process.argv.find(k=>k.startsWith('--characters='))?.split('=')[1];
 const doing=k=>!part||part===k;
 const start=async()=>{await show();await ready();await preset('cub');await ready();await frame('front');};
 const slide=async(k,v)=>{await slider(k,v);await opt(k).dispatchEvent('change');await ready();};
 const line=async points=>path(await Promise.all(points.map(a=>canvas(...a))));
 if(doing('face')){
  await start();await panel('face');await tap('mood-smile');await ready();await shot('face-smile');
  await slide('face-gap',18);await slide('face-size',5.5);await slide('face-puff',40);
  await tap('singleEye');await ready();await tap('mood-wink');await ready();await shot('wink');
  await panel('poses');await opt('poseTitle').fill('基本');await tap('poseSave');await ready();
  await panel('print');await tap('stand');await ready();await panel('poses');await opt('poseTitle').fill('立つ');await tap('poseSave');await ready();
  await tap('poseUse-0');await ready();await tap('poseUse-1');await ready();await shot('poses');
  const f=await confirm();assert.equal(f.spec.poseBank.length,2);assert.ok(f.spec.regions.some(r=>r.faceMouth));
  assert.equal(f.spec.motifs[0].opening,0);assert(f.spec.flatFeet);assert.equal(f.outputs.length,8);
  await edit(f);await panel('poses');assert.equal(await q('[data-extra^="poseUse-"]').count(),2);await close();
  console.log('PASS expression, independent eyelid, pose recall, multi-colour commit and reopen');
 }
 if(doing('paint')){
  await start();await q('#organic-sculpt').click();await opt('sculptColors').waitFor();
  await slider('radius',10);await stroke(.554,.353,8,-6);await shot('color-sculpt');
  await panel('flow');await tap('flowOutline');
  await line([[.457,.528],[.55,.528],[.555,.65],[.45,.65],[.457,.528]]);
  await line([[.481,.55],[.487,.578],[.48,.632]]);
  await line([[.522,.55],[.515,.59],[.52,.632]]);
  await shot('guide-flow');await tap('fillFlow');await ready();await shot('flow-hair');
  const f=await confirm();assert.ok(f.spec.surface[0].dragInks.includes(1));
  assert.equal(f.spec.surface.at(-1).flow.length,2);assert.equal(f.outputs.length,6);
  console.log('PASS colour sculpt and 2 guides create real coloured solids');
 }
 if(doing('slices')){
  await start();await panel('slices');
  const title=q('.og-horizontal b');
  await title.waitFor();const old=await title.innerText();
  await tap('sliceNext');assert.notEqual(await title.innerText(),old);
  await opt('slicePitch').selectOption('0.16');await opt('sliceNozzle').selectOption('0.6');
  await tap('sliceScan');await q('[data-section-scan]').getByText(/層を検査/).waitFor();await shot('slices');
  await tap('proofScan');await q('[data-section-scan]').getByText(/加工後.*層を検査/).waitFor({timeout:105000});
  assert.match(await title.innerText(),/加工後/);await shot('proof');
  await panel('face');assert.equal(await title.count(),0);await panel('slices');assert.match(await title.innerText(),/加工後/);
  await tap('proofBack');assert.match(await title.innerText(),/編集中/);await close();
  console.log('PASS layer scroll, all layer scan and exact solid verification without commit');
 }
 if(doing('pack')){
  await start();await panel('assembly');await tap('pinSuggest');await shot('suggest');await tap('pinUse-0');await ready();
  await opt('packOn').check();await ready();await tap('proofShape');await q('.og-bed-map').waitFor({timeout:118000});
  await shot('packed');await tap('openSlices');await q('.og-horizontal').waitFor();assert.match(await q('.og-horizontal b').innerText(),/加工後/);
  await panel('assembly');await q('.og-bed-map').waitFor();const f=await confirm();
  assert.equal(f.analysis.organic.packing.plates[0].placements.length,3);
  assert.equal(new Set(f.outputs.map(q=>q.materialColor.color)).size,4);
  await edit(f);await panel('assembly');assert.ok(await opt('packOn').isChecked());await close();
  console.log('PASS suggested pin, grouped 4-colour packing, sections, commit and re-edit');
 }
 if(doing('doll')){
  await show();await ready();await preset('doll');await ready();await frame('front');await panel('figure');
  await tap('ballAuto');await ready();await opt('ballIndex').selectOption('1');await tap('ballTight');await ready();await shot('doll');
  await opt('packOn').check();await ready();await tap('proofShape');await q('.og-bed-map').waitFor({timeout:180000});await shot('doll-pack');
  for(const n of ['stand','sit','walk']){
   await tap('bend-'+n);await tap('bend-test');assert.match(await q('[data-bend-status]').innerText(),/見つかりません/);
   await shot('doll-'+n);
  }
  await q('.og-bend-bank summary').click();await opt('bendName').fill('一歩目');await tap('bend-save');await tap('bend-start');await tap('bend-recall-0');
  await opt('bendSelect').selectOption('3');await slider('bendAngle',-85);await tap('bend-test');
  assert.match(await q('[data-bend-status]').innerText(),/接触候補/);await tap('bend-bed');
  const f=await confirm();assert.equal(f.outputs.length,15);assert.equal(f.spec.articulations[1].adjust,-.05);assert.equal(f.spec.bendViews[0].name,'一歩目');
  assert(f.outputs.every(o=>o.shapeMetrics.solids===1));
  await edit(f);await panel('figure');assert.equal(await opt('ballIndex').locator('option').count(),14);await close();
  console.log('PASS 14 joints, 15 solids, individual tighter neck, packing and re-edit');
 }
 if(doing('neck')){
  await start();await panel('figure');await tap('ballNeck');await ready();await tap('ballLoose');await ready();
  const f=await confirm();assert.equal(f.outputs.length,7);assert.equal(f.analysis.organic.articulations[0].diameter,6.7);
  assert.equal(new Set(f.outputs.map(o=>o.materialColor.color)).size,4);
  console.log('PASS neck articulation on a four-colour character');
 }
 if(doing('mobile')){
  await start();
  for(const width of [320,375,768,1024]){
   await page.setViewportSize({width,height:780});
   for(const k of ['base','face','flow','poses','slices','assembly','figure']){
    await panel(k);
    const bad=await q('.og-edit').evaluate(e=>[...e.querySelectorAll('button:not([hidden]), .og-nav, .og-slider, select')].filter(el=>el.clientWidth&&
     (el.scrollWidth>el.clientWidth+2||el.getBoundingClientRect().right>e.getBoundingClientRect().right+1)).map(el=>el.dataset.extra||el.dataset.opt||el.innerText.slice(0,28)));
    assert.deepEqual(bad,[],k+' clipped controls at '+width);
    assert(await q('.og-edit').evaluate(e=>e.scrollWidth<=e.clientWidth+1),k+' overflow '+width);
    if(width===375&&['face','slices','figure'].includes(k))await shot('mobile-'+k);
   }
  }
  await close();await page.setViewportSize({width:1600,height:1020});
  console.log('PASS narrow character panels');
 }
 if(doing('photo')){
  await start();await panel('outlines');
  const raster=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=400;c.height=464;
   const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,400,464);g.fillStyle='brown';g.beginPath();g.ellipse(202,210,106,204,0,0,Math.PI*2);g.fill();
   return c.toDataURL().split(',')[1];});
  await q('[data-photo-file=front]').setInputFiles({name:'sample.png',mimeType:'image/png',buffer:Buffer.from(raster,'base64')});
  await opt('photoDiff').check();await q('[data-shape-diff]').waitFor();await shot('shape-diff');
  assert.match(await q('[data-photo-result]').innerText(),/赤.*青/);
  await opt('photoDiff').uncheck();assert.equal(await q('[data-shape-diff]').count(),0);await close();
  console.log('PASS actual silhouette projected on a user photo');
 }
}
