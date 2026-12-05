import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {unzipSync,strFromU8} from 'three/addons/libs/fflate.module.js';

export async function checkSurfaceBrush({page,data,upload,open,close,choose,swatch,confirm}){
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const doc=structuredClone(data),f=doc.features[0],middle='#777777',gold='#eba622';
 for(const o of f.outputs)if(o.id==='front')for(let i=0;i<o.vertices.length;i+=3){o.vertices[i]-=16;o.vertices[i+2]-=9;}
 Object.assign(f.bodyColors,{back:'#1442b8',front:'#148842',end:gold});
 const file=d=>({name:'mirrored-marks.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(d))});
 const canvas=page.locator('#export-viewport canvas'),compare=page.locator('#four-color-layer-compare'),trial=page.locator('#four-color-trial-slot');
 const row=id=>page.locator('[data-export-part="'+id+'"]').evaluate(b=>b.style.getPropertyValue('--part-color'));
 const palette=()=>page.locator('.four-color-slots input').evaluateAll(xs=>xs.map(x=>x.value));
 const settle=()=>page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))));
 async function point(){await canvas.scrollIntoViewIfNeeded();const b=await canvas.boundingBox();return {x:b.x+b.width/2,y:b.y+b.height/2};}
 async function stroke(drag=0){
  const p=await point();await page.mouse.move(p.x,p.y);await settle();await page.mouse.down();
  if(drag)await page.mouse.move(p.x+drag,p.y,{steps:4});await page.mouse.up();await settle();
 }
 async function focus(){await choose('middle');await page.locator('#export-preview-selected').click();await page.locator('#export-preview-top').click();}
 async function size(n){await page.locator('#four-color-diameter').fill(String(n));await page.locator('#four-color-diameter').press('Tab');}
 for(const bambu of [false,true]){
  const example=structuredClone(doc),scale=bambu ? .5 : 1;
  if(bambu)for(const o of example.features[0].outputs){
   o.vertices=o.vertices.map(v=>v*2);
   if(o.id==='front'){const left=Math.min(...o.vertices.filter((_,i)=>i%3===0));for(let i=0;i<o.vertices.length;i+=3)o.vertices[i]+=-276-left;}
  }
  await upload(file(example));await open(bambu);
  const colors=await palette(),base=colors.indexOf(middle),accent=colors.indexOf(gold);assert(base>=0&&accent>=0);
  await choose('end');await compare.locator('summary').click();
  const four=compare.locator('[data-layer-colors="4"]');await four.waitFor();
  await trial.selectOption(String(base));await page.waitForFunction(()=>document.querySelector('[data-layer-colors="4"]')?.cells[2].textContent==='0層');
  assert.equal(await four.locator('td').nth(1).innerText(),'25層');assert.equal(await row('end'),gold);
  await page.locator('#four-color-layers > summary').click();
  const stale=await page.evaluate(()=>{
   document.querySelector('[data-export-part="middle"]').click();const apply=document.querySelector('#four-color-trial-apply');
   apply.click();return [apply.disabled,document.querySelector('#four-color-layer-compare').getAttribute('aria-busy')];
  });
  assert.deepEqual(stale,[true,'true']);assert.equal(await row('end'),gold);
  await choose('end');await trial.selectOption(String(base));await four.waitFor();
  await compare.locator('[data-from]').first().click();assert.equal(await page.locator('#four-color-layer-number').inputValue(),'1');
  await page.locator('#four-color-layers[aria-busy="false"] #four-color-layer-inks [data-current=true]').first().waitFor();
  assert.equal(await page.locator('#four-color-layer-inks [data-current=true]').count(),3);
  await page.locator('#four-color-trial-apply').click();assert.equal(await row('end'),middle);
  await page.locator('#four-color-undo').click();assert.equal(await row('end'),gold);
  await compare.locator('summary').click();await page.locator('#four-color-layers > summary').click();
  await focus();await page.locator('#four-color-brush').click();await size(2);
  await page.locator('#four-color-mirror').check();await page.locator('#four-color-mirror-plane').fill('0');await page.locator('#four-color-mirror-plane').press('Tab');
  await swatch(accent).click();await stroke(5);
  assert.equal(await row('middle'),'transparent',JSON.stringify({errors,bambu,status:await page.locator('#four-color-paint-status').innerText(),view:await page.locator('#export-viewport').evaluate(v=>({...v.dataset})),rows:await page.locator('[data-export-part]').allTextContents()}));assert.equal(await row('next'),'transparent');
  await page.locator('#four-color-undo').click();assert.equal(await row('middle'),middle);assert.equal(await row('next'),middle);
  await page.locator('#four-color-redo').click();
  await page.locator('#four-color-eraser').click();await size(.8);await stroke();
  if(!bambu){
   await confirm.click();await open();assert.equal(await row('middle'),'transparent');assert.equal(await row('next'),'transparent');
   await focus();await page.locator('#four-color-eraser').click();await size(4);await stroke();assert.equal(await row('middle'),middle);
   assert.equal(await row('next'),'transparent');await close();
  }else{
   const download=page.waitForEvent('download');await confirm.click();
   const archive=unzipSync(await readFile(await(await download).path())),xml=strFromU8(archive['3D/3dmodel.model']);
   const inks=JSON.parse(strFromU8(archive['Metadata/project_settings.config'])).filament_colour.map(c=>c.toLowerCase());
   const area=name=>{
    const block=xml.match(new RegExp('<object\\b[^>]*name="Part '+name+'"[^>]*>([\\s\\S]*?)</object>'))[1];
    const vertices=[...block.matchAll(/<vertex x="([^"]+)" y="([^"]+)" z="([^"]+)"/g)].map(m=>m.slice(1).map(Number));let area=0;
    for(const [,a,b,c,slot] of block.matchAll(/<triangle v1="(\d+)" v2="(\d+)" v3="(\d+)"[^>]*? p1="(\d+)"/g))if(inks[slot]===gold){
     const [p,q,r]=[vertices[a],vertices[b],vertices[c]];assert(Math.abs(p[2]*scale-6)<1e-4);
     area+=Math.abs((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]))/2*scale**2;
    }
    return area;
   };
   const left=area('middle'),right=area('next');assert(left>2&&left<4.3,'ring area '+left);
   assert(Math.abs(left-right)<.16,'left '+left+', right '+right);
  }
 }
 console.log('Millimetre brush and eraser, paired drag and undo, editable reopened surface, closed painted Bambu facets and 4-to-3-colour layer trial passed.');
}
