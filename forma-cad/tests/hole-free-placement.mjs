import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import * as THREE from 'three';
import {defaults} from '../src/geometry.js';
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
 const page=await browser.newPage({viewport:{width:1500,height:1100},acceptDownloads:true}),errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(15000);page.on('dialog',d=>{console.log('dialog',d.message());d.accept('hole-free-placement-test');});
 await page.goto(process.env.FORMA_TEST_URL||'http://127.0.0.1:5188');
 await page.locator('#forma-manual-style').waitFor({state:'attached',timeout:70000});
 const features=[{...defaults,id:'box',name:'box',width:50,height:50,depth:20},...[[[-15,7],[-1,7]],[[-8,1],[-8,15]]].map((points,i)=>({...defaults,id:'line'+i,name:'line'+i,kind:'sketch',profile:'polyline',points,closed:false,z:20}))];
 await page.locator('#file').setInputFiles({name:'box.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({format:'forma-cad',version:1,features}))});
 await page.locator('#project-preview-open').click();
 await page.locator('#project-load-preview').waitFor({state:'hidden'});
 await page.locator('[data-view=top]').dispatchEvent('keydown',{key:'Enter'});
 await page.locator('#fit').click();await page.waitForTimeout(400);
 const q=selector=>page.locator(selector);
 async function screen(point){
 const host=q('#canvas-host'),canvas=q('#canvas-host canvas').first();
 const r=await canvas.boundingBox(),pose=JSON.parse(await host.getAttribute('data-camera-state'));
 const clip=JSON.parse(await host.getAttribute('data-camera-clip')),halfWidth=100*r.width/r.height;
 const c=new THREE.OrthographicCamera(-halfWidth,halfWidth,100,-100,...clip);
 c.position.fromArray(pose);c.quaternion.fromArray(pose,3);c.zoom=pose[7];
 c.updateProjectionMatrix();c.updateMatrixWorld(true);
 const p=new THREE.Vector3(...point).project(c);
 return [r.x+(p.x+1)*r.width/2,r.y+(1-p.y)*r.height/2];
}
 await page.locator('#cut-tool').click();
 async function point(x,y,kind){await page.mouse.click(...await screen([x,y,20]));assert.equal(await page.locator('#canvas-host').getAttribute('data-snap-kind'),kind);return (await page.locator('#hole-position').textContent()).match(/-?\d+(?:\.\d+)?/g).map(Number);}
 let v=await point(7,13,'free');assert.ok(Math.abs(v[0]-7)<.02&&Math.abs(v[1]-13)<.02);
 v=await point(10+.2,10+.2,'grid');assert.deepEqual(v,[10,10,20]);
 v=await point(-8+.2,7+.2,'intersection');assert.deepEqual(v,[-8,7,20]);
 await page.locator('#snap-enabled').uncheck();v=await point(10+.2,10+.2,'free');assert.ok(Math.abs(v[0]-10.2)<.02);
 await point(7,13,'free');await page.locator('#hole-diameter').fill('2');await page.locator('#hole-depth').fill('5');await page.locator('#hole-apply').click();
 await q('#hole-panel').waitFor({state:'hidden'});
 const download=page.waitForEvent('download');await page.locator('#save').click();const data=JSON.parse(await fs.readFile(await(await download).path(),'utf8')),hole=data.features.at(-1);
 assert.equal(hole.hole,true);assert.ok(Math.abs(hole.x-7)<.02&&Math.abs(hole.y-13)<.02);assert.deepEqual(errors,[]);
 console.log('PASS free hole placement, nearby grid/intersection snap, snap toggle and saved hole center');
}finally{await browser.close();}
