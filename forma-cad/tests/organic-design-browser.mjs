import fs from 'node:fs/promises';
import {binaryStlReport} from './stl-topology.mjs';
export async function designUI({page,assert,q,ready,save,show,commit,load}){
 const d=page.locator('#organic-dialog'),box=q('.og-design');
 const click=async el=>{await el.click();await ready();};
 const tap=k=>click(q('[data-beginner="'+k+'"]'));
 const button=k=>q('[data-design="'+k+'"]');
 const go=k=>click(button(k));
 const tab=k=>go('tab:'+k);
 const wear=k=>click(q('[data-outfit="'+k+'"]'));
 const slider=async(k,v)=>{await q('[data-slide="'+k+'"]').fill(String(v));await ready();};
 const take=k=>q('[data-copy="'+k+'"]').click();
 const store=async i=>{await take('compare');await take('save-'+i);await take('return');};
 const shot=async k=>{
  await fs.mkdir('tmp',{recursive:true});
  await d.screenshot({path:'tmp/od-'+k+'.png'});
  console.log('view',k);
  assert.ok(await box.evaluate(e=>e.scrollWidth<=e.clientWidth+1),'design panel overflows '+k);
 };
 await page.setViewportSize({width:1440,height:930});
 await show();await ready();
 assert.equal(await box.isVisible(),false);
 await tap('sample-cat');await tap('next');await go('open');
 await shot('parts');
 await wear('ear:lop');await wear('tail:curl');await wear('horns:one');await wear('wings:leaf');
 await shot('kit');
 await tab('shape');await slider('cheek',34);await slider('chin',21);await slider('brow',20);await slider('snout',-15);
 await store(0);await go('look:50');await store(1);
 await tab('parts');await wear('ear:round');await store(2);
 await go('compare');
 for(const [part,index] of [['face',0],['body',1],['ears',2]])await q('[data-mix="'+part+'"]').selectOption(String(index));
 await shot('mix');await take('mix');await ready();
 assert.equal(await q('[data-outfit="ear:round"]').getAttribute('aria-pressed'),'true');
 await wear('horns:none');await wear('wings:none');
 await tab('props');await wear('prop:flower');await wear('hat:cap');await wear('bow:neck');
 await q('[data-opt-design=hand]').selectOption('left');await ready();
 await q('[data-opt-design=accent]').selectOption('bright');await ready();
 await slider('gripAngle',14);await slider('propScale',105);await shot('props');
 await tab('line');const canvas=q('[data-outline]');await canvas.scrollIntoViewIfNeeded();
 const b=await canvas.boundingBox(),edge=await canvas.evaluate(c=>{
  const x=c.getContext('2d'),rows=[];
  for(let j=180;j<=253;j+=6){
   for(let i=510;i>2;i--)if(x.getImageData(i,j,1,1).data[0]===54){rows.push([i+7,j]);break;}
  }
  return rows;
 });
 assert.ok(edge.length>9);
 const draw=p=>page.mouse.move(b.x+b.width*p[0]/512,b.y+b.height*p[1]/512);
 await draw(edge[0]);await page.mouse.down();
 for(const pt of edge.slice(1))await draw(pt);
 await page.mouse.up();await shot('draw');await go('outline');
 await tab('support');await slider('minimum',12);
 await q('[data-reinforce]').check();await ready();await go('poses');
 await q('.od-gallery').waitFor();await q('.od-gallery').scrollIntoViewIfNeeded();await shot('poses');
 await go('pose:lower');
 await tab('goods');await go('set:loop');await go('set:magnet');await go('back');await shot('magnet');
 await q('[data-name]').fill('みけ');await button('set:label').click();
 await button('remove:label').waitFor();await ready();await q('[data-frame=front]').click();
 await shot('products');
 await tab('proof');await go('piece:feet');await q('[data-foot-base]').check();await q('[data-foot-base]').uncheck();await go('piece:left');await shot('ear');await go('piece:face');
 const proofStl=async part=>{
  const saving=page.waitForEvent('download',{timeout:175000});
  await button('stl').click();
  const result=await Promise.race([saving,q('.og-status[data-error=true]').waitFor({timeout:180000}).then(async()=>{throw Error(await q('.og-status').innerText());})]);
  assert.match(result.suggestedFilename(),/\.stl$/);
  const report=binaryStlReport(await fs.readFile(await result.path()));
  for(const key of ['degenerate','boundary','nonmanifold','orientation'])assert.equal(report[key],0,part+' '+key);
  assert.ok(report.volume>0&&report.triangles>10);
  await result.saveAs('tmp/od-'+part+'.stl');
  await ready();
  console.log('PASS STL',part,report.triangles,'triangles',report.volume.toFixed(2),'mm³');
  return report;
 };
 // Cancelling the native picker must not start a background job or
 // leave the panel locked. Other saves in this test use the fallback.
 await page.evaluate(()=>Object.defineProperty(window,'showSaveFilePicker',{value:async()=>{throw new DOMException('cancel','AbortError');},configurable:true}));
 await go('stl');
 assert.match(await q('.og-status').innerText(),/取り消し/);
 await page.evaluate(()=>Object.defineProperty(window,'showSaveFilePicker',{value:undefined,configurable:true}));
 const single=await proofStl('proof');
 const event=page.waitForEvent('download',{timeout:170000});
 await button('download').click();const sample=await event;
 const data=JSON.parse(await fs.readFile(await sample.path(),'utf8'));
 assert.equal(data.features[0].spec.proofPiece,'face');
 assert.equal(data.features[0].spec.pedestal,undefined);
 assert.ok(data.features[0].outputs.length>1);
 const volume=data.features[0].outputs.reduce((sum,o)=>sum+o.shapeMetrics.volume,0);
 assert.ok(Math.abs(volume-single.volume)<volume*.002,'STL volume must match the complete face');
 await sample.saveAs('tmp/od-face.forma.json');
 await ready();
 for(const part of ['left','feet']){await go('piece:'+part);await proofStl(part);}
 await ready();await page.setViewportSize({width:390,height:844});
 await tab('parts');await shot('mobile');
 await page.setViewportSize({width:1440,height:930});await tap('next');await commit();
 const doc=await save(),f=doc.features.at(-1);
 assert.equal(f.spec.proofPiece,undefined);
 assert.equal(f.spec.outfit.cheek,34);assert.equal(f.spec.outfit.ear,'round');
 assert.equal(f.spec.outfit.rest,'lower');assert.equal(f.spec.outfit.prop,'flower');
 assert.equal(f.spec.outfit.accent,'bright');assert.equal(f.spec.outfit.hand,'left');assert.equal(f.spec.outfit.gripAngle,14);
 assert.equal(f.spec.outfit.strengthen,true);assert.equal(f.spec.fittings.loop.wall,2);
 assert.equal(f.spec.fittings.magnet.depth,2.2);assert.equal(f.spec.pedestal.label.name,'みけ');
 assert.ok(f.spec.surface.some(v=>v.brush==='trace'));assert.ok(f.spec.proportions.belly>100);
 await fs.writeFile('tmp/od-design.forma.json',JSON.stringify(doc));
 await load(data.features);
 await load(doc.features);
 console.log('Organic design: parts, mix, contour, proportions, pose comparison, engraving, pockets, specimen and file roundtrip OK');
}
