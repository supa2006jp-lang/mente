import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import {chromium} from 'playwright';
import {decodeProjectDocument} from '../src/project-codec.js';
import {defaults} from '../src/geometry.js';

const root=path.resolve('dist'),remote=process.argv[2],out='.sites-runtime/lid-12/browser'+(remote?'-pages':'');
await mkdir(out,{recursive:true});
const types={'.html':'text/html;charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.wasm':'application/wasm'};
const server=http.createServer(async(req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(root+path.sep))throw Error();
  const bytes=await readFile(file);
  res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(bytes);
 }catch{res.writeHead(404);res.end();}
});
if(!remote)await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const url=remote||'http://127.0.0.1:'+server.address().port+'/';
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1500,height:1000},acceptDownloads:true});
const errors=[],dialog=page.locator('#part-workshop-dialog'),key=k=>dialog.locator('[data-key="'+k+'"]'),action=k=>dialog.locator('[data-action="'+k+'"]');
page.on('pageerror',e=>{console.log('Page error',e.message);errors.push(e.message);});page.on('dialog',d=>d.accept(d.defaultValue()));
page.setDefaultTimeout(180000);
async function ready(){
 await page.waitForFunction(()=>!!document.querySelector('#canvas-host').dataset.workshopPreview||!!document.querySelector('#part-workshop-dialog [data-role=error]').textContent);
 assert.equal(await dialog.locator('[data-role=error]').textContent(),'');
 assert.ok(await action('apply').isEnabled());
 return JSON.parse(await page.locator('#canvas-host').getAttribute('data-workshop-preview'));
}
async function download(click){
 const [file]=await Promise.all([page.waitForEvent('download'),click()]);
 return readFile(await file.path());
}
async function save(){
 const bytes=await download(()=>page.locator('#save').click());
 return (await decodeProjectDocument(bytes.toString())).document;
}
async function load(project){
 await page.locator('#file').setInputFiles({name:'hinge.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(project))});
 await page.locator('#project-preview-open').click();
 await page.waitForFunction(()=>!document.getElementById('project-load-preview').open);
 await page.locator('#fit').click();
}
async function closeBy(name){await action(name).click();await dialog.waitFor({state:'hidden'});}
try{
 await page.addInitScript(()=>{delete window.showSaveFilePicker;});
 if(remote)await page.route('https://**',route=>['GET','HEAD'].includes(route.request().method())&&new URL(route.request().url()).origin===new URL(url).origin?route.continue():route.abort());
 await page.goto(url);await page.locator('#canvas-host canvas').waitFor();
 const a={...defaults,kind:'extrusion',id:'body',name:'本体',width:80,height:50,depth:30};
 const project={format:'forma-cad',version:1,features:[a,{...a,id:'lid',name:'蓋',z:30,depth:12}]};
 const field=k=>page.locator('#snap-lid-'+k);
 async function snapReady(){
  await page.waitForFunction(()=>!document.getElementById('snap-lid-apply').disabled||/必要|不足|不正|Cannot|undefined|失敗/.test(document.getElementById('snap-lid-error').textContent));
  assert.match(await field('info').textContent(),/干渉なし/);
 }
 const close=(v,x)=>assert.ok(Math.abs(v-x)<1e-6,v+' != '+x);
 await load(project);
 await page.locator('[data-task-mode=all]').click();
 await field('tool').click();
 await snapReady();
 assert.equal(await field('ridge').inputValue(),'0.4');
 assert.match(await field('ridgeWidth').getAttribute('placeholder'),/1.10/);
 assert.ok(!await field('leadIn').isChecked()&&!await field('playPads').isChecked());
 const verifyStl=(data,n)=>{
  assert.equal(data.length,84+50*data.readUInt32LE(80));
  const points=new Map(),edges=new Map(),groups=[];
  function get(i){return groups[i]===i?i:(groups[i]=get(groups[i]));}
  function index(at){
   const pt=[0,4,8].map(x=>data.readFloatLE(at+x));
   assert.ok(pt[2]>=-0.0001);
   const str=pt.join(',');
   if(!points.has(str)){points.set(str,groups.length);groups.push(groups.length);}
   return points.get(str);
  }
  for(let i=84;i<data.length;i+=50){
   const face=[12,24,36].map(j=>index(i+j));
   for(let j=0;j<3;j++){
    const a=face[j],b=face[(j+1)%3],name=[Math.min(a,b),Math.max(a,b)].join('/');
    edges.set(name,(edges.get(name)??0)+1);
    groups[get(a)]=get(b);
   }
  }
  assert.equal(new Set(groups.map((_,i)=>get(i))).size,n);
  assert.ok([...edges.values()].every(count=>count===2));
  console.log('watertight STL',n,'components',data.readUInt32LE(80),'triangles');
 };
 const center=async k=>field(k).evaluate(el=>el.scrollIntoView({block:'center'}));
 await field('lockRetention').check();
 close(+await field('targetRetention').inputValue(),.15);
 await field('roundRidge').check();await field('clearance').fill('0.30');
 await snapReady();close(+await field('ridge').inputValue(),.4889);
 assert.equal(await field('ridge').getAttribute('readonly'),'');
 await field('targetRetention').fill('0.18');await snapReady();
 assert.match(await page.locator('#snap-lid-form [data-ridge-fit]').textContent(),/0.18 mm/);
 await field('preset-name').fill('R + 0.18');await field('preset-save').click();
 assert.match(await field('preset-status').textContent(),/保存しました/);
 await field('lockRetention').uncheck();await field('ridge').fill('0.45');
 await field('preset-apply').click();await snapReady();
 assert.ok(await field('lockRetention').isChecked());close(+await field('targetRetention').inputValue(),.18);
 const compensated=.5198727049;
 close(+await field('ridge').inputValue(),.5199);
 await center('lockRetention');await page.screenshot({path:out+'/lock.png'});
 console.log('Retention linked to R and clearance, manual reset and preset recall OK');
 await field('rimDepth').fill('0.1');
 assert.ok(await field('saveRim').isDisabled());assert.ok(await field('apply').isEnabled());
 await field('rimDepth').fill('3');
 const rimPreview=async()=>{
  await field('rimPreview').click();
  await page.waitForFunction(()=>!document.getElementById('snap-lid-rimPreview').disabled);
  assert.match(await field('rimPreview').textContent(),/戻る/);
  assert.notEqual(await page.locator('#canvas-host').getAttribute('data-machining-preview-phase'),'draft');
  assert.ok(await field('apply').isDisabled());
 };
 await rimPreview();
 assert.match(await field('rimInfo').textContent(),/80.0 × 108.0 mm、高さ 7.00 mm/);
 await center('rimPreview');await page.screenshot({path:out+'/rim.png'});
 const saveRim=async n=>{
  const data=await download(()=>field('saveRim').click());verifyStl(data,n);
  let min=Infinity,max=-Infinity;
  for(let i=84;i<data.length;i+=50)for(const j of [20,32,44]){
   const z=data.readFloatLE(i+j);min=Math.min(min,z);max=Math.max(max,z);
  }
  close(min,0);close(max,7);
 };
 await saveRim(2);
 await field('rimPart').selectOption('lid');await rimPreview();
 assert.match(await field('rimInfo').textContent(),/80.0 × 50.0 mm/);
 await saveRim(1);
 await field('rimPreview').click();await snapReady();
 if(!remote){
  await field('rimPart').selectOption('body');await saveRim(1);
  await field('samplePreview').click();
  await page.waitForFunction(()=>!document.getElementById('snap-lid-samplePreview').disabled);
  assert.match(await field('samplePreview').textContent(),/戻る/);
  await rimPreview();await field('rimPreview').click();await snapReady();
 }
 console.log('Preview, paired and single rim print geometry OK');
 await field('apply').click();await field('dialog').waitFor({state:'hidden'});
 const saved=await save(),feature=saved.features.at(-1);
 close(feature.spec.targetRetention,.18);close(feature.spec.ridge,compensated);
 assert.equal(feature.spec.rimDepth,undefined);
 await load(saved);await page.locator('[data-history-feature="'+feature.id+'"] .row-label').click();await snapReady();
 assert.ok(await field('lockRetention').isChecked());close(+await field('targetRetention').inputValue(),.18);
 await field('replaceOnly').check();await snapReady();
 assert.ok(await field('lockRetention').isDisabled());
 await field('clearance').fill('0.32');await snapReady();
 close(+await field('ridge').inputValue(),compensated);
 await field('apply').click();await field('dialog').waitFor({state:'hidden'});
 const after=(await save()).features.at(-1);
 assert.equal(after.spec.targetRetention,undefined);close(after.spec.ridge,compensated);
 assert.ok(feature.outputs[0].brep===after.outputs[0].brep,'body changed');
 console.log('Saved lock, lid-only change and fixed body OK');
 const box={...a,id:'base',width:36,height:26,depth:16,x:0,z:0};
 const lid={...box,id:'lid',name:'ふた',depth:7,z:16};
 await load({format:'forma-cad',version:1,features:[box,lid]});
 await page.locator('[data-task-mode=assembly]').click();
 await page.locator('[data-task-command=offsetHinge-tool]').click();
 await ready();await key('cover').check();await ready();
 const option=k=>dialog.locator('#hinge-cover-'+k);
 await option('lockRetention').check();await option('roundRidge').check();
 await ready();
 assert.ok(+await key('coverRidge').inputValue()>.4);
 await closeBy('apply');
 const hinged=(await save()).features.at(-1);
 close(hinged.spec.coverTargetRetention,.15);assert.ok(hinged.spec.coverRidge>.4);
 assert.deepEqual(errors,[]);
 console.log('Hinge lock and save OK',url);
}catch(e){
 console.error('Fit test',await page.locator('#snap-lid-printStatus').allTextContents(),'Page errors',errors,await page.locator('#snap-lid-error').allTextContents(),await dialog.locator('[data-role=error]').allTextContents());
 await page.screenshot({path:out+'/failure.png'});throw e;
}finally{await browser.close();if(!remote)await new Promise(ok=>server.close(ok));}
