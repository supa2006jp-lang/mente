import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {chromium} from 'playwright';
import {pipeWorldPoints} from '../src/pipe-path.js';
const dir='outputs/connected-sketch-move/',fixture=JSON.parse(await fs.readFile(dir+'fixture.forma.json','utf8'));
fixture.features=fixture.features.map(f=>f.id==='hidden'?{...f,groupId:'hidden-only',groupNumber:3}:f);
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const p=await browser.newPage({viewport:{width:1800,height:1250},acceptDownloads:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')console.error(m.text());});p.on('dialog',d=>d.accept(d.defaultValue()));await p.goto(process.env.FORMA_TEST_URL||'http://127.0.0.1:5188');const host=p.locator('#canvas-host'),canvas=p.locator('#canvas-host canvas'),quick=p.locator('#move-connected-sketch'),panel=p.locator('#sketch-move-panel'),handle=p.locator('#sketch-move-handle');
 await p.waitForFunction(()=>document.getElementById('file')?.onchange&&document.getElementById('sketch-move-angle')&&document.getElementById('canvas-host')?.dataset.cameraState);
 const frame=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 async function load(doc=fixture){await p.locator('#file').setInputFiles({name:'sketch-move.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(doc))});await p.locator('#project-preview-open').click();await p.waitForFunction(()=>!document.getElementById('project-load-preview').open);await p.locator('[data-view=top]').dispatchEvent('keydown',{key:'Enter'});await p.locator('#fit').click();await p.locator('#select-sketch-edge').click();await frame();}
 async function screen(point){const r=await canvas.boundingBox(),s=JSON.parse(await host.getAttribute('data-camera-state')),clip=JSON.parse(await host.getAttribute('data-camera-clip')),c=new THREE.OrthographicCamera(-100*r.width/r.height,100*r.width/r.height,100,-100,...clip);c.position.fromArray(s);c.quaternion.fromArray(s,3);c.zoom=s[7];c.updateProjectionMatrix();c.updateMatrixWorld(true);const v=new THREE.Vector3(...point).project(c);return [r.x+(v.x+1)*r.width/2,r.y+(1-v.y)*r.height/2];}
 async function save(){const d=p.waitForEvent('download');await p.locator('#save').click();return JSON.parse(await fs.readFile(await(await d).path(),'utf8'));}
 async function choose(point=[0,8,3]){await p.mouse.click(...await screen(point));await quick.waitFor();}
 async function dragTo(point,{shift=false}={}){const r=await handle.boundingBox();await p.mouse.move(r.x+r.width/2,r.y+r.height/2);if(shift)await p.keyboard.down('Shift');await p.mouse.down();await p.mouse.move(...await screen(point),{steps:8});await p.mouse.up();if(shift)await p.keyboard.up('Shift');await frame();}
 function movedBy(actual,expected){assert.equal(actual.features.length,fixture.features.length);for(let i=0;i<6;i++){assert.equal(actual.features[i].id,fixture.features[i].id);assert.deepEqual(actual.features[i].tangents,fixture.features[i].tangents);const a=pipeWorldPoints(actual.features[i]),b=pipeWorldPoints(fixture.features[i]);for(let j=0;j<a.length;j++)assert(new THREE.Vector3(...a[j]).sub(new THREE.Vector3(...b[j])).distanceTo(new THREE.Vector3(...expected))<1e-7);}assert.deepEqual(actual.features.slice(6),fixture.features.slice(6));}
 await load();await choose();const baseline=await save();await quick.click();await panel.waitFor();assert.equal(JSON.parse(await host.getAttribute('data-sketch-move')).ids.length,6);assert.equal(await p.locator('#sketch-move-u').inputValue(),'0');assert.equal(await p.locator('#sketch-move-v').inputValue(),'0');assert.deepEqual((await save()).features,baseline.features);assert(await panel.isVisible());
 const camera=JSON.parse(await host.getAttribute('data-camera-state'));await dragTo([20.15,9.85,3]);let state=JSON.parse(await host.getAttribute('data-sketch-move'));assert.equal(state.snapped,'grid');assert(Math.abs(state.delta[0]-20)<1e-7);assert(Math.abs(state.delta[1]-10)<1e-7);assert.equal(await handle.getAttribute('data-snapped'),'true');assert(await panel.isVisible());assert.deepEqual((await save()).features,baseline.features);JSON.parse(await host.getAttribute('data-camera-state')).forEach((v,i)=>assert(Math.abs(v-camera[i])<1e-6));await p.screenshot({path:dir+'grid-preview.png'});
 await p.keyboard.press('Escape');await panel.waitFor({state:'hidden'});assert.equal(await host.getAttribute('data-sketch-move'),null);assert.deepEqual((await save()).features,baseline.features);
 await p.locator('#move-tool').click();await panel.waitFor();await dragTo([23.3,14.2,3],{shift:true});state=JSON.parse(await host.getAttribute('data-sketch-move'));assert.equal(state.snapped,null);const actualPixel=await screen(state.anchor),targetPixel=await screen([23.3,14.2,3]);assert(Math.hypot(actualPixel[0]-targetPixel[0],actualPixel[1]-targetPixel[1])<.1,JSON.stringify(state));await p.locator('#sketch-move-cancel').click();assert.deepEqual((await save()).features,baseline.features);
 await quick.click();await dragTo([49.9,.1,3]);state=JSON.parse(await host.getAttribute('data-sketch-move'));assert.equal(state.snapped,'point');assert(Math.abs(state.delta[0]-50)<1e-6);await p.locator('#sketch-move-cancel').click();
 await quick.click();await p.locator('#sketch-move-u').fill('12.25');await p.locator('#sketch-move-u').press('F2');await p.locator('#dimension-expression-text').fill('49/4');await p.locator('#dimension-expression-editor [data-apply]').click();assert(await panel.isVisible());await p.locator('#sketch-move-v').fill('-5.5');await frame();assert.equal(await p.locator('#sketch-move-u').inputValue(),'12.25');await handle.click();await panel.waitFor({state:'hidden'});movedBy(await save(),[12.25,-5.5,0]);await p.locator('#undo').click();assert.deepEqual((await save()).features,baseline.features);await p.locator('#redo').click();movedBy(await save(),[12.25,-5.5,0]);const moved=await save();await load(moved);movedBy(await save(),[12.25,-5.5,0]);
 await load();await choose(pipeWorldPoints(fixture.features[5])[30]);await quick.click();assert.equal(JSON.parse(await host.getAttribute('data-sketch-move')).ids.length,6);await p.locator('#sketch-move-u').fill('5');await p.locator('#sketch-move-v').fill('3');await p.locator('#sketch-move-apply').click();await panel.waitFor({state:'hidden'});movedBy(await save(),[5,3,0]);
 await load();await choose();await quick.click();await p.locator('#sketch-move-anchor').selectOption('1');await dragTo([10,30,3]);state=JSON.parse(await host.getAttribute('data-sketch-move'));assert.deepEqual(state.delta,[10,10,0]);await p.locator('#sketch-move-cancel').click();
 await quick.click();await p.mouse.move(...await screen([0,12,3]));await p.mouse.down();await p.mouse.move(...await screen([10,22,3]),{steps:8});await p.mouse.up();state=JSON.parse(await host.getAttribute('data-sketch-move'));assert.deepEqual(state.delta,[10,10,0]);assert(await panel.isVisible());await p.locator('#sketch-move-apply').click();await panel.waitFor({state:'hidden'});movedBy(await save(),[10,10,0]);
 const custom=JSON.parse(await fs.readFile(dir+'custom.forma.json','utf8'));await load(custom);await choose([Math.SQRT1_2*3,8,Math.SQRT1_2*3]);await quick.click();await p.locator('#sketch-move-u').fill('');assert(await p.locator('#sketch-move-apply').isDisabled());await p.locator('#sketch-move-u').fill('5');await p.locator('#sketch-move-v').fill('-3');await p.locator('#sketch-move-apply').click();await panel.waitFor({state:'hidden'});const customMoved=await save();assert(Math.abs(customMoved.features[0].x-custom.features[0].x-5*Math.SQRT1_2)<1e-8);assert(Math.abs(customMoved.features[0].z-custom.features[0].z+5*Math.SQRT1_2)<1e-8);assert(Math.abs(customMoved.features[0].y-custom.features[0].y+3)<1e-8);
 const angle=p.locator('#sketch-move-angle'),anchorSelect=p.locator('#sketch-move-anchor');
 const moveState=async()=>JSON.parse(await host.getAttribute('data-sketch-move'));
 const ring=p.locator('#sketch-move-rotation-handle'),knob=ring.locator('button'),band=ring.locator('.rotation-hit');
 async function turn(degrees,{fromBand=false}={}){
  const box=await host.boundingBox(),button=await knob.boundingBox();
  const center=await screen((await moveState()).anchor);
  const [cx,cy,r]=await band.evaluate(c=>['cx','cy','r'].map(key=>Number(c.getAttribute(key))));
  assert(Math.hypot(box.x+cx-center[0],box.y+cy-center[1])<1,'リングの中心が基準点に追従');
  const start=fromBand?Math.PI/2:Math.atan2(center[1]-button.y-button.height/2,button.x+button.width/2-center[0]);
  const at=a=>[center[0]+r*Math.cos(a),center[1]-r*Math.sin(a)];
  const [x,y]=at(start);
  assert(await (fromBand?band:knob).evaluate((element,[px,py])=>element.contains(document.elementFromPoint(px,py)),[x,y]),'回転ハンドルでドラッグを開始');
  await p.mouse.move(x,y);await p.mouse.down();
  for(let i=1;i<=10;i++)await p.mouse.move(...at(start+degrees*Math.PI/180*i/10));
 }
 await load();await choose();await quick.click();assert.equal(await angle.inputValue(),'0');
 await angle.fill('361');assert(await p.locator('#sketch-move-apply').isDisabled());
 await angle.fill('45');await anchorSelect.selectOption({label:'選択全体の中心'});const pivot=new THREE.Vector3(...(await moveState()).anchor);
 await dragTo([49.9,.1,3]);const snappedTurn=await moveState();assert.equal(snappedTurn.angle,45);assert.equal(snappedTurn.snapped,'point');
 const beforeTurnCamera=await host.getAttribute('data-camera-state');
 await turn(46);assert.equal(Number(await angle.inputValue()),90);assert.equal((await moveState()).angle,90);
 assert.equal(await ring.getAttribute('data-snapped'),'true');
 await p.keyboard.down('Alt');assert(Math.abs(Number(await angle.inputValue())-91)<1);assert.equal(await ring.getAttribute('data-snapped'),'false');
 await p.keyboard.up('Alt');assert.equal(Number(await angle.inputValue()),90);await p.mouse.up();await frame();
 assert(await panel.isVisible());assert.equal((await moveState()).snapped,'point');assert.deepEqual((await moveState()).delta,snappedTurn.delta);
 assert.equal(await host.getAttribute('data-camera-state'),beforeTurnCamera);
 assert.deepEqual((await save()).features,baseline.features);
 await p.keyboard.press('Escape');await panel.waitFor({state:'hidden'});assert.deepEqual((await save()).features,baseline.features);
 function assertRotation(doc,degrees,center,delta){
  for(const [i,f] of baseline.features.slice(0,6).entries()){
   const points=pipeWorldPoints(doc.features[i]);assert.equal(points.length,pipeWorldPoints(f).length);
   pipeWorldPoints(f).forEach((xyz,j)=>{
    const expected=new THREE.Vector3(...xyz).sub(center).applyAxisAngle(new THREE.Vector3(0,0,1),degrees*Math.PI/180).add(center).add(delta);
    assert(expected.distanceTo(new THREE.Vector3(...points[j]))<1e-7,f.id);
   });
  }
  assert.deepEqual(doc.features.slice(6),baseline.features.slice(6));
 }
 await quick.click();await anchorSelect.selectOption({label:'選択全体の中心'});await angle.fill('-32.5');
 await p.locator('#sketch-move-u').fill('5.25');await p.locator('#sketch-move-v').fill('-2');await angle.press('Enter');await panel.waitFor({state:'hidden'});
 const combined=await save();assertRotation(combined,-32.5,pivot,new THREE.Vector3(5.25,-2,0));
 await p.locator('#undo').click();assert.deepEqual((await save()).features,baseline.features);await p.locator('#redo').click();assert.deepEqual((await save()).features,combined.features);
 await load(combined);assert.deepEqual((await save()).features,combined.features);
 await load();await choose();await p.locator('#move-tool').click();const endpoint=new THREE.Vector3(...(await moveState()).anchor);
 await angle.fill('170');await turn(41);await p.mouse.up();assert.equal(Number(await angle.inputValue()),210);
 await p.keyboard.down('Shift');await turn(40,{fromBand:true});assert(Math.abs(Number(await angle.inputValue())-214)<.3);
 await band.dispatchEvent('pointercancel',{pointerId:1});await p.mouse.up();await p.keyboard.up('Shift');assert.equal(Number(await angle.inputValue()),210);
 await turn(-29,{fromBand:true});await p.mouse.up();assert.equal(Number(await angle.inputValue()),180);assert(await panel.isVisible());
 await p.locator('#sketch-move-u').fill('3');await p.locator('#sketch-move-apply').click();await panel.waitFor({state:'hidden'});
 assert(await ring.isHidden());assertRotation(await save(),180,endpoint,new THREE.Vector3(3,0,0));await p.locator('#undo').click();assert.deepEqual((await save()).features,baseline.features);
 await load();await p.locator('[data-view=bottom]').dispatchEvent('keydown',{key:'Enter'});await frame();await choose();await quick.click();
 const backPivot=new THREE.Vector3(...(await moveState()).anchor);
 await knob.focus();await knob.press('Enter');assert(await angle.evaluate(input=>input===document.activeElement));
 await turn(31);await p.mouse.up();assert.equal(Number(await angle.inputValue()),-30);
 await p.locator('#sketch-move-apply').click();await panel.waitFor({state:'hidden'});assertRotation(await save(),-30,backPivot,new THREE.Vector3());
 const reference=fixture.features.find(f=>f.id==='distant');
 const precision={...fixture,features:[...fixture.features,
  {...reference,id:'hole-a',name:'取付穴A',profile:'circle',diameter:8,x:42,y:15},
  {...reference,id:'hole-b',name:'取付穴B',profile:'circle',diameter:10,x:63,y:22},
  {...reference,id:'nearby-center',name:'近接中心',profile:'circle',mode:'solid',diameter:1,wall:.15,x:63.8,y:22.2},
  {...reference,id:'datum',name:'基準の斜辺',x:46,y:-14,width:26,angle:30}]};
 await load(precision);await choose();await quick.click();
 const pivotButton=p.locator('#sketch-move-pick-pivot'),edgesButton=p.locator('#sketch-move-pick-edges'),relation=p.locator('#sketch-move-alignment'),picks=p.locator('#sketch-move-picks');
 const clickWorld=async xyz=>p.mouse.click(...await screen(xyz));
 const closeTo=(actual,expected)=>assert(new THREE.Vector3(...actual).distanceTo(new THREE.Vector3(...expected))<1e-7,JSON.stringify({actual,expected}));
 function previewPoint(coords,state){
  const delta=new THREE.Vector3(...state.delta),anchor=new THREE.Vector3(...state.anchor).sub(delta);
  return new THREE.Vector3(...coords).sub(anchor).applyAxisAngle(new THREE.Vector3(0,0,1),state.angle*Math.PI/180).add(anchor).add(delta).toArray();
 }
 await p.locator('#sketch-move-u').fill('5');await p.locator('#sketch-move-v').fill('-4');await angle.fill('20');
 const initial=await moveState(),middle=previewPoint([0,10,3],initial),untouched=await save();
 await pivotButton.click();await picks.waitFor();await clickWorld(middle);
 assert(await picks.isHidden());closeTo((await moveState()).anchor,middle);
 closeTo(previewPoint([15,20,3],await moveState()),previewPoint([15,20,3],initial));
 await pivotButton.click();await clickWorld([-8,-9,3]);const freePixel=await screen((await moveState()).anchor),requestedPixel=await screen([-8,-9,3]);
 assert(Math.hypot(freePixel[0]-requestedPixel[0],freePixel[1]-requestedPixel[1])<1);
 await pivotButton.click();await clickWorld([63.8,22.2,3]);closeTo((await moveState()).anchor,[63.8,22.2,3]);
 await pivotButton.click();await clickWorld([63,22,3]);const atHole=await moveState();
 closeTo(atHole.anchor,[63,22,3]);assert.match(await anchorSelect.locator('option:checked').textContent(),/取付穴B/);
 closeTo(previewPoint([15,20,3],atHole),previewPoint([15,20,3],initial));
 await edgesButton.click();await clickWorld(previewPoint([0,8,3],atHole));await p.keyboard.press('Escape');
 assert(await panel.isVisible());assert(await picks.isHidden());assert.deepEqual(await moveState(),atHole);
 await edgesButton.click();await clickWorld(previewPoint([0,8,3],atHole));await clickWorld([46,-14,3]);
 assert(await picks.isHidden());assert(Math.abs(Number(await angle.inputValue())+60)<1e-8);
 await relation.selectOption('perpendicular');assert(Math.abs(Number(await angle.inputValue())-30)<1e-8);
 await relation.selectOption('parallel');assert(Math.abs(Number(await angle.inputValue())+60)<1e-8);
 await relation.selectOption('perpendicular');const aligned=await moveState();closeTo(aligned.anchor,atHole.anchor);closeTo(aligned.delta,atHole.delta);
 await turn(32);assert(Math.abs((await moveState()).angle-aligned.angle)>10);
 await p.keyboard.press('Escape');await p.mouse.up();assert(await panel.isVisible());assert.deepEqual(await moveState(),aligned);
 const blue=await handle.boundingBox();await p.mouse.move(blue.x+blue.width/2,blue.y+blue.height/2);await p.mouse.down();
 await p.mouse.move(...await screen([55,35,3]),{steps:6});assert.notDeepEqual((await moveState()).delta,aligned.delta);
 await p.keyboard.press('Escape');await p.mouse.up();assert(await panel.isVisible());assert.deepEqual(await moveState(),aligned);
 assert.deepEqual((await save()).features,untouched.features);
 await p.locator('#sketch-move-apply').click();await panel.waitFor({state:'hidden'});
 const positioned=await save();assert.deepEqual(positioned.features.slice(6),untouched.features.slice(6));
 for(const [i,f] of untouched.features.slice(0,6).entries())pipeWorldPoints(f).forEach((v,j)=>closeTo(pipeWorldPoints(positioned.features[i])[j],previewPoint(v,aligned)));
 await p.locator('#undo').click();assert.deepEqual((await save()).features,untouched.features);
 await p.locator('#redo').click();assert.deepEqual((await save()).features,positioned.features);
 await load(positioned);assert.deepEqual((await save()).features,positioned.features);
 const plate={...reference,id:'bracket',name:'ブラケット',kind:'extrusion',profile:'rect',mode:'solid',x:48,y:5,z:-3,width:30,height:18,depth:6,angle:30,operation:'new',target:''};
 const bore={...plate,id:'bore',name:'取付穴',profile:'circle',diameter:6,operation:'cut',target:'bracket',x:49,y:7};
 await load({...fixture,features:[...fixture.features,plate,bore]});await choose();await quick.click();
 await pivotButton.click();await clickWorld([49,7,3]);closeTo((await moveState()).anchor,[49,7,3]);
 assert.match(await anchorSelect.locator('option:checked').textContent(),/中心/);
 await edgesButton.click();await clickWorld([0,8,3]);assert(await picks.getByRole('button',{name:/ソリッドの直線辺/}).count()>=4);
 await clickWorld([48-4.5,5+9*Math.cos(Math.PI/6),3]);assert(Math.abs(Number(await angle.inputValue())+60)<1e-7);
 await relation.selectOption('perpendicular');assert(Math.abs(Number(await angle.inputValue())-30)<1e-7);
 await p.locator('#sketch-move-cancel').click();
 const downstream=JSON.parse(await fs.readFile(dir+'downstream.forma.json','utf8'));await load(downstream);await choose([0,8,3]);await quick.click();await p.locator('#sketch-move-u').fill('10');await p.locator('#sketch-move-apply').click();await panel.waitFor({state:'hidden'});const updated=await save();assert.equal(updated.features.length,downstream.features.length);assert(Math.abs(updated.features.at(-1).region.outer[0][0]-downstream.features.at(-1).region.outer[0][0]-10)<1e-7);await p.locator('#undo').click();assert.deepEqual((await save()).features,downstream.features);
 assert.deepEqual(errors,[]);const proof={clickedMidpoint:true,holeCenter:true,solidHoleAndEdge:true,pivotPreservesPose:true,parallelAndPerpendicular:true,escapeCancelsOnlyPickOrDrag:true,alignedUndoAndReload:true,rotationKnobDrag:true,rotationBandDrag:true,translatedPivotFollows:true,angleUpdatedDuringDrag:true,angleSnapBypass:true,fineRotation:true,rotationPointerCancel:true,rotationAcross180:true,backViewDirection:true,keyboardAngleInput:true,combinedMoveAndRotation:true,rotateWithoutTranslation:true,rotationWithSnap:true,connectedChainAndCurves:true,toolbarAndQuickAction:true,zeroInitialDistance:true,gridIntersectionSnap:true,pointSnap:true,shiftDisablesSnap:true,previewImmutable:true,cancelRestores:true,dragReleaseDoesNotCommit:true,arrowConfirms:true,numericDecimals:true,dimensionExpression:true,oneUndoRedo:true,saveReload:true,curveRoot:true,canvasDrag:true,anchorSelectable:true,invalidInputRejected:true,customPlaneMove:true,downstreamReplayed:true,unrelatedUnchanged:true,cameraStable:true,errors};await fs.writeFile(dir+'browser-proof.json',JSON.stringify(proof,null,2));console.log(JSON.stringify(proof));
}catch(error){console.error(error);for(const p of browser.contexts().flatMap(c=>c.pages()).filter(p=>p.url().includes('127.0.0.1')||p.url().includes('github.io'))){await p.screenshot({path:dir+'failure.png'}).catch(()=>{});console.error(await p.locator('#sketch-move-error').textContent().catch(()=>''));console.error(await p.locator('#toast').textContent().catch(()=>''));}throw error;}finally{await browser.close();}
