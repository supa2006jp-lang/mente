import fs from 'node:fs/promises';

export async function textureUI(t){
 const {page,assert,tab,press,q,capture,commit,save,load,tap,by,act}=t;
 const unique=process.argv.includes('--unique'),print=process.argv.includes('--custom');
 const el=sel=>q('.od-detail '+sel),wait=async()=>{
  await page.waitForFunction(()=>{const d=document.querySelector('.od-detail');return d&&!d.hasAttribute('aria-busy');});
  assert.ok(await el('.od-side-controls').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'tool overflow');
  return el('[data-detail-note]').innerText();
 };
 const pull=async(x,y,dx,dy)=>{
  await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+dx,y+dy,{steps:16});await page.mouse.up();
 };
 const face=async(k,x,y)=>{
  await el('[data-pick-knob='+k+']').click();
  const b=await el('[data-knob='+k+'][data-side="1"]').boundingBox();
  await pull(b.x+b.width*.5,b.y+b.height*.5,x,y);
  const msg=await wait();console.log(k,msg);assert.match(msg,/更新/);
 };
 await tab('shape');await by('detail:face').click();await el('[data-facial]').waitFor();
 await capture('face-session');
 await face('brow',19,-14);await face('lid',0,19);await face('corner',0,-17);await face('puff',29,0);
 if(unique||print){
  await el('[data-link-side=one]').click();
  await face('brow',22,10);await face('lid',0,135);await face('corner',0,37);await face('puff',-15,0);
  await el('details.od-more summary').click();
  const store=async name=>{await el('[data-print-name]').fill(name);await el('[data-save-mask]').click();assert.match(await wait(),/更新/);};
  await store('右のウインク');await face('corner',0,-63);await store('いたずら顔');
  assert.equal(await el('[data-print-list] option').count(),2);
  await capture('custom-face');
 }
 await capture('face-detail');
 await page.setViewportSize({width:390,height:844});await page.waitForTimeout(500);await wait();
 await capture('face-mobile');await page.setViewportSize({width:1540,height:970});
 await press(el('[data-detail-use]'));
 if(print){
  await tab('kit');await q('[data-kit-part][value=face]').check();
  await q('[data-kit-mood]').selectOption('own1');await q('[data-kit-layout]').selectOption('color');
  await act('kit:set');await by('kit:preview').click();
  await Promise.race([q('[data-print-part]').first().waitFor({timeout:260000}),q('.od-alert:not([hidden])').waitFor({timeout:260000}).then(async()=>{throw Error(await q('.od-alert').innerText());})]);
  await q('.od-inspect [data-leave]').click();await q('[data-face-batch] summary').click();
  await capture('custom-batch',q('[data-save-batch]'));
  const stl=await t.fetchFile(q('[data-save-batch]'),'custom-faces.stl');
  const r=(await import('./stl-topology.mjs')).binaryStlReport(stl);
  assert.equal(r.degenerate+r.nonmanifold+r.orientation+r.boundary,0);assert.ok(r.volume>0);
  await t.fetchFile(q('[data-kit-zip]'),'custom-kit.zip');
  await tap('next');await commit();const doc=await save();assert.equal(doc.features.at(-1).spec.kit.mood,'own1');
  await fs.writeFile('tmp/pet-custom.forma.json',JSON.stringify(doc));await load(doc.features);
  console.log('PASS batch faces, carrier, relief, and re-open');return;
 }
 await tab('posture');await act('fur:soft');
 await by('detail:fur').click();await el('[data-comb=length]').waitFor();
 await el('[data-angle=back]').click();
 assert.ok(await el('[data-detail-back]').isDisabled());
 assert.match(await el('[data-comb=width]').getAttribute('aria-valuetext'),/mm$/);
 await el('[data-comb=length]').fill('155');await el('[data-comb=density]').fill('145');
 const card=await el('section canvas').boundingBox();
 await page.mouse.move(card.x+card.width*.53,card.y+card.height*.52);
 assert.equal(await el('[data-line] circle').count(),2);await capture('comb');
 const run=async()=>{
  const a=await el('section canvas').boundingBox();
  await pull(a.x+a.width*.53,a.y+a.height*.52,-a.width*.085,a.height*.09);
  const msg=await wait();console.log('stroke',msg);return msg;
 };
 assert.match(await run(),/1本/);await capture('combed');
 await el('[data-comb=density]').fill('0');assert.match(await run(),/2本/);
 await el('[data-detail-back]').click();await wait();
 assert.match(await el('[data-detail-note]').textContent(),/1本/);
 if(unique){
  await el('[data-stroke-list]').selectOption('0');
  await el('[data-comb=angle]').fill('65');await el('[data-comb=length]').fill('160');
  await el('[data-comb-write]').click();await wait();
  await capture('comb-revise');
  await el('[data-comb-erase]').click();await wait();
  assert.equal(await el('[data-stroke-list] option').count(),1);
  await el('[data-detail-back]').click();await wait();
  assert.equal(await el('[data-stroke-list] option').count(),2);
 }
 await el('[data-aim=orbit]').click();await pull(card.x+card.width*.5,card.y+card.height*.45,62,18);
 await press(el('[data-detail-use]'));await capture('art-panel',by('detail:fur'));
 await tap('next');await commit();const doc=await save(),f=doc.features.at(-1),s=f.spec;
 if(unique){
  assert.equal(s.facePrints.length,2);assert.equal(s.fur.strokes[0].angle,65);
  assert.equal(s.facePrints[0].sides[1].lid,0);assert.ok(s.facePrints[0].sides[0].lid>0);
 }
 assert.equal(s.fur.strokes.length,1);assert.equal(s.fur.strokes[0].density,145);
 assert.ok(s.motifs.some(p=>p.motif==='brow')&&s.motifs.some(p=>p.motif==='cheek'));
 assert.ok(s.regions.some(p=>p.faceMouth)&&s.regions.some(p=>p.faceBrow));
 assert.ok(s.motifs.some(p=>p.motif==='eye'&&p.opening<1));assert.ok(f.outputs.length>=4);
 await fs.writeFile('tmp/pet-brush.forma.json',JSON.stringify(doc));await load(doc.features);
 console.log('PASS expression controls, combed surface, density 0, undo, solid colours, and reopening');
}
