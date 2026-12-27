// Exercise a release build with an isolated browser profile. No user data.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {defaults} from '../src/geometry.js';
import {decodeProjectDocument} from '../src/project-codec.js';

const dir=path.resolve(process.env.TEST_BUILD||'dist'),remote=process.env.FORMA_TEST_URL;
const server=http.createServer(async(req,res)=>{
 try{
  const pathname=new URL(req.url,'http://localhost').pathname;
  const file=path.resolve(dir,'.'+(pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(dir+path.sep))throw Error();
  const bytes=await fs.readFile(file);
  res.writeHead(200,{'Content-Type':{'.js':'text/javascript','.html':'text/html','.wasm':'application/wasm','.css':'text/css'}[path.extname(file)]||'application/octet-stream'});
  res.end(bytes);
 }catch{res.writeHead(404).end();}
});
if(!remote)await new Promise(done=>server.listen(0,'127.0.0.1',done));
const browser=await chromium.launch({channel:process.env.FORMA_BROWSER||'chrome',headless:true});
const page=await browser.newPage({viewport:{width:1440,height:920},acceptDownloads:true});
page.setDefaultTimeout(remote?.startsWith("https:")?45000:12000);
const errors=[],requests=[],q=s=>page.locator(s);
page.on('pageerror',err=>errors.push(err.message));
page.on('request',r=>requests.push(new URL(r.url()).pathname));
page.on('dialog',d=>d.accept(d.defaultValue()));
// Count model snapshots without intercepting or changing any pixel data.
await page.addInitScript(()=>{
 Object.defineProperty(window,'showSaveFilePicker',{value:undefined,configurable:true});
 window.thumbnails=0;
 const original=HTMLCanvasElement.prototype.toDataURL;
 HTMLCanvasElement.prototype.toDataURL=function(...args){
  if(this.width===640&&this.height===480&&args[0]==='image/jpeg')window.thumbnails++;
  return original.apply(this,args);
 };
});
const fixture=n=>Array.from({length:10},(_,k)=>({kind:'cadop',name:'group '+k,id:'group'+k,spec:{type:'importSTL'},remove:[],outputs:Array.from({length:n/10},(_,j)=>{
 const i=k*n/10+j,columns=Math.ceil(Math.sqrt(n)),x=11*(i%columns),y=11*Math.floor(i/columns),z=3+i%5;
 return {id:'id'+i,vertices:[x,y,0,x+9,y,0,x+9,y+9,0,x,y+9,0,x,y,z,x+9,y,z,x+9,y+9,z,x,y+9,z],triangles:[0,2,1,0,3,2,4,5,6,4,6,7,0,1,5,0,5,4,1,2,6,1,6,5,2,3,7,2,7,6,3,0,4,3,4,7]};
})}));
const row=i=>'#bodies [data-body-id="id'+i+'"]';
const click=s=>q(s).evaluate(el=>el.click());
const frames=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
const host=q('#canvas-host');
const options=()=>page.evaluate(()=>Object.fromEntries(['section-target','history-body','target','viewport-target']
 .map(id=>[id,document.getElementById(id).options.length])));
async function open(name,features,n){
 await q('#file').setInputFiles({name,mimeType:'application/json',buffer:Buffer.from(JSON.stringify({format:'forma-cad',version:1,features}))});
 await q('#project-preview-open').waitFor({state:'visible'});
 await click('#project-preview-open');
 await page.waitForFunction(({name,n})=>document.getElementById('project-file-name').textContent===name&&
  Number(document.getElementById('body-count').textContent.replace(',',''))===n&&!document.getElementById('canvas-host').dataset.projectDetail,{name,n});
 await frames();
}
async function save(){
 const result=page.waitForEvent('download');await q('#save').click();
 const file=await result;
 try{
  const {document:doc}=await decodeProjectDocument(await fs.readFile(await file.path(),'utf8'));
  assert.ok(doc.preview?.dataUrl?.startsWith('data:image/jpeg'));
  return doc;
 }finally{await file.delete();}
}
async function reveal(i){
 // The row stays mounted while its label switches between text and a button.
 await q(row(i)).scrollIntoViewIfNeeded();
 await q(row(i)+' .eye').waitFor({state:'visible'});
 await frames();
}
try{
 await page.goto(remote||'http://127.0.0.1:'+server.address().port+'/');
 await page.waitForFunction(()=>document.getElementById('file')?.onchange&&document.getElementById('history-organizer-open'));
 const release=await q('script[src*="app.js"]').first().getAttribute('src');
 if(process.env.VERSION)assert.ok(release.endsWith('?v='+process.env.VERSION));
 await open('blocks.forma.json',fixture(1000),1000);
 const reuse=Number(await host.getAttribute('data-detail-reuse'));
 assert.equal(reuse,995);
 assert.ok(!requests.some(p=>p.includes('kernel-worker')),'no BREP worker for a mesh-only document');
 assert.equal(await q('#bodies [data-body-id] .row-label').count(),1000);
 const initial=await options();
 assert.ok(Object.values(initial).every(n=>n<=1),JSON.stringify(initial));
 const count=()=>q('#bodies button').count(),buttons=await count();
 assert.ok(buttons>0&&buttons<400);
 await page.evaluate(()=>{
  window.unrelated=0;
  const observer=new MutationObserver(records=>{window.unrelated+=records.length;});
  for(const s of ['#section-target','#history-body','#target','#viewport-target','#bodies [data-body-id="id1"]']){
   observer.observe(document.querySelector(s),{childList:true,attributes:true,subtree:true});
  }
  window.stopObserver=()=>observer.disconnect();
 });
 for(let i=0;i<8;i++){
  await click(row(0)+' .eye');
  assert.equal(await q(row(0)+' .eye').getAttribute('aria-pressed'),String(i%2===1));
 }
 assert.equal(await page.evaluate(()=>{stopObserver();return unrelated;}),0);
 assert.deepEqual(await options(),initial);
 await reveal(999);
 const last=row(999),lock=last+' .part-tree-control';
 assert.equal(await q(lock).count(),2);
 await q(lock).first().click();
 await page.waitForFunction(s=>document.querySelector(s)?.getAttribute('aria-pressed')==='true',lock);
 await q(lock).first().click();
 await page.waitForFunction(s=>document.querySelector(s)?.getAttribute('aria-pressed')==='false',lock);
 await q(last+' .body-rename-button').click();
 await q('#body-rename-name').fill('末尾の部品');
 await q('#body-rename-dialog button[type=submit]').click();
 await page.waitForFunction(s=>document.querySelector(s+' .row-label')?.textContent==='末尾の部品',last);
 await reveal(0);await reveal(999);await reveal(0);
 assert.ok(await count()<400);
 assert.equal(await q(last+' .row-label').textContent(),'末尾の部品');
 await q(last+' .row-label').focus();
 await page.waitForFunction(s=>document.activeElement===document.querySelector(s+' button.row-label'),last);
 await reveal(0);
 await click('#history-organizer-open');
 assert.equal((await options())['history-body'],1001);
 await q('#history-body').selectOption('id999');
 await click('#history-organizer-close');
 await page.waitForFunction(()=>document.querySelector('#history-body').options.length<=2);
 await click(row(0)+' .eye');
 assert.equal(await q('#features [data-history-feature]').count(),1);
 await click('#history-organizer-open');
 assert.equal(await q('#history-body').inputValue(),'id999');
 await click('#history-clear-filters');await click('#history-organizer-close');
 await click('#section-toggle');
 assert.equal((await options())['section-target'],999);
 assert.equal(await q('#section-target [value=id0]').count(),0);
 await click('#section-close');
 await click(row(0)+' .eye');
 await click('#section-toggle');
 assert.equal((await options())['section-target'],1000);
 await click('#section-close');
 console.log('large document',JSON.stringify({buttons,reuse,initial}));
 const parts=Array.from({length:100},(_,i)=>({...defaults,kind:'extrusion',
  id:'id'+i,name:'部品 '+i,width:9,height:9,x:(i%10-4.5)*11,y:(Math.floor(i/10)-4.5)*11,depth:i%5+3}));
 await open('parts.forma.json',parts,100);
 await page.waitForFunction(()=>Number(document.querySelector('#canvas-host').dataset.groupedBodies)>=90);
 const history='#features [data-history-feature="id95"]';
 await click(history+' .row-label');
 await q('#depth').fill('11');await q('#depth').blur();
 await page.waitForFunction(()=>!document.getElementById('apply').disabled&&document.getElementById('depth').value==='11');
 assert.equal((await options()).target,97);
 await click('#apply');
 await page.waitForFunction(s=>document.querySelector(s+' small')?.textContent.endsWith('11 mm'),history);
 await page.waitForFunction(()=>Number(document.querySelector('#canvas-host').dataset.preservedGroups)>=4);
 const preserved=Number(await host.getAttribute('data-preserved-groups'));
 const closed=await options();
 assert.ok(Object.values(closed).every(n=>n<=1),JSON.stringify(closed));
 await page.keyboard.press('Escape');await frames();
 const start=await page.evaluate(()=>thumbnails);
 const a=await save(),b=await save();
 assert.equal(a.features[95].depth,11);
 assert.equal(b.features[95].depth,11);
 assert.equal(a.preview.dataUrl,b.preview.dataUrl);
 assert.equal(await page.evaluate(()=>thumbnails),start+1);
 await reveal(0);
 await q(row(0)+' .body-color-button').click();
 await q('#body-color-dialog input[type=color]').fill('#ee2211');
 await q('#body-color-dialog [type=submit]').click();
 await page.waitForFunction(s=>document.querySelector(s+' .body-color-button')?.style.getPropertyValue('--body-color')?.toLowerCase()==='#ee2211',row(0));
 const c=await save();
 assert.equal(await page.evaluate(()=>thumbnails),start+2);
 assert.notEqual(c.preview.dataUrl,a.preview.dataUrl);
 assert.deepEqual(errors,[]);
 console.log('PASS',JSON.stringify({release,buttons,reuse,preserved,closed,thumbnails:await page.evaluate(()=>thumbnails)}));
}catch(error){
 console.error(errors,await page.evaluate(()=>({host:{...document.querySelector('#canvas-host')?.dataset},toast:document.querySelector('#toast')?.textContent,dialogs:[...document.querySelectorAll('dialog[open]')].map(d=>d.id)})));
 throw error;
}finally{await browser.close();server.close();}
