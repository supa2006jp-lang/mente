import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {BoxGeometry} from 'three';
import {unzipSync,strFromU8} from 'three/addons/libs/fflate.module.js';
import {facePaintReference} from '../src/body-face-paint.js';

export async function checkColorDetails({page,data,upload,open,close,choose,swatch,confirm}){
 const fixture=structuredClone(data),feature=fixture.features[0],blue='#1646a9',gold='#eda317';
 const geometry=(x,depth)=>{const g=new BoxGeometry(8,depth,6);g.translate(x,0,3);return g;};
 const mid=geometry(-8,8),strip=geometry(8,.52),end=geometry(320,8);
 for(const [id,g] of [['next',strip],['end',end]]){
  const out=feature.outputs.find(o=>o.id===id);
  out.vertices=[...g.attributes.position.array];out.triangles=[...g.index.array];
 }
 feature.bodyColors.end=gold;
 feature.bodyFaceColors={middle:[{...facePaintReference(mid,[{start:24,count:12}]),color:blue}],
  next:[{...facePaintReference(strip,[{start:24,count:6}]),color:blue}]};
 const file={name:'detail-regions.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))};
 const canvas=page.locator('#export-viewport canvas'),fit=page.locator('#export-preview-selected');
 const partial=page.locator('#four-color-region'),handle=page.locator('#export-wipe-handle'),compare=page.locator('#export-color-compare');
 const check=page.locator('#four-color-detail-check'),threshold=page.locator('#four-color-line-width');
 async function box(){await canvas.scrollIntoViewIfNeeded();return canvas.boundingBox();}
 async function point(fx,fy){const b=await box();return {x:b.x+b.width*fx,y:b.y+b.height*fy};}
 async function pixel(fx){
  const p=await point(fx,.42);
  await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))));
  return page.screenshot({clip:{x:Math.round(p.x)-2,y:Math.round(p.y)-2,width:5,height:5}});
 }
 async function paintTop(){
  await choose('middle');await fit.click();await page.locator('#export-preview-top').click();
  const original=await pixel(.43);await partial.click();
  const p=await point(.5,.45);await page.mouse.click(p.x,p.y);
  const inks=await page.locator('.four-color-slots input').evaluateAll(inputs=>inputs.map(x=>x.value));
  await swatch(inks.indexOf(gold)).click();assert(!(await pixel(.43)).equals(original));
  return original;
 }
 await upload(file);await open();const original=await paintTop(),painted=await pixel(.57);
 await compare.click();await handle.focus();await handle.press('Home');assert((await pixel(.43)).equals(painted));
 await handle.press('End');assert((await pixel(.43)).equals(original));
 await handle.press('Home');for(let i=0;i<5;i++)await handle.press('PageUp');
 assert((await pixel(.43)).equals(original));assert((await pixel(.57)).equals(painted));
 const b=await box(),thumb=await handle.boundingBox();
 await page.mouse.move(thumb.x+thumb.width/2,thumb.y+thumb.height/2);await page.mouse.down();
 await page.mouse.move(b.x+b.width*.72,b.y+b.height*.5,{steps:6});await page.mouse.up();
 assert(Math.abs(Number(await handle.getAttribute('aria-valuenow'))-72)<=1);assert((await pixel(.57)).equals(original));
 // Rotate outside the divider. Returning to the same named view must keep the wipe and zoom.
 const p=await point(.34,.65);await page.mouse.move(p.x,p.y);await page.mouse.down();await page.mouse.move(p.x+60,p.y-90,{steps:8});await page.mouse.up();
 await page.waitForFunction(()=>document.querySelector('#export-preview-top').getAttribute('aria-pressed')==='false');
 await page.locator('#export-preview-top').click();assert((await pixel(.57)).equals(original));
 await compare.click();assert((await pixel(.43)).equals(painted));
 await page.locator('#export-preview-bottom').click();const bottom=await pixel(.43);
 await page.locator('#four-color-undo').click();assert((await pixel(.43)).equals(bottom));
 await page.locator('#four-color-redo').click();await confirm.click();await open();
 await choose('middle');await fit.click();await page.locator('#export-preview-top').click();assert((await pixel(.43)).equals(painted));
 await page.locator('#export-preview-bottom').click();assert((await pixel(.43)).equals(bottom));await close();

 await upload(file);await open(true);
 await check.locator(':scope > summary').click();await threshold.fill('0.40');
 const small=check.getByRole('button',{name:/Part next .*推定/}).first();
 await small.waitFor();assert.match(await small.innerText(),/0\.2[0-9]/);
 await small.click();assert.equal(await page.locator('#export-viewport').getAttribute('data-selected-part'),'next');
 const centred=await pixel(.50);await page.locator('#export-preview-all').click();
 assert(!(await pixel(.50)).equals(centred),'the warning focuses the narrow surface in placed plate coordinates');
 await page.getByLabel('大きいモデルをプレートに収める').uncheck();
 await threshold.waitFor();assert.equal(await threshold.inputValue(),'0.40');
 await page.waitForFunction(()=>document.querySelector('#four-color-detail-check p')?.textContent.includes('候補はありません'));
 await threshold.fill('0.60');await small.waitFor();assert.match(await small.innerText(),/0\.52/);
 await check.locator(':scope > summary').click();
 await page.getByLabel('大きいモデルをプレートに収める').check();
 await partial.waitFor();await paintTop();
 const save=page.waitForEvent('download');await confirm.click();
 const zip=unzipSync(await readFile(await(await save).path())),xml=strFromU8(zip['3D/3dmodel.model']);
 const colors=JSON.parse(strFromU8(zip['Metadata/project_settings.config'])).filament_colour.map(c=>c.toLowerCase());
 const block=xml.match(/<object\b[^>]*name="Part middle"[^>]*>([\s\S]*?)<\/object>/)[1];
 const z=[...block.matchAll(/<vertex\b[^>]*\bz="([^"]+)"/g)].map(m=>Number(m[1]));
 const top=[],under=[];
 for(const match of block.matchAll(/<triangle v1="(\d+)" v2="(\d+)" v3="(\d+)"[^>]*\bp1="(\d+)"[^>]*>/g)){
  assert.match(match[0],/paint_color="/);
  const heights=match.slice(1,4).map(i=>z[Number(i)]);
  if(heights.every(n=>n===Math.max(...z)))top.push(colors[Number(match[4])]);
  if(heights.every(n=>n===Math.min(...z)))under.push(colors[Number(match[4])]);
 }
 assert.deepEqual(top,[gold,gold]);assert.deepEqual(under,[blue,blue]);
 console.log('Connected-face paint persisted on the top only; original/converted wipe passed at both ends and across a drag; scaled 0.52 mm colour band focused and verified in Bambu 3MF.');
}
