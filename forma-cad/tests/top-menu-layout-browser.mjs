import assert from 'node:assert/strict';
import {chromium} from 'playwright';

const browser=await chromium.launch({channel:'msedge',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:1366,height:900},reducedMotion:'reduce'}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept(d.defaultValue()));
 const url=process.env.FORMA_TEST_URL||'http://127.0.0.1:5227/';
 const $=s=>page.locator(s),rows=page.getByRole('combobox',{name:'ツールバーの段数'}),rail=$('.top-menu-rail[data-rail=solid]'),original=$('.command-toolbar');
 const trigger=key=>$('[data-top-menu="'+key+'"]'),menu=key=>$('#top-menu-'+key);
 const frame=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 async function ready(){await rows.waitFor();await page.waitForFunction(()=>document.querySelector('.command-toolbar .command-row'));await frame();}
 async function menuBounds(key){
  const a=await trigger(key).boundingBox(),p=await menu(key).boundingBox(),v=page.viewportSize();
  assert(a&&p&&p.x>=0&&p.y>=0&&p.x+p.width<=v.width+1&&p.y+p.height<=v.height+1,key+' stays on-screen at '+v.width);
  assert(p.y>=a.y+a.height-1||p.y+p.height<=a.y+1,key+' stays outside its trigger');
 }
 async function open(key){await trigger(key).click();await menu(key).waitFor();await frame();await menuBounds(key);}
 async function close(key){await page.keyboard.press('Escape');assert.equal(await trigger(key).getAttribute('aria-expanded'),'false');assert(await menu(key).isHidden());}
 const rowCount=bar=>bar.locator('.command-row:visible').count();
 await page.goto(url);await ready();assert.equal(await rows.inputValue(),'1');
 const commandIds=()=>original.locator('button[id]').evaluateAll(nodes=>nodes.map(n=>n.id));
 const all=await commandIds();assert(all.length>25);
 assert(await $('#advanced-tools').evaluate(b=>b.getBoundingClientRect().left<70));
 const next=rail.locator('[data-page=next]'),previous=rail.locator('[data-page=previous]');
 await next.click();await page.waitForFunction(()=>document.querySelector('.command-toolbar').scrollLeft>30);
 await previous.click();await page.waitForFunction(()=>document.querySelector('.command-toolbar').scrollLeft<1);
 assert.deepEqual(await commandIds(),all);
 const one=await $('#canvas-host').boundingBox();
 await rows.selectOption('2');await frame();assert.equal(await rowCount(original),2);
 assert((await $('#canvas-host').boundingBox()).y>one.y+20);
 await page.reload();await ready();assert.equal(await rows.inputValue(),'2');assert.equal(await rowCount(original),2);
 await rows.selectOption('1');await frame();assert.equal(await rowCount(original),1);
 await open('files');assert(await $('#step-import').isVisible());assert(await $('#stl-import').isVisible());
 await $('#load-images').click();await $('#project-library').waitFor();assert(await menu('files').isHidden());await $('#project-library-close').click();
 await open('tools');await $('#workspace-support [data-size]').click();const size=$('dialog[open]').filter({hasText:'モデルの容量'});
 await size.waitFor();await size.locator('[data-close]').click();assert(await menu('tools').isHidden());
 await open('tools');await page.mouse.click(5,5+one.y);assert(await menu('tools').isHidden());
 await page.keyboard.press('Control+k');await $('#workspace-commands').waitFor();await page.keyboard.press('Escape');
 if(await $('#workspace-tasks').count()){
  await $('[data-task-mode=sketch]').click();await $('[data-task-command=new-line]').waitFor();assert(await rail.isHidden());
  await $('[data-task-command=new-line]').click();await $('#sketch-banner').waitFor();
  await open('files');await close('files');assert(await $('#sketch-banner').isVisible(),'Esc closes the file menu before cancelling drawing');
  await page.keyboard.press('Escape');await $('#sketch-banner').waitFor({state:'hidden'});
  await $('[data-task-mode=all]').click();await rail.waitFor();
 }
 const heights={};
 for(const width of [1920,1366,1024,860,768,390,320]){
  await page.setViewportSize({width,height:900});await frame();
  const geometry=await page.evaluate(()=>({width:document.documentElement.scrollWidth,top:Math.round(document.getElementById('canvas-host').getBoundingClientRect().top)}));
  assert(geometry.width<=width,'page overflows at '+width);heights[width]=geometry.top;
  assert(geometry.top<=(width>=1000?210:285),'header height at '+width);
  assert.equal(await rowCount(original),1);
  for(const key of ['files','tools']){await open(key);await close(key);}
  if(width<1280){
   await open('selection');await $('#workspace-support [data-mode=edge]').click();
   assert.equal(await $('#selection-mode').inputValue(),'edge');assert(await menu('selection').isHidden());
  }else{assert(await trigger('selection').isHidden());assert(await $('#workspace-support [data-mode=edge]').isVisible());}
  const more=width<=680;
  assert.equal(await $('#save').isVisible(),!more);
  if(more){await open('files');assert(await $('#save').isVisible());assert(await $('#export-color-3mf').isVisible());await close('files');}
  const fileIds=await page.locator('body > header [id]').evaluateAll(nodes=>nodes.map(n=>n.id));assert.equal(new Set(fileIds).size,fileIds.length);
  const sketch=await $('.top-menu-rail[data-rail=sketch]').boundingBox(),draw=await $('#start-sketch').boundingBox();
  assert(draw.y>=sketch.y-1&&draw.y+draw.height<=sketch.y+sketch.height+1,'sketch control clipped at '+width);
 }
 // Restore a large, colored favorites bar and check both heights without touching its saved settings.
 const favorites=await original.locator('button[id]').evaluateAll(nodes=>nodes.filter(b=>b.textContent.trim()).slice(0,38).map(b=>b.id));
 const saved={favorites,collapsed:true,colors:{[favorites[0]]:'#007788'}};
 await page.evaluate(settings=>localStorage.setItem('forma-command-toolbar-v1',JSON.stringify(settings)),saved);
 await page.setViewportSize({width:1366,height:900});await page.reload();await ready();
 const fav=$('#favorite-commands');await fav.waitFor();assert(await rail.isHidden());assert.equal(await rowCount(fav),1);
 const order=()=>fav.locator('[data-favorite-command]').evaluateAll(nodes=>nodes.map(n=>n.dataset.favoriteCommand));
 assert.deepEqual(await order(),favorites);const color=await fav.locator('[data-favorite-command]').first().evaluate(b=>getComputedStyle(b).backgroundColor);
 assert.equal(color,'rgb(0, 119, 136)');await rows.selectOption('2');await frame();assert.equal(await rowCount(fav),2);assert.deepEqual(await order(),favorites);
 await rows.selectOption('1');await frame();assert.equal(await rowCount(fav),1);
 const favHeight=Math.round((await $('#canvas-host').boundingBox()).y);
 assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('forma-command-toolbar-v1'))),saved);
 assert.deepEqual(errors,[]);console.log(JSON.stringify({standard:heights,favorites1366:favHeight,commands:all.length,errors}));
}finally{await browser.close();}
