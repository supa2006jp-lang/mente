import {chromium} from 'playwright';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {defaults} from '../src/geometry.js';
import {manuals} from '../src/manual-catalog.js';
import {terms} from '../src/manual-terms.js';
import {lessons} from '../src/manual-lessons.js';
import {comparisons} from '../src/manual-comparisons.js';
import {trials} from '../src/manual-trials.js';

const remote=process.argv[2];
const root=path.resolve('dist'),out='.sites-runtime/manual-companion/live'+(remote?'-pages':'');
await fs.mkdir(out,{recursive:true});
const server=http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost').pathname;
  const file=path.resolve(root,'.'+(url==='/'?'/index.html':decodeURIComponent(url)));
  if(!file.startsWith(root+path.sep))throw Error('outside dist');
  const bytes=await fs.readFile(file);
  res.writeHead(200,{'Content-Type':{'.js':'text/javascript','.css':'text/css','.html':'text/html','.wasm':'application/wasm'}[path.extname(file)]||'application/octet-stream'});
  res.end(bytes);
 }catch{res.writeHead(404);res.end();}
});
if(!remote)await new Promise(r=>server.listen(0,'127.0.0.1',r));

const browser=await chromium.launch({channel:'msedge',headless:true,args:[
 '--renderer-process-limit=1','--disable-extensions','--disable-background-networking',
 '--js-flags=--max-old-space-size=256','--use-angle=swiftshader','--enable-unsafe-swiftshader',
]});
const page=await browser.newPage({viewport:{width:1280,height:842}});
page.setDefaultTimeout(25000);
const errors=[],q=selector=>page.locator(selector);
page.on('pageerror',e=>errors.push(e.message));
page.on('dialog',d=>d.accept(d.defaultValue()));
const shot=(name,element='#forma-manual')=>q(element).screenshot({path:out+'/'+name+'.png'});
const tool=id=>q('#'+id).evaluate(b=>b.click());
const close=async selector=>{
 await q(selector).first().evaluate(b=>b.click());
};
const heading=()=>q('#manual-heading').textContent();
// A nested formula or error panel may have its own help action.
const book=root=>q(root+(root==='#tools-dialog'?' .guide-switch':'')+' button[data-manual]:visible');

const coach=q('#manual-coach'),panel=q('#forma-manual');
const tap=async sub=>coach.locator(sub).click();
const pin=()=>q('[data-manual-pin]').click();
const openIndex=()=>q('[data-manual-index]').click();
const entry=async key=>{
 if(!(await panel.isVisible()))await book('.panel-title:has(#editor-title)').click();
 if(!await q('#forma-manual[data-directory]').isVisible())await openIndex();
 await q('.manual-list [data-manual-link="'+key+'"]').click();
 assert.equal(await heading(),manuals[key].title);
};
const tab=name=>q('[data-manual-visual='+name+']').click();
const end=()=>q('[data-manual-close]').click();
async function screen(point){
 const host=q('#canvas-host'),canvas=q('#canvas-host canvas').first();
 const r=await canvas.boundingBox(),pose=JSON.parse(await host.getAttribute('data-camera-state'));
 const clip=JSON.parse(await host.getAttribute('data-camera-clip')),halfWidth=100*r.width/r.height;
 const c=new THREE.OrthographicCamera(-halfWidth,halfWidth,100,-100,...clip);
 c.position.fromArray(pose);c.quaternion.fromArray(pose,3);c.zoom=pose[7];
 c.updateProjectionMatrix();c.updateMatrixWorld(true);
 const p=new THREE.Vector3(...point).project(c);
 return [r.x+(p.x+1)*r.width/2,r.y+(1-p.y)*r.height/2];
}
const checkTip=async text=>{
 await page.waitForFunction(t=>document.getElementById('manual-coach')?.shadowRoot.querySelector('.tip')?.textContent.includes(t),text,{timeout:10000});
};
const marked=async sel=>{
 await q(sel+'[data-manual-highlight]').waitFor({state:'visible',timeout:4000});
 assert.equal(await q('[data-manual-highlight]').count(),1);
};
page.on('console',m=>{if(m.type()==='error'&&/path|attribute|viewBox|<svg/i.test(m.text()))errors.push(m.text().slice(0,170));});

 try{
 await page.addInitScript(()=>window.showSaveFilePicker=undefined);
 if(remote)await page.route('https://**',route=>['GET','HEAD'].includes(route.request().method())&&new URL(route.request().url()).origin===new URL(remote).origin?route.continue():route.abort());
 await page.goto(remote||'http://127.0.0.1:'+server.address().port+'/');
 await q('#forma-manual-style').waitFor({state:'attached',timeout:70000});

 await entry('thread');
 await page.setViewportSize({width:330,height:590});
 await tab('compare');
 await shot('thread-small');
 const counts=await panel.evaluate(reader=>{
  const steps={articles:0,where:0,definitions:0,pairs:0,sliders:0,errors:[]},terms=new Set();
  const check=tag=>{
   const body=reader.querySelector('.manual-scroll');
   if(body.scrollWidth>body.clientWidth+1||reader.scrollWidth>reader.clientWidth+1)steps.errors.push(tag+' too wide');
  };
  reader.querySelector('[data-manual-index]').click();
  const list=[...reader.querySelectorAll('.manual-list button')].map(b=>b.dataset.manualLink);
  for(const key of list){
   reader.querySelector('.manual-list [data-manual-link="'+key+'"]').click();
   const ol=reader.querySelector('ol');
   steps.articles++;steps.where+=ol.querySelectorAll('.manual-where').length;
   check(key);
   for(const b of reader.querySelectorAll('.manual-term')){
    if(terms.has(b.textContent))continue;
    terms.add(b.textContent);
    b.click();
    if(!reader.querySelector('.manual-meaning svg[aria-label]')||!reader.querySelector('.manual-meaning p')?.textContent)steps.errors.push('definition missing '+b.textContent);
    steps.definitions++;check(key+' '+b.textContent);
    reader.querySelector('.manual-meaning button').click();
   }
   for(const tab of reader.querySelectorAll('[data-manual-visual]'))tab.click();
   const slider=reader.querySelector('.manual-trial input');
   if(slider){
    steps.sliders++;
    const art=reader.querySelector('.manual-trial svg');
    for(const v of [slider.min,slider.max]){
     slider.value=v;slider.dispatchEvent(new Event('input'));check(key+' trial '+v);
     const b=art.getBBox();
     if(b.x<-2||b.y<-2||b.x+b.width>362||b.y+b.height>126)steps.errors.push(key+' drawing clipped '+v);
    }
   }
   reader.querySelector('[data-manual-visual=compare]')?.click();
   if(reader.querySelector('.manual-compare')){
    steps.pairs++;check(key+' compare');
    if(reader.querySelectorAll('.manual-compare svg').length!==2)steps.errors.push('comparison missing '+key);
   }
   reader.querySelector('[data-manual-back]').click();
  }
  return steps;
 });
 console.log('Compact layout:',JSON.stringify(counts).slice(0,420));
 assert.deepEqual(counts.errors,[]);
 assert.equal(counts.articles,Object.keys(manuals).length);
 assert.equal(counts.pairs,Object.keys(comparisons).length);
 assert.equal(counts.sliders,Object.keys(trials).length);
 assert.equal(counts.definitions,terms.length);
 assert.ok(counts.where>500);
 await end();
 await page.setViewportSize({width:1280,height:842});

 await tool('ratchet-tool');
 const workshop=q('#part-workshop-dialog');
 await workshop.waitFor({state:'visible'});
 await book('#part-workshop-dialog').click();
 assert.equal(await heading(),manuals.ratchet.title);
 const before=await workshop.locator('[data-key=teeth]').inputValue();
 await q('#forma-manual li:nth-child(2) .manual-where').click();
 await marked('#part-workshop-dialog [data-key=teeth]');
 assert.equal(await workshop.locator('[data-key=teeth]').inputValue(),before);
 await tap('.close');
 await close('#part-workshop-dialog [data-action=cancel]');
 await workshop.waitFor({state:'hidden'});
 console.log('Workshop field located without changing the number of teeth');

 await entry('extrude');
 for(const term of ['プロファイル','テーパー']){
  const word=q('.manual-term').filter({hasText:term});
  await word.click();
  assert.equal(await q('.manual-meaning svg').count(),1);
  assert.equal(await word.getAttribute('aria-expanded'),'true');
  if(term==='テーパー')await shot('taper');
  await page.keyboard.press('Escape');
  assert.equal(await word.getAttribute('aria-expanded'),'false');
  assert.ok(await panel.isVisible());
 }
 await openIndex();
 await q('.manual-lessons').click();
 assert.equal(await q('.manual-list button').count(),Object.keys(lessons).length);
 await q('.manual-list [data-manual-link=makeTray]').click();
 await pin();
 await coach.waitFor({state:'visible'});
 assert.equal(await coach.getAttribute('data-topic'),'makeTray');
 await tap('.where');
 await marked('#new-rect');
 assert.equal(await q('#sketch-banner').isVisible(),false);
 await shot('coach', '#manual-coach');
 await tap('.next');await tap('.more');
 assert.equal(await heading(),manuals.extrude.title);
 await end();
 assert.equal(await coach.getAttribute('data-step'),'1');
 await tap('.fold');
 assert.equal(await coach.locator('article').isVisible(),false);
 await tap('.fold');
 const drag=coach.locator('.drag'),r=await drag.boundingBox(),c=await coach.boundingBox();
 await page.mouse.move(r.x+18,r.y+14);await page.mouse.down();
 await page.mouse.move(r.x+122,r.y+65,{steps:4});await page.mouse.up();
 const moved=await coach.boundingBox();
 assert.ok(Math.abs(moved.x-c.x-104)<2,'drag');
 await drag.press('ArrowRight');
 assert.ok(Math.abs((await coach.boundingBox()).x-moved.x-16)<2,'arrow keys');
 await tap('.previous');
 await tap('.full');
 assert.equal(await heading(),lessons.makeTray.title);
 await end();
 await tool('direct-sphere');
 await q('#tools-dialog').waitFor({state:'visible'});
 await tap('.next');assert.equal(await coach.getAttribute('data-step'),'1');
 await tap('.close');
 await book('#tools-dialog').click();
 assert.equal(await heading(),manuals.sphere.title);
 const radius=await q('#cad-radius').inputValue();
 await q('#forma-manual li:first-child .manual-where').click();
 await marked('#cad-radius');
 assert.equal(await q('#cad-radius').inputValue(),radius);
 await q('#cad-cancel').click();
 await tap('.next');
 await coach.locator('.drag').focus();await page.keyboard.press('Escape');await coach.waitFor({state:'hidden'});
 console.log('Inline terms, tutorials, floating guide, keyboard and modal transitions OK');

 await entry('rectangle');
 await pin();
 await tool('start-sketch');await tool('new-rect');
 await page.waitForFunction(()=>document.querySelector('#canvas-host').dataset.sketchViewAlignment==='1');
 await checkTip('最初の点');
 await page.mouse.click(...await screen([-15,-12,0]));
 await page.mouse.move(...await screen([12,11,0]));
 await checkTip('寸法');
 await tap('.next');await tap('.where');
 await marked('#sketch-dim-0');
 await q('#sketch-dim-0').fill('40');await q('#sketch-dim-1').fill('30');
 await page.keyboard.press('Enter');await q('#sketch-dimensions').waitFor({state:'hidden'});
 await tap('.next');await tap('.next');await coach.waitFor({state:'hidden'});
 await q('#finish-sketch-tool').click();await q('#sketch-banner').waitFor({state:'hidden'});
 console.log('Sketch while reading and context change after picking the first corner OK');

 await page.reload();
 await q('#forma-manual-style').waitFor({state:'attached',timeout:70000});

 await tool('direct-thread');
 await q('#free-screw-dialog').waitFor({state:'visible'});
 await book('#free-screw-dialog').click();
 assert.equal(await heading(),manuals.freeScrew.title);
 assert.match(await q('.manual-notice').textContent(),/ナット側を自動プル.*逃がし量.*プラス/);
 await q('#forma-manual li:nth-child(3) .manual-where').click();
 await marked('#free-screw-nut-enabled');
 const nut=q('#free-screw-nut-enabled'),nutAuto=q('#free-screw-nut-auto');
 assert.equal(await nut.isChecked(),false);
 await nut.check();
 await tap('.next');await tap('.where');
 await marked('#free-screw-dialog [data-guide-view=detail]');
 await q('#free-screw-dialog [data-guide-view=detail]').click();
 await tap('.where');await marked('#free-screw-nut-auto');
 await page.screenshot({path:out+'/nut-relief.png'});
 await nutAuto.uncheck();
 await tap('.previous');await checkTip('ナット側を自動プル');
 await nutAuto.check();
 await checkTip('ナット側の自動プルはオン');
 await tap('.close');
 await tool('free-screw-close');
 console.log('Free screw and nut auto-pull guidance OK');

 const features=[{...defaults,id:'b',name:'板',width:60,height:40,depth:10,x:12,y:7},{...defaults,id:'h',name:'穴',profile:'circle',diameter:16,x:12,y:7,z:10,depth:-10,operation:'cut',target:'b',hole:true}];
 await q('#file').setInputFiles({name:'hole.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({format:'forma-cad',version:1,features}))});
 await q('#project-preview-open').click();await q('#project-load-preview').waitFor({state:'hidden'});
 await q('#fit').click();
 await q('#canvas-host canvas').first().waitFor();
 await page.waitForTimeout(450);
 await page.mouse.click(...await screen([12,15,7]));
 assert.match(await q('#measurement-title').textContent(),/穴の内壁/);
 await tool('direct-thread');
 await q('#thread-auto-pull').waitFor();
 assert.match(await q('#thread-face').textContent(),/穴の内壁/);
 const auto=q('#thread-auto-pull'),distance=q('#thread-pull-distance');
 assert.equal(await auto.getAttribute('aria-describedby'),'thread-fit-note');
 assert.match(await q('#thread-fit-note:visible').textContent(),/自動プル.*同じ径.*はまらない/);
 const value=await distance.inputValue();
 assert.equal(await auto.isChecked(),false);
 await book('#tools-dialog').click();
 assert.equal(await heading(),manuals.thread.title);
 assert.match(await q('.manual-notice').textContent(),/メネジ.*自動プル.*マイナス.*同じ.*はまらない/);
 assert.match(await q('.manual-current').textContent(),/穴の内壁.*オンに/);
 await tab('compare');
 await shot('thread-compare');
 await tab('trial');
 const range=q('.manual-trial input');
 const pos=await range.boundingBox();
 await page.mouse.move(pos.x+pos.width*.66,pos.y+pos.height/2);
 await page.mouse.down();await page.mouse.move(pos.x+pos.width-2,pos.y+pos.height/2,{steps:5});await page.mouse.up();
 assert.equal(await range.inputValue(),'0');
 assert.match(await q('.manual-trial output').textContent(),/オフ/);
 await range.press('ArrowLeft');
 assert.equal(await range.inputValue(),'-0.05');
 await q('.manual-reset').click();
 assert.equal(await range.inputValue(),'-0.1');
 assert.equal(await distance.inputValue(),value);
 assert.equal(await auto.isChecked(),false);
 await shot('thread-trial');
 await q('.manual-term').filter({hasText:'自動プル'}).first().click();
 assert.match(await q('.manual-meaning').textContent(),/プル距離.*マイナス.*逃がし量.*プラス/);
 await page.keyboard.press('Escape');
 assert.equal(await q('.manual-meaning').count(),0);
 await q('#forma-manual li:nth-child(3) .manual-where').click();
 await coach.waitFor({state:'visible'});
 assert.equal(await coach.getAttribute('data-step'),'2');
 await marked('#thread-auto-pull');
 assert.equal(await auto.isChecked(),false);
 await page.screenshot({path:out+'/thread-location.png'});
 await auto.check();
 await tap('.next');await tap('.where');
 await marked('#thread-pull-distance');
 await distance.fill('0.1');
 await tap('.previous');await checkTip('マイナス');
 await distance.fill('-0.1');await checkTip('自動プルはオン');
 await tap('.full');
 assert.equal(await q('#forma-manual li[aria-current=step]').innerText().then(t=>t.includes('自動プル')),true);
 await page.keyboard.press('Escape');await coach.waitFor({state:'visible'});
 assert.equal(await distance.inputValue(),'-0.1');
 await tap('.close');
 assert(await q('#tools-dialog').isVisible());
 assert.equal(await q('[data-manual-highlight]').count(),0);
 await q('#cad-cancel').click();
 console.log('Internal thread selection, negative pull, diagram, guide, CAD inputs preserved OK');

 assert.deepEqual(errors,[]);
 }catch(e){console.log('Errors',errors.slice(0,4));console.error(e);await page.screenshot({path:out+'/failure.png'});throw e}
 finally{await browser.close();if(!remote)await new Promise(r=>server.close(r));}
