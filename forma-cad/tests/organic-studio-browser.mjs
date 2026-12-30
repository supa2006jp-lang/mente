import fs from 'node:fs/promises';
import {binaryStlReport} from './stl-topology.mjs';

export async function studioUI({page,assert,q,ready,save,show,commit,load,defaults,parts}){
 const d=page.locator('#organic-dialog');
 page.setDefaultTimeout(60000);
 const press=async el=>{await el.click();await ready();};
 const tap=k=>press(q('[data-beginner="'+k+'"]')),btn=k=>q('[data-design="'+k+'"]'),go=k=>press(btn(k)),tab=k=>go('tab:'+k);
 const val=k=>q('[data-val="'+k+'"]');
 const screen=async id=>{
  await d.screenshot({path:'tmp/kit-'+id+'.png'});
  const width=await q('.og-design').evaluate(e=>e.scrollWidth-e.clientWidth);
  assert.ok(width<2,'overflow '+id+' '+width);console.log('view',id);
 };
 const drag=async(canvas,points)=>{
  await canvas.scrollIntoViewIfNeeded();const b=await canvas.boundingBox();
  const move=([x,y])=>page.mouse.move(b.x+b.width*x/512,b.y+b.height*y/512);
  await move(points[0]);await page.mouse.down();
  for(const p of points.slice(1))await move(p);
  await page.mouse.up();await ready();
 };
 const stl=async(el,key)=>{
  const event=page.waitForEvent('download',{timeout:185000});
  await el.click();
  const result=await Promise.race([event,q('.og-status[data-error=true]').waitFor({timeout:185000}).then(async()=>{throw Error(await q('.og-status').innerText());})]);
  const report=binaryStlReport(await fs.readFile(await result.path()));
  for(const k of ['nonmanifold','degenerate','orientation','boundary'])assert.equal(report[k],0,k+' / '+key);
  assert.ok(report.volume>.01);await result.saveAs('tmp/kit-'+key+'.stl');
  console.log('PASS STL',key,report.triangles,report.volume.toFixed(2));await ready();
 };
 await fs.mkdir('tmp',{recursive:true});
 await page.setViewportSize({width:1470,height:935});
 if(parts)await load([{...defaults,id:'bar',kind:'extrusion',name:'見本の角棒',width:16,height:12,depth:53}]);
 await show();await ready();await tap('sample-cat');await tap('next');await go('open');
 if(parts){
  await tab('props');await val('gripGap').fill('0.6');await go('grasp');await screen('grip');
  assert.ok(await btn('release').isVisible());
  if(process.argv.includes('--studio-hold')){
   await tap('next');await commit();
   const doc=await save(),f=doc.features.at(-1);
   assert.equal(doc.features[0].id,'bar');assert.equal(f.remove.length,0);
   assert.equal(f.spec.grasp.id,'bar');assert.equal(f.spec.grasp.gap,.6);
   const g=f.analysis.organic.grasp;
   assert.equal(g.height,53);
   for(const [i,x] of g.center.entries())assert.ok(Math.abs(x+g.delta[i]-f.spec.grasp.origin[i])<1e-6);
   assert.ok(f.outputs.every(o=>o.brep&&o.shapeMetrics.solids>0));
   await fs.writeFile('tmp/kit-grasp.forma.json',JSON.stringify(doc));
   await load(doc.features);console.log('PASS saved arms and original measured solid, reopened');return;
  }
  await go('release');
  await press(q('[data-outfit="hat:cap"]'));await press(q('[data-outfit="prop:flower"]'));
  await tab('kit');
  for(const v of ['hat','ears','tail','prop'])await q('[data-kit-part][value="'+v+'"]').check();
  for(const v of [1,2,3])await q('[data-kit-ink][value="'+v+'"]').check();
  await go('kit:set');await screen('setup');
  await btn('kit:preview').click();
  const out=q('[data-print-part]');
  await Promise.race([out.first().waitFor({timeout:300000}),q('.od-alert:not([hidden])').waitFor({timeout:300000}).then(async()=>{throw Error(await q('.od-alert').innerText());})]);
  assert.equal(await out.count(),10);
  await q('.od-inspect canvas').waitFor();
  await screen('plate');
  await q('.od-inspect select').selectOption('1');await q('.od-inspect [data-orient=bottom]').click();await screen('socket');
  await q('.od-inspect [data-leave]').click();
  const groups=q('[data-kit-color]');assert.equal(await groups.count(),4);
  for(const g of await groups.all())await stl(g,'color-'+(await g.getAttribute('data-kit-color')).slice(1));
  await out.nth(5).scrollIntoViewIfNeeded();await screen('check');
  await stl(out.nth(6),'eye');await stl(out.nth(1),'hat');
  await tap('next');await commit();const doc=await save(),feature=doc.features.at(-1);
  assert.equal(feature.outputs.length,10);assert.equal(feature.spec.kit.layout,'plate');
  assert.equal(doc.features[0].id,'bar');assert.equal(feature.remove.length,0);
  const small={...doc,features:[feature]};
  await fs.writeFile('tmp/kit-parts.forma.json',JSON.stringify(small));
  await load(small.features);console.log('PASS hold sample, separate STL, keyed set, save & reopen');return;
 }
 await tab('ideas');await go('suggest');
 await q('[data-proposal="5"]').waitFor({timeout:150000});
 assert.equal(await q('[data-proposal]:enabled').count(),6);
 await q('[data-proposal="3"]').scrollIntoViewIfNeeded();await screen('ideas');
 await press(q('[data-proposal="0"]'));
 await go('dual');const front=q('canvas[data-pair="front"]'),side=q('canvas[data-pair="side"]');
 await front.waitFor();await screen('pair');
 const fixture=await front.evaluate(c=>c.toDataURL('image/png').split(',')[1]);
 for(const canvas of [front,side]){
  const pts=await canvas.evaluate(c=>{
   const x=c.getContext('2d'),data=x.getImageData(0,0,512,512).data,rows=[];
   for(let j=135;j<=194;j+=5){
    const at=(j*512+510)*4;
    for(let i=507;i>2;i--){
     const a=(j*512+i)*4;
     if([0,1,2,3].some(k=>Math.abs(data[a+k]-data[at+k])>25)){rows.push([i+6,j]);break;}
    }
   }
   return rows;
  });
  assert.ok(pts.length>6);await drag(canvas,pts);
  console.log('pair',await q('.pair-top [role=status]').innerText());
 }
 await go('dual');await tab('portrait');
 await q('[data-portrait]').setInputFiles({name:'front.png',mimeType:'image/png',buffer:Buffer.from(fixture,'base64')});
 const pad=q('[data-portrait-pad]');await pad.waitFor();await pad.scrollIntoViewIfNeeded();
 const size=await pad.boundingBox();
 for(const [x,y] of [[.25,.31],[.70,.31],[.38,.31],[.57,.31],[.48,.37],[.32,.10],[.65,.1]])
  await pad.click({position:{x:size.width*x,y:size.height*y}});
 await screen('marks');await press(q('[data-mark=apply]'));
 const look=q('[data-look]');await look.focus();await look.press('ArrowLeft');await ready();
 for(const k of ['white','glint']){
  const light=q('[data-light="'+k+'"]');if(!await light.isChecked()){await light.check();await ready();}
 }
 await look.scrollIntoViewIfNeeded();await screen('look');
 await tab('goods');await go('set:loop');
 if(await btn('balance').isVisible())await go('balance');
 await val('total').fill('93');await go('fixTotal');await screen('height');
 assert.ok(await btn('unfix').isVisible());
 await tab('proof');await go('piece:custom');
 await q('[data-opt-design=cropMode]').selectOption('free');
 await drag(q('[data-crop]'),[[148,139],[261,97],[330,121],[335,203],[228,218],[153,185],[148,139]]);
 await screen('crop');await stl(btn('stl'),'lasso');
 await page.setViewportSize({width:390,height:844});await tab('portrait');await screen('mobile');
 await page.setViewportSize({width:1470,height:935});
 await tap('next');await commit();const doc=await save(),feature=doc.features.at(-1),spec=feature.spec;
 assert.ok(spec.gaze.white&&spec.gaze.glint&&spec.gaze.x<0);
 assert.equal(spec.surface.filter(o=>o.brush==='trace').length,2);
 assert.equal(spec.sizeLock.complete,true);assert.equal(spec.sizeLock.mm,93);
 assert.equal(spec.fittings.loop.diameter,4);
 assert.equal(spec.outfit.cheek,88);
 await fs.writeFile('tmp/kit-face.forma.json',JSON.stringify(doc));
 await load(doc.features);console.log('PASS gallery, two views, photo, gaze, ring, height, crop, save & reopen');
}
