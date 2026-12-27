// Exercise a release build with an isolated browser profile. No user data.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {defaults} from '../src/geometry.js';

const dir=path.resolve(process.env.TEST_BUILD||'dist'),remote=process.env.FORMA_TEST_URL;
const output=process.env.FORMA_SPEED_OUTPUT;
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
page.setDefaultTimeout(30000);
const errors=[],q=s=>page.locator(s);
page.on('pageerror',err=>errors.push(err.message));
page.on('dialog',d=>d.accept(d.defaultValue()));
const features=Array.from({length:100},(_,i)=>({...defaults,kind:'extrusion',
 id:'id'+i,name:'ブロック '+i,width:9,height:9,x:(i%10-4.5)*11,y:(Math.floor(i/10)-4.5)*11,depth:i%5+3}));
const host=q('#canvas-host'),canvas=q('#canvas-host canvas').first(),panel=q('#workspace-speed');
const waitPaint=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
const click=selector=>q(selector).evaluate(el=>el.click());
const openSpeed=async()=>{await click('#workspace-speed-open');await q('#workspace-speed[open]').waitFor();};
const close=async node=>{await page.keyboard.press('Escape');await node.waitFor({state:'hidden'});};
const labels=()=>q('#join-body-names > span').evaluateAll(nodes=>nodes.map(n=>[n.textContent,n.hidden,n.style.left,n.style.top]));
async function drag(x,y,dx,dy,rotate=false){
 await page.mouse.move(x,y);if(rotate)await page.keyboard.down('Shift');
 await page.mouse.down();await page.mouse.move(x+dx,y+dy,{steps:18});await page.mouse.up();
 if(rotate)await page.keyboard.up('Shift');
 await waitPaint();
}
async function zoom(x,y,n=12){
 await page.mouse.move(x,y);
 for(let i=0;i<n;i++){await page.mouse.wheel(0,i%2?40:-45);await waitPaint();}
}
try{
 await page.goto(remote||'http://127.0.0.1:'+server.address().port+'/');
 await page.waitForFunction(()=>document.querySelector('#file')?.onchange&&document.getElementById('workspace-speed-open'));
 const release=await q('script[src*="app.js"]').first().getAttribute('src');
 if(process.env.VERSION)assert.ok(release.endsWith('?v='+process.env.VERSION));
 await q('#file').setInputFiles({name:'motion.forma.json',mimeType:'application/json',
  buffer:Buffer.from(JSON.stringify({format:'forma-cad',version:1,features}))});
 await q('#project-preview-open').click();
 await page.waitForFunction(()=>document.getElementById('body-count').textContent==='100'&&!document.getElementById('canvas-host').dataset.projectDetail);
 await click('#fit');await waitPaint();
 const client=await page.context().newCDPSession(page);
 await client.send('Performance.enable');
 const layouts=async()=>(await client.send('Performance.getMetrics')).metrics.find(m=>m.name==='LayoutCount').value;
 await page.evaluate(()=>{document.getElementById('cad-command').value='mirror';document.getElementById('advanced-tools').click();});
 await q('#tools-dialog[open]').waitFor();
 await page.waitForFunction(()=>document.querySelectorAll('#join-body-names > span').length===100);
 const before=await labels();
 const rect=await canvas.boundingBox(),x=rect.x+rect.width*.24,y=rect.y+rect.height*.47;
 await page.waitForTimeout(450);
 await page.evaluate(()=>{
  window.hiddenWrites=0;
  const obs=new MutationObserver(records=>window.hiddenWrites+=records.length);
  for(const id of ['thin-fields','viewport-cut-options','cut-options','coil-fillet-handle','sketch-dimensions']){
   obs.observe(document.getElementById(id),{attributes:true,childList:true,subtree:true});
  }
  window.endProbe=()=>{obs.disconnect();return window.hiddenWrites;};
 });
 const initial=await layouts();
 await zoom(x,y);
 const layoutCount=(await layouts())-initial;
 const writes=await page.evaluate(()=>window.endProbe());
 const after=await labels();
 assert.deepEqual(after.map(r=>r.slice(0,2)),before.map(r=>r.slice(0,2)));
 assert.ok(after.every(row=>row.slice(2).every(v=>Number.isFinite(parseFloat(v)))));
 assert.notEqual(before[0][2],after[0][2]);
 // Measure work, not a hardware-dependent FPS target. One layout per
 // label per wheel event would exceed 1,200 in this fixture.
 assert.ok(layoutCount<400,'too many layouts during zoom: '+layoutCount);
 assert.ok(writes<36,'inactive controls changed during camera motion: '+writes);
 console.log('zoom',{layoutCount,writes,labels:after.length});
 await q('#cad-command').selectOption('split');
 await q('#cad-target').selectOption('id44');
 await q('#cad-plane').selectOption('XY');
 const handle=q('#split-offset-handle');
 await handle.waitFor({state:'visible'});
 await waitPaint();
 const from=await handle.boundingBox(),start=await q('#cad-offset').inputValue();
 await drag(from.x+from.width/2,from.y+from.height/2,0,-65);
 assert.notEqual(await q('#cad-offset').inputValue(),start);
 await close(q('#tools-dialog'));
 await q('#join-body-names').waitFor({state:'hidden'});
 await handle.waitFor({state:'hidden'});
 const pose=await host.getAttribute('data-camera-state');
 await drag(x,y,85,37,true);
 assert.notEqual(await host.getAttribute('data-camera-state'),pose);
 await openSpeed();
 const counts=await panel.locator('[data-operation]').evaluateAll(nodes=>Object.fromEntries(nodes.map(n=>[n.dataset.operation,Number(n.cells[1].textContent)])));
 for(const kind of ['zoom','rotate','drag'])assert.ok(counts[kind+'-2']>=1,JSON.stringify(counts));
 assert.equal(counts['canvas-2'],undefined,'an orbit is not a canvas click');
 assert.ok(counts['zoom-2']>=10);
 await panel.locator('[data-baseline]').click();
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('forma.interaction.medians.v1')));
 assert.ok(saved.values['zoom-2']>0);assert.ok(!JSON.stringify(saved).includes('motion.forma'));
 if(output){await fs.mkdir(output,{recursive:true});await panel.screenshot({path:path.join(output,'interactions.png')});}
 await panel.locator('[data-forget]').click();
 await panel.locator('[data-record]').uncheck();await panel.locator('[data-clear]').click();await close(panel);
 await zoom(x,y,3);await openSpeed();
 assert.equal(await panel.locator('[data-operation]').count(),0);
 await panel.locator('[data-record]').check();await close(panel);
 await zoom(x,y,2);await openSpeed();
 assert.equal(await panel.locator('[data-operation="zoom-2"] td').nth(1).textContent(),'2');
 assert.deepEqual(errors,[]);console.log('PASS',release,counts);
}finally{await browser.close();server.close();}
