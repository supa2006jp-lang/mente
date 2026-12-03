import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {chromium} from 'playwright';
import {defaults} from '../src/geometry.js';
import {decodeProjectDocument} from '../src/project-codec.js';

const browser=await chromium.launch({channel:'msedge',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1440,height:960},acceptDownloads:true});
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('dialog',d=>d.accept(d.defaultValue()));
const form=key=>page.locator('#form-'+key);
const sculpt=key=>page.locator('#forma-sculpt [data-'+key+']');
const formReady=()=>page.waitForFunction(()=>document.querySelector('#form-dialog').open&&!document.querySelector('#form-sculpt').disabled);
const sculptReady=()=>page.waitForFunction(()=>{
 const dialog=document.querySelector('#forma-sculpt');
 return dialog?.dataset.busy==='false'&&dialog.querySelector('[data-status]').textContent.includes('面 ／')&&!dialog.querySelector('[data-view=top]').disabled;
},null,{timeout:90000});
async function save(){
 const pending=page.waitForEvent('download');
 await page.locator('#save').click();
 const text=await fs.readFile(await (await pending).path(),'utf8');
 await page.waitForFunction(()=>!document.querySelector('#save').disabled);
 return (await decodeProjectDocument(text)).document;
}

try{
 await page.addInitScript(()=>Object.defineProperty(window,'showSaveFilePicker',{value:undefined,configurable:true}));
 await page.goto(process.env.FORMA_TEST_URL||'http://127.0.0.1:5188/');
 const other={...defaults,id:'handoff-other',name:'既存の部品',x:90,width:12,height:14,depth:8};
 const fixture={format:'forma-cad',version:1,units:'mm',features:[other]};
 await page.locator('#file').setInputFiles({name:'フォーム仕上げ.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});
 await page.locator('#project-preview-open').click();
 await page.waitForFunction(()=>document.querySelector('#body-count').textContent==='1');
 await form('tool').click();await formReady();
 await form('section-buttons').getByRole('button',{name:'上端'}).click();
 await form('width').fill('0');
 assert(await form('sculpt').isDisabled());
 assert(await form('apply').isDisabled());
 await form('width').fill('34');await form('width').press('Enter');await formReady();
 await form('z').fill('46');await form('z').press('Tab');await formReady();
 await page.setViewportSize({width:320,height:700});
 for(const key of ['cancel','apply','sculpt']){
  assert(await form(key).evaluate(button=>{
   const b=button.getBoundingClientRect();
   return b.left>=0&&b.right<=window.innerWidth&&b.bottom<=window.innerHeight&&document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)===button;
  }),key+' is reachable on a narrow screen');
 }
 await page.setViewportSize({width:1440,height:960});
 await form('sculpt').click();
 await page.locator('#forma-sculpt').waitFor();await sculptReady();
 assert(await form('dialog').isHidden());
 const body=await sculpt('target').inputValue();
 assert(body&&body!==other.id);
 assert.equal(await sculpt('target').locator('option').count(),2);
 await page.locator('#forma-sculpt [data-view=top]').click();
 await sculpt('radius').fill('8');await sculpt('strength').fill('0.25');
 const canvas=await page.locator('#forma-sculpt canvas').boundingBox();
 await page.mouse.click(canvas.x+canvas.width*.53,canvas.y+canvas.height*.5);
 await page.waitForFunction(()=>document.querySelector('#forma-sculpt')?.dataset.busy==='false'&&/ブラシ 1 /.test(document.querySelector('#forma-sculpt [data-status]').textContent));
 await sculpt('apply').click();
 await page.locator('#forma-sculpt').waitFor({state:'detached',timeout:90000});
 const project=await save();
 assert.equal(await page.locator('#body-count').textContent(),'2');
 assert.deepEqual(project.features.map(f=>f.spec?.type??f.id),[other.id,'form','sculpt']);
 assert.deepEqual(project.features[0],other);
 const [,shape,brush]=project.features;
 assert.equal(shape.spec.id,body);
 assert.equal(shape.spec.form.rings.at(-1).z,46);
 assert.equal(brush.spec.target,body);
 assert(brush.spec.strokes.length>0);
 assert(brush.outputs.find(o=>o.id===body)?.brep);
 assert.notDeepEqual(brush.outputs[0].brep,shape.outputs[0].brep);
 await page.locator('#undo').click();
 const undone=await save();
 assert.deepEqual(undone.features.map(f=>f.id),[other.id,shape.id]);
 assert.deepEqual(undone.features[1].spec,shape.spec);
 await page.locator('#redo').click();
 assert.equal((await save()).features.at(-1).id,brush.id);

 await page.locator('#features .row-label').filter({hasText:'フォーム'}).first().click();
 await formReady();
 assert.equal(await form('apply').textContent(),'変更を適用');
 await form('sculpt').click();await sculptReady();
 assert.equal(await sculpt('target').inputValue(),body);
 await sculpt('close').click();await page.locator('#forma-sculpt').waitFor({state:'detached'});
 const edited=await save();
 assert.deepEqual(edited.features.map(f=>f.id),project.features.map(f=>f.id));
 assert.deepEqual(errors,[]);
 console.log('PASS form to sculpt: stretched profile, explicit body among two, brush and native solid, undo/redo, existing form with downstream sculpt, narrow footer');
}catch(error){
 for(const selector of ['#form-status','#forma-sculpt [data-status]','#forma-sculpt [data-message]','#notification']){
  console.error(selector,await page.locator(selector).first().textContent({timeout:1000}).catch(()=>''));
 }
 console.error('Page errors',errors);
 throw error;
}finally{await browser.close();}
