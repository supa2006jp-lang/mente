import fs from 'node:fs/promises';

export async function textureUI(t){
 const {page,assert,tab,press,q,capture,commit,save,load,tap,by,act}=t;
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
 await capture('face-detail');
 await page.setViewportSize({width:390,height:844});await page.waitForTimeout(500);await wait();
 await capture('face-mobile');await page.setViewportSize({width:1540,height:970});
 await press(el('[data-detail-use]'));await tab('posture');await act('fur:soft');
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
 await el('[data-aim=orbit]').click();await pull(card.x+card.width*.5,card.y+card.height*.45,62,18);
 await press(el('[data-detail-use]'));await capture('art-panel',by('detail:fur'));
 await tap('next');await commit();const doc=await save(),f=doc.features.at(-1),s=f.spec;
 assert.equal(s.fur.strokes.length,1);assert.equal(s.fur.strokes[0].density,145);
 assert.ok(s.motifs.some(p=>p.motif==='brow')&&s.motifs.some(p=>p.motif==='cheek'));
 assert.ok(s.regions.some(p=>p.faceMouth)&&s.regions.some(p=>p.faceBrow));
 assert.ok(s.motifs.some(p=>p.motif==='eye'&&p.opening<1));assert.ok(f.outputs.length>=4);
 await fs.writeFile('tmp/pet-brush.forma.json',JSON.stringify(doc));await load(doc.features);
 console.log('PASS expression controls, combed surface, density 0, undo, solid colours, and reopening');
}
