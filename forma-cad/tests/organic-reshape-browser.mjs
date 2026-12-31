import fs from 'node:fs/promises';
export async function reshapeUI({page,assert,q,ready,save,show,commit,load}){
 const step=async k=>{await q('[data-beginner="'+k+'"]').click();await ready();};
 await show();await ready();await step('sample-cat');await step('next');
 await q('[data-design=clay]').click();
 const dialog=q('.od-clay'),el=s=>dialog.locator(s),pane=i=>el('[data-pane="'+i+'"]');
 await el('canvas').waitFor();
 const rect=await pane(0).boundingBox(),xy=(u,v)=>[rect.x+rect.width*u,rect.y+rect.height*v];
 const confirm=async i=>{
  await page.waitForFunction(()=>document.querySelector('.od-clay')?.ariaBusy==='false',null,{timeout:60000});
  const msg=await el('[role=status]').textContent();
  console.log(i,msg);assert.match(msg,new RegExp('^'+i+' 回|抑えました'));
 };
 const shot=n=>dialog.screenshot({path:'tmp/reshape-'+n+'.png',timeout:30000});
 const tool=k=>el('[data-clay='+k+']').click();
 await page.mouse.move(...xy(.375,.383));
 await page.waitForFunction(()=>document.querySelectorAll('.od-clay [data-pane] i:not([hidden])').length===4);
 assert.equal(await el('section').getAttribute('data-cross'),'true');
 assert.equal(await pane(0).locator('i').evaluate(e=>getComputedStyle(e,'::after').height),'23px');
 await el('[data-link]').uncheck();assert.equal(await el('section').getAttribute('data-cross'),'false');await el('[data-link]').check();
 await tool('outline');await el('[data-mirror]').check();
 await el('[data-power]').fill('100');
 await page.mouse.move(...xy(.30,.285));await page.mouse.down();
 for(const a of [[.287,.303],[.274,.335],[.269,.368],[.272,.395],[.28,.418],[.298,.442],[.314,.463]])await page.mouse.move(...xy(...a),{steps:3});
 await page.waitForTimeout(160);await shot('curve');await page.mouse.up();await confirm(1);
 await tool('measure');
 await page.mouse.move(...xy(.213,.072));await page.mouse.down();
 await page.mouse.move(...xy(.686,.475),{steps:4});await page.mouse.up();
 await el('[data-length-target]').waitFor();
 const width=+await el('[data-length-target]').inputValue();
 console.log('selected X',width);
 assert.ok(width>20&&width<110);
 const goal=Number((width+1.5).toFixed(1));
 await el('[data-length-target]').fill(String(goal));
 await shot('size');await el('[data-length-set]').click();await confirm(2);
 assert.ok((await el('[role=status]').textContent()).includes(goal+' mm に変更'));
 await tool('grip');await el('[data-volume]').uncheck();await el('[data-mirror]').uncheck();
 for(const [i,[name,dx,dy]] of [['move',-4,-2],['turn',6,1],['resize',7,0]].entries()){
  await page.mouse.click(...xy(.337,.367));
  const b=el('[data-grip='+name+']');await b.waitFor();
  if(i===0)await shot('grip');
  const box=await b.boundingBox();assert.ok(box.width>=58);const x=box.x+box.width/2,y=box.y+box.height/2;
  await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+dx,y+dy,{steps:3});
  await page.mouse.up();await confirm(i+3);
 }
 await page.keyboard.press('Control+z');await el('[data-ahead]').click();
 await page.mouse.move(...xy(.33,.378));await page.waitForTimeout(250);await shot('cross');
 await el('[data-detail-use]').click();await ready();
 await step('next');await commit();
 const doc=await save(),f=doc.features.at(-1);
 assert.deepEqual(f.spec.surface.map(s=>s.clay?.action||s.brush),['trace','measure','move','turn','resize']);
 await fs.writeFile('tmp/reshape-cat.forma.json',JSON.stringify(doc));
 await load(doc.features);
 await page.locator('[data-history-feature="'+f.id+'"] .row-label').first().dispatchEvent('click');
 await ready();await q('[data-design=clay]').click();await el('canvas').waitFor();
 await el('[data-quit]').click();
 console.log('PASS view-linked cursor, draw outline, target mm, move/rotate/scale, undo and re-edit.');
}
