import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {chromium} from 'playwright';
import {unzipSync,strFromU8} from 'three/addons/libs/fflate.module.js';
import {defaults} from '../src/geometry.js';
import {decodeProjectDocument} from '../src/project-codec.js';

const root=path.resolve(process.env.TEST_BUILD||'dist');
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
  const fixture={format:'forma-cad',version:1,features:[
    {...defaults,id:'rod',kind:'extrusion',name:'試験軸',profile:'circle',diameter:6,depth:70},
    {...defaults,id:'other',kind:'extrusion',name:'比較部品',profile:'rect',width:8,height:8,depth:10,x:52},
  ]};
  await load(Buffer.from(JSON.stringify(fixture)));
  await page.locator('#workspace-tasks [data-task-mode="print"]').click();
  await page.locator('#workspace-tasks [data-task-command="reinforcement-rib-tool"]').click();
  await page.locator('#rib-support-entry').waitFor();
  assert.equal(await page.locator('#reinforcement-rib-dialog').count(),0);
  await page.locator('#rib-support-entry [data-rib-route=individual]').click();
  const d=page.locator('#reinforcement-rib-dialog'), button=d.locator('[type=submit]');
  const next=()=>d.locator('[data-rib-next]').click();
  async function reviewAndApply(){
    await next();
    await page.waitForFunction(()=>!document.querySelector('#reinforcement-rib-dialog [type=submit]').disabled);
    await next();
    await button.click();
  }
  await d.waitFor();
  await d.locator('[name=target]').selectOption('rod');
  await next();
  await d.getByText('壁・接続の詳細設定',{exact:true}).click();
  await d.getByText('横つなぎの寸法・高さ',{exact:true}).click();await d.locator('[name=levels]').fill('15, 31, 48, 61');
  await reviewAndApply();
  await d.waitFor({state:'hidden'});
  await page.locator('#workspace-tasks [data-task-mode="all"]').click();
  await page.locator('#undo').click();
  assert.equal(await page.locator('#feature-count').textContent(),'2');
  await page.locator('#redo').click();assert.equal(await page.locator('#feature-count').textContent(),'3');
  const save=async()=>{const download=page.waitForEvent('download');await page.locator('#save').click();return fs.readFile(await (await download).path());};
  const saved=await save(), document=(await decodeProjectDocument(saved.toString('utf8'))).document;
  const feature=document.features.at(-1);assert.equal(feature.spec.type,'reinforcementRibSupport');
  assert.equal(feature.outputs[0].id,'rod');assert.equal(feature.analysis.contacts,8);assert(feature.outputs[0].disableAutoSupport);
  await load(saved);
  await page.locator('[data-history-feature="'+feature.id+'"] button').first().click();
  await d.waitFor();assert.equal(await d.locator('[name=levels]').inputValue(),'15, 31, 48, 61');
  assert.equal(await d.count(),1);
  await d.locator('[data-rib-go="1"]').click();
  await d.locator('[name=direction]').selectOption('180');await reviewAndApply();
  await d.waitFor({state:'hidden'});assert.equal(await page.locator('#feature-count').textContent(),'3');
  const resaved=(await decodeProjectDocument((await save()).toString('utf8'))).document;
  assert.equal(resaved.features.at(-1).spec.direction,180);
  await page.locator('#export').click();await page.locator('#export-format').selectOption('bambu3mf');
  const download=page.waitForEvent('download');await page.locator('#export-confirm').click();
  const zip=unzipSync(await fs.readFile(await (await download).path()));
  const config=strFromU8(zip['Metadata/model_settings.config']);
  assert.equal((config.match(/key="enable_support" value="0"/g)||[]).length,1);
  assert.equal((config.match(/<model_instance>/g)||[]).length,2);
  assert.deepEqual(errors,[]);
  console.log('CAD command, manual levels, exact preview, edit, undo/redo, file reopen and mixed Bambu export verified.');
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
