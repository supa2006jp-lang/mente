import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import {BoxGeometry} from 'three';
import {unzipSync,strFromU8} from 'three/addons/libs/fflate.module.js';
import {chromium} from 'playwright';
import {decodeProjectDocument} from '../src/project-codec.js';
import {facePaintReference} from '../src/body-face-paint.js';
import {checkColorDetails} from './four-color-detail-scenario.mjs';
import {checkFoldAndLayers} from './four-color-fold-scenario.mjs';
import {checkSurfaceBrush} from './four-color-surface-scenario.mjs';

const dist=path.resolve(process.env.TEST_BUILD||'dist'),types={'.js':'text/javascript','.json':'application/json','.html':'text/html;charset=utf-8','.css':'text/css','.wasm':'application/wasm'};
const server=http.createServer(async(req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const file=path.resolve(dist,'.'+(pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(dist+path.sep))throw Error();
  const content=await readFile(file);res.writeHead(200,{'content-type':types[path.extname(file)]||'application/octet-stream'});res.end(content);
 }catch{res.writeHead(404);res.end();}
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const url=process.argv[2]||'http://127.0.0.1:'+server.address().port+'/';
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({acceptDownloads:true,viewport:{width:1440,height:960}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());page.setDefaultTimeout(45000);
 await page.addInitScript(()=>{delete window.showSaveFilePicker;delete window.prompt;});
 if(process.argv[2])await page.route('https://**',route=>['GET','HEAD'].includes(route.request().method())&&new URL(route.request().url()).origin===new URL(url).origin?route.continue():route.abort());
 await page.goto(url);
 // The Pages entry can redirect before the file input has a change handler.
 await page.waitForFunction(()=>document.querySelector('#canvas-host canvas')&&document.getElementById('file')?.onchange);
 if(process.env.VERSION)assert.equal(await page.locator('script[src*="app.js"]').first().getAttribute('src'),'app.js?v='+process.env.VERSION);
 const base='#777777',layout=[['back',-24,3],['front',-24,12],['middle',-8,3],['next',8,3],['end',24,3]];
 const outputs=layout.map(([id,x,z])=>{const g=new BoxGeometry(8,8,6);g.translate(x,0,z);return {id,vertices:[...g.attributes.position.array],triangles:[...g.index.array]};});
 const feature={id:'row',kind:'cadop',name:'Parts',outputs,remove:[],bodyColors:Object.fromEntries(outputs.map(o=>[o.id,base]))};
 feature.bodyNames=Object.fromEntries(layout.map(([id])=>[id,'Part '+id]));
 const data={format:'forma-cad',version:1,units:'mm',features:[feature]};
 const upload=async(file={name:'brush.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})=>{
  await page.locator('#file').setInputFiles(file);await page.locator('#project-preview-open').click();
  await page.waitForFunction(()=>document.querySelector('#body-count')?.textContent==='5'&&document.querySelector('#kernel-activity-panel')?.hidden);
 };
 const open=async(bambu=false)=>{
  await page.locator('#export').click();
  if(bambu){await page.locator('#export-format').selectOption('bambu3mf');await page.locator('#bambu-four-colors').check();}
  else await page.locator('#export-four-colors').click();
  await page.locator('[data-paint-slot="3"]').waitFor();
  const details=page.locator('[data-command-view=basic]:has(#export-preview-top) [data-guide-view=detail]').first();
  if(await details.isVisible())await details.click();
 };
 const close=()=>page.locator('#export-cancel').click();
 const swatch=i=>page.locator('[data-paint-slot="'+i+'"]');
 const choose=id=>page.locator('[data-export-part="'+id+'"]').click();
 const rowColor=id=>page.locator('[data-export-part="'+id+'"]').evaluate(el=>el.style.getPropertyValue('--part-color'));
 const selected=()=>page.locator('#export-viewport').getAttribute('data-selected-part');
 const confirm=page.locator('#export-confirm'),repeat=page.locator('#four-color-repeat');
 const fitPart=page.locator('#export-preview-selected'),sample=page.locator('#four-color-sample');
 const undoPaint=page.locator('#four-color-undo'),redoPaint=page.locator('#four-color-redo');
 const selectTop=async x=>{
  const canvas=page.locator('#export-viewport canvas');await canvas.scrollIntoViewIfNeeded();
  const b=await canvas.boundingBox();await page.mouse.click(b.x+b.width*(.5+.8*x/56),b.y+b.height/2);
 };
 const sampleTop=async x=>{
  await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
  const b=await page.locator('#export-viewport canvas').boundingBox();
  return page.screenshot({clip:{x:Math.floor(b.x+b.width*(.5+.8*x/56))-2,y:Math.floor(b.y+b.height/2)-2,width:5,height:5}});
 };
 const canvas=page.locator('#export-viewport canvas');
 // Capture every canvas pixel. Compositing the CSS corner mask against the
 // dialog can otherwise change 4–5 border pixels between identical views.
 const frame=async()=>{
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  return canvas.screenshot({style:'#export-viewport{border-radius:0!important}'});
 };
 const preset=async key=>{
  const button=page.locator('#export-preview-'+key);await button.click();
  await page.locator('#export-preview-'+key+'[aria-pressed="true"]').waitFor();
 };
 async function drag(button='left',shift=false){
  await canvas.scrollIntoViewIfNeeded();const b=await canvas.boundingBox(),x=b.x+b.width*.51,y=b.y+b.height*.5;
  if(shift)await page.keyboard.down('Shift');
  await page.mouse.move(x,y);await page.mouse.down({button});await page.mouse.move(x+65,y+36,{steps:6});await page.mouse.up({button});
  if(shift)await page.keyboard.up('Shift');
 }
 await checkSurfaceBrush({page,data,upload,open,close,choose,swatch,confirm});assert.deepEqual(errors,[]);
 await checkFoldAndLayers({page,data,upload,open,close,choose,swatch,confirm});assert.deepEqual(errors,[]);
 await checkColorDetails({page,data,upload,open,close,choose,swatch,confirm});assert.deepEqual(errors,[]);
 await upload();await open();assert(await confirm.isDisabled());
 assert(await fitPart.isDisabled());assert(await undoPaint.isDisabled());assert(await redoPaint.isDisabled());
 await page.keyboard.press('Control+z');assert.equal(await page.locator('#body-count').textContent(),'5');
 const slots=await page.locator('.four-color-slots input').evaluateAll(list=>list.map(x=>x.value));
 assert.equal(new Set(slots).size,4);
 // A pan also changes pixels. Verify that the camera actually leaves the named orientation during an orbit.
 await swatch(1).click();
 for(const [button,shift] of [['left',false],['left',true],['middle',true]]){
  await preset('front');const initial=await frame();await drag(button,shift);
  assert(!(await frame()).equals(initial));assert.equal(await page.locator('[data-preview-view][aria-pressed="true"]').count(),0);
  assert.equal(await selected(),null);assert(await confirm.isDisabled());
 }
 for(const button of ['middle','right']){
  await preset('right');const initial=await frame();await drag(button);
  assert(!(await frame()).equals(initial));assert.equal(await page.locator('#export-preview-right').getAttribute('aria-pressed'),'true');
 }
 await drag('left',true);const angled=await frame();await page.mouse.wheel(0,-300);
 await page.waitForTimeout(120);const zoomed=await frame();assert(!zoomed.equals(angled));
 await page.setViewportSize({width:1040,height:720});await frame();
 await page.setViewportSize({width:1440,height:960});assert((await frame()).equals(zoomed),'resizing preserves orbit, pan and zoom');
 await page.locator('#export-preview-all').click();assert.equal(await page.locator('[data-preview-view][aria-pressed="true"]').count(),0);
 const touch=await page.context().newCDPSession(page);
 try{
  await touch.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
  await preset('front');await canvas.scrollIntoViewIfNeeded();
  const area=await canvas.boundingBox(),x=area.x+area.width/2,y=area.y+area.height/2;
  const send=(type,points=[])=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([id,dx,dy])=>({id,x:x+dx,y:y+dy}))});
  await send('touchStart',[[1,0,0]]);await send('touchMove',[[1,50,30]]);await send('touchEnd');
  await frame();assert.equal(await page.locator('[data-preview-view][aria-pressed="true"]').count(),0);assert.equal(await selected(),null);
  await preset('front');const initial=await frame();await send('touchStart',[[1,-18,0],[2,18,0]]);
  await send('touchMove',[[1,-55,0],[2,55,0]]);await send('touchEnd');
  assert(!(await frame()).equals(initial));assert.equal(await page.locator('#export-preview-front').getAttribute('aria-pressed'),'true');assert(await confirm.isDisabled());
 }finally{await touch.send('Emulation.setTouchEmulationEnabled',{enabled:false});await touch.detach();}
 await repeat.uncheck();
 for(const key of ['back','left','iso','bottom'])await preset(key);
 await selectTop(-24);assert.equal(await selected(),'back','the bottom view picks the lower body');
 console.log('CAD Shift orbit, direct orbit, pan, zoom, resize and bottom-view picking passed.');
 await preset('top');await selectTop(-24);const whole=await frame();await fitPart.click();
 assert(!(await frame()).equals(whole),'fit selected magnifies the off-centre front part');
 const centerClick=async()=>{await canvas.scrollIntoViewIfNeeded();const b=await canvas.boundingBox();await page.mouse.click(b.x+b.width/2,b.y+b.height/2);};
 await drag();await choose('end');await centerClick();assert.equal(await selected(),'front','orbit keeps the selected part in the centre');
 await preset('right');await choose('end');await centerClick();assert.equal(await selected(),'front','named views retain the part pivot');
 await page.locator('#export-preview-all').click();assert(await fitPart.isDisabled());
 await page.locator('#export-preview-top').click();
 await selectTop(-24);assert.equal(await selected(),'front');
 const frontBefore=await sampleTop(-24),otherBefore=await sampleTop(-8);
 await swatch(1).click();assert.equal(await rowColor('front'),slots[1]);assert.equal(await rowColor('back'),base);
 assert(!(await sampleTop(-24)).equals(frontBefore));assert((await sampleTop(-8)).equals(otherBefore));
 await selectTop(-8);await swatch(2).click();assert.equal(await rowColor('front'),slots[1]);assert.equal(await rowColor('middle'),slots[2]);
 await page.locator('#four-color-reset-body').click();assert.equal(await rowColor('middle'),base);await swatch(2).click();
 await repeat.check();await swatch(3).click();await selectTop(8);await selectTop(24);
 assert.equal(await rowColor('middle'),slots[2]);assert.equal(await rowColor('next'),slots[3]);assert.equal(await rowColor('end'),slots[3]);
 await page.keyboard.press('Control+z');assert.equal(await rowColor('end'),base);assert.equal(await rowColor('next'),slots[3]);
 await undoPaint.click();assert.equal(await rowColor('next'),base);
 await page.keyboard.press('Control+y');assert.equal(await rowColor('next'),slots[3]);await redoPaint.click();assert.equal(await rowColor('end'),slots[3]);
 const b=await canvas.boundingBox(),x=b.x+b.width*(.5+.8*(-8)/56),y=b.y+b.height/2;
 await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+60,y+30,{steps:5});await page.mouse.move(x,y,{steps:5});await page.mouse.up();
 assert.equal(await selected(),'end');assert.equal(await rowColor('middle'),slots[2]);
 await confirm.click();await open();assert.match(await page.locator('#export-detail').innerText(),/変換前 4色/);await close();
 const save=page.locator('#save-compressed');if(!(await save.isVisible()))await page.getByRole('button',{name:'ファイル操作',exact:false}).click();
 const file=page.waitForEvent('download');await save.click();await page.locator('#project-save-name').fill('Painted');await page.locator('#project-save-dialog button[value=save]').click();
 const bytes=await readFile(await(await file).path()),native=(await decodeProjectDocument(bytes.toString('utf8'))).document.features[0];
 assert.deepEqual(native.bodyColors,{back:base,front:slots[1],middle:slots[2],next:slots[3],end:slots[3]});
 for(const [i,p] of native.outputs.entries()){assert.deepEqual(p.triangles,outputs[i].triangles);assert.deepEqual(p.vertices,outputs[i].vertices);}
 await page.locator('#undo').click();await open();assert.match(await page.locator('#export-detail').innerText(),/変換前 1色/);await close();
 await page.locator('#redo').click();await upload({name:'Painted.forma.json',mimeType:'application/json',buffer:bytes});await open();
 assert.equal(await rowColor('next'),slots[3]);await close();console.log('Native canvas selection, orbit, continuous painting, save, reopen and undo passed.');
 await upload();await open(true);
 await preset('back');await drag('left',true);await page.mouse.wheel(0,-250);await page.waitForTimeout(120);
 const bambuCamera=await frame();
 await page.getByLabel('大きいモデルをプレートに収める').uncheck();
 await page.locator('[data-paint-slot="3"]').waitFor();assert((await frame()).equals(bambuCamera),'Bambu export options retain the current view');
 // Palette first arms the brush. The list also reaches bodies hidden behind other parts.
 await swatch(1).click();assert(await repeat.isChecked());await choose('back');await swatch(2).click();
 await page.locator('#export-preview-top').click();const plate=await canvas.boundingBox();
 await page.mouse.click(plate.x+plate.width/2-8*Math.min(plate.width,plate.height)/225,plate.y+plate.height/2);
 assert.equal(await selected(),'middle');
 await swatch(3).click();await choose('end');assert.equal(await rowColor('back'),slots[1]);assert.equal(await rowColor('front'),base);
 const download=page.waitForEvent('download');await confirm.click();
 const files=unzipSync(await readFile(await(await download).path())),model=strFromU8(files['3D/3dmodel.model']);
 const cfg=JSON.parse(strFromU8(files['Metadata/project_settings.config'])),inks=cfg.filament_colour.map(c=>c.toLowerCase());
 assert.equal(inks.length,4);
 const groups=[...model.matchAll(/<object\b[^>]*\bname="([^"]*)"[^>]*>([\s\S]*?)<\/object>/g)].filter(m=>m[2].includes('<mesh>'));
 assert.equal(groups.length,5);
 const result=Object.fromEntries(groups.map(m=>[m[1],inks[Number(m[2].match(/\bp1="(\d+)"/)[1])]]));
 assert.deepEqual(result,{'Part back':slots[1],'Part front':base,'Part middle':slots[2],'Part next':base,'Part end':slots[3]});
 await open();assert.match(await page.locator('#export-detail').innerText(),/変換前 1色/);
 await choose('middle');await swatch(3).click();await close();await open();assert.equal(await rowColor('middle'),base);
 console.log('Bambu export preserved five bodies, four per-body filament assignments and the source model.');
 await close();
 const reflectors=structuredClone(data),part=reflectors.features[0],orange='#ec6518',red='#bc250b',yellow='#e6ac21';
 part.bodyColors={back:'#183121',front:red,middle:'#7e6644',next:'#494a46',end:yellow};
 const g=new BoxGeometry(8,8,6);g.translate(-8,0,3);
 part.bodyFaceColors={middle:[{...facePaintReference(g,[{start:24,count:6}]),color:orange}]};
 await upload({name:'reflectors.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(reflectors))});
 async function reserveReflectors(bambu){
  await open(bambu);await preset('top');await sample.click();
  await choose('front');await choose('end');await choose('middle');
  assert.equal(await page.locator('[data-release-color]').count(),2);
  assert.match(await page.locator('#four-color-paint-status').textContent(),/複数の元色/);
  if(bambu){
   await canvas.scrollIntoViewIfNeeded();const b=await canvas.boundingBox();
   await page.mouse.click(b.x+b.width/2-8*Math.min(b.width,b.height)/225,b.y+b.height/2);
  }else await selectTop(-8);
  assert.deepEqual(new Set(await page.locator('[data-release-color]').evaluateAll(bs=>bs.map(b=>b.dataset.releaseColor))),new Set([red,yellow,orange]));
  await page.keyboard.press('Control+z');assert.equal(await page.locator('[data-release-color]').count(),2);
  await page.keyboard.press('Control+Shift+z');assert.equal(await page.locator('[data-release-color]').count(),3);
  assert(await page.locator('#four-color-limit option[value="2"]').evaluate(option=>option.disabled));
  await sample.click();assert.equal(await rowColor('front'),red);assert.equal(await rowColor('end'),yellow);
  assert.equal(await rowColor('back'),await rowColor('next'));
 }
 await reserveReflectors(true);const printFile=page.waitForEvent('download');await confirm.click();
 const packed=unzipSync(await readFile(await(await printFile).path()));
 const palette=JSON.parse(strFromU8(packed['Metadata/project_settings.config'])).filament_colour.map(c=>c.toLowerCase());
 const xml=strFromU8(packed['3D/3dmodel.model']);
 const meshColors=name=>{
  const block=xml.match(new RegExp('<object\\b[^>]*name="Part '+name+'"[^>]*>([\\s\\S]*?)<\\/object>'))[1];
  return new Set([...block.matchAll(/\bp1="(\d+)"/g)].map(m=>palette[Number(m[1])]));
 };
 assert.equal(palette.length,4);assert.deepEqual(meshColors('front'),new Set([red]));assert.deepEqual(meshColors('end'),new Set([yellow]));
 const other=meshColors('back');assert.deepEqual(meshColors('next'),other);assert.equal(other.size,1);
 assert.deepEqual(meshColors('middle'),new Set([orange,...other]));
 await reserveReflectors(false);await confirm.click();await open();assert.match(await page.locator('#export-detail').innerText(),/変換前 4色/);
 assert.equal(await rowColor('front'),red);assert.equal(await rowColor('end'),yellow);
 assert.deepEqual(errors,[]);console.log('Part-centred orbit, per-stroke undo/redo, and three original reflector colours on bodies and faces passed in the model and Bambu 3MF.');
 await close();
 const bird=structuredClone(data),shades={black:'#141414',green:'#449955',grey:'#aaaaaa'};
 bird.features[0].bodyNames={back:'胴体',front:'左の瞳',middle:'羽の模様',next:'右の瞳',end:'翼'};
 bird.features[0].bodyColors={back:shades.grey,front:shades.black,middle:shades.green,next:shades.black,end:shades.green};
 const feather=new BoxGeometry(8,8,6);feather.translate(-8,0,3);
 bird.features[0].bodyFaceColors={middle:[{...facePaintReference(feather,[{start:24,count:6}]),color:shades.black}]};
 await upload({name:'bird.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(bird))});await open();
 const inksNow=()=>page.locator('.four-color-slots input').evaluateAll(inputs=>inputs.map(i=>i.value));
 const currentInks=await inksNow(),black=currentInks.indexOf(shades.black),green=currentInks.indexOf(shades.green);
 const locate=page.locator('#four-color-locate'),search=page.locator('#export-part-search'),all=page.locator('#export-check-visible');
 const listed=()=>page.locator('#export-contents li:not([hidden]) button').evaluateAll(buttons=>buttons.map(b=>b.dataset.exportPart));
 async function surfacePixel(x,z,front=false){
  await canvas.scrollIntoViewIfNeeded();
  await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
  const b=await canvas.boundingBox(),scale=Math.min(b.width/70,b.height/(1.25*(front?15:8)));
  return page.screenshot({clip:{x:Math.round(b.x+b.width/2+x*scale)-2,y:Math.round(b.y+b.height/2-(front?z-7.5:z)*scale)-2,width:5,height:5}});
 }
 await preset('front');const side=await surfacePixel(-8,3,true);
 await preset('top');const marked=await surfacePixel(-8,0),unmarked=await surfacePixel(24,0);
 await locate.click();await swatch(black).click();assert.deepEqual(await listed(),['front','middle','next']);
 assert((await surfacePixel(-8,0)).equals(marked),'the black face on the mixed-colour feather retains its colour');
 assert(!(await surfacePixel(24,0)).equals(unmarked),'the separate green wing fades');
 await preset('front');assert(!(await surfacePixel(-8,3,true)).equals(side),'the green face on the very same feather also fades');
 await swatch(currentInks.findIndex(c=>!Object.values(shades).includes(c))).click();assert.deepEqual(await listed(),[]);assert(await confirm.isDisabled());
 await locate.click();assert((await surfacePixel(-8,3,true)).equals(side),'exiting inspection restores every surface');
 await preset('top');await locate.click();await swatch(currentInks.indexOf(shades.grey)).click();await selectTop(-24);
 assert.equal(await selected(),'back','a faded front body does not intercept a highlighted body behind it');
 await locate.click();await page.locator('#export-preview-all').click();
 await search.fill('瞳');assert.deepEqual(await listed(),['front','next']);
 await page.locator('[data-check-part="front"]').check();await search.fill('右');await all.check();
 await search.fill('模様');assert.deepEqual(await listed(),['middle']);assert.match(await page.locator('#export-part-count').textContent(),/チェック 2 件/);
 await swatch(green).click();assert.equal(await rowColor('front'),shades.green);assert.equal(await rowColor('next'),shades.green);assert.equal(await rowColor('back'),shades.grey);
 await undoPaint.click();assert.equal(await rowColor('front'),shades.black);assert.equal(await rowColor('next'),shades.black);
 await redoPaint.click();assert.equal(await rowColor('front'),shades.green);assert.equal(await rowColor('next'),shades.green);
 await page.locator('#export-clear-checks').click();await search.fill('');
 const paletteDetails=page.locator('.four-color-panel details'),paletteName=page.locator('#four-color-preset-name'),presetList=page.locator('#four-color-preset-list');
 const stock=['#bbeebb','#663300','#101010','#eeeeee'];
 await paletteDetails.locator('summary').click();
 for(const [i,c] of stock.entries())await page.locator('.four-color-slots input').nth(i).evaluate((input,v)=>{input.value=v;input.dispatchEvent(new Event('change',{bubbles:true}));},c);
 await paletteName.fill('カカポ用');await page.locator('#four-color-preset-save').click();assert.equal(await presetList.inputValue(),'カカポ用');
 await close();await page.reload();await upload();await open(true);await paletteDetails.locator('summary').click();
 await presetList.selectOption('カカポ用');await page.locator('#four-color-preset-load').click();assert.deepEqual(await inksNow(),stock);
 await paletteDetails.locator('summary').click();await choose('front');await swatch(3).click();await choose('back');await swatch(2).click();
 const orderedFile=page.waitForEvent('download');await confirm.click();
 const orderedZip=unzipSync(await readFile(await(await orderedFile).path())),orderedModel=strFromU8(orderedZip['3D/3dmodel.model']);
 assert.deepEqual(JSON.parse(strFromU8(orderedZip['Metadata/project_settings.config'])).filament_colour.map(c=>c.toLowerCase()),stock);
 const objectSlots=Object.fromEntries([...orderedModel.matchAll(/<object\b[^>]*name="(Part [^"]+)"[^>]*pindex="(\d+)"/g)].map(m=>[m[1],Number(m[2])]));
 assert.equal(objectSlots['Part front'],3);assert.equal(objectSlots['Part back'],2);assert(!Object.values(objectSlots).includes(0));
 assert.deepEqual(errors,[]);console.log('Verified mixed-face location and restoration, filtered batch paint and single undo, cross-project saved palettes, and ordered A1 mini slots including an unused spool.');
}finally{await browser.close();server.closeAllConnections();server.close();}
