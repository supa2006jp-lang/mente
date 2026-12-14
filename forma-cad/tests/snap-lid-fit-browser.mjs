import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import {chromium} from 'playwright';
import {decodeProjectDocument} from '../src/project-codec.js';
import {defaults} from '../src/geometry.js';

const root=path.resolve('dist'),remote=process.argv[2],out='.sites-runtime/lid-1235/browser'+(remote?'-pages':'');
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
page.setDefaultTimeout(100000);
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
 console.log('Initial preview OK');
 await field('angles').check();await field('closeAngle').fill('28');
 await field('openAngle').fill('58');
 assert.ok(await field('ridgeWidth').isDisabled());
 await field('ridgeLayout').selectOption('corners');
 await field('ridgeReach').fill('7');
 await field('leadIn').check();await field('playPads').check();
 await snapReady();
 await field('section').click();
 await center('ridgeLayout');await page.screenshot({path:out+'/angles.png'});
 const panel=field('section-panel');await panel.screenshot({path:out+'/section.png'});
 assert.match(await panel.textContent(),/28°/);
 await panel.locator('.snap-section-close').click();
 await field('preset-name').fill('test');await field('preset-save').click();
 await field('angles').uncheck();await field('ridgeLayout').selectOption('all');
 await field('preset-apply').click();await snapReady();
 assert.equal(await field('closeAngle').inputValue(),'28');
 assert.equal(await field('ridgeLayout').inputValue(),'corners');
 console.log('Angles, corners, presets OK');
 await field('ridgeLayout').selectOption('opposite');
 await field('ridgeDirection').fill('90');
 await field('pose').selectOption('assembled');
 await snapReady();
 await field('sampleStep').fill('0.2');assert.ok(await field('saveSamples').isDisabled());
 await field('sampleStep').fill('0.05');assert.ok(await field('saveSamples').isEnabled());
 await field('samplePreview').click();
 await page.waitForFunction(()=>document.getElementById('snap-lid-samplePreview').textContent.includes('戻る')||!document.getElementById('snap-lid-samplePreview').disabled);
 assert.match(await field('samplePreview').textContent(),/戻る/);
 await center('sampleTable');
 await page.screenshot({path:out+'/samples.png'});
 console.log('Test pieces visible');
 async function stl(button,name,n){
  const file=await Promise.race([download(()=>field(button).click()),page.waitForFunction(()=>document.getElementById('snap-lid-printStatus').style.color==='rgb(255, 178, 149)').then(async()=>{throw Error(await field('printStatus').textContent());})]);
  verifyStl(file,n);
  await page.waitForFunction(()=>!document.getElementById('snap-lid-saveLid').disabled);
 }
 await stl('saveSamples','samples',6);
 await field('samplePreview').click();await snapReady();
 await field('apply').click();await field('dialog').waitFor({state:'hidden'});
 const saved=await save(),feature=saved.features.at(-1);
 assert.equal(feature.spec.ridgeLayout,'opposite');assert.equal(feature.spec.ridgeDirection,90);
 assert.equal(feature.analysis.entry.layout.stations.length,2);
 assert.equal(feature.spec.closeAngle,28);
 await load(saved);await page.locator('[data-history-feature="'+feature.id+'"] .row-label').click();await snapReady();
 await field('replaceOnly').check();await snapReady();
 assert.ok(await field('bodyWall').isDisabled());assert.ok(await field('ridge').isDisabled());
 await field('clearance').fill('0.22');
 await field('grooveDepth').fill('0.46');
 await snapReady();assert.equal(await field('lidWall').inputValue(),'2.43');
 await field('dialog').evaluate(el=>el.scrollTop=0);await page.screenshot({path:out+'/fixed.png'});
 await stl('saveLid','lid',1);
 await field('apply').click();await field('dialog').waitFor({state:'hidden'});
 const after=await save(),now=after.features.at(-1);
 assert.ok(feature.outputs[0].brep);assert.ok(feature.outputs[0].brep===now.outputs[0].brep,'original body preserved');
 assert.ok(feature.outputs[1].brep!==now.outputs[1].brep,'lid updated');
 assert.equal(now.spec.grooveDepth,.46);close(now.spec.lidWall,2.43);
 assert.equal(now.spec.ridgeDirection,90);assert.equal(now.spec.ridgeLayout,'opposite');
 assert.equal(now.spec.closeAngle,28);assert.equal(now.spec.openAngle,58);
 await load(after);await page.locator('[data-history-feature="'+feature.id+'"] .row-label').click();await snapReady();
 assert.equal(await field('lidWall').inputValue(),'2.43');
 assert.equal(await field('clearance').inputValue(),'0.22');
 await field('ridgeLayout').selectOption('face');await field('ridgeDirection').fill('180');await snapReady();
 await field('cancel').click();
 assert.deepEqual(errors,[]);
 console.log('Saved, reloaded and updated the lid only; original body unchanged',url);
}catch(e){
 console.error('Fit test',await page.locator('#snap-lid-printStatus').allTextContents(),'Page errors',errors,await page.locator('#snap-lid-error').allTextContents(),await dialog.locator('[data-role=error]').allTextContents());
 await page.screenshot({path:out+'/failure.png'});throw e;
}finally{await browser.close();if(!remote)await new Promise(ok=>server.close(ok));}
