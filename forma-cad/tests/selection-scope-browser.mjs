import assert from 'node:assert/strict';

export async function verifySelectionScope(scenario,{page,q,screen,loadPlate,topView,escape,save,box,sample,testBore,capture,menu,tool}){
 const host=q('#canvas-host'),select=q('#selection-mode'),panel=q('#selection-assist-panel');
 const {mouse,keyboard}=page;
 const wait=ms=>page.waitForTimeout(ms),read=k=>host.getAttribute('data-'+k);
 const count=async(k,n)=>assert.equal(await read('selected-'+k+'-count'),String(n),k+' count');
 const move=async p=>{await mouse.move(...p);await wait(145);};
 const click=async p=>{await mouse.click(...p);await wait(250);};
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
 const pick=k=>'[data-scope-pick="'+k+'"]';
 const draw=async points=>{
  const [a,...rest]=await Promise.all(points.map(([x,y])=>at(x,y)));
  await move(a);await mouse.down();for(const p of rest)await mouse.move(...p,{steps:5});
  await mouse.up();await wait(340);
 };
 if(scenario==='scope-faces'){
  await load(box);await mode('face');await click(await at(10,2));await count('face',1);
  await show('more');
  assert.equal(await q(pick('concave')).count(),0);assert.equal(await q(pick('entry')).count(),0);
  assert.equal(await q(pick('pattern')).count(),0);
  assert.match(await q(pick('convex')).textContent(),/4本/);
  await action(pick('grow'));await count('face',5);
  await action(pick('grow'));await count('face',6);
  await action(pick('shrink'));await count('face',5);
  await action(pick('shrink'));await count('face',1);
  await action(pick('same'));await count('face',2);
  await escape();await mode('body');await click(await at(8,4));
  await show('more');await action(pick('convex'));await count('edge',12);
  console.log('PASS shape suggestions are contextual, grow, shrink, same outline and 12 outside corners');
 }
 if(scenario==='scope-rims'){
  await load(box,...[-15,0,15].map((x,i)=>testBore('bore-'+i,x,0)));
  await mode('face');await click(await at(6,7));await count('face',1);
  await show('more');assert.match(await q(pick('entry')).textContent(),/3本/);
  assert.equal(await q(pick('exit')).count(),0);
  await capture('scope-rims');await action(pick('bottom'));await count('edge',3);await escape();
  await mode('body');await click(await at(6,7));await show('more');
  await action(pick('concave'));await count('edge',3);await escape();
  await mode('edge');await click(await at(-13,0));await count('edge',1);await show('more');
  assert.match(await q(pick('bottom')).textContent(),/1本/);
  assert.match(await q('#selection-run').textContent(),/15 mm/);
  await q('#selection-step').fill('2');await q(pick('pattern')).hover();await wait(250);
  assert.equal(await read('batch-preview'),'2');await capture('scope-pitch');
  await action(pick('pattern'));await count('edge',2);
  await escape();await mode('face');await click(await at(7,6));await show('more');
  await action('#selection-scope-help');
  await q('#forma-manual[open]').waitFor({timeout:3000});
  assert.match(await q('#forma-manual').textContent(),/投げ縄・穴の縁・等間隔の選択/);
  await capture('scope-help');
  console.log('PASS selected hole, all entrances, blind floors, internal corners, row and skip');
 }
 if(scenario==='scope-bores'){
  await load(box,{...testBore('stepped',0,0),depth:-12,holeThrough:true,throughAll:true,
   counterbore:true,counterboreDepth:3,counterboreDiameter:8});
  await mode('body');await click(await at(16,6));await show('more');
  for(const [id,n] of [['entry',1],['exit',1],['seat',2],['both',2]])assert.ok((await q(pick(id)).textContent()).includes(n+'本'),id);
  assert.equal(await q(pick('bottom')).count(),0);
  await q(pick('both')).hover();await wait(200);
  assert.equal(await read('batch-preview'),'2');await capture('scope-counterbore');
  await action(pick('seat'));await count('edge',2);await escape();
  await mode('edge');await click(await at(4,0));await count('edge',1);await show('more');
  await action(pick('both'));await count('edge',2);
  await escape();await load(box,testBore('bore',-10,5));await mode('edge');await start('lasso');
  const path=[[-14,8],[-6,9],[-6,2],[-14,2]];
  await draw(path);await count('edge',1);await action('#selection-session [data-depth]');
  await draw(path);await count('edge',2);await end();
  console.log('PASS actual through seat, mouth and exit; no CSG fragments on visible or through lasso');
 }
 if(scenario==='scope-circular'){
  await load(box,...Array.from({length:8},(_,i)=>testBore('ring-'+i,12*Math.cos(i*Math.PI/4),12*Math.sin(i*Math.PI/4))));
  await mode('edge');await click(await at(14,0));await count('edge',1);await show('more');
  assert.match(await q('#selection-run').textContent(),/円周 45°（8個）/);
  await q('#selection-step').fill('2');await q(pick('pattern')).hover();await wait(180);
  assert.equal(await read('batch-preview'),'4');await capture('scope-ring');
  await action(pick('pattern'));await count('edge',4);
  console.log('PASS real 8-hole ring, 45 degree pitch and alternate 4 edge preview');
 }
 if(scenario==='scope-target'){
  await load({...box,width:24,x:-15},{...box,width:24,x:15,id:'other'});
  await mode('face');await click(await at(-17,0));await count('face',1);
  await show('');await action('#selection-scope-lock');assert.ok(await q('#selection-scope-badge').isVisible());
  assert.equal(await menu.isVisible(),false);
  await keyboard.down('Control');await click(await at(17,0));await keyboard.up('Control');await count('face',1);
  await capture('scope-target');await escape();assert.equal(await q('#selection-scope-badge').isVisible(),false);
  assert.ok(await menu.isVisible());await action('#measurement-toggle');
  await keyboard.down('Control');await click(await at(17,0));await keyboard.up('Control');await count('face',2);
  await escape();await load({...box,width:.7});
  await show('');await action('#selection-thin');
  const marker=q('#selection-thin-marks button').first();
  await marker.waitFor({timeout:4000});await marker.hover();await wait(170);assert.equal(await read('batch-preview'),'1');
  await capture('scope-thin');await marker.click();await wait(280);await count('face',1);await escape();
  assert.equal(await marker.isVisible(),false);
  console.log('PASS one-part lock, Ctrl, Escape, visible thin face highlight and click');
 }
 if(scenario==='scope-range'){
  await load(box);await mode('edge');await start('lasso');
  await draw([[-31,4],[-26,2],[-28,-6],[-33,-3]]);await count('edge',1);
  await draw([[26,4],[33,4],[33,-4],[27,-5]]);await count('edge',2);
  await action('#selection-session [data-op=erase]');
  await draw([[-31,4],[-26,2],[-28,-6],[-33,-3]]);await count('edge',1);
  await action('#selection-session [data-back]');await count('edge',2);await end();
  await start('box-mode');await action('#selection-session [data-op=replace]');
  await draw([[-10,-22],[10,-18]]);await count('edge',1);
  await action('#selection-session [data-depth]');await draw([[-10,-22],[10,-18]]);await count('edge',2);
  await action('#selection-session [data-cancel]');await count('edge',2);await escape();
  await mode('face');await start('lasso');await draw([[-7,4],[8,6],[10,-8],[-5,-10]]);
  await count('face',1);await action('#selection-session [data-fit]');
  await action('#selection-session [data-depth]');
  await draw([[-35,23],[35,24],[34,-24],[-35,-23]]);await count('face',6);
  await capture('scope-range');await end();
  console.log('PASS lasso edges and faces, rectangle add, erase, undo, replace, cancel, containment and through');
 }
 if(scenario==='scope-repair'){
  await load(box);await mode('edge');await click(await first());await show('groups');
  await q('#selection-group-name').fill('右の縁');await action('#selection-group-save');await hide();
  const original=await save();
  const changed={...original,features:[{...box,width:62}]};
  await loadPlate(changed);await topView();await show('groups');await action('[data-groups] [data-group]');
  assert.match(await panel.locator('[data-message]').textContent(),/一致しない/);
  await count('edge',0);await capture('scope-repair');
  await q('[data-repair] button').filter({hasText:'変更しない'}).click();await hide();
  assert.deepEqual((await save()).selectionGroups,original.selectionGroups);
  await show('groups');await action('[data-groups] [data-group]');await action('[data-repair-confirm]');
  await count('edge',1);
  const fixed=await save();
  assert.equal(fixed.selectionGroups[0].id,original.selectionGroups[0].id);
  assert.equal(fixed.selectionGroups[0].items[0].shape.points[0][0],31);
  await loadPlate(fixed);await show('groups');await action('[data-groups] [data-group]');
  await count('edge',1);assert.ok(!await panel.isVisible());
  console.log('PASS manual repair, cancel preserves file, confirmation updates same ID and reopens');
 }
}
