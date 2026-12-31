// Exercise real pointer hit-testing, the worker, history and narrow layouts.
// Run with node tests/organic-browser.mjs --surface (or --surface=brush|rig|body|bridge|layout).
export async function organicSurfaceUI({page,assert,q,key,ready,preset,save,show,load,defaults}){
 const panel=k=>q('[data-panel="'+k+'"]').click(),opt=k=>q('[data-opt="'+k+'"]');
 const tap=k=>q('[data-extra="'+k+'"]').click(),frame=k=>q('[data-frame="'+k+'"]').click();
 const brush=k=>q('[data-brush="'+k+'"]').click(),direct=k=>q('[data-direct="'+k+'"]').click();
 const shot=k=>page.screenshot({path:'tmp/organic-'+k+'.png'});
 const slider=(k,v)=>opt(k).evaluate((e,n)=>{e.value=String(n);e.dispatchEvent(new Event('input',{bubbles:true}));},v);
 const at=async(selector,x=.5,y=.5)=>{const r=await q(selector).boundingBox();assert.ok(r,selector);return [r.x+x*r.width,r.y+y*r.height];};
 const canvas=(x,y)=>at('.og-view > canvas[data-engine]',x,y);
 const path=async coords=>{
  await page.mouse.move(...coords[0]);await page.mouse.down();
  for(const p of coords.slice(1))await page.mouse.move(...p,{steps:4});
  await page.mouse.up();
 };
 const stroke=async(x,y,dx,dy)=>{
  const [a,b]=await canvas(x,y);await path([[a,b],[a+dx,b+dy]]);await ready();
 };
 const confirm=async()=>{
  await ready();await q('#organic-apply').click();
  await page.waitForFunction(()=>!document.querySelector('#organic-dialog[open]')||document.querySelector('.og-status')?.dataset.error==='true',null,{timeout:110000});
  assert.equal(await q('.og-status').count(),0,await q('.og-status').allInnerTexts().then(s=>s.join(' ')));
  const f=(await save()).features.at(-1);
  assert.ok(f.outputs[0].brep);
  return f;
 };
 const close=()=>q('[data-action="close"]').first().click();
 const edit=async f=>{
  await page.locator('[data-history-feature="'+f.id+'"] .row-label').first().dispatchEvent('click');await ready();
 };
 const arg=process.argv.find(k=>k.startsWith('--surface='))?.split('=')[1];
 const run=k=>!arg||arg===k;
 const box={...defaults,id:'sample',kind:'extrusion',name:'編集する板',profile:'rect',width:50,height:30,depth:12,x:6};
 await load([box]);
 if(process.argv.some(k=>/^--sculpt(=|$)/.test(k)))return (await import('./organic-sculpt-browser.mjs')).sculptUI({
  page,assert,q,key,ready,preset,save,show,load,panel,opt,tap,frame,brush,direct,shot,slider,at,canvas,path,stroke,confirm,close,edit,box
 });
 if(process.argv.some(k=>/^--characters(=|$)/.test(k)))return (await import('./organic-characters-browser.mjs')).characters({
  page,assert,q,key,ready,preset,save,show,load,panel,opt,tap,frame,brush,direct,shot,slider,at,canvas,path,stroke,confirm,close,edit,box
 });
 if(process.argv.some(k=>/^--figures(=|$)/.test(k)))return (await import('./organic-figures-browser.mjs')).organicFigures({
  page,assert,q,key,ready,preset,save,show,load,panel,opt,tap,frame,brush,direct,shot,slider,at,canvas,path,stroke,confirm,close,edit,box
 });
 if(process.argv.some(k=>/^--plus(=|$)/.test(k)))return (await import('./organic-plus-browser.mjs')).organicPlus({
  page,assert,q,key,ready,preset,save,show,load,panel,opt,tap,frame,brush,direct,shot,slider,at,canvas,path,stroke,confirm,close,edit,box
 });
 if(run('brush')){
  await show();await ready();await panel('outlines');await shot('two-views');
  const draw=async(k,coords)=>{
   const pad='[data-outline='+k+']';await q(pad).scrollIntoViewIfNeeded();
   await path(await Promise.all(coords.map(p=>at(pad,...p))));
   assert((await q(pad+' polygon').getAttribute('points')).split(' ').length>=10);
  };
  await draw('front',[[.26,.13],[.15,.33],[.31,.62],[.2,.86],[.5,.94],[.82,.86],[.7,.62],[.86,.33],[.65,.1],[.26,.13]]);
  await draw('side',[[.3,.12],[.21,.32],[.33,.61],[.19,.91],[.81,.91],[.74,.52],[.87,.29],[.73,.1],[.3,.12]]);
  await opt('ow').fill('38');await opt('od').fill('30');await opt('oh').fill('53');
  await tap('buildPads');await ready();await frame('front');
  await shot('loft');console.log('PASS two hand-drawn outlines');
  const count=async()=>q('[data-extra=removeStroke]').innerText();
  await brush('grab');await slider('radius',11);
  await stroke(.5,.5,18,-22);assert.match(await count(),/（1）/);
  const [x,y]=await canvas(.5,.5);
  await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+22,y+22,{steps:4});await page.keyboard.press('Escape');await page.mouse.up();
  assert.match(await count(),/（1）/);
  for(const [i,b] of ['inflate','deflate','smooth','ridge','groove','refine'].entries()){
   await brush(b);await slider('radius',i<3?7:4);
   await stroke(.47,.4+i*.032,44,6);
   assert((await count()).includes('（'+(i+2)+'）'),b);
  }
  await shot('surface-detail');
  await direct('undo');await ready();assert.match(await count(),/（6）/);
  await direct('redo');await ready();assert.match(await count(),/（7）/);
  await brush('cut');await opt('cut0').fill('10');
  await page.mouse.click(...await canvas(.54,.35));await ready();assert(await opt('holeAt0').count());
  await opt('cut2').fill('8');await tap('cutResize');await ready();
  await brush('guard');await page.mouse.click(...await canvas(.5,.71));await ready();
  assert.equal(await opt('guardIndex').locator('option').count(),1);
  await opt('guardRadius').fill('4');await page.mouse.click(...await canvas(.49,.34));await ready();
  assert.equal(await opt('guardIndex').locator('option').count(),2);
  await tap('guardRemove');await ready();assert.equal(await opt('guardRadius').inputValue(),'6');
  await shot('guard');
  const f=await confirm();
  assert.deepEqual(f.spec.surface.map(s=>s.brush),['grab','inflate','deflate','smooth','ridge','groove','refine']);
  assert.equal(f.spec.outlines.height,53);assert.deepEqual(f.spec.cuts[0].diameters,[10,8,8]);
  assert.equal(f.spec.guards.length,1);
  const project=await save();await load(project.features);await edit(f);
  await panel('surface');assert.match(await count(),/（7）/);
  await tap('removeStroke');await ready();assert.match(await count(),/（6）/);
  await panel('outlines');assert.equal(await opt('ow').inputValue(),'38');
  await close();console.log('PASS brush, local detail, erase, mask, cancel, undo, BREP and reopened history');
 }
 if(run('rig')){
  await show();await ready();await preset('limb');await ready();await panel('move');
  await opt('localShape').selectOption('round');await ready();await slider('localRatio',72);await ready();
  await opt('poseAxis').selectOption('X');await opt('poseAngle').fill('40');await tap('pose');await ready();await shot('posed');
  const limb=await confirm();
  assert.equal(limb.spec.pointSections['points.1'].ratio,.72);
  assert(Math.abs(limb.spec.points[2][1]+1)>1);
  await show();await ready();await preset('grip');await ready();await frame('top');await panel('line');
  await brush('bridge');await page.mouse.click(...await canvas(.36,.50));
  assert(await q('#organic-apply').isDisabled());
  await page.mouse.click(...await canvas(.64,.5));await ready();
  assert.equal(await q('[data-handle^="branch0."]').count(),7);
  assert.equal(await opt('anchor').inputValue(),'surface');
  assert.equal(await opt('endAnchor').inputValue(),'surface');
  await opt('track').selectOption('points');assert.equal(await opt('anchor').count(),0);
  await opt('track').selectOption('branch0');assert.equal(await opt('anchor').inputValue(),'surface');
  assert.match(await opt('track').locator('option:checked').innerText(),/両端接続/);
  await frame('front');await shot('handle');
  await opt('anchor').selectOption('points.1');await ready();await opt('endAnchor').selectOption('points.5');await ready();
  await opt('branchMirror').check();await ready();
  await tap('detach');await ready();
  // Endpoints are now bound to the opposite parent points, so only the
  // five interior points can be dragged independently.
  assert.equal(await opt('anchor').inputValue(),'points.5');
  assert.equal(await opt('endAnchor').inputValue(),'points.1');
  assert.equal(await q('[data-handle^="branch1."]').count(),5);
  await direct('undo');await ready();await opt('branchMirror').uncheck();await ready();
  await opt('copyAxis').selectOption('X');await tap('duplicate');await ready();
  assert(await q('[data-handle^="branch1."]').count());
  await direct('undo');await ready();const f=await confirm();
  assert.equal(f.spec.branches.length,1);assert.equal(f.spec.branches[0].endAnchor.i,5);
  console.log('PASS point section, pose, two-ended handle, branch mirroring and duplication');
 }
 if(run('body')){
  await show();await ready();await panel('surface');await opt('source').selectOption('sample');
  await tap('useBody');await ready();await frame('top');
  assert.match(await q('.og-info').innerText(),/元の部品/);
  await brush('guard');await opt('guardKind').selectOption('bore');await opt('guardAxis').selectOption('Z');
  await page.mouse.click(...await canvas(.5,.5));await ready();await brush('inflate');await slider('radius',10);
  await stroke(.64,.50,15,5);
  assert.match(await q('.og-report').innerText(),/細分化/);
  const body=await confirm();assert.equal(body.spec.targets[0],'sample');assert.equal(body.spec.guards[0].kind,'bore');
  assert.equal(body.spec.surface.length,1);console.log('PASS direct body edit with protected region');
 }
 if(run('bridge')){
  await load([{...box,id:'left',width:20,height:20,x:-22},{...box,id:'right',width:20,height:20,x:22}]);
  await show();await ready();await panel('line');
  await opt('body').selectOption('left');await opt('otherBody').selectOption('right');
  await opt('length').fill('25');await brush('bridge');await frame('top');
  await page.mouse.click(...await canvas(.32,.5));
  await page.mouse.click(...await canvas(.34,.5));
  assert.match(await q('.og-status').innerText(),/もう一方/);
  await page.mouse.click(...await canvas(.68,.5));await ready();await frame('front');await shot('bridge');
  const f=await confirm();assert.deepEqual(f.spec.targets,['left','right']);
  assert.deepEqual([...f.remove].sort(),['left','right']);assert.equal(f.outputs.length,1);
  console.log('PASS bridge connects two existing parts and rejects two picks on the same body');
 }
 if(run('layout')){
  await show();await ready();
  for(const width of [320,360,420,640,790,900,1120]){
   await page.setViewportSize({width,height:780});
   for(const p of ['move','line','outlines','surface']){
    await panel(p);if(p==='surface')await brush('guard');
    assert(await q('.og-edit').evaluate(e=>e.scrollWidth<=e.clientWidth+1),p+' overflow '+width);
    assert(await q('.og-quick button').evaluateAll(ls=>ls.length===8&&new Set(ls.map(b=>b.dataset.brush)).size===8&&ls.every(e=>{
     const b=e.getBoundingClientRect();
     return e.scrollWidth<=e.clientWidth+1&&b.x>=0&&b.right<=innerWidth&&e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));
    })),p+' buttons '+width);
   }
   if(width===360)await shot('quick-mobile');
  }
  await close();console.log('PASS always visible quick tools at 320–1120 px');
 }
}
