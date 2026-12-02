import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {OrthographicCamera,Vector3} from 'three';
import {chromium} from 'playwright';
import {defaults} from '../src/geometry.js';
import {pipeWorldPoints} from '../src/pipe-path.js';
import {setDrawingControl} from './sketch-drawing-control.mjs';

const browser=await chromium.launch({channel:'msedge',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:1800,height:1250},acceptDownloads:true}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept(d.defaultValue()));
 await page.addInitScript(()=>Object.defineProperty(window,'showSaveFilePicker',{value:undefined,configurable:true}));
 await page.goto(process.env.FORMA_TEST_URL||'http://127.0.0.1:5227/');
 const el=id=>page.locator('#'+id),host=el('canvas-host'),canvas=host.locator('canvas'),panel=el('sketch-move-panel');
 page.setDefaultTimeout(12000);
 await page.waitForFunction(()=>document.getElementById('file')?.onchange&&document.getElementById('canvas-host').dataset.cameraState);
 const frame=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 async function save(){const done=page.waitForEvent('download');await el('save').click();return JSON.parse(await fs.readFile(await(await done).path(),'utf8'));}
 async function load(doc){
  await el('file').setInputFiles({name:'take.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(doc))});
  await el('project-preview-open').click();await page.waitForFunction(()=>!document.getElementById('project-load-preview').open);await frame();
 }
 async function screen(point){
  const box=await canvas.boundingBox(),state=JSON.parse(await host.getAttribute('data-camera-state')),clip=JSON.parse(await host.getAttribute('data-camera-clip'));
  const camera=new OrthographicCamera(-100*box.width/box.height,100*box.width/box.height,100,-100,...clip);
  camera.position.fromArray(state);camera.quaternion.fromArray(state,3);camera.zoom=state[7];camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  const projected=new Vector3(...point).project(camera);return [box.x+(projected.x+1)*box.width/2,box.y+(1-projected.y)*box.height/2];
 }
 const near=(p,q,tol=1e-6)=>assert(Math.hypot(...p.map((v,i)=>v-q[i]))<tol,JSON.stringify([p,q]));
 const ends=f=>pipeWorldPoints(f),count=()=>el('feature-count').innerText();
 const lr=el('line-symmetry-lr'),ud=el('line-symmetry-ud');
 await el('new-line').click();await setDrawingControl(page,'#continuous-line','check');
 const settings=page.getByRole('button',{name:'作図設定',exact:true});
 if(await settings.getAttribute('aria-expanded')==='true')await settings.click();
 assert(await lr.isVisible()&&await ud.isVisible());assert.equal(await lr.getAttribute('aria-pressed'),'false');
 const bounds=await canvas.boundingBox(),x=bounds.x+bounds.width*.38,y=bounds.y+bounds.height*.56;
 await page.mouse.click(x,y);await page.mouse.move(x+117,y-60);
 await lr.click();await page.mouse.move(x+118,y-60);
 assert.equal(await host.getAttribute('data-sketch-preview-lines'),'2');
 await ud.focus();await ud.press('Enter');await page.mouse.move(x+119,y-60);
 assert.equal(await host.getAttribute('data-sketch-preview-lines'),'4');
 await lr.click();await page.mouse.move(x+120,y-60);assert.equal(await host.getAttribute('data-sketch-preview-lines'),'2');
 await lr.click();await page.mouse.click(x+120,y-60);assert.equal(await count(),'4');
 await page.mouse.move(x+160,y+15);await page.mouse.click(x+160,y+15);assert.equal(await count(),'8');
 await page.keyboard.press('Escape');assert(await lr.isHidden());
 const drawing=await save(),lines=drawing.features,origin=ends(lines[0])[0],branches=lines.slice(0,4);
 assert.equal(new Set(lines.map(f=>f.id)).size,8);assert.equal(new Set(lines.map(f=>f.groupId)).size,1);
 for(const [i,first] of branches.entries()){near(ends(first)[0],origin);near(ends(first)[1],ends(lines[4+i])[0]);}
 const p0=await screen(origin),p1=await screen(ends(branches[0])[1]),tips=await Promise.all(branches.map(async f=>screen(ends(f)[1])));
 for(const dx of [-1,1])for(const dy of [-1,1])assert(tips.some(p=>Math.hypot(p[0]-p0[0]-dx*(p1[0]-p0[0]),p[1]-p0[1]-dy*(p1[1]-p0[1]))<.02));
 await el('undo').click();assert.deepEqual((await save()).features,branches);await el('redo').click();assert.deepEqual((await save()).features,lines);
 await load(drawing);assert.deepEqual((await save()).features,lines);
 await el('new-line').click();await setDrawingControl(page,'#continuous-line','uncheck');
 if(await settings.getAttribute('aria-expanded')==='true')await settings.click();
 await page.mouse.click(x-75,y+85);await page.mouse.move(x+20,y+70);
 await el('sketch-dim-0').fill('16');await el('sketch-dim-1').fill('0');await el('sketch-dim-1').press('Enter');
 const axis=(await save()).features.slice(lines.length);assert.equal(axis.length,2);assert(axis.every(f=>Math.abs(f.width-16)<1e-8));
 near(ends(axis[0])[0],ends(axis[1])[0]);assert.equal(await count(),'10');
 for(const [button,dx,dy] of [[lr,-1,1],[ud,1,-1]]){
  await el('new-line').click();
  for(const toggle of [lr,ud])if((await toggle.getAttribute('aria-pressed')==='true')!==(toggle===button))await toggle.click();
  await page.mouse.click(x-15,y+115);await page.mouse.move(x+60,y+80);
  await el('sketch-dim-0').fill('14');await el('sketch-dim-1').fill('29');await el('sketch-dim-1').press('Enter');
  const [original,copy]=(await save()).features.slice(-2),p=await screen(ends(original)[0]),a=await screen(ends(original)[1]),b=await screen(ends(copy)[1]);
  near(ends(original)[0],ends(copy)[0]);near(b,[p[0]+dx*(a[0]-p[0]),p[1]+dy*(a[1]-p[1])],.02);
 }
 await el('new-line').click();const initialCount=await count();await page.mouse.click(x,y+120);await page.mouse.move(x+60,y+75);
 await page.keyboard.press('Escape');assert.equal(await count(),initialCount);assert(await ud.isHidden());
 console.log('PASS left/right and up/down separately and together, numeric/continuous strokes, cancellation, grouping, undo/redo and reload');

 const base={...defaults,kind:'sketch',plane:'XY',mode:'solid',groupId:'plate',groupNumber:1,groupHidden:false,z:0,angle:0};
 const plate={...base,id:'plate',name:'台板',profile:'rect',x:-14,y:0,width:26,height:20};
 const hole=(id,name,x,y)=>({...base,id,name,profile:'circle',diameter:3,x,y});
 const fixed={groupId:'fixed',groupNumber:2};
 const features=[plate,hole('a','取付穴A',-19,0),hole('b','取付穴B',-9,0),{...plate,id:'slot',name:'長穴輪郭',x:-14,y:6,width:7,height:2},
  {...hole('c','基準穴C',16,-4),...fixed},{...hole('d','基準穴D',16,8),...fixed},{...base,...fixed,id:'edge',profile:'line',mode:'thin',name:'相手辺',width:13,angle:30,x:18,y:20}];
 const doc={format:'forma-cad',version:1,features};
 await load(doc);const baseline=(await save()).features;
 await page.locator('[data-view=top]').dispatchEvent('keydown',{key:'Enter'});await el('fit').click();await el('select-sketch-edge').click();await frame();
 const open=async()=>{await page.mouse.click(...await screen([-14,-10,0]));await el('move-connected-sketch').click();await panel.waitFor();};
 await open();const move=()=>host.getAttribute('data-sketch-move').then(JSON.parse);
 assert.deepEqual((await move()).ids,['plate']);await el('sketch-move-u').fill('3');await el('sketch-move-angle').fill('12');
 const pose=await move(),options=el('sketch-move-contours');await options.locator('summary').click();
 for(const id of ['a','b','slot'])await options.locator('input[value="'+id+'"]').check();
 assert.deepEqual((await move()).ids,['plate','a','b','slot']);near((await move()).anchor,pose.anchor);
 assert.equal((await move()).angle,12);await options.locator('input[value="slot"]').uncheck();assert.equal((await move()).ids.length,3);
 await options.locator('input[value="slot"]').check();await options.locator('summary').click();
 assert.deepEqual((await save()).features,baseline);
 const pick=async name=>{await el('sketch-move-picks').getByRole('button',{name,exact:true}).first().press('Enter');await frame();};
 await el('sketch-move-holes').click();await pick('取付穴Aの中心');await pick('基準穴Cの中心');
 near((await move()).anchor,[16,-4,0]);assert.equal((await move()).angle,12);
 await el('sketch-move-second-hole').click();await pick('取付穴Bの中心');await page.keyboard.press('Escape');near((await move()).anchor,[16,-4,0]);
 await el('sketch-move-second-hole').click();await pick('取付穴Aの中心');assert.match(await el('sketch-move-error').innerText(),/異なる穴/);
 await pick('取付穴Bの中心');await pick('基準穴Cの中心');assert.match(await el('sketch-move-error').innerText(),/異なる穴/);await pick('基準穴Dの中心');
 assert.equal((await move()).angle,90);assert.match(await el('sketch-move-gap').innerText(),/2 mm/);
 await el('sketch-move-apply').click();await panel.waitFor({state:'hidden'});
 const aligned=await save();near([aligned.features[1].x,aligned.features[1].y],[16,-4]);near([aligned.features[2].x,aligned.features[2].y],[16,6]);
 near([aligned.features[3].x,aligned.features[3].y],[10,1]);assert.deepEqual(aligned.features.slice(4),baseline.slice(4));
 await el('undo').click();assert.deepEqual((await save()).features,baseline);await el('redo').click();assert.deepEqual((await save()).features,aligned.features);
 await load(aligned);assert.deepEqual((await save()).features,aligned.features);
 await load(doc);await el('select-sketch-edge').click();await frame();await open();
 await el('sketch-move-pick-edges').click();await pick('動かす辺：台板 辺1');await pick('相手の辺：相手辺');
 const opposite=el('sketch-move-opposite'),relation=el('sketch-move-alignment');
 for(const setting of ['parallel','perpendicular']){
  await relation.selectOption(setting);const before=await move();await opposite.click();const after=await move();
  assert.equal(Math.abs(after.angle-before.angle),180);near(after.anchor,before.anchor);
  await opposite.click();assert.equal((await move()).angle,before.angle);
 }
 await el('sketch-move-cancel').click();assert.deepEqual((await save()).features,baseline);
 assert.deepEqual(errors,[]);console.log('PASS optional contours, one/two hole pairs, pitch error, opposite edges, save/reload and undo/redo');
}finally{await browser.close();}
