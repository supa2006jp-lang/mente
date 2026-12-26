import assert from 'node:assert/strict';

export async function verifySelectionTools(scenario,{page,q,screen,loadPlate,topView,escape,save,box,sample,testBore,capture,menu,tool}){
 const host=q('#canvas-host'),select=q('#selection-mode'),panel=q('#selection-assist-panel');
 const {mouse,keyboard}=page;
 const wait=ms=>page.waitForTimeout(ms),read=k=>host.getAttribute('data-'+k);
 const count=async(k,n)=>assert.equal(await read('selected-'+k+'-count'),String(n),k+' count');
 const move=async p=>{await mouse.move(...p);await wait(145);};
 const click=async p=>{await mouse.click(...p);await wait(250);};
 const drag=async(a,b,steps=4)=>{
  await move(a);await mouse.down();await mouse.move(...b,{steps});await wait(110);await mouse.up();await wait(360);
 };
 const at=(x,y,z=10)=>screen([x,y,z]);
 const load=async(...parts)=>{await loadPlate(sample(...parts));await topView();};
 const action=async s=>{await q(s).click({timeout:3800});await wait(180);};
 const show=async name=>{
  if(!await panel.isVisible())await action('#selection-assist-open');
  const field=q('#selection-'+name);
  if(name&&!await field.evaluate(el=>el.open))await action('#selection-'+name+' > summary');
 };
 const hide=async()=>{if(await panel.isVisible())await action('#selection-assist-panel [data-close]');};
 const mode=async name=>{await select.selectOption(name);await wait(165);};
 const start=async name=>{await show('');await action('#selection-'+name);await q('#selection-session').waitFor({timeout:3500});};
 const end=async()=>{await action('#selection-session [data-end]');await wait(150);};
 const first=async()=>at(30,5);
 if(scenario==='assist-shapes'){
  // One filleted corner, three hard stops. The curve is part of the
  // extrusion profile, not a synthetic selection injected in the scene.
  const arc=Array.from({length:25},(_,i)=>[25+5*Math.cos(i*Math.PI/48),15+5*Math.sin(i*Math.PI/48)]);
  const outer=[[-30,-20],[30,-20],...arc,[-30,20]];
  await load({...box,profile:'region',region:{id:'round',plane:'XY',offset:0,outer,holes:[],sourceIds:[],area:2394.6}});
  await mode('edge');await click(await at(6,20));await count('edge',1);
  await show('related');await action('[data-related-pick="tangent"]');await count('edge',3);
  await capture('selection-tangent');await escape();
  await load(box,testBore('hole-a',-10,5),testBore('hole-b',10,5));
  await show('mirror');await action('#selection-auto-mirror');await hide();
  await mode('edge');await start('continuous');await click(await at(12,5));await count('edge',2);
  await click(await at(-8,5));await count('edge',0);await action('#selection-session [data-back]');
  await end();await count('edge',2);await escape();await count('edge',2);await escape();
  await mode('edge');await click(await at(12,5));await count('edge',1);await show('same');
  assert.match(await q('#selection-match').textContent(),/4本/);
  await action('[data-same=face]');assert.match(await q('#selection-match').textContent(),/3本/);
  await action('[data-same=height]');assert.match(await q('#selection-match').textContent(),/2本/);
  await action('#selection-match');await count('edge',2);
  await show('');await action('#selection-tools-help');
  await q('#forma-manual[open]').waitFor({timeout:3000});
  assert.match(await q('#forma-manual').textContent(),/面と辺をまとめて選ぶ/);
  await capture('selection-tools-help');
  console.log('PASS tangent chain on a real corner, mirror pairs in continuous mode, two blind bores, help article');
 }
 if(scenario==='assist-session'){
  await load(box);await mode('edge');const a=await at(-24,20),b=await at(-22,-20);
  await start('continuous');await click(a);await count('edge',1);
  await click(b);await count('edge',2);
  assert.equal(await menu.isVisible(),false);
  await click(a);await count('edge',1);
  await keyboard.press('Backspace');await wait(250);await count('edge',2);
  await capture('selection-continuous');await end();await count('edge',2);
  assert.ok(await menu.isVisible());
  await start('continuous');await click(a);await count('edge',1);
  await keyboard.press('Escape');await wait(220);await count('edge',2);
  assert.equal(await read('collect-mode'),null);
  await escape();
  await start('brush');await action('#selection-session [data-kind="edge"]');
  await drag(await at(-15,22),await at(-15,-22),1);await count('edge',2);
  await action('#selection-session [data-erase]');
  await drag(await at(-15,22),await at(-15,17));await count('edge',1);
  await action('#selection-session [data-back]');await count('edge',2);
  await keyboard.press('Enter');await wait(320);await count('edge',2);assert.ok(await menu.isVisible());
  await escape();await load({...box,width:24,x:-15},{...box,width:24,x:15,id:'right'});
  await mode('face');await start('brush');await drag(await at(-18,4),await at(18,4),2);
  await count('face',2);await capture('selection-brush');await action('#selection-session [data-erase]');
  await click(await at(-10,4));await count('face',1);await end();await count('face',1);
  console.log('PASS click collection, menu hiding, individual toggle, erase, sampled brush across faces and edges, commit and cancel');
 }
 if(scenario==='assist-groups'){
  await load(box);await mode('edge');await click(await first());await count('edge',1);
  await show('mirror');await q('#selection-mirror-add').hover();await wait(170);assert.equal(await read('batch-preview'),'1');
  await capture('selection-mirror');await action('#selection-mirror-add');await count('edge',2);
  await show('groups');
  const name=q('#selection-group-name'),saveGroup=async value=>{await name.fill(value);await action('#selection-group-save');};
  await saveGroup('左右の縁');await hide();
  await show('list');await q('#selection-list [data-rows] button').first().hover();await wait(120);
  assert.equal(await read('batch-preview'),'1');await capture('selection-list');
  assert.ok((await panel.boundingBox()).x>(await first())[0],'keep the hovered item visible beside the list');
  assert.ok(await q('#edge-overlay').evaluate(el=>Number(getComputedStyle(el).opacity)<.5));
  await action('#selection-list [aria-label="1番を解除"]');await count('edge',1);await hide();
  await escape();await mode('face');await click(await at(8,5));await count('face',1);
  await show('groups');await saveGroup('上面');await hide();
  const doc=await save();
  assert.equal(doc.selectionGroups.length,2);assert.equal(doc.features.length,1);
  await load({...box,id:'another'});await show('groups');
  assert.equal(await q('[data-groups] [data-group]').count(),0);
  await hide();await loadPlate(doc);await topView();await show('groups');
  const saved=q('[data-groups] [data-group]');
  assert.equal(await saved.count(),2);
  await saved.first().click();await wait(270);await count('edge',2);
  await show('groups');await saved.last().click();await wait(270);await count('face',1);
  await show('groups');await capture('selection-groups');await action('#selection-groups [aria-label="上面を削除"]');
  await action('#selection-groups [aria-label="上面を削除"]');assert.equal(await saved.count(),1);
  await hide();
  await loadPlate({...doc,features:[{...box,width:62}]});await show('groups');await saved.first().click();await wait(220);
  assert.match(await panel.locator('[data-message]').textContent(),/一致しない/);
  await count('edge',0);
  console.log('PASS mirror, group highlight, remove one, portable save, clear on new drawing, restore, delete, mismatched geometry rejection');
 }
 if(scenario==='assist-relations'){
  await load(box);await mode('face');
  for(const [what,n] of [['parallel',1],['perpendicular',4],['opposite',1]]){
   await click(await at(12,4));await count('face',1);await show('related');
   await action('[data-related-pick="'+what+'"]');await count('face',n);await escape();
  }
  await mode('edge');await click(await first());await show('same');
  const label=()=>q('#selection-match').textContent();
  assert.match(await label(),/4本/);await action('[data-same=face]');assert.match(await label(),/3本/);
  await action('[data-same=height]');await action('[data-same=direction]');
  assert.match(await label(),/2本/);await capture('selection-match');
  await action('#selection-match');await count('edge',2);await escape();
  await show('mirror');await action('#selection-auto-mirror');await hide();
  await click(await first());await count('edge',2);
  await escape();assert.equal(await q('#selection-auto-mirror').isChecked(),false);
  await escape();await mode('face');await click(await at(11,-4));await show('mirror');
  await q('#selection-mirror-axis').selectOption('2');
  await action('#selection-mirror-add');await count('face',2);
  console.log('PASS parallel, perpendicular and opposite faces, common face, level and direction filters, automatic and single plane reflection');
 }
 if(scenario==='assist-visibility'){
  await load(box);const [x,y]=await first();
  await move([x-3.5,y]);await move([x-2.1,y]);await move([x-1.7,y]);assert.equal(await read('pick-preview'),'face');
  await click([x-1.7,y]);await count('face',1);await escape();
  await move([x-.5,y]);await move([x-1.8,y]);await move([x-2.3,y]);assert.equal(await read('pick-preview'),'edge');
  await click([x-2.3,y]);await count('edge',1);await escape();
  const pref=async value=>{await show('preferences');await q('#selection-range-scope').selectOption(value);await hide();};
  await show('preferences');await action('#selection-steady');await hide();
  await move([x-2.1,y]);await move([x-1.7,y]);assert.equal(await read('pick-preview'),'edge');
  const left=await at(-33,22),right=await at(33,-22);
  await mode('edge');await pref('visible');await drag(left,right);await count('edge',4);await escape();
  await mode('edge');await pref('through');await drag(left,right);await count('edge',12);await escape();
  await mode('face');await drag(left,right);await count('face',6);await escape();
  await mode('face');await pref('visible');await drag(left,right);await count('face',1);await escape();
  await page.reload();await panel.waitFor({state:'attached'});
  assert.equal(await q('#selection-range-scope').inputValue(),'visible');assert.equal(await q('#selection-steady').isChecked(),false);
  console.log('PASS hover hysteresis, click agreement, explicit opt-out, range depth for faces and edges and persisted preferences');
 }
}
