import fs from 'node:fs/promises';
export async function clayUI({page,assert,q,ready,save,show,commit,load,preset}){
 const cat=process.argv.includes('--beginner');
 await show();
 const select=async k=>{await q('[data-beginner="'+k+'"]').click();await ready();};
 if(cat){await ready();await select('sample-cat');await select('next');}
 else{await preset('torso');await ready();}
 const open=q('[data-design=clay]'),dialog=q('.od-clay'),sel=s=>dialog.locator(s);
 await open.click();await sel('canvas').waitFor();
 const pane=i=>sel('[data-pane="'+i+'"]');
 const center=async i=>{const b=await pane(i).boundingBox();return [b.x+b.width/2,b.y+b.height/2];};
 const confirmed=async i=>{
  await page.waitForFunction(({i})=>{
   const d=document.querySelector('.od-clay');
   return d?.ariaBusy==='false'&&d.querySelector('[role=status]').textContent.length>0;
  },{i});
  const msg=await sel('[role=status]').textContent();
  assert.match(msg,new RegExp('^'+i+' 回|抑えました'),msg);
 };
 if(cat){
  const b=await pane(0).boundingBox();
  const point=(u,v)=>[b.x+u*b.width,b.y+v*b.height];
  await sel('[data-mirror]').check();
  await page.mouse.move(...point(.293,.361));await page.mouse.down();
  await page.mouse.move(...point(.267,.355),{steps:4});
  await page.waitForTimeout(200);
  assert.match(await sel('[role=status]').textContent(),/輪郭を移動/);
  await dialog.screenshot({path:'tmp/clay-cat-guide.png'});
  await page.mouse.up();await confirmed(1);
  await sel('[data-clay=press]').click();
  await page.mouse.click(...point(.374,.393));await confirmed(2);
  await sel('[data-clay=sharpen]').click();
  await sel('[data-radius]').fill('7');
  await page.mouse.click(...point(.343,.172));await confirmed(3);
  assert.equal(await sel('[data-diff]').innerText(),'0.000%');
  await page.mouse.move(...point(.343,.172));await page.waitForTimeout(200);
  await dialog.screenshot({path:'tmp/clay-cat.png'});
  await sel('[data-detail-use]').click();await ready();
  await select('next');await commit();const doc=await save();
  const list=doc.features.at(-1).spec.surface;
  assert.deepEqual(list.map(s=>s.clay.action),['pull','press','sharpen']);
  assert.ok(list.every(s=>s.mirror&&s.clay.keep));
  await fs.writeFile('tmp/clay-cat.forma.json',JSON.stringify(doc));
  await load(doc.features);
  console.log('PASS beginner cat, live colour, mirrored silhouette, cheek, ear, volume, file.');
  return;
 }
 const [x,y]=await center(0);
 await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+12,y-6,{steps:3});
 await page.waitForTimeout(200);
 assert.equal(await sel('i:not([hidden])').count(),4);
 await page.mouse.up();await confirmed(1);
 assert.equal(await sel('[data-diff]').innerText(),'0.000%');
 await sel('[data-clay=press]').click();
 await page.mouse.click(...await center(1));await confirmed(2);
 await sel('[data-clay=smooth]').click();
 await page.mouse.click(...await center(2));await confirmed(3);
 await sel('[data-clay=sharpen]').click();
 await page.mouse.click(...await center(3));await confirmed(4);
 await page.keyboard.press('Control+z');
 assert.equal(await sel('[data-ahead]').isEnabled(),true);
 await sel('[data-ahead]').click();
 await pane(2).locator('button').click();
 assert.equal(await sel('[data-pane]:visible').count(),1);
 await pane(2).locator('button').click();
 await page.screenshot({path:'tmp/organic-clay.png'});
 await sel('[data-detail-use]').click();await ready();
 await open.click();await sel('canvas').waitFor();
 await page.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});
 await commit();
 const model=await save();
 assert.deepEqual(model.features.at(-1).spec.surface.map(p=>p.clay.action),['pull','press','smooth','sharpen']);
 await load(model.features);
 console.log('PASS 4 synced cameras, clay tools, undo/redo, save and reload.');
}
