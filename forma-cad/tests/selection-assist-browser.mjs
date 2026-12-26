import assert from 'node:assert/strict';

export async function verifySelectionAssist(scenario,{page,q,screen,loadPlate,topView,escape,save,box,sample,testBore,capture,menu,tool}){
 const host=q('#canvas-host'),select=q('#selection-mode'),open=q('#selection-assist-open');
 const mouse=page.mouse,kb=page.keyboard,wait=ms=>page.waitForTimeout(ms);
 const read=key=>host.getAttribute('data-'+key);
 const count=async(kind,n)=>assert.equal(await read('selected-'+kind+'-count'),String(n),kind+' count');
 const move=async(x,y)=>{await mouse.move(x,y);await wait(155);};
 const click=async(x,y)=>{await mouse.click(x,y);await wait(265);};
 const at=async(x,y,z=10)=>screen([x,y,z]);
 const preview=async kind=>assert.equal(await read('pick-preview'),kind,kind+' preview');
 const load=async(...bodies)=>{await loadPlate(sample(...bodies));await topView();};
 const related=id=>menu.locator('.solid-shortcuts [data-related="'+id+'"]');
 const choose=async id=>{await related(id).click({timeout:5500});await wait(280);};
 const settings=async()=>{
  await open.click({timeout:4000});
  await q('#selection-assist-panel').waitFor({timeout:3000});
 };
 const setSense=async value=>{
  await settings();await q('#selection-sensitivity').selectOption(value);
  await q('#selection-assist-panel [data-close]').click();await wait(100);
 };
 if(scenario==='assist-input'){
  await load(box);
  const [x,y]=await at(30,8),v=await at(-30,20);
  await move(x-6,y);await preview('face');await capture('assist-face');
  await move(x-1,y);await preview('edge');await capture('assist-edge');
  await move(...v);await preview('point');
  await click(...v);assert.match(await q('#measurement-length').textContent(),/-30.*20.*10/);
  await escape();
  await q('[data-modes] [data-mode=point]').click();await move(v[0]+4,v[1]+3);await preview('point');
  await click(v[0]+4,v[1]+3);
  assert.match(await q('#measurement-length').textContent(),/-30.*20.*10/);
  await escape();
  await select.selectOption('auto');await move(x-1,y);
  await kb.down('f');await wait(120);await preview('face');
  await click(x-1,y);await kb.up('f');await count('face',1);
  assert.equal(await read('pick-temporary'),null);assert.equal(await select.inputValue(),'auto');
  await escape();await move(x-6,y);await kb.down('g');await wait(120);await preview('edge');
  await click(x-6,y);await kb.up('g');await count('edge',1);assert.equal(await select.inputValue(),'auto');
  await escape();await settings();await capture('assist-menu');
  assert.equal(await q('#selection-sensitivity').inputValue(),'standard');
  await q('#selection-assist-panel [data-manual="selectionAssist"]').click({timeout:3000});
  await q('#forma-manual[open]').waitFor({timeout:2500});
  assert.match(await q('#forma-manual').textContent(),/選択補助と5倍ルーペ/);
  await capture('assist-manual');
  await kb.press('Escape');await wait(180);
  if(await q('#selection-assist-panel').isVisible())await q('#selection-assist-panel [data-close]').click();
  await setSense('wide');await move(x-3,y);await preview('edge');
  await setSense('precise');await move(x-1.8,y);await preview('face');
  await click(x-1.8,y);await count('face',1);
  const query=menu.locator('input[type=search]');
  await query.fill('abc');await kb.press('Backspace');assert.equal(await query.inputValue(),'ab');
  await kb.press('f');assert.equal(await query.inputValue(),'abf');assert.equal(await read('pick-temporary'),null);
  await count('face',1);
  await page.reload();await open.waitFor({state:'attached'});
  assert.equal(await q('#selection-sensitivity').inputValue(),'precise');
  await page.setViewportSize({width:1050,height:740});
  await q('[data-top-menu="selection"]').click({timeout:3000});await settings();await wait(130);
  const bounds=await q('#selection-assist-panel').boundingBox();
  assert.ok(bounds.x>8&&bounds.x+bounds.width<=1050&&bounds.y+bounds.height<=740);
  await capture('assist-small');await q('#selection-assist-panel [data-close]').click();
  console.log('PASS face/edge/vertex previews, F and G, point selection, 3 sensitivities and persisted setting');
 }
 if(scenario==='assist-depth'){
  const front={...box,name:'手前テスト',width:42,height:28,z:20},back={...box,id:'rear',name:'奥テスト'};
  await load(back,front);
  const p=await at(-12,6,30);
  await move(...p);await kb.down('h');await wait(240);await preview('face');
  assert.notEqual(await read('pick-through'),null);
  await capture('assist-through');await click(...p);await kb.up('h');await wait(160);
  assert.equal(await read('pick-through'),null);
  await count('face',1);assert.match(await q('#measurement-face-body').textContent(),/奥テスト/);
  await escape();await settings();await q('#selection-through').click();
  await move(...p);const msg=q('#selection-assist-state');
  assert.match(await msg.textContent(),/1\/3/);
  await kb.press('Tab');await wait(130);assert.match(await msg.textContent(),/2\/3/);
  await kb.press('Shift+Tab');await wait(130);assert.match(await msg.textContent(),/1\/3/);
  await click(...p);assert.equal(await read('pick-through'),null);
  await escape();await select.selectOption('edge');
  const edge=await at(21,5,20);
  await move(...edge);await kb.down('h');await wait(170);await preview('edge');
  await click(...edge);await kb.up('h');await count('edge',1);
  await escape();await move(...p);await kb.down('h');await kb.press('Escape');await kb.up('h');
  assert.equal(await read('pick-through'),null);
  console.log('PASS through face and hidden edge picking, same-body rear wall, depth cycling and restoration');
 }
 if(scenario==='assist-edges'){
  await load(box,testBore('hole-a',-10,5),testBore('hole-b',10,5));
  const p=await at(9,-9);
  for(const [id,n] of [['outer',4],['inner',2],['both',6]]){
   await select.selectOption('face');await click(...p);
   await count('face',1);await related(id).hover({timeout:5000});
   await wait(120);assert.equal(await read('solid-preview'),'loop');
   if(id==='inner')await capture('assist-inner');
   await choose(id);await count('edge',n);
   await kb.press('Backspace');await wait(240);await count('face',1);await count('edge',0);
   await escape();
  }
  await select.selectOption('edge');
  await click(...await at(12,5));await count('edge',1);
  assert.match(await related('equal-size').textContent({timeout:3600}),/同じ直径の円周.*4本/);
  await choose('equal-size');await count('edge',4);
  await escape();await load(box);await select.selectOption('edge');
  const a=await at(-12,20),b=await at(-12,-20);
  await click(...a);await count('edge',1);await choose('equal-size');await count('edge',4);
  await settings();await q('#undo-selection').click();await wait(250);await count('edge',1);
  await choose('start-path');await move(...b);
  assert.equal(await menu.isVisible(),false,'both endpoints must be reachable');
  assert.match(await q('#selection-assist-state').textContent(),/1\/2/);
  await kb.press('Tab');await wait(120);assert.match(await q('#selection-assist-state').textContent(),/2\/2/);
  await capture('assist-route');await click(...b);await count('edge',3);
  assert.equal(await read('pick-path'),null);
  await kb.press('Backspace');await wait(240);await count('edge',1);
  await kb.down('Control');await click(...b);await kb.up('Control');await count('edge',2);
  await choose('path-0');await count('edge',3);
  await kb.press('Backspace');await wait(240);await count('edge',2);
  await kb.press('Backspace');await wait(240);await count('edge',1);
  const doc=await save();assert.equal(doc.features.length,1);assert.equal(doc.features[0].width,60);
  await load({...box,id:'different'});await settings();assert.ok(await q('#undo-selection').isDisabled());
  console.log('PASS outer, inner, both, same length, alternative routes, two endpoints, undo selections only and model revision reset');
 }
 if(scenario==='assist-lens'){
  await load(box);const [x,y]=await at(30,8);
  const hold=async p=>{
   await move(...p);await mouse.down();
   await q('#selection-lens').waitFor({timeout:3000});
   assert.equal(await read('selection-lens'),'5');
   assert.ok(await q('#selection-lens canvas').evaluate(c=>{
    const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
    const reds=new Set();for(let i=0;i<d.length;i+=64)reds.add(d[i]);
    return reds.size>2;
   }),'rendered lens image');
  };
  await hold([x-5,y]);await move(x+20,y);await preview('edge');await capture('assist-lens');
  await mouse.up();await wait(200);await count('edge',1);assert.equal(await read('selection-lens'),null);
  await escape();await hold([x-5,y]);await move(x+12,y);await preview('face');
  await mouse.up();await wait(200);await count('face',1);
  await escape();await hold([x-4,y]);await kb.press('Escape');await mouse.up();await wait(160);
  assert.equal(await read('selection-lens'),null);await count('face',0);await count('edge',0);
  await move(x-10,y);await mouse.down();await move(x-65,y+50);await wait(470);
  assert.equal(await read('selection-lens'),null);await mouse.up();
  console.log('PASS 5x rendering, independent edge and face hits under magnification, Esc, drag selection');
 }
}
