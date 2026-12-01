import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {chromium} from 'playwright';
import {unzipSync,strFromU8} from 'three/addons/libs/fflate.module.js';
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
let browser;
try{
  browser=await chromium.launch({channel:'msedge',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const page=await browser.newPage({viewport:{width:1650,height:1000},acceptDownloads:true});
  page.setDefaultTimeout(50000);
  const errors=[];page.on('pageerror',err=>errors.push(err.message));
  page.on('dialog',d=>d.accept(d.defaultValue()));
  await page.addInitScript(()=>{window.showSaveFilePicker=undefined;});
  await page.goto(process.env.FORMA_TEST_URL||'http://127.0.0.1:'+server.address().port);await page.locator('#canvas-host canvas').waitFor();
  const load=async buffer=>{
    await page.locator('#file').setInputFiles({name:'upright.forma',mimeType:'application/json',buffer});
    await page.locator('#project-preview-open').click();await page.locator('#project-load-preview').waitFor({state:'hidden'});
  };
  const fixture={format:'forma-cad',version:1,printProfile:{
    printer:'A1 mini',material:'PETG',nozzleDiameter:0.6,layerHeight:0.24,minWall:1.2,clearance:0.3,bed:[180,180,180],
  },features:[
    {...defaults,id:'rod',kind:'extrusion',name:'試験角柱',profile:'rect',width:6,height:6,depth:70},
    {...defaults,id:'other',kind:'extrusion',name:'比較部品',profile:'rect',width:8,height:8,depth:10,x:52},
  ]};
  await load(Buffer.from(JSON.stringify(fixture)));
  const d=page.locator('#reinforcement-rib-dialog'), button=d.locator('[type=submit]');
  await page.locator('#workspace-support [data-search]').click();
  const search=page.locator('#workspace-commands');
  await search.locator('[data-query]').fill('補強リブサポート');
  await search.getByRole('button',{name:'補強リブサポート',exact:true}).first().click();
  await d.waitFor();await d.locator('[data-action=cancel]').click();
  await page.locator('#advanced-tools').click();
  await page.locator('#cad-command').selectOption('reinforcementRibSupport');
  await d.waitFor();
  await d.locator('[name=target]').selectOption('rod');
  assert.equal(await d.locator('[name=tabHeight]').inputValue(),'0.72');
  assert.match(await d.locator('#rib-thickness-suggestion').textContent(),/0\.24 mm × 3層 = 0\.72 mm/);
  await d.locator('[name=tabHeight]').fill('0.8');
  await d.locator('[data-action=suggest]').click();
  assert.equal(await d.locator('[name=tabHeight]').inputValue(),'0.72');
  await d.locator('summary').click();await d.locator('[name=levels]').fill('15, 31, 48, 61');
  const exclusions=d.locator('[name=excludedRanges]');
  await exclusions.fill('16.5–20');
  await d.locator('[data-error]').filter({hasText:'接合禁止範囲'}).waitFor();
  assert(await button.isDisabled());
  await exclusions.fill('２–１０、２０～２３');
  await button.click();
  await d.waitFor({state:'hidden'});
  assert.equal(await page.locator('#reinforcement-rib-tool').count(),1);
  await page.locator('#undo').click();
  assert.equal(await page.locator('#feature-count').textContent(),'2');
  await page.locator('#redo').click();assert.equal(await page.locator('#feature-count').textContent(),'3');
  const save=async()=>{const download=page.waitForEvent('download');await page.locator('#save').click();return fs.readFile(await (await download).path());};
  const saved=await save(), document=(await decodeProjectDocument(saved.toString('utf8'))).document;
  const feature=document.features.at(-1);assert.equal(feature.spec.type,'reinforcementRibSupport');
  assert.equal(feature.outputs[0].id,'rod');assert.equal(feature.analysis.contacts,8);assert(feature.outputs[0].disableAutoSupport);
  assert.equal(feature.spec.tabHeight,.72);assert.deepEqual(feature.spec.excludedRanges,[[2,10],[20,23]]);
  assert.equal(feature.spec.exclusionLayerHeight,.24);
  await load(saved);
  await page.locator('[data-history-feature="'+feature.id+'"] button').first().click();
  await d.waitFor();assert.equal(await d.locator('[name=levels]').inputValue(),'15, 31, 48, 61');
  assert.equal(await exclusions.inputValue(),'2–10, 20–23');
  await d.locator('[name=tabHeight]').fill('0.8');
  await d.locator('[name=direction]').selectOption('180');await button.click();
  await d.waitFor({state:'hidden'});assert.equal(await page.locator('#feature-count').textContent(),'3');
  const resaved=(await decodeProjectDocument((await save()).toString('utf8'))).document;
  assert.equal(resaved.features.at(-1).spec.direction,180);
  assert.equal(resaved.features.at(-1).spec.tabHeight,.8);
  const brim=page.locator('#print-layout-brim'), brimStatus=page.locator('#print-layout-brim-status');
  await page.locator('#print-layout-tool').click();
  await brimStatus.filter({hasText:/対象 1 部品.*外周 [1-9]/}).waitFor();
  await brim.uncheck();assert.equal(await brimStatus.textContent(),'');
  await brim.check();
  await page.locator('[data-print-orientation=rod]').selectOption('x+');
  await brimStatus.filter({hasText:/対象 1 部品.*外周 [1-9]/}).waitFor();
  await page.locator('#print-layout-cancel').click();
  await page.locator('#export').click();await page.locator('#export-format').selectOption('bambu3mf');
  const download=page.waitForEvent('download');await page.locator('#export-confirm').click();
  const zip=unzipSync(await fs.readFile(await (await download).path()));
  const project=JSON.parse(strFromU8(zip['Metadata/project_settings.config']));
  assert.deepEqual(project.nozzle_diameter,['0.6']);
  assert.deepEqual(project.print_compatible_printers,[project.printer_settings_id]);
  const config=strFromU8(zip['Metadata/model_settings.config']);
  assert.equal((config.match(/key="enable_support" value="0"/g)||[]).length,1);
  assert.equal((config.match(/key="brim_width" value="2.5"/g)||[]).length,1);
  assert.equal((config.match(/<model_instance>/g)||[]).length,2);
  // Optional real-world fixture contains the four upright E25 originals and one control.
  if(process.env.FORMA_RIB_SAMPLE) {
    await page.route('**/*',route=>['GET','HEAD'].includes(route.request().method())?route.continue():route.abort());
    const sample=(await decodeProjectDocument(await fs.readFile(process.env.FORMA_RIB_SAMPLE,'utf8'))).document;
    sample.printProfile=fixture.printProfile;
    await load(Buffer.from(JSON.stringify(sample)));
    await page.locator('#bodies [data-body-id=W01F]').waitFor();
    for(const target of ['W01F','W01R','M10L','M10R']){
      await page.locator('#workspace-support [data-search]').click();
      await search.locator('[data-query]').fill('補強リブサポート');
      await search.getByRole('button',{name:'補強リブサポート',exact:true}).first().click();
      assert(await d.isVisible(),target+' '+await page.locator('#toast').textContent()+' '+await page.locator('dialog[open]').evaluateAll(nodes=>nodes.map(n=>n.id).join(', ')));
      await d.locator('[name=target]').selectOption(target);
      assert.equal(await d.locator('[name=tabHeight]').inputValue(),'0.72');
      await exclusions.fill('12–20, 43–48');
      await button.click();await d.waitFor({state:'hidden'});
    }
    const four=(await decodeProjectDocument((await save()).toString('utf8'))).document;
    for(const part of four.features.slice(-4)){
      assert.equal(part.spec.tabHeight,.72);assert.equal(part.spec.excludedRanges.length,2);
      assert(part.analysis.contacts>=6);
      for(const z of part.analysis.levels.flat()){
        assert(part.spec.excludedRanges.every(([a,b])=>z+.72<a-.24||z>b+.24));
      }
      console.log(part.spec.target,part.analysis.contacts,'contacts clear of protected bands');
    }
    await page.locator('#print-layout-tool').click();
    await brimStatus.filter({hasText:/対象 4 部品.*外周 [1-9]/}).waitFor();
    console.log(await brimStatus.textContent());
  }
  assert.deepEqual(errors,[]);
  console.log('CAD command, manual levels, exact preview, edit, undo/redo, file reopen and mixed Bambu export verified.');
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
