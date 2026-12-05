import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {BoxGeometry} from 'three';
import {strFromU8,unzipSync} from 'three/addons/libs/fflate.module.js';
import {facePaintReference} from '../src/body-face-paint.js';

export async function checkFoldAndLayers({page,data,upload,open,close,choose,swatch,confirm}){
 const gray='#777777',gold='#eda317',blue='#1646a9',doc=structuredClone(data),f=doc.features[0];
 const strip=new BoxGeometry(8,.32,6),far=new BoxGeometry(8,8,6);strip.translate(8,0,3);far.translate(320,0,3);
 for(const [id,g] of [['next',strip],['end',far]]){
  const o=f.outputs.find(o=>o.id===id);o.vertices=[...g.attributes.position.array];o.triangles=[...g.index.array];
 }
 f.bodyColors.end=gold;f.bodyColors.front=blue;
 f.bodyFaceColors={next:[{...facePaintReference(strip,[{start:24,count:6}]),color:blue}]};
 const file={name:'folds-and-layers.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(doc))};
 const canvas=page.locator('#export-viewport canvas'),layers=page.locator('#four-color-layers'),num=page.locator('#four-color-layer-number');
 const crease=page.locator('#four-color-crease'),details=page.locator('#four-color-detail-check'),merge=page.locator('#four-color-merge');
 const rowColor=id=>page.locator('[data-export-part="'+id+'"]').evaluate(b=>b.style.getPropertyValue('--part-color'));
 const settle=()=>page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))));
 async function canvasPoint(){await canvas.scrollIntoViewIfNeeded();const b=await canvas.boundingBox();return {x:b.x+b.width*.55,y:b.y+b.height*.45};}
 async function pixel(){const p=await canvasPoint();await settle();return page.screenshot({clip:{x:Math.round(p.x)-2,y:Math.round(p.y)-2,width:5,height:5}});}
 async function verifyLayerTop(slot,expected){
  await page.waitForFunction(()=>document.querySelector('#four-color-layers[aria-busy="false"] #four-color-layer-height')?.textContent.startsWith('Part middle'));
  const tag=layers.locator('[data-layer-slot="'+slot+'"]');await tag.waitFor();
  if(await tag.getAttribute('data-current')==='false')await tag.click();
  await layers.locator('[data-layer-slot="'+slot+'"][data-current="true"]').waitFor();assert.equal(Number(await num.inputValue()),expected);
  assert.match(await tag.innerText(),/（1層）/);await settle();
  const rgb=await layers.locator('canvas').evaluate(c=>[...c.getContext('2d').getImageData(Math.floor(c.width/2),Math.floor(c.height/2),1,1).data].slice(0,3));
  assert.deepEqual(rgb,[237,163,23],'the selected cap fills the XY section in its new colour');
  await layers.getByRole('button',{name:'前の層'}).click();await settle();assert.equal(await tag.getAttribute('data-current'),'false');
 }
 const fittedTop=1+Math.ceil((6*166/352-.30)/.24);
 for(const bambu of [false,true]){
  await upload(file);await open(bambu);
  const inks=await page.locator('.four-color-slots input').evaluateAll(inputs=>inputs.map(x=>x.value));
  const accent=inks.indexOf(gold),base=inks.indexOf(gray);
  await choose('middle');await page.locator('#export-preview-selected').click();await page.locator('#export-preview-top').click();
  await page.locator('#four-color-region').click();assert.equal(await crease.inputValue(),'45');
  const plain=await pixel(),p=await canvasPoint();await page.mouse.move(p.x,p.y);
  assert(!(await pixel()).equals(plain),'hover highlights the connected top before painting');
  assert(await page.locator('#four-color-undo').isDisabled(),'hover never records a stroke');
  await page.mouse.click(p.x,p.y);await swatch(accent).click();assert.equal(await rowColor('middle'),'transparent');
  await page.locator('#export-preview-front').click();const side=await pixel();
  await page.locator('#four-color-undo').click();assert((await pixel()).equals(side),'painting the top leaves its right-angle neighbour intact');
  await page.locator('#four-color-redo').click();

  await details.locator(':scope > summary').click();
  const small=details.getByRole('button',{name:/Part next .*推定/}).first();await small.click();
  const toGray=merge.locator('[data-merge-slot="'+base+'"]');await toGray.waitFor();
  assert.equal(await merge.locator('[data-merge-slot="'+accent+'"]').count(),0);
  await toGray.click();assert.equal(await rowColor('next'),gray);assert.equal(await rowColor('front'),blue);
  await page.locator('#four-color-undo').click();assert.equal(await rowColor('next'),'transparent');
  await page.locator('#four-color-redo').click();assert.equal(await rowColor('next'),gray);
  await details.locator(':scope > summary').click();
  await choose('middle');await layers.locator('summary').click();await layers.locator('[data-layer-slot]').first().waitFor();
  const pending=await page.locator('#four-color-layer-selection').evaluate(input=>{
   input.click();const pane=input.closest('details');return [pane.getAttribute('aria-busy'),pane.querySelectorAll('[data-layer-slot]').length];
  });
  assert.deepEqual(pending,['true',0],'changing the scope immediately withdraws all previous layer targets');
  await verifyLayerTop(accent,fittedTop);
  if(bambu){
   await page.getByLabel('大きいモデルをプレートに収める').uncheck();
   await layers.locator('canvas').waitFor();await verifyLayerTop(accent,25);
   await page.getByLabel('大きいモデルをプレートに収める').check();
   await layers.locator('canvas').waitFor();await verifyLayerTop(accent,fittedTop);
   const download=page.waitForEvent('download');await confirm.click();
   const zip=unzipSync(await readFile(await(await download).path())),xml=strFromU8(zip['3D/3dmodel.model']);
   const colors=JSON.parse(strFromU8(zip['Metadata/project_settings.config'])).filament_colour.map(c=>c.toLowerCase());
   function triangles(name){
    const block=xml.match(new RegExp('<object\\b[^>]*name="Part '+name+'"[^>]*>([\\s\\S]*?)<\\/object>'))[1];
    return [...block.matchAll(/<triangle\b[^>]*\bp1="(\d+)"/g)].map(m=>colors[Number(m[1])]);
   }
   const cover=triangles('middle');assert.equal(cover.filter(c=>c===gold).length,2);assert.equal(cover.filter(c=>c===gray).length,10);
   assert.deepEqual(new Set(triangles('next')),new Set([gray]));
  }else{
   await confirm.click();await open();assert.equal(await rowColor('next'),gray);assert.equal(await rowColor('middle'),'transparent');
   await choose('middle');await layers.locator('summary').click();await page.locator('#four-color-layer-selection').check();
   const colors=await page.locator('.four-color-slots input').evaluateAll(inputs=>inputs.map(x=>x.value));await verifyLayerTop(colors.indexOf(gold),fittedTop);await close();
  }
 }
 console.log('Crease hover and top-only paint, neighbouring colour merge/undo, native retention, scaled A1 mini layer colours and Bambu facet export passed.');
}
