// node tests/organic-browser.mjs --tools
// Use actual pointer gestures and re-open the native feature after export.
export async function clayTools({page,assert,q,ready,save,launch,commit,load}){
 const d=page.locator('#organic-dialog'),canvas=q('.og-view>canvas[data-engine]').first();
 const hit=async sel=>q(sel).first().click();
 const way=k=>hit('[data-start="'+k+'"]'),act=k=>hit('[data-origin="'+k+'"]');
 const next=()=>hit('[data-beginner="next"]'),quick=k=>hit('.og-quick [data-brush="'+k+'"]');
 const choice=k=>hit('[data-mold-choice="'+k+'"]'),mold=k=>q('[data-mold="'+k+'"]:visible').first();
 const shot=async name=>{
  if(!process.env.FORMA_TOOL_SHOTS)return;
  await page.waitForTimeout(130);
  await d.screenshot({path:'tmp/tools-'+name+'.png'});
 };
 const saveSolid=async()=>{
  await commit();
  const project=await save(),f=project.features.at(-1);
  assert.equal(f.spec.type,'organic');
  assert.ok(f.outputs.length&&f.outputs.every(m=>m.brep));
  assert.ok(!f.spec.rest);
  return {project,f};
 };
 const reopen=async({project,f})=>{
  await load(project.features);
  await page.locator('[data-history-feature="'+f.id+'"] .row-label').first().dispatchEvent('click');
  await ready();assert.ok(await q('.og-quick').isVisible());
 };
 const move=async(x,y,button)=>{
  const r=await canvas.boundingBox(),u=r.x+x*r.width,v=r.y+y*r.height;
  await page.mouse.move(u,v);
  if(button)await page.mouse.click(u,v,{button});
 };
 const drag=async(coords,steps=6)=>{
  const r=await canvas.boundingBox();
  for(const [i,[x,y]] of coords.entries()){
   await page.mouse.move(r.x+x*r.width,r.y+y*r.height,{steps:i?steps:1});
   if(!i)await page.mouse.down();
  }
  await page.mouse.up();
 };
 const ring=(x,y,a,b)=>drag(Array.from({length:27},(_,i)=>[x+a*Math.sin(2*Math.PI*i/26),y+b*Math.cos(2*Math.PI*i/26)]),2);
 const orbit=async side=>{await hit('[data-frame='+side+']');await page.waitForTimeout(130);};
 await launch();await way('clay');await ready();await orbit('front');
 assert.equal(await q('.og-quick button:visible').count(),8);
 await quick('clayRemove');await choice('sphere');await mold('formSize').fill('120');
 await move(.50,.50,'left');
 const status=q('.og-status[data-error=true]');
 await status.waitFor();
 assert.match(await status.innerText(),/一手だけ取り消し/);
 assert.ok(await q('[data-direct=undo]').isDisabled());
 assert.ok(await q('#organic-apply').isEnabled());
 await mold('formSize').fill('16');await quick('grab');
 assert.ok(await mold('adaptive').isChecked());
 console.log('PASS invalid carve keeps the last valid model and undo stack');

 await q('[data-origin-mirror]').check();
 await move(.56,.51);await q('[data-mirror-cursor]').waitFor();await shot('mirror');
 const positions=await q('.og-paint circle').evaluateAll(ls=>ls.filter(n=>n.getAttribute('cx')).map(n=>Number(n.getAttribute('cx'))));
 assert.ok(positions.length===2&&Math.abs(positions[0]-positions[1])>10);
 await move(.56,.51,'right');await shot('menu');
 await hit('[data-local-brush=bend]');await q('[data-local=power]').fill('42');
 await q('[data-local=radius]').fill('8.5');await q('[data-local=brushMirror]').uncheck();
 await page.keyboard.press('Escape');
 assert.ok(await q('.og-brush-menu').isHidden());
 assert.equal(await q('[data-origin-range=power]').inputValue(),'42');
 assert.equal(await q('[data-origin-range=radius]').inputValue(),'8.5');
 await drag([[.50,.5],[.548,.5]]);await ready();await shot('bend');
 await quick('restore');await drag([[.537,.5],[.507,.5]]);await ready();await shot('restore');
 await quick('clayAdd');await choice('sphere');await move(.56,.39);
 await q('.og-form-cursor[data-form=sphere]').waitFor({state:'attached'});await shot('add');
 await move(.56,.39,'left');await ready();await shot('raised');
 await quick('clayRemove');await choice('cylinder');await mold('formSize').fill('8');
 await mold('pierce').check();await mold('moldAxis').selectOption('view');
 await move(.49,.5);await shot('cut');await move(.49,.5,'left');await ready();await shot('hole');
 await quick('clayAdd');await choice('line');
 await drag([[.40,.52],[.34,.54],[.30,.50],[.28,.46]]);await ready();await shot('line');
 await choice('pillow');await ring(.56,.57,.08,.10);await ready();await shot('puff');
 await next();const combo=await saveSolid(),rows=combo.f.spec.surface;
 assert.deepEqual(rows.map(x=>x.form||x.brush),['bend','restore','sphere','cylinder','line','pillow']);
 assert.equal(rows[0].radius,8.5);assert.equal(rows[0].strength,.42);assert.equal(rows[0].adaptive,true);
 assert.equal(rows[3].through,true);assert.equal(rows[3].radius,4);
 await reopen(combo);await next();
 const again=await saveSolid();assert.deepEqual(again.f.spec.surface,rows);
 console.log('PASS mirrored cursor, right click, relative brush settings, addition, through cut, line, outline and re-edit');

 await launch();await way('ink');await act('puff');await ring(.50,.5,.15,.19);
 await ready();await shot('pillow');
 await q('[data-origin-mm=puff]').fill('8');await act('puff-resize');await ready();
 await next();await orbit('front');await drag([[.52,.5],[.56,.46]]);await ready();
 await next();const outlined=await saveSolid();
 assert.equal(outlined.f.spec.pillow.depth,8);
 assert.equal(outlined.f.spec.surface.at(-1).brush,'grab');
 console.log('PASS drawing a standalone closed outline, thickness and pulling the result');

 const {zipSync,strToU8}=await import('three/addons/libs/fflate.module.js');
 const {BoxGeometry}=await import('three');
 function fixture(thickness=20){
  const g=new BoxGeometry(30,25,thickness);
  const points=Array.from({length:g.attributes.position.count},(_,i)=>[0,1,2].map(j=>g.attributes.position.array[3*i+j]));
  const triangles=Array.from({length:g.index.count/3},(_,i)=>Array.from(g.index.array.slice(i*3,i*3+3)));
  const stl=Buffer.from('solid cube\n'+triangles.map(f=>'facet normal 0 0 0\nouter loop\n'+f.map(i=>'vertex '+points[i].join(' ')).join('\n')+'\nendloop\nendfacet').join('\n')+'\nendsolid cube');
  const xml='<model xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" unit="millimeter"><resources><object id="3" name="Tool"><mesh><vertices>'+points.map(([x,y,z])=>'<vertex x="'+x+'" y="'+y+'" z="'+z+'"/>').join('')+'</vertices><triangles>'+triangles.map(([a,b,c])=>'<triangle v1="'+a+'" v2="'+b+'" v3="'+c+'"/>').join('')+'</triangles></mesh></object></resources></model>';
  const main='<model xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" xmlns:p="http://schemas.microsoft.com/3dmanufacturing/production/2015/06" unit="millimeter"><resources><object id="1"><components><component objectid="3" p:path="/3D/Objects/object_1.model"/></components></object></resources><build><item objectid="1"/><item objectid="1" transform="0 1 0 -1 0 0 0 0 1 50 80 100"/></build></model>';
  const mf=Buffer.from(zipSync({'3D/3dmodel.model':strToU8(main),'3D/Objects/object_1.model':strToU8(xml)}));
  return {stl,mf};
 }

 const file=async(name,buffer,ok=true)=>{
  await q('[data-mesh-file]').setInputFiles({name,mimeType:'application/octet-stream',buffer});
  await q('[data-mesh-use]:enabled,[data-mesh-result][data-error=true]').first().waitFor();
  assert.equal(await q('[data-mesh-use]').isEnabled(),ok,await q('[data-mesh-result]').innerText());
 };
 const {stl,mf}=fixture();
 await launch();await way('file');
 await file('invalid.3mf',Buffer.from('test'),false);
 await file('box.stl',stl);await shot('file-stl');
 await file('box.3mf',mf);
 assert.equal(await q('[data-mesh-parts] option').count(),2);
 await q('[data-mesh-parts]').selectOption('1');await q('[data-mesh-use]:enabled').waitFor();
 assert.match(await q('[data-mesh-result]').innerText(),/25 × 30 × 20/);
 await shot('file-3mf');
 await hit('[data-mesh-use]');await ready();await next();
 await drag([[.5,.45],[.56,.4]]);await ready();await next();
 const imported=await saveSolid();
 assert.equal(imported.f.spec.meshSource.kind,'3MF');
 assert.equal(imported.f.spec.meshSource.before,12);
 assert.equal(imported.f.spec.surface.at(-1).brush,'grab');
 await reopen(imported);await next();await commit();
 console.log('PASS invalid archive recovery, STL, linked 3MF, transformed copy selection and native edit after reload');

 await launch();await way('file');await file('thin.stl',fixture(.9).stl);
 await hit('[data-mesh-use]');await ready();await next();await orbit('top');
 const badge=q('.og-wall-warning');await badge.waitFor();
 assert.match(await badge.innerText(),/0\.9 mm/);await shot('thin');
 await mold('warnMm').fill('0.6');await mold('warnMm').blur();await badge.waitFor({state:'hidden'});
 await mold('warnMm').fill('1.5');await mold('warnMm').blur();await badge.waitFor();
 await mold('warnThin').uncheck();await badge.waitFor({state:'hidden'});
 await page.setViewportSize({width:390,height:844});await quick('clayAdd');await choice('line');await shot('phone');
 for(const sel of ['.og-quick','.og-stage','.og-edit','.og-mold']){
  assert.ok(await q(sel).evaluate(el=>el.scrollWidth<=el.clientWidth+1),sel+' horizontal overflow');
 }
 console.log('PASS live thickness threshold, visibility and mobile controls');
}
