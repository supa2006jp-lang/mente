import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {chromium} from 'playwright';
import {binaryStlReport} from './stl-topology.mjs';
import {defaults} from '../src/geometry.js';
import {decodeProjectDocument} from '../src/project-codec.js';

const root=path.resolve('dist');
const server=http.createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://localhost').pathname;
    const file=path.resolve(root,'.'+(url==='/'?'/index.html':url));
    if(!file.startsWith(root+path.sep))throw Error();
    const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.wasm':'application/wasm'};
    res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});
    res.end(await fs.readFile(file));
  }catch{res.end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser,page;
const remote=process.argv[2]||process.env.FORMA_TEST_URL;
const out='.sites-runtime/rib-bed/'+(remote?'pages-v6':'local-v6');
await fs.mkdir(out,{recursive:true});
try{
  browser=await chromium.launch({channel:'msedge',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  page=await browser.newPage({viewport:{width:1650,height:1000},acceptDownloads:true});
  page.setDefaultTimeout(125000);
  const errors=[];page.on('pageerror',err=>errors.push(err.message));
  page.on('dialog',d=>d.accept(d.defaultValue()));
  await page.addInitScript(()=>{window.showSaveFilePicker=undefined;});
  if(remote)await page.route('https://**',route=>['GET','HEAD'].includes(route.request().method())&&new URL(route.request().url()).origin===new URL(remote).origin?route.continue():route.abort());
  await page.goto(remote||'http://127.0.0.1:'+server.address().port);await page.locator('#canvas-host canvas').waitFor();
  const load=async buffer=>{
    await page.locator('#file').setInputFiles({name:'upright.forma',mimeType:'application/json',buffer});
    await page.locator('#project-preview-open').click();await page.locator('#project-load-preview').waitFor({state:'hidden'});
  };
  const loop=r=>{
    const a=r*Math.sqrt(3)/2;
    return [[0,-r],[a,-r/2],[a,r/2],[0,r],[-a,r/2],[-a,-r/2]].map(([x,y])=>[x,y-32]);
  };
  const fixture={format:'forma-cad',version:1,features:[
    {...defaults,id:'case',name:'六角ケース',kind:'extrusion',profile:'region',plane:'XZ',y:-32.5,depth:65,
     region:{plane:'XZ',offset:-32.5,outer:loop(32),holes:[loop(29.6).reverse()]}}
  ]};
  const file=Buffer.from(JSON.stringify(fixture));
  const d=page.locator('#reinforcement-rib-dialog'),layout=page.locator('#rib-auto-layout-dialog');
  const step=(panel,i)=>panel.locator('[data-rib-go="'+i+'"]').click();
  const download=async fn=>{
    const [event]=await Promise.all([page.waitForEvent('download'),fn()]);
    return fs.readFile(await event.path());
  };
  const ready=async()=>{
    await page.waitForFunction(()=>{
      const d=document.querySelector('#reinforcement-rib-dialog');
      return d.open&&(!d.querySelector('[type=submit]').disabled||d.querySelector('[data-error]').textContent);
    });
    assert.equal(await d.locator('[data-error]').textContent(),'');
  };
  const tool=async mode=>{
    await page.locator('[data-task-mode=print]').click();
    await page.locator('[data-task-command=reinforcement-rib-tool]').click();
    await page.locator('[data-rib-route='+mode+']').click();
  };
  await load(file);
  await page.locator('#fit').click();
  await page.locator('[data-task-mode=all]').click();
  await page.locator('#selection-mode').selectOption('body');
  await page.locator('#bodies [data-body-id=case] .row-label').click();
  const rect=await page.locator('#canvas-host canvas').boundingBox();
  await page.mouse.click(rect.x+rect.width-25,rect.y+rect.height*.5,{button:'right'});
  await page.locator('#context-rib-placement').selectOption('inPlace');
  await page.locator('#context-rib-first-layer').check();
  await page.locator('#context-rib-minimum').click();
  await step(d,1);
  const check=d.locator('[name=firstLayerLink]');
  assert.ok(await check.isVisible()&&await check.isChecked());
  await ready();
  const message=await d.locator('[data-status]').textContent();
  console.log('Individual',message);
  assert.match(message,/第1層の帯 3本/);
  const bed=d.locator('[data-first-layer-view] canvas');
  assert.ok(await bed.isVisible());
  assert.ok(await bed.evaluate(c=>{
    const rgba=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
    return rgba.some((n,i)=>i%4===0&&n===255&&rgba[i+1]===189&&rgba[i+2]===84);
  }));
  const count=panel=>panel.locator('[data-band-count]').textContent();
  const checkOption=async(panel,key)=>panel.locator('[name='+key+']').check();
  await checkOption(d,'mouseEars');await ready();
  await d.locator('[name=earDiameter]').fill('12');await ready();
  await checkOption(d,'diagonalBraces');await ready();
  console.log('With pads and fins',await count(d));
  assert.match(await count(d),/円 2枚.*斜め補強 2本/);
  const coords=async(x,y)=>{
    await bed.scrollIntoViewIfNeeded();
    return bed.evaluate((canvas,[x,y])=>{
      const {x:u,y:v}=new DOMPoint(x,y).matrixTransform(canvas.getContext('2d').getTransform());
      const rect=canvas.getBoundingClientRect();
      return [rect.x+u*rect.width/canvas.width,rect.y+v*rect.height/canvas.height];
    },[x,y]);
  };
  await page.mouse.click(...await coords(15,14));await ready();
  console.log('After add',await count(d));assert.match(await count(d),/帯 4本（手動）/);
  const from=await coords(15,14),to=await coords(15,16);
  await page.mouse.move(...from);await page.mouse.down();
  await page.mouse.move(...to,{steps:4});await page.mouse.up();await ready();
  await d.locator('[data-band-delete]').click();
  await page.mouse.click(...await coords(15,4.25));await ready();
  assert.match(await count(d),/帯 3本（手動）/);
  console.log('After drag and delete',await count(d));
  assert.ok(!await d.locator('[name=oppositeFeet]').isChecked());
  assert.ok(!await d.locator('[name=releaseNotches]').isChecked());
  await checkOption(d,'oppositeFeet');await ready();
  await d.locator('[name=oppositeFootLength]').fill('11');await ready();
  await checkOption(d,'releaseNotches');await ready();
  assert.match(await count(d),/帯 3本（手動）.*補助足 3本.*切れ込み/);
  assert.match(await d.locator('[data-bed-values]').textContent(),/帯 4本.*14 mm/);
  await d.locator('[data-use-advice]').click();await ready();
  console.log('Opposite feet and recommendation',await count(d));
  assert.match(await count(d),/帯 4本（手動）.*補助足 3本.*切れ込み 8か所/);
  assert.equal(await d.locator('[name=earDiameter]').inputValue(),'14');
  assert.ok(await d.locator('[data-use-advice]').isHidden());
  await d.locator('[data-first-layer-view]').evaluate(el=>el.scrollIntoView({block:'center'}));
  await page.screenshot({path:out+'/connection.png'});
  await step(d,3);
  await d.locator('[type=submit]').click();await d.waitFor({state:'hidden'});
  const saved=await download(()=>page.locator('#save').click());
  const document=(await decodeProjectDocument(saved.toString('utf8'))).document;
  const feature=document.features.at(-1);
  assert.ok(feature.spec.firstLayerLink);assert.equal(feature.analysis.firstLayer.count,4);
  assert.equal(feature.analysis.firstLayer.height,.3);
  assert.equal(feature.analysis.firstLayer.edges.length,1);
  assert.deepEqual(feature.spec.firstLayerBands,feature.analysis.firstLayer.advice.bands);
  assert.ok(feature.spec.oppositeFeet&&feature.spec.releaseNotches);
  assert.equal(feature.analysis.firstLayer.feet.length,3);
  assert.equal(feature.analysis.firstLayer.notches.length,8);
  assert.ok(!feature.spec.firstLayerBands.some(b=>Math.abs(b.tangent-4.26)<1));
  assert.equal(feature.analysis.firstLayer.braces.length,3);
  assert.deepEqual(feature.analysis.firstLayer.ears.map(v=>v.diameter),[14,14]);
  await fs.writeFile(out+'/contact.json',JSON.stringify(feature.analysis.firstLayer));
  await page.locator('#export').click();await page.locator('#export-format').selectOption('stl');
  const bytes=await download(()=>page.locator('#export-confirm').click());
  const stats=binaryStlReport(bytes);
  for(const k of ['boundary','nonmanifold','orientation','degenerate'])assert.equal(stats[k],0,k);
  console.log('STL',stats);await fs.writeFile(out+'/edge.stl',bytes);
  await load(saved);
  await page.locator('[data-history-feature="'+feature.id+'"] .row-label').click();
  await step(d,1);await ready();assert.ok(await check.isChecked());
  assert.match(await count(d),/帯 4本（手動）.*円 2枚.*補助足 3本/);
  assert.equal(await d.locator('[name=oppositeFootLength]').inputValue(),'11');
  assert.ok(await d.locator('[name=releaseNotches]').isChecked());
  assert.ok(await d.locator('[name=diagonalBraces]').isChecked());
  await d.locator('[data-band-auto]').click();await ready();assert.match(await count(d),/帯 3本（自動）/);
  await d.locator('[name=firstLayerWidth]').fill('5');await ready();
  await d.locator('[name=firstLayerHeight]').fill('0.25');await ready();
  await step(d,3);await d.locator('[type=submit]').click();await d.waitFor({state:'hidden'});
  const edited=(await decodeProjectDocument((await download(()=>page.locator('#save').click())).toString())).document.features.at(-1);
  assert.equal(edited.analysis.firstLayer.width,5);assert.equal(edited.analysis.firstLayer.height,.25);
  console.log('Edit/reload verified');
  await load(file);await tool('layout');
  await layout.locator('[data-parts] [data-support]').check();
  await step(layout,1);const option=layout.locator('[name=firstLayerLink]');
  assert.ok(await option.isVisible()&&!await option.isChecked());
  await option.check();await checkOption(layout,'mouseEars');await checkOption(layout,'diagonalBraces');await checkOption(layout,'oppositeFeet');await checkOption(layout,'releaseNotches');await step(layout,2);
  await layout.locator('[data-calculate]').evaluate(el=>{el.closest('details').open=true;});
  await layout.locator('[data-calculate]').click();
  await page.waitForFunction(()=>{
    const d=document.querySelector('#rib-auto-layout-dialog');
    return !d.querySelector('[data-before]').disabled||d.querySelector('[data-error]').textContent;
  });
  assert.equal(await layout.locator('[data-error]').textContent(),'');
  assert.match(await layout.locator('[data-layout-summary]').textContent(),/第1層の帯/);
  assert.ok(await layout.locator('[data-first-layer-view] canvas').isVisible());
  console.log('Layout',await count(layout));
  assert.match(await count(layout),/円 2枚/);
  const plan=layout.locator('[data-first-layer-view] canvas');
  await plan.scrollIntoViewIfNeeded();
  const pt=await plan.evaluate(c=>{
    const ctx=c.getContext('2d'),rgba=ctx.getImageData(0,0,c.width,c.height).data;
    const rect=c.getBoundingClientRect();
    for(let i=0;i<rgba.length;i+=4)if(rgba[i]===23&&rgba[i+1]===49&&rgba[i+2]===73)
      return [rect.x+((i/4)%c.width)*rect.width/c.width,rect.y+(Math.floor(i/4/c.width)+4)*rect.height/c.height];
  });
  assert.ok(pt);await page.mouse.click(...pt,{button:'right'});
  await page.waitForFunction(()=>{
   const d=document.querySelector('#rib-auto-layout-dialog');
   return d.querySelector('[data-error]').textContent||(!d.querySelector('[data-before]').disabled&&d.querySelector('[data-band-count]').textContent.includes('手動'));
  });
  assert.equal(await layout.locator('[data-error]').textContent(),'');
  console.log('Layout after delete',await count(layout));
  await layout.locator('[data-use-advice]').click();
  await page.waitForFunction(()=>{
   const d=document.querySelector('#rib-auto-layout-dialog');
   return d.querySelector('[data-error]').textContent||(!d.querySelector('[data-before]').disabled&&d.querySelector('[data-use-advice]').hidden);
  });
  assert.equal(await layout.locator('[data-error]').textContent(),'');
  console.log('Layout advice',await count(layout));
  assert.match(await count(layout),/帯 4本.*補助足 3本.*切れ込み 8か所/);
  await page.screenshot({path:out+'/layout.png'});
  await step(layout,3);await layout.locator('[data-apply]').click();await layout.waitFor({state:'hidden'});
  const result=(await decodeProjectDocument((await download(()=>page.locator('#save').click())).toString())).document.features.at(-1);
  assert.ok(result.spec.rib.firstLayerLink&&result.analysis.groups[0].firstLayerCount>0);
  assert.equal(result.spec.partSettings.case.firstLayerBands.length,result.analysis.groups[0].firstLayerCount);
  assert.equal(result.spec.partSettings.case.earDiameter,14);
  assert.equal(result.analysis.groups[0].firstLayerParts[0].firstLayer.feet.length,3);
  assert.deepEqual(errors,[]);
  console.log('Layout and individual first-layer connections OK',remote||'local');
}catch(e){
  if(page){
    console.error(await page.locator('dialog[open] [data-error]').allTextContents());
    await page.screenshot({path:out+'/failure.png'});
  }
  throw e;
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
