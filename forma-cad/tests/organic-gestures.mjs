// Exercise actual pointer hit-testing, including the distinction between a wheel
// over a control and the camera wheel on an empty part of the viewport.
export async function gestures({page,assert,q,key,ready,preset,save,commit,show}){
 const button=k=>q('[data-direct="'+k+'"]');
 const point=(i,k='points')=>q('[data-handle="'+k+'.'+i+'"]');
 const xy=async l=>{const b=await l.boundingBox();assert.ok(b);return [b.x+b.width/2,b.y+b.height/2];};
 const drag=async ([x,y],dx,dy)=>{
  await page.mouse.move(x,y);await page.mouse.down();
  await page.mouse.move(x+dx,y+dy,{steps:6});await page.mouse.up();
 };
 const val=async k=>Number(await key(k).inputValue());
 const len=async()=>q('[data-handle^="points."]').count();
 const adjust=async(name,v)=>q('[data-adjust="'+name+'"]').evaluate((e,x)=>{e.value=x;e.dispatchEvent(new Event('input',{bubbles:true}));},String(v));
 assert.equal(await q('.og-values').evaluate(e=>e.open),false);
 await q('[data-frame="top"]').click();
 const x0=await val('points.5.0'),y0=await val('points.5.1');
 await drag(await xy(point(5)),-28,-18);
 assert.ok(await val('points.5.0')<x0-1);assert.ok(await val('points.5.1')>y0+1);assert.equal(await val('points.5.2'),8);
 await ready();
 const grip=await xy(q('[data-og-grip]')),p=await xy(point(5));
 await drag(grip,(grip[0]-p[0])*.52,(grip[1]-p[1])*.52);
 const size=await val('points.5.3');assert.ok(size>4);await ready();
 await page.mouse.move(...await xy(point(5)));await page.mouse.wheel(0,-100);
 await page.waitForFunction(d=>+document.querySelector('[data-key="points.5.3"]').value>d,size);
 await ready();const larger=await val('points.5.3');
 await button('undo').click();assert.equal(await val('points.5.3'),size);
 await button('redo').click();assert.equal(await val('points.5.3'),larger);await ready();
 await page.keyboard.press('Control+z');assert.equal(await val('points.5.3'),size);
 await page.keyboard.press('Control+y');assert.equal(await val('points.5.3'),larger);await ready();
 await button('sketch').click();await page.keyboard.press('Escape');
 assert.equal(await button('sketch').getAttribute('aria-pressed'),'false');
 assert.equal(await val('points.5.3'),larger);
 await button('guides').click();assert.equal(await len(),0);await button('guides').click();
 const edge=await q('[data-centerline]').evaluate(el=>{
  const first=el.points.getItem(6),r=el.ownerSVGElement.getBoundingClientRect();
  return [first.x+r.x,first.y+r.y];
 });
 await page.mouse.dblclick(...edge);assert.equal(await len(),7);
 assert.equal(await q('[data-panel="base"]').getAttribute('aria-pressed'),'true','double-click on line keeps the editing panel');
 await page.keyboard.press('Delete');assert.equal(await len(),6);
 await ready();
 console.log('PASS control, end, ring, wheel, undo, redo, insert and delete');
 await preset('ear');await ready();
 const before=await val('blobs.3.0');
 await q('[data-frame="front"]').click();
 await drag(await xy(point(3,'blobs')),12,1);
 assert.ok(await val('blobs.3.0')>before);await adjust('blend',3);await ready();
 for(const k of ['limb','torso','grip']){await preset(k);await ready();}
 await preset('u');await ready();await q('[data-frame="top"]').click();
 await q('[data-mirror]').check();await ready();
 await drag(await xy(point(0)),-16,15);
 assert.equal(await val('points.0.0'),-await val('points.6.0'));
 assert.equal(await val('points.0.1'),await val('points.6.1'));
 assert.ok(await val('points.0.0')<-30);
 await adjust('diameter',12);assert.equal(await val('points.6.3'),12);
 await adjust('round',55);await ready();
 await button('add').click();assert.equal(await len(),9);
 await button('erase').click();assert.equal(await len(),7);await ready();
 await page.screenshot({path:'tmp/organic-symmetry.png'});
 console.log('PASS new presets, paired drag, end extension, paired deletion and sliders');
 const canvas=q('.og-view > canvas[data-engine]'),b=await canvas.boundingBox();
 const stroke=async mirrored=>{
  await button('sketch').click();
  const xy=(x,y)=>[b.x+x*b.width,b.y+y*b.height];
  await page.mouse.move(...xy(mirrored?.50:.23,.47));await page.mouse.down();
  for(let i=1;i<=24;i++){
   const t=i/24;
   await page.mouse.move(...xy(mirrored?.50+.25*t:.23+.54*t,.47+.13*Math.sin(t*Math.PI*(mirrored?1:2))));
  }
  await page.mouse.up();await ready();
  assert.ok(await len()>4&&await len()<=32);
 };
 await stroke(true);
 const count=await len();
 for(let i=0;i<count>>1;i++)assert.equal(await val('points.'+i+'.0'),-await val('points.'+(count-1-i)+'.0'));
 await q('[data-mirror]').uncheck();await stroke(false);await ready();
 await q('[data-frame="front"]').click();const z=await val('points.0.2');
 await drag(await xy(point(0)),0,-26);assert.ok(await val('points.0.2')>z);
 await q('[data-frame="iso"]').click();await key('detail').selectOption('draft');await ready();
 await page.screenshot({path:'tmp/organic-stroke.png'});
 const n=await len();await commit();
 const f=(await save()).features.at(-1);
 assert.equal(f.spec.points.length,n);assert.ok(f.outputs[0].brep);assert.equal(f.spec.roundness,.55);
 await page.locator('[data-history-feature="'+f.id+'"] .row-label').first().dispatchEvent('click');await ready();
 assert.equal(await len(),n);assert.equal(+await q('[data-adjust="round"]').inputValue(),55);
 await page.keyboard.press('Escape');await q('.og-view').waitFor({state:'hidden'});
 console.log('PASS freehand, mirror stroke, Z edit and saved BREP history');
 await show();await ready();
}
