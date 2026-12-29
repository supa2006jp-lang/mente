// A single pass through the contextual tools with a real WebGL preview.
export async function studio({page,assert,q,key,ready,preset,save,commit,show}){
 const panel=k=>q('[data-panel="'+k+'"]').click();
 const extra=k=>q('[data-extra="'+k+'"]');
 const tap=k=>extra(k).click();
 const opt=k=>q('[data-opt="'+k+'"]');
 const pt=i=>q('[data-handle="points.'+i+'"]');
 const val=async(i,j)=>Number(await key('points.'+i+'.'+j).inputValue());
 const center=async el=>{const b=await el.boundingBox();assert.ok(b);return [b.x+b.width/2,b.y+b.height/2];};
 const click=async(i,add=false)=>{
  if(add)await page.keyboard.down('Shift');
  await page.mouse.click(...await center(pt(i)));
  if(add)await page.keyboard.up('Shift');
 };
 const drag=async(el,dx,dy)=>{
  const [x,y]=await center(el);
  await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+dx,y+dy,{steps:5});await page.mouse.up();
 };
 const slide=(k,v)=>opt(k).evaluate((e,x)=>{e.value=x;e.dispatchEvent(new Event('input',{bubbles:true}));},String(v));
 const shot=name=>page.screenshot({path:'tmp/studio-'+name+'.png'});
 await preset('tail');await ready();await panel('move');await click(0);
 await tap('lock');await ready();
 await slide('soft',42);await click(2);
 const prev=await val(1,2);await tap('axis');
 await drag(q('[data-axis="2"]'),0,-32);await ready();
 assert.equal(await val(0,2),8);assert.ok(await val(1,2)>prev);assert.equal(await val(2,0),6);
 await tap('compare');await slide('ratio',70);await slide('twist',90);await ready();
 await shot('move');await tap('compare');await tap('axis');await slide('soft',0);
 await click(1);await click(2,true);const x1=await val(1,0),x2=await val(2,0);
 await drag(pt(2),14,-8);await ready();
 assert.ok((await val(1,0))>x1);assert.ok(Math.abs(await val(1,0)-x1-await val(2,0)+x2)<.002);
 await tap('smooth');await ready();
 await panel('save');await opt('name').fill('試作 1');await tap('store');
 await panel('base');await preset('ear');await ready();await panel('save');await tap('load');await ready();
 assert.equal(await val(0,2),8);await panel('move');
 assert.equal(await opt('twist').inputValue(),'90');
 console.log('PASS XYZ axis, lock, soft selection, multi-drag, ellipse, twist, smooth, compare and presets');
 await panel('base');await preset('u');await ready();await panel('move');
 await opt('plane').selectOption('-1');await opt('normal1').fill('0.12');await opt('offset').fill('2');
 await tap('mirror');await ready();assert.ok((await val(6,0))>30);await tap('unlink');await ready();
 await panel('base');await preset('tail');await ready();await q('[data-frame="top"]').click();
 await panel('line');
 async function ink(tool,a,b){
  await tap(tool);await page.mouse.move(...a);await page.mouse.down();
  for(let j=1;j<=14;j++){
   const t=j/14;
   await page.mouse.move(a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])-Math.sin(t*Math.PI)*21);
  }
  await page.mouse.up();await ready();
 }
 const end=await center(pt(5));
 await ink('append',end,[end[0]-140,end[1]-48]);
 assert.ok(await pt(6).count());await opt('from').selectOption('0');await opt('to').selectOption('2');
 await ink('patch',await center(pt(0)),await center(pt(2)));
 assert.notEqual(await val(1,1),-4);
 await panel('base');await preset('tail');await ready();await panel('line');
 await tap('branch');await ready();assert.ok(await q('[data-handle="branch0.2"]').count());
 await shot('branch');await tap('prune');await ready();
 const onSurface=await center(pt(1));
 await tap('sprout');await page.mouse.click(...onSurface);await ready();
 assert.ok(await q('[data-handle="branch0.2"]').count());
 console.log('PASS custom mirror, append, redraw range, anchored branch and surface normal');
 await panel('base');await preset('torso');await key('detail').selectOption('draft');await ready();
 await panel('print');assert.equal(await pt(0).count(),0);
 assert.equal(await q('[data-handle]').count(),0);
 await opt('floor').fill('4');await tap('cut');await ready();
 await opt('inspect').selectOption('wall');await slide('wall',7);assert.match(await q('[data-result]').innerText(),/薄い面/);
 await opt('inspect').selectOption('angle');assert.match(await q('[data-result]').innerText(),/傾斜/);
 await opt('inspect').selectOption('balance');assert.match(await q('[data-result]').innerText(),/重心/);
 await shot('balance');await opt('inspect').selectOption('none');await tap('joint');await ready();
 assert.match(await q('[data-fits]').innerText(),/スペース/);await shot('b4');
 await commit();const f=(await save()).features.at(-1);
 assert.equal(f.outputs.length,3);assert.equal(f.spec.floorZ,4);
 assert.ok(f.outputs.every(o=>o.brep));
 console.log('PASS wall/angle/centroid, flat base and 3 B4 solids');
 await show();await ready();
}
