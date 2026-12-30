import fs from 'node:fs/promises';
export async function animalUI(t){
 const {page,assert,tab,act,tap,q,by,ready,save,commit,load,pick,press,capture}=t;
 if(process.argv.includes('--pet-photo')){
  await tab('reconstruct');
  const fixture=id=>page.evaluate(camera=>{
   const c=document.createElement('canvas');c.width=240;c.height=310;
   const g=c.getContext('2d'),side=camera==='side',front=camera==='front';
   function spot(x,y,w,h,color='#d69952'){
    g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fillStyle=color;g.fill();
   }
   if(!side){g.fillStyle='white';g.fillRect(0,0,240,310);}
   for(const sign of [-1,1]){
    spot(120+sign*(side?21:54),56,24,27);spot(120+sign*(side?13:34),262,28,30);
   }
   spot(120,196,side?53:70,69);spot(120,108,side?61:86,72);
   if(front){
    for(const x of [90,150])spot(x,92,11,13,'#342639');
    spot(120,132,24,17,'#ffe7b2');spot(120,197,29,30,'#ffe7b2');
   }else if(side)spot(124,181,23,20,'#824031');
   else spot(92,116,24,26,'#824031');
   return c.toDataURL().split(',')[1];
  },id);
  for(const id of ['front','side','back']){
   await q('[data-camera='+id+']').setInputFiles({name:'view-'+id+'.png',mimeType:'image/png',buffer:Buffer.from(await fixture(id),'base64')});
   await q('[data-photograph='+id+'] [data-trace-settings]').waitFor();
  }
  const make=async()=>{
   await q('[data-trace-go]').click();
   await page.waitForFunction(()=>!document.querySelector('[data-trace-go]').disabled);
   assert.ok(await q('[data-trace-use]').isVisible(),await q('[data-trace-status]').innerText());
  };
  await capture('photo-trace',q('[data-camera=side]'));
  await make();await capture('photo-rig',q('[data-trace-preview]'));
  await q('[data-trace-mode]').selectOption('loft');assert.ok(await q('[data-trace-use]').isHidden());
  await make();await capture('photo-loft',q('[data-trace-preview]'));
  await press(q('[data-trace-use]'));
  await q('[data-read-trace]').waitFor();await capture('photo-finished');
  await tap('switch');await q('[data-panel=outlines]').click();await ready();
  const bounds=await q('[data-outline] polygon').evaluateAll(rows=>rows.map(row=>{const b=row.getBBox();return [b.x,b.y,b.width,b.height];}));
  assert.equal(bounds.length,2);
  for(const [x,y,w,h] of bounds)assert.ok(x>0&&y>0&&w>50&&h>60&&x+w<200&&y+h<232);
  await capture('photo-edit',q('[data-outline=front]'));
  await commit();const doc=await save(),f=doc.features.at(-1);
  assert.deepEqual(f.spec.photoRecipe.views,['front','side','back']);
  assert.ok(f.spec.outlines.back.length>12&&f.spec.photoRecipe.patches>=3);
  assert.ok(f.outputs.length>3);// The project format includes its own rendered JPEG thumbnail.
  const {preview,...project}=doc;
  assert.ok(!JSON.stringify(project).includes('data:image/'));
  assert.ok(!preview?.dataUrl||preview.dataUrl.startsWith('data:image/jpeg;'));
  await fs.writeFile('tmp/pet-multiview.forma.json',JSON.stringify(doc));await load(doc.features);
  console.log('PASS 3 scans, editable rig preview, silhouette loft, real colour solids, reloaded',f.spec.photoRecipe);
  return;
 }
 await tab('posture');await act('walk:stand');await act('fur:soft');
 await press(q('[data-pose-check=feet]'));
 await capture('walk',by('walk:stand'));
 for(const k of ['lie','stretch','sit','upright','stand'])await act('walk:'+k);
 await tab('dress');await pick('shirt','vest');await pick('fabric','folds');await pick('pack','bag');
 await capture('walking-coat',q('[data-opt-design=fabric]'));
 await tap('next');await commit();
 const doc=await save(),s=doc.features.at(-1).spec;
 assert.equal(s.quad.name,'stand');assert.equal(s.outfit.fabric,'folds');assert.equal(s.fur.style,'soft');
 assert.ok(s.autoPose.feet);
 await fs.writeFile('tmp/pet-walk.forma.json',JSON.stringify(doc));await load(doc.features);
 console.log('PASS postures, feet, fur, walking vest and fitted bag reopen');
}
