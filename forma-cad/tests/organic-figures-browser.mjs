// Run with node tests/organic-browser.mjs --figures.
export async function organicFigures({page,assert,q,key,ready,preset,save,show,load,panel,opt,tap,frame,brush,direct,shot,slider,at,canvas,path,stroke,confirm,close,edit,box}){
 const arg=process.argv.find(k=>k.startsWith('--figures='))?.split('=')[1],run=k=>!arg||arg===k;
 const hit=async(x,y)=>{await page.mouse.click(...await canvas(x,y));await ready();};
 const body=async()=>{await show();await ready();await preset('torso');await ready();await frame('front');};
 if(run('parts')){
  await body();await panel('library');await tap('piece-eye');await opt('brushMirror').check();
  await opt('pieceInk').selectOption('1');await brush('stamp');
  await hit(.545,.48);await shot('parts');
  assert.equal(await q('.og-item input:checked').count(),2);
  await tap('pieceClear');await panel('base');await hit(.545,.48);
  assert.equal(await q('.og-item input:checked').count(),2);
  await stroke(.545,.48,6,6);
  await opt('pieceFactor').fill('111');await tap('movePieces');await ready();
  await tap('toInk');assert.equal(await opt('partInk').inputValue(),'1');
  await panel('parts');await tap('unbundle');await ready();
  await opt('pieceTitle').fill('目と模様');await tap('bundle');await ready();
  await tap('storePiece');assert.equal(await opt('customPiece').locator('option').count(),1);
  await opt('brushMirror').uncheck();await opt('pieceScale').fill('74');await brush('stamp');await hit(.5,.55);
  await tap('nearestPiece');await ready();await brush('repin');await hit(.5,.56);
  await direct('undo');await ready();await direct('redo');await ready();
  const f=await confirm();assert.equal(f.outputs.length,3);
  assert.equal(f.spec.motifs.length,2);assert.equal(f.spec.motifs[0].bundleName,'目と模様');
  assert.equal(f.spec.motifs[0].bundle,f.spec.regions[0].bundle);
  assert.equal(f.spec.motifs[1].size,7*1.11*.74);
  await load((await save()).features);await edit(f);await panel('parts');assert.equal(await q('.og-item').count(),4);await close();
  console.log('PASS click, drag, sizing, group editing, custom stamp, rebind and reopen');
 }
 if(run('patch')){
  await body();await panel('surface');await brush('mask');await slider('radius',3.5);
  await stroke(.43,.465,0,35);await tap('maskInvert');await ready();
  await tap('maskInvert');await ready();await tap('maskErase');await hit(.43,.46);
  await brush('patch');const ring=[[.43,.42],[.56,.42],[.56,.57],[.43,.57],[.43,.42]];
  await path(await Promise.all(ring.map(p=>canvas(...p))));
  await opt('patchDelta1').fill('-1.1');await opt('patchTurn').fill('8');await opt('patchScale').fill('105');
  await shot('lasso-edits');assert(await q('#organic-apply').isDisabled());
  await tap('applyPatch');await ready();await tap('maskClear');await ready();
  const f=await confirm();assert.equal(f.spec.surface[0].brush,'patch');
  assert.equal(f.spec.surface[0].maskEnd,2);assert.equal(f.spec.maskStack.at(-1).clear,true);
  await edit(f);await panel('layers');assert.equal(await q('.og-layer').count(),1);await close();
  console.log('PASS mask stroke and erase, invert, protected lasso rotate, scaling, translate, clear and reopen');
 }
 if(run('detail')){
  await body();await panel('surface');await brush('fur');
  await opt('spacing').fill('2');await opt('reliefDepth').fill('0.35');
  await stroke(.48,.477,41,44);await ready();await panel('print');
  await opt('inspect').selectOption('details');await opt('checkLayer').selectOption('0.12');
  await opt('checkNozzle').selectOption('0.4');assert.equal(await opt('checkItem').count(),0);
  await opt('checkNozzle').selectOption('0.6');assert.equal(await opt('checkItem').count(),1);
  await shot('print-detail');await tap('fixDetail');await ready();assert.equal(await opt('checkItem').count(),0);
  await direct('undo');await ready();assert.equal(await opt('checkItem').count(),1);
  await tap('fixDetail');await ready();const f=await confirm();
  assert.equal(f.spec.surface[0].spacing,2.88);
  console.log('PASS nozzle warnings, suggested fur correction and single undo');
 }
 if(run('assembly')){
  await load([{...box,width:94,height:36,depth:32,x:0}]);await show();await ready();await panel('surface');
  await opt('source').selectOption('sample');await tap('useBody');await ready();await frame('top');
  await panel('colors');await opt('regionInk').selectOption('1');await brush('region');await hit(.5,.5);
  await panel('print');await tap('joint');await ready();assert.equal(await opt('jointAxis').inputValue(),'X');
  await tap('addJoint');await ready();assert.equal(await opt('jointIndex').inputValue(),'1');await shot('sliced');
  const f=await confirm();assert.equal(f.spec.joint.more.length,1);assert.equal(f.outputs.length,7);
  await load((await save()).features);await edit(f);await panel('print');
  await opt('jointIndex').selectOption('1');await tap('removeJoint');await ready();
  const single=await confirm();assert.equal(single.outputs.length,5);
  console.log('PASS intersected color, 3 split sections, 2 pins, reopen and remove joint');
 }
 if(run('stance')){
  await body();await panel('base');await preset('cub');await ready();await frame('front');
  await panel('print');await opt('inspect').selectOption('balance');
  assert.equal(await opt('footA').inputValue(),'branch0.2');assert.equal(await opt('footB').inputValue(),'branch1.2');
  await shot('cub-before');await opt('footSpan').fill('110');await tap('stand');await ready();
  assert.match(await q('[data-result]').innerText(),/端まで.*両足の下に接地面あり/);
  await shot('standing');await direct('undo');await ready();assert.doesNotMatch(await q('[data-result]').innerText(),/両足の下/);
  await tap('stand');await ready();await opt('inspect').selectOption('none');await shot('cub');
  const f=await confirm();assert.equal(f.spec.floorZ,0);assert(f.spec.flatFeet);assert.ok(f.outputs.length>=6);
  await edit(f);await panel('print');await opt('inspect').selectOption('balance');
  assert.match(await q('[data-result]').innerText(),/両足の下に接地面あり/);await close();
  console.log('PASS four-color standing cub, floor contact, margin, undo, commit and reopen');
 }
 if(run('layout')){
  await body();await panel('base');await preset('cub');await ready();
  for(const width of [320,375,768,1130,1366]){
   await page.setViewportSize({width,height:780});
   for(const k of ['base','parts','library','surface','print']){
    await panel(k);
    if(k==='print')await opt('inspect').selectOption('details');
    if(k==='surface')await brush('mask');
    const over=await q('.og-edit').evaluate(e=>Array.from(e.querySelectorAll('.og-nav button,.og-more section,.og-presets button,.og-more select,.og-more button')).filter(n=>n.offsetWidth&&n.getBoundingClientRect().right>e.getBoundingClientRect().right+1).map(n=>n.tagName+' '+n.textContent.slice(0,12)));
    if(over.length)await shot(k+width+'-issue');
    assert.deepEqual(over,[],k+' '+width+' '+over.join());
    assert(await q('.og-edit').evaluate(e=>e.scrollWidth<=e.clientWidth+1),k+' edit overflow '+width);
   }
   if(width===375)await shot('figures-mobile');
  }
  await close();console.log('PASS compact part, mask, library and print controls at 320–1366 px');
 }
 if(run('plain')){
  await body();await panel('base');await preset('cub');await ready();await frame('front');await panel('parts');
  await hit(.56,.29);assert.match(await q('.og-target').innerText(),/楕円体 2/);assert.equal(await opt('coord3').inputValue(),'45');
  await opt('coord3').fill('46');await ready();await direct('undo');await ready();
  await panel('parts');await hit(.553,.355);assert.equal(await q('.og-item input:checked').count(),2);
  await tap('pieceClear');await opt('pieceItem-regions.4').check();await opt('pieceItem-regions.1').check();
  await tap('pieceDelete');await ready();assert.equal(await q('.og-item').count(),8);
  await direct('undo');await ready();await close();
  console.log('PASS direct edit of base ellipsoid, paired eye and out-of-order multi-delete');
 }
}
