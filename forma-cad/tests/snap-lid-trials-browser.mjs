import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import {chromium} from 'playwright';
import {decodeProjectDocument} from '../src/project-codec.js';
import {defaults} from '../src/geometry.js';

const root=path.resolve('dist'),remote=process.argv[2],out='.sites-runtime/lid-128/browser'+(remote?'-pages':'');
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
 const pair=n=>page.locator('[data-sample-holes="'+n+'"]');
 const tipInfo=page.locator('#snap-lid-form [data-radius-info]');
 const extra=field('roundingExtra'),color=field('ridgeColor');
 assert.ok(await color.isChecked());
 await color.uncheck();assert.ok(await field('apply').isEnabled());
 await color.check();assert.ok(await field('apply').isEnabled());
 await field('roundRidge').check();
 close(+await extra.inputValue(),.30);
 close(+await field('ridge').inputValue(),.7);
 assert.match(await tipInfo.textContent(),/0\.30 mm.*丸め後の高さ 0\.66 mm/);
 assert.match(await field('ridgeWidth').getAttribute('placeholder'),/1\.70/);
 await field('ridgeRadius').fill('0.20');
 close(+await field('ridge').inputValue(),.7);
 for(const [value,expected] of [['0.10',.5],['0',.4],['0.22',.62],['0.30',.7]]){
  await extra.fill(value);close(+await field('ridge').inputValue(),expected);
 }
 await extra.fill('-0.1');assert.ok(await field('apply').isDisabled());
 await extra.fill('0.30');
 await field('roundRidge').uncheck();
 close(+await field('ridge').inputValue(),.4);
 await field('ridge').fill('0.7');
 await field('roundRidge').check();
 close(+await field('ridge').inputValue(),1);
 await field('roundRidge').uncheck();
 close(+await field('ridge').inputValue(),.7);
 await field('ridge').fill('0.4');
 await field('roundRidge').check();
 await field('ridgeRadius').fill('0.15');
 await field('angles').check();
 await field('section').click();await snapReady();
 const panel=field('section-panel');await panel.waitFor({state:'visible'});
 await center('roundRidge');await panel.screenshot({path:out+'/section.png'});
 assert.match(await panel.textContent(),/R0.15/);await panel.locator('.snap-section-close').click();
 if(!remote){
  await extra.fill('0.25');
  await field('preset-name').fill('R15');await field('preset-save').click();
  assert.match(await field('preset-status').textContent(),/保存しました/);
  await extra.fill('0.30');
  await field('ridgeRadius').fill('1.4');
  await page.waitForFunction(()=>document.getElementById('snap-lid-error').textContent.includes('山先'));
  assert.ok(await field('apply').isDisabled());
  await field('preset-apply').click();await snapReady();
  assert.equal(await field('ridgeRadius').inputValue(),'0.15');
  close(+await extra.inputValue(),.25);
  close(+await field('ridge').inputValue(),.65);
  await field('roundRidge').uncheck();
  close(+await field('ridge').inputValue(),.4);
  await field('roundRidge').check();close(+await field('ridge').inputValue(),.65);
  await extra.fill('0.30');await snapReady();
 }
 console.log('R section and fit OK');
 await field('sampleStep').fill('0.04');
 await field('samplePreview').click();
 await page.waitForFunction(()=>document.getElementById('snap-lid-samplePreview').textContent.includes('戻る')||!document.getElementById('snap-lid-samplePreview').disabled);
 assert.match(await field('samplePreview').textContent(),/戻る/);
 await center('sampleTable');await page.screenshot({path:out+'/test.png'});
 const parts=await download(()=>field('saveSamples').click());
 verifyStl(parts,6);
 await pair(1).click();await snapReady();
 assert.equal(await field('clearance').inputValue(),'0.29');assert.equal(await field('lidWall').inputValue(),'2.36');
 assert.match(await pair(3).textContent(),/0.21/);
 await pair(3).click();await snapReady();assert.equal(await field('clearance').inputValue(),'0.21');
 await center('sampleTable');await page.screenshot({path:out+'/chosen.png'});
 await field('apply').click();await field('dialog').waitFor({state:'hidden'});
 const saved=await save(),feature=saved.features.at(-1);
 assert.equal(feature.spec.ridgeRadius,.15);assert.deepEqual(feature.spec.testedPair,{holes:3,step:.04});
 close(feature.spec.lidWall,2.44);close(feature.spec.grooveDepth,.7);
 close(feature.spec.ridge,.7);close(feature.spec.ridgeBeforeRounding,.4);
 close(feature.spec.roundingExtra,.3);assert.equal(feature.spec.ridgeColor,undefined);
 close(feature.analysis.ridgeFit.height,.6513713514);
 await load(saved);await page.locator('[data-history-feature="'+feature.id+'"] .row-label').click();await snapReady();
 close(+await field('ridge').inputValue(),.7);
 assert.equal(await pair(3).getAttribute('aria-pressed'),'true');
 await field('replaceOnly').check();await snapReady();
 assert.ok(await field('roundRidge').isDisabled());
 assert.ok(await extra.isDisabled());
 close(+await field('ridge').inputValue(),.7);
 await pair(2).click();await snapReady();assert.equal(await field('clearance').inputValue(),'0.25');
 const lidStl=await download(()=>field('saveLid').click());verifyStl(lidStl,1);
 await field('apply').click();await field('dialog').waitFor({state:'hidden'});
 const after=(await save()).features.at(-1);
 assert.ok(feature.outputs[0].brep===after.outputs[0].brep,'body changed');
 assert.ok(feature.outputs[1].brep!==after.outputs[1].brep);
 assert.equal(after.spec.testedPair.holes,2);close(after.spec.lidWall,2.4);
 console.log('All 3 choices, reference retained, lid-only BREP and STL OK');
 const box={...a,id:'base',width:36,height:26,depth:16,x:0,z:0};
 const lid={...box,id:'lid',name:'ふた',depth:7,z:16};
 await load({format:'forma-cad',version:1,features:[box,lid]});
 await page.locator('[data-task-mode=assembly]').click();
 await page.locator('[data-task-command=offsetHinge-tool]').click();
 await ready();await key('cover').check();await ready();
 const option=k=>dialog.locator('#hinge-cover-'+k);
 await option('roundRidge').check();
 close(+await key('coverRidge').inputValue(),.7);
 assert.match(await dialog.locator('[data-radius-info]').textContent(),/0\.30 mm.*丸め後の高さ 0\.66 mm/);
 const full=(await ready()).cover;
 close(full.ridge,.7);close(full.ridgeFit.height,.6556819217);
 assert.equal(full.entry.layout.mode,'all');
 await option('ridgeColor').uncheck();assert.ok(await action('apply').isEnabled());
 await option('ridgeColor').check();assert.ok(await action('apply').isEnabled());
 await option('roundingExtra').fill('0.23');
 close(+await key('coverRidge').inputValue(),.63);
 await option('roundRidge').uncheck();
 close(+await key('coverRidge').inputValue(),.4);
 // Isolate the mouth bevel by keeping the bead on the front face.
 await option('ridgeLayout').selectOption('face');
 await option('roundRidge').check();await key('coverAutoFit').check();const h=await ready();
 assert.ok(h.coverAutoFit);assert.equal(h.swing.rigid.length,0);assert.ok(h.swing.relief.bevel);
 assert.ok(h.swing.flex.length);assert.equal(h.cover.ridgeRadius,.15);
 assert.match(await dialog.locator('[data-role=cover-repair-result]').textContent(),/再検査/);
 await key('coverAutoFit').evaluate(el=>el.scrollIntoView({block:'center'}));
 await page.screenshot({path:out+'/hinge.png'});
 await closeBy('apply');
 const hinged=(await save()).features.at(-1);assert.equal(hinged.spec.coverAutoFit,true);
 assert.equal(hinged.spec.coverRidgeRadius,.15);
 close(hinged.spec.coverRidge,.63);close(hinged.spec.coverRidgeBeforeRounding,.4);
 close(hinged.spec.coverRoundingExtra,.23);assert.equal(hinged.spec.coverRidgeColor,undefined);
 await page.locator('[data-history-feature="'+hinged.id+'"] .row-label').click();
 close(+await option('roundingExtra').inputValue(),.23);
 close(+await key('coverRidge').inputValue(),.63);
 await option('roundRidge').uncheck();
 close(+await key('coverRidge').inputValue(),.4);
 await closeBy('cancel');
 assert.deepEqual(errors,[]);
 console.log('Hinge fixed after search with preserved catch',url);
}catch(e){
 console.error('Fit test',await page.locator('#snap-lid-printStatus').allTextContents(),'Page errors',errors,await page.locator('#snap-lid-error').allTextContents(),await dialog.locator('[data-role=error]').allTextContents());
 await page.screenshot({path:out+'/failure.png'});throw e;
}finally{await browser.close();if(!remote)await new Promise(ok=>server.close(ok));}
