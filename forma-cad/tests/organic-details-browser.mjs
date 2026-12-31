// Browser proof for drawing on a side plane, branching, thickness and the
// hand-off to the real sculpt editor. Run via organic-browser.mjs --details.
export async function organicDetails({page,assert,q,key,ready,preset,save,show,load,defaults}){
 const panel=k=>q('[data-panel="'+k+'"]').click(),opt=k=>q('[data-opt="'+k+'"]');
 const action=k=>q('[data-extra="'+k+'"]').click(),frame=k=>q('[data-frame="'+k+'"]').click();
 const direct=k=>q('[data-direct="'+k+'"]').click();
 const center=async locator=>{const b=await locator.boundingBox();assert(b);return [b.x+b.width/2,b.y+b.height/2];};
 const val=async(i,j)=>+await key('points.'+i+'.'+j).inputValue();
 const other={...defaults,id:'spare',kind:'extrusion',name:'既存の部品',profile:'rect',width:20,height:25,depth:15,x:118};
 await load([other]);await show();await ready();
 await q('.og-title [data-manual=organic]').waitFor();
 await frame('front');await preset('coral');await ready();
 assert(await q('[data-handle="branch3.1"]').count());
 await direct('guides');await page.screenshot({path:'tmp/organic-coral.png'});await direct('guides');
 await panel('width');assert.equal(await opt('track').locator('option').count(),6);
 await panel('base');await direct('undo');await ready();
 assert.equal(await q('[data-handle="branch3.1"]').count(),0);
 await key('detail').selectOption('draft');await ready();
 await preset('coral');await ready();
 assert.match(await q('.og-status').innerText(),/枝5の先端/);
 await action('refine');await ready();assert.equal(await key('detail').inputValue(),'fine');
 assert.equal(await q('[data-extra=refine]').count(),0);
 await direct('undo');await ready();assert.equal(await key('detail').inputValue(),'draft');
 await direct('undo');await ready();
 await frame('front');await direct('sketch');
 const b=await q('.og-view > canvas[data-engine]').boundingBox();
 const path=async(start,dx,dy,curve=0)=>{
  await page.mouse.move(...start);await page.mouse.down();
  for(let i=1;i<=18;i++){
   const t=i/18;
   await page.mouse.move(start[0]+t*dx,start[1]+t*dy+Math.sin(t*Math.PI)*curve);
  }
  await page.mouse.up();await ready();
 };
 await path([b.x+b.width*.22,b.y+b.height*.62],b.width*.5,-b.height*.19,-b.height*.11);
 assert.equal(await q('[data-frame=front]').getAttribute('aria-pressed'),'true');
 const n=await q('[data-handle^="points."]').count();
 assert(n>2);
 assert.equal(await val(0,1),await val(n-1,1));assert(Math.abs(await val(n-1,2)-await val(0,2))>4);
 await panel('move');await opt('snap').selectOption('1');
 const point=q('[data-handle="points.0"]');
 const [x,y]=await center(point);await page.mouse.move(x,y);await page.mouse.down();
 await page.mouse.move(x+23,y-11,{steps:5});await page.mouse.up();await ready();
 for(const j of [0,2])assert(Number.isInteger(await val(0,j)));
 await opt('snap').selectOption('0');
 console.log('PASS front stroke and 1 mm snap');
 await panel('base');await preset('formula');await ready();await panel('width');
 await opt('nodes').fill('13');await action('space');await ready();
 assert.equal(await q('[data-handle^="points."]').count(),13);
 assert(await q('[data-extra="widthApply"]').isDisabled());
 await action('slim');await opt('startWidth').fill('14');await opt('endWidth').fill('7');
 await opt('belly').fill('30');
 await page.screenshot({path:'tmp/organic-profile.png'});
 await action('widthApply');await ready();
 assert(await q('[data-extra="widthApply"]').isDisabled());
 assert.equal(await val(0,3),14);assert.equal(await val(12,3),7);
 await direct('undo');await ready();assert.equal(await val(0,3),6);
 await direct('redo');await ready();assert.equal(await val(12,3),7);
 for(const width of [320,360,640,900,1120]){
  await page.setViewportSize({width,height:770});
  for(const k of ['base','move','line','width']){
   await panel(k);
   if(k==='base'){
    const buttons=q('.og-presets button');
    assert.deepEqual(await buttons.evaluateAll(nodes=>nodes.map(n=>n.dataset.preset).sort()),
     ['body','cat','coral','cub','dog','doll','ear','formula','grip','kakapo','limb','penguin','rabbit','tail','torso','u']);
    assert(await buttons.evaluateAll(nodes=>nodes.every(n=>n.scrollWidth<=n.clientWidth+1)),'preset label overflow '+width);
   }
   assert(await q('.og-edit').evaluate(e=>e.scrollWidth<=e.clientWidth+1),k+' overflow '+width);
  }
  for(const id of ['organic-apply','organic-sculpt']){
   assert(await q('#'+id).evaluate(e=>{
    const r=e.getBoundingClientRect();
    return r.x>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
   }),id+' at '+width);
  }
  if(width===320)await page.screenshot({path:'tmp/organic-profile-mobile.png'});
 }
 await page.setViewportSize({width:1380,height:930});
 console.log('PASS profile, formula, undo, narrow layout');
 await panel('base');await preset('tail');await ready();await frame('top');
 await panel('line');await opt('diameter').fill('9');await action('drawBranch');
 const at=()=>center(q('[data-ink-origin]'));
 await path(await at(),-20,-104,-15);
 assert(await q('[data-handle="branch0.1"]').count());
 await action('drawBranch');await path(await at(),-75,-55);
 await q('[data-handle="branch1.1"]').waitFor({state:'attached'});
 await page.screenshot({path:'tmp/organic-branches.png'});
 await panel('move');await opt('carry').check();
 assert(await q('.og-report').innerText().then(t=>t.includes('仕上がりの目安')));
 await panel('width');await opt('track').selectOption('branch1');
 await opt('endWidth').fill('');await q('#organic-sculpt').click();
 assert(await q('[data-width-note][data-error=true]').count());
 await opt('endWidth').fill('7.5');
 await q('#organic-sculpt').click();
 const sculpt=k=>page.locator('#forma-sculpt [data-'+k+']');
 await page.waitForFunction(()=>{
  const dialog=document.querySelector('#forma-sculpt');
  return dialog?.dataset.busy==='false'&&dialog.querySelector('[data-status]').textContent.includes('面 ／')&&!dialog.querySelector('[data-view=top]').disabled;
 },null,{timeout:120000});
 const body=await sculpt('target').inputValue();
 assert(body&&body!==other.id);
 await page.locator('#forma-sculpt [data-view=top]').click();
 const radius=sculpt('radius');
 assert(await radius.evaluate(e=>e.validity.valid),'automatically chosen radius');
 for(const n of ['0.1','8','5.37','6']){
  await radius.fill(n);
  assert(await radius.evaluate(e=>e.validity.valid),'valid radius '+n);
 }
 await sculpt('strength').fill('0.25');
 assert.equal(await page.locator('#forma-sculpt').getByText(/入力の刻み幅/).count(),0);
 await page.screenshot({path:'tmp/organic-brush.png'});
 const canvas=await page.locator('#forma-sculpt canvas').boundingBox();
 for(const offset of [0,.11,.18,-.1,-.2,.25]){
  await page.mouse.click(canvas.x+canvas.width*.5,canvas.y+canvas.height*(.5+offset));
  await page.waitForFunction(()=>document.querySelector('#forma-sculpt').dataset.busy==='false');
  if(/ブラシ [1-9]/.test(await sculpt('status').textContent()))break;
 }
 await page.waitForFunction(()=>/ブラシ [1-9]/.test(document.querySelector('#forma-sculpt [data-status]').textContent));
 await sculpt('apply').click();
 await page.locator('#forma-sculpt').waitFor({state:'detached',timeout:100000});
 const project=await save(),[,shape,brush]=project.features;
 assert.deepEqual(project.features.map(f=>f.spec?.type??f.id),[other.id,'organic','sculpt']);
 assert.equal(brush.spec.target,shape.id);assert.equal(brush.spec.target,body);
 assert(brush.spec.strokes.length>0);assert.equal(brush.spec.strokes[0].radius,6);assert(brush.outputs[0].brep);
 assert.notDeepEqual(brush.outputs[0].brep,shape.outputs[0].brep);
 assert.equal(shape.spec.branches[1].anchor.kind,'branch0');
 assert.equal(shape.spec.branches[1].points.at(-1)[3],7.5);
 await page.locator('#undo').click();
 const undone=await save();
 assert.deepEqual(undone.features.map(f=>f.id),[other.id,shape.id]);
 await page.locator('#redo').click();assert.equal((await save()).features.at(-1).id,brush.id);
 await load(undone.features);
 await page.locator('[data-history-feature="'+shape.id+'"] .row-label').first().dispatchEvent('click');await ready();
 assert(await q('[data-handle="branch1.1"]').count());
 await page.keyboard.press('Escape');
 console.log('PASS anchored branches, selected organic body, real brush, save, undo and reload');
}
