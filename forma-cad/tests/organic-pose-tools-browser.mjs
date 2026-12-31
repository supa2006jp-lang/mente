// node tests/organic-browser.mjs --pet-flex --quad --plant --sample --pose-tools
export async function poseToolsUI({x,assert,page,capture}){
 const tool=key=>x('[data-tools='+key+']').click(),hide=()=>x('[data-hide-tools]').click();
 const hold=x('[data-hold-feet]'),angle=x('[data-bend-value]');
 if(await hold.getAttribute('aria-pressed')==='true')await hold.click();
 await x('[data-rest]').click();
 await x('[data-pet-joint]').selectOption('kneeL');await x('[data-bend-axis]').selectOption('0');
 await tool('range');await x('[data-arc]').waitFor({timeout:100000});
 assert.ok(await x('[data-zone=free]').count());assert.ok(await x('[data-zone=hit]').count());
 await x('[data-pole]').selectOption('-1');await x('[data-zone=limited]').first().waitFor({timeout:100000});
 assert.equal(await angle.getAttribute('max'),'0');
 const fan=x('[data-range-fan]');await fan.scrollIntoViewIfNeeded();
 const spot=await fan.evaluate(svg=>{
  for(let a=-12;a<0;a++){
   const p=new DOMPoint(130+78*Math.sin(a*Math.PI/180),128-78*Math.cos(a*Math.PI/180));
   if(Array.from(svg.querySelectorAll('[data-zone=free]')).some(path=>path.isPointInFill(p))){
    const {x,y}=p.matrixTransform(svg.getScreenCTM());return {x,y,a};
   }
  }
 });
 assert.ok(spot);await page.mouse.click(spot.x,spot.y);
 assert.ok(Math.abs(+await angle.inputValue()-spot.a)<=1);await capture('arc');
 await angle.fill('0');await x('[data-pole]').selectOption('0');await hide();
 await tool('load');await x('[data-props] > summary').click();
 await x('[data-prop-part]').selectOption('frontAnkleR');await x('[data-prop-set]').click();
 await x('[data-prop-compare]').waitFor();
 assert.match(await x('[data-current-summary]').textContent(),/50 g/);await capture('weight');
 await x('[data-prop-clear]').click();assert.ok(await x('[data-prop-compare]').isHidden());
 await x('[data-props] > summary').click();await hide();
 await tool('snap');await x('[data-snap-limb]').selectOption('rearAnkleL');
 await x('[data-snap-z]').fill('1');await x('[data-place-limb]').click();
 assert.match(await x('[data-plane-gap]').innerText(),/接触位置/);
 await x('[data-pin-limb]').click();assert.match(await x('[data-plane-gap]').innerText(),/固定中/);
 await x('[data-revert-limb]').click();await x('[data-snap-z]').fill('350');
 await x('[data-place-limb]').click();assert.match(await x('[data-plane-status]').innerText(),/届きません/);
 await hide();await tool('store');await x('[data-recall-pose]').click();
 assert.equal(await hold.getAttribute('aria-pressed'),'true');
 await tool('print');await x('[data-retain=none]').click();
 const side=x('[data-print-side]'),result=x('[data-cost-result]'),note=x('[data-cost-note]');
 assert.equal(await side.inputValue(),'base');await x('[data-cost] > summary').click();
 await x('[data-check-cost]').click();await x('[data-cost-cancel]').click();assert.match(await note.innerText(),/中止/);
 await x('[data-check-cost]').click();
 await page.waitForFunction(()=>!document.querySelector('[data-check-cost]').disabled,null,{timeout:240000});
 assert.ok(await result.isVisible(),await note.innerText());
 assert.ok(await x('[data-cost-side]').count()>=3);
 const band=x('[data-cost-band]').first(),slider=x('[data-cost-height]');
 await band.click();assert.equal(await slider.inputValue(),await band.getAttribute('data-cost-band'));
 await slider.fill('2');assert.match(await x('[data-cost-inks]').innerText(),/2 層/);
 await x('[data-cost-side=back]').click();assert.equal(await side.inputValue(),'back');await capture('cost');
 await side.selectOption('base');await x('[data-cost-merge]').first().click();
 assert.match(await x('[data-ink-summary]').textContent(),/→ 3色/);assert.ok(await result.isHidden());
 await x('[data-cost-undo]').click();assert.match(await x('[data-ink-summary]').textContent(),/→ 4色/);
 await x('[data-cost] > summary').click();await hide();
 console.log('PASS range, bend, held item, contact, pin, cancel, layer count, orientation and palette');
}
