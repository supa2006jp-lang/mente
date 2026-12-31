// node tests/organic-browser.mjs --refine
import {zipSync,strToU8} from 'three/addons/libs/fflate.module.js';
import {BoxGeometry,SphereGeometry} from 'three';
import {inspectStlMesh} from '../src/stl-mesh-health.js';

function archive(fine){
 const g=fine?new SphereGeometry(17,88,54):new BoxGeometry(30,25,.9);
 const {position:a}=g.attributes;
 const points=Array.from({length:a.count},(_,i)=>[a.getX(i),a.getY(i),a.getZ(i)].map(x=>+x.toFixed(5)));
 const t=g.index.array;
 const faces=Array.from({length:t.length/3},(_,j)=>'<triangle v1="'+t[3*j]+'" v2="'+t[3*j+1]+'" v3="'+t[3*j+2]+'" pid="9" p1="'+(j<t.length/6?1:0)+'"/>');
 const xml='<model xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" unit="millimeter"><resources><basematerials id="9"><base name="green" displaycolor="#31835A"/><base name="light" displaycolor="#F4DC9A"/></basematerials><object id="3" name="Fixture" pid="9" pindex="0"><mesh><vertices>'+points.map(([x,y,z])=>'<vertex x="'+x+'" y="'+y+'" z="'+z+'"/>').join('')+'</vertices><triangles>'+faces.join('')+'</triangles></mesh></object></resources><build><item objectid="3"/></build></model>';
 return Buffer.from(zipSync({'3D/3dmodel.model':strToU8(xml)}));
}

export async function refineUI({page,assert,q,ready,save,launch,commit,load}){
 const d=page.locator('#organic-dialog'),canvas=q('.og-view>canvas').first();
 page.setDefaultTimeout(25000);
 const hit=sel=>q(sel).first().click(),next=()=>hit('[data-beginner=next]');
 const quick=k=>hit('.og-quick [data-brush="'+k+'"]');
 const detail=k=>hit('[data-detail-tool='+k+']'),arr=k=>q('[data-arr='+k+']');
 const mold=k=>q('[data-mold="'+k+'"]:visible').first(),choice=k=>hit('[data-mold-choice="'+k+'"]');
 const stable=async()=>{await page.waitForTimeout(100);await ready();};
 const shot=async key=>{if(process.env.FORMA_REFINE_SHOTS)await d.screenshot({path:'tmp/refine-'+key+'.png'});};
 const orbit=async side=>{await hit('[data-frame='+side+']');await page.waitForTimeout(140);};
 const change=async(k,v)=>{await arr(k).fill(String(v));await arr(k).press('Enter');await stable();};
 const xy=async(x,y)=>{const b=await canvas.boundingBox();return [b.x+x*b.width,b.y+y*b.height];};
 const click=async(x,y)=>{await page.mouse.click(...await xy(x,y));await stable();};
 const grip=async(k,x,y)=>{
  const b=await q('[data-grab='+k+']').last().boundingBox();
  const a=b.x+b.width/2,c=b.y+b.height/2;
  await page.mouse.move(a,c);await page.mouse.down();await page.mouse.move(a+x,c+y,{steps:6});await page.mouse.up();await stable();
 };
 const open=async fine=>{
  await launch();await hit('[data-start=file]');
  await q('[data-mesh-file]').setInputFiles({name:'sample.3mf',mimeType:'application/octet-stream',buffer:archive(fine)});
  await q('[data-mesh-use]:enabled,[data-mesh-result][data-error=true]').first().waitFor();
  assert.ok(await q('[data-mesh-use]').isEnabled(),await q('[data-mesh-result]').innerText());
  assert.ok(await q('[data-keep-ink]:visible').isChecked());
  await shot(fine?'sphere':'plate');
  if(fine)assert.equal(await q('[data-detail-mode]:visible').inputValue(),'dense');
  await hit('[data-mesh-use]');await stable();await next();await stable();
 };
 const reopen=async(project,f)=>{
  await load(project.features);
  await page.locator('[data-history-feature="'+f.id+'"] .row-label').first().dispatchEvent('click');
  await stable();
 };
 await launch();await hit('[data-start=clay]');await stable();await orbit('front');
 await quick('clayAdd');
 for(const name of ['hemisphere','capsule','cone','roundBox','ellipsoid']){
  await choice(name);await page.mouse.move(...await xy(.5,.43));
  await q('.og-form-cursor[data-form="'+name+'"]').waitFor({state:'attached'});
 }
 await q('[data-aim]').first().waitFor({state:'attached'});
 await mold('useInk').check();await mold('brushMirror').check();
 await click(.6,.345);await detail('position');await shot('position');
 const first=Number(await arr('xyz0').inputValue());
 await grip('move',-10,-2);assert.ok(Number(await arr('xyz0').inputValue())<first-.1);
 await hit('[data-direct=undo]');await stable();assert.equal(+await arr('xyz0').inputValue(),first);
 await hit('[data-direct=redo]');await stable();
 await grip('scale',5,5);assert.ok(+await arr('diameter').inputValue()>14);
 const was=await arr('xyz1').inputValue();
 await grip('sink',-7,5);assert.notEqual(await arr('xyz1').inputValue(),was);
 await grip('rotate',-5,-22);await change('turn',12);
 await hit('[data-place=done]');await quick('clayAdd');await choice('line');
 await mold('brushMirror').uncheck();await mold('steady').fill('70');
 const path=[[.5,.545],[.515,.583],[.55,.649],[.554,.7],[.563,.774],[.58,.818]];
 for(const [i,p] of path.entries()){
  const [x,y]=await xy(...p);await page.mouse.move(x,y,{steps:i?9:1});if(!i)await page.mouse.down();
 }
 await page.mouse.up();await stable();await detail('position');await hit('[data-place=insert]');await stable();
 const node=await arr('point').inputValue();assert.ok(+node>0);
 const old=await arr('xyz0').inputValue();await grip('point'+node,-9,3);
 assert.notEqual(old,await arr('xyz0').inputValue());
 await change('width',9);await shot('line');
 await arr('index').selectOption({index:0});await q('[data-arr=diameter]').waitFor();
 await detail('precision');await click(.46,.42);
 assert.match(await q('[data-refined]').innerText(),/細分化で/);await shot('fine');
 await hit('[data-place=done]');await next();await commit();
 const model=await save(),part=model.features.at(-1),ops=part.spec.surface;
 assert.ok(part.outputs[0].brep&&part.bodyFaceColors[part.id].length>0);
 assert.equal(ops[0].mirror,true);assert.equal(ops[0].form,'ellipsoid');assert.ok(ops[0].radius>7);
 assert.ok(Math.abs(ops[0].right[2])>.01);assert.equal(ops[1].widths[node],9);assert.equal(ops[2].brush,'refine');
 await reopen(model,part);await detail('position');await shot('reopen');
 await page.setViewportSize({width:390,height:844});await shot('phone');
 for(const sel of ['.og-stage','.og-detail-tools','.og-adjust','.og-edit'])
  assert.ok(await q(sel).evaluate(el=>el.scrollWidth<=el.clientWidth+1),sel+' overflow');
 await page.setViewportSize({width:1600,height:1020});await hit('[data-place=done]');await next();await commit();
 console.log('PASS 5 solids, alignment, mirrored transform, undo, line midpoint, thickness, fine mesh, CAD colour and reload');
 await open(false);await orbit('top');await detail('thicken');
 await change('warnMm',1.6);await q('.og-wall-warning').waitFor();await shot('thin');await click(.5,.5);
 assert.match(await q('[data-refined]').innerText(),/0\.9 mm.*1\.6 mm/);
 await shot('thick');await hit('[data-place=done]');await next();await commit();
 const raised=(await save()).features.at(-1);
 assert.equal(raised.spec.surface.at(-1).wallTarget,1.6);
 assert.ok(raised.outputs[0].brep&&raised.bodyFaceColors[raised.id].length>0);
 console.log('PASS 0.90 mm plate, reinforce only selected side to 1.60 mm, keep painted faces');
 await open(true);await orbit('front');await quick('inflate');await click(.55,.45);
 await next();await stable();await shot('confirm');
 const mode=q('[data-detail-mode]:visible'),sourceInk=q('[data-keep-ink]:visible');
 assert.equal(await mode.inputValue(),'dense');assert.ok(await sourceInk.isChecked());
 await mode.selectOption('cad');await stable();assert.equal(await mode.inputValue(),'cad');
 await mode.selectOption('dense');await stable();await commit();
 const large=await save(),feature=large.features.at(-1),source=feature.spec.meshSource,m=feature.outputs[0];
 assert.ok(source.master.t>24000&&source.triangles.length<=24000);
 assert.equal(m.triangles.length,source.master.t);assert.ok(m.organicOriginal&&m.printRepairSurface&&!m.brep);
 assert.equal(feature.bodyFaceColors[m.id].length,1);assert.ok(inspectStlMesh(m).ok);
 await reopen(large,feature);await quick('clayAdd');await choice('sphere');await mold('useInk').check();
 await click(.5,.5);await next();await stable();await commit();
 const added=(await save()).features.at(-1);
 assert.ok(added.outputs[0].organicOriginal&&inspectStlMesh(added.outputs[0]).ok);
 assert.equal(added.bodyFaceColors[added.id].length,2);
 console.log('PASS coloured high-resolution 3MF, native reload and editable coloured detail');
 await reopen(large,feature);await next();await stable();
 await sourceInk.uncheck();await stable();assert.ok(!await sourceInk.isChecked());
 await mode.selectOption('cad');await stable();await commit();
 const light=(await save()).features.at(-1);
 assert.ok(light.outputs[0].brep&&!light.outputs[0].organicOriginal);
 assert.ok(!light.bodyFaceColors?.[light.id]?.length&&!light.outputs[0].materialColor?.painted);
 console.log('PASS choose a CAD solid and remove earlier paint from a re-opened feature');
}
