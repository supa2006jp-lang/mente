import fs from 'node:fs/promises';
export async function retouchUI(t){
 const {page,assert,tab,press,q,capture,commit,save,load,tap}=t;
 await tab('reconstruct');
 const picture=id=>page.evaluate(view=>{
  const c=document.createElement('canvas');c.width=c.height=256;
  const g=c.getContext('2d'),side=view==='side';
  const spot=(x,y,w,h,col='#d78c46')=>{g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fillStyle=col;g.fill();};
  g.fillStyle='#fff';g.fillRect(0,0,256,256);
  if(view==='front')spot(183,224,38,7,'#656262');
  for(const j of [-1,1])spot(128+(side?21:41)*j,43,23,24);
  spot(128,162,side?52:63,61);
  spot(128,86,side?59:70,56);
  for(const j of [-1,1])spot(128+(side?12:28)*j,212,24,24);
  if(view==='front'){
   spot(104,81,7,8,'#302a32');spot(152,81,7,8,'#302a32');
   spot(128,105,26,15,'#ffe0a2');spot(128,171,27,28,'#ffe0a2');
  }else if(side)spot(109,90,8,8,'#302a32');else spot(105,122,16,12,'#934123');
  return c.toDataURL().split(',')[1];
 },id);
 const ed=k=>q('.od-photo-editor '+k);
 const set=async k=>ed('[data-tool='+k+']').click();
 const mode=k=>ed('[data-mode='+k+']').click();
 async function line(a,b=a){
  const r=await ed('canvas').boundingBox(),p=([x,y])=>[r.x+r.width*x/256,r.y+r.height*y/256];
  await page.mouse.move(...p(a));await page.mouse.down();await page.mouse.move(...p(b),{steps:10});await page.mouse.up();
 }
 for(const id of ['front','side','back']){
  const buffer=Buffer.from(await picture(id),'base64');
  await fs.writeFile('tmp/pet-practice-'+id+'.png',buffer);
  await q('[data-camera='+id+']').setInputFiles({name:id+'.png',mimeType:'image/png',buffer});
  await q('[data-photograph='+id+'] [data-edit-picture]').click();await ed('canvas').waitFor();
  if(id==='front'){
   await ed('[data-zoom]').fill('200');await ed('[data-pan]').click();
   const pos=()=>ed('section').evaluate(node=>node.scrollLeft),x=await pos();
   await line([130,125],[111,125]);assert.ok(await pos()>x);
   assert.ok(await ed('[data-undo]').isDisabled());
   await ed('[data-zoom]').fill('100');assert.ok(await ed('[data-pan]').isHidden());
   await line([182,224],[222,224]);await ed('[data-undo]').click();
   await line([182,224],[222,224]);await capture('photo-clean');
   await mode('align');await line([104,81]);await set('eye2');await line([152,82]);await set('nose');await line([128,105]);
   await set('feet');await line([103,230]);await set('neck');await line([127,134]);
   await mode('parts');assert.ok(await ed('.od-side-controls').evaluate(e=>e.scrollWidth<=e.clientWidth+1));await set('leg');await line([101,190],[99,233]);await line([155,190],[156,233]);
   await set('ear');await line([93,60],[85,27]);await line([162,60],[171,27]);await capture('photo-parts');
   if(process.argv.includes('--depth')){await set('nose');await line([128,102]);}
  }else{
   await mode('align');
   if(id==='side'){
    await line([109,90]);await set('nose');await line([79,111]);
   }
   await set('neck');await line([130,138]);await set('feet');await line([126,228]);
   await capture('photo-match-'+id);
   if(id==='back'){
    await page.setViewportSize({width:390,height:844});await page.waitForTimeout(300);
    assert.ok(await ed('.od-side-controls').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    await capture('photo-mobile');await page.setViewportSize({width:1540,height:970});
   }
  }
  await ed('[data-save-edit]').click();
 }
 assert.equal(await q('[data-trace-mode]').inputValue(),'loft');
 await q('[data-trace-go]').click();
 await page.waitForFunction(()=>!document.querySelector('[data-trace-go]').disabled);
 console.log('Trace',await q('[data-trace-status]').textContent());
 assert.ok(await q('[data-trace-use]').isVisible());await capture('photo-retouch',q('[data-trace-preview]'));
 if(process.argv.includes('--depth')){
  await q('[data-overlay-photo]').click();
  const layer=k=>q('.od-photo-stack '+k),canvas=layer('canvas');
  await canvas.waitFor();
  const rendered=()=>canvas.evaluate(c=>c.toDataURL().slice(-1000));
  const photo=await rendered();
  await layer('[data-alpha]').fill('17');assert.notEqual(await rendered(),photo);
  await layer('[data-overlay-view=back]').click();await capture('overlay-back');
  await layer('[data-layer-name]').selectOption('4');
  await layer('[data-thick]').fill('125');
  await layer('[data-overlay-view=side]').click();await layer('[data-advance]').fill('3');
  await page.waitForFunction(()=>!document.querySelector('.od-photo-stack [data-save-edit]').disabled,null,{timeout:70000});
  await capture('overlay-side');await layer('[data-overlay-view=front]').click();
  await capture('overlay-front');
  await page.setViewportSize({width:390,height:844});await page.waitForTimeout(250);
  assert.ok(await layer('.od-side-controls').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await capture('overlay-mobile');
  await layer('[data-save-edit]').click();await page.setViewportSize({width:1540,height:970});
 }
 await press(q('[data-trace-use]'));await q('[data-read-trace]').waitFor();
 await tap('switch');await q('[data-panel=outlines]').click();await t.ready();
 if(process.argv.includes('--depth')){
  const sl=q('[data-opt=photoThick4]');assert.equal(await sl.inputValue(),'125');
  await q('[data-og-open=photoPart4] summary').click();await sl.fill('115');
  await q('[data-extra=buildPads]').click();await t.ready();
 }
 await commit();
 const doc=await save(),f=doc.features.at(-1);
 assert.equal(f.spec.outlines.parts.length,process.argv.includes('--depth')?5:4);
 if(process.argv.includes('--depth')){
  const p=f.spec.outlines.parts[4];assert.equal(p.kind,'nose');assert.equal(p.advance,3);assert.equal(p.thickness,115);
 }
 assert.equal(f.spec.photoRecipe.aligned.find(v=>v.view==='side').points.length,4);
 assert.ok(!JSON.stringify(f.spec).includes('matte')&&!JSON.stringify(f.spec).includes('data:image'));
 await fs.writeFile('tmp/pet-retouch.forma.json',JSON.stringify(doc));await load(doc.features);
 console.log('PASS matte brush, image registration, annotated photo solids, colour and reopening');
}
