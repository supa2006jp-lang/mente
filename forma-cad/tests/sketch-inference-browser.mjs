import assert from 'node:assert/strict';
import * as THREE from 'three';
import {defaults} from '../src/geometry.js';

// Run from drawing-workshop-browser.mjs --case=inference, both locally and
// on the static release. All models are synthetic, and saves are read back.
export async function verifySketchInference({page,out,project,tool,wait,design,block,capture,save,readFile}){
 const q=id=>page.locator('#'+id),host=q('canvas-host'),mouse=page.mouse;
 const near=(n,e,eps=.001)=>assert.ok(Math.abs(Number(n)-e)<eps,n+' != '+e);
 const xy=(x,y)=>project(new THREE.Vector3(x,y,0));
 const sketch=(id,profile,x,y,values)=>({...defaults,id,profile,kind:'sketch',name:id,plane:'XY',x,y,z:0,groupId:'sample',groupNumber:1,...values});
 const circle=(id,x,y,r=2)=>sketch(id,'circle',x,y,{diameter:r*2});
 const state=async tag=>{
  const data=await host.evaluate(n=>({kind:n.dataset.snapKind,smart:n.dataset.smartSnap,size:n.dataset.sizeSnap,details:document.getElementById('snap-readout').textContent}));
  console.log(tag,JSON.stringify(data));return data;
 };
 async function settings(open){
  if((await q('sketch-settings-toggle').getAttribute('aria-expanded')==='true')!==open)await q('sketch-settings-toggle').click({timeout:6000});
 }
 async function targets(changes,margin){
  await settings(true);await q('sketch-snap-targets').click({timeout:6000});await q('sketch-snap-options').waitFor();
  if(changes===null)await page.locator('#sketch-snap-options [data-defaults]').click();
  else for(const [key,value] of Object.entries(changes))await q('snap-target-'+key).setChecked(value);
  if(margin)await q('sketch-margin-step').fill(String(margin));
  await page.locator('#sketch-snap-options button[type=submit]').click();
  await settings(false);await wait(160);
 }
 async function start(profile,list=[]){
  await page.keyboard.press('Escape');await design([list.length?{...block,z:-15}:block,...list]);
  await q('reference-plane').selectOption('XY');
  if(list.length)await page.locator('#sketches .row-label').first().click();
  await tool('new-'+profile);
  if(list.length)assert.ok(await page.locator('#sketches .eye[aria-pressed=true]').count());
  await page.waitForFunction(()=>document.getElementById('canvas-host').dataset.sketchViewAlignment==='1');
  await settings(false);await wait(250);
  if(list.length){await tool('fit');await wait(320);}
 }
 const hover=async(x,y)=>{const p=await xy(x,y);await mouse.move(p.x,p.y);await wait(120);return p;};
 const click=async(x,y)=>{const p=await hover(x,y);await mouse.click(p.x,p.y);await wait(150);};
 async function saved(tag){
  await wait(160);
  const doc=JSON.parse(await readFile(await save('save','test-'+tag+'.forma'),'utf8'));
  await page.keyboard.press('Escape');await wait(120);
  return doc.features.at(-1);
 }
 async function check(tag,kind){
  const data=await state(tag);
  assert.equal(data.kind,kind);
  assert.equal(data.smart,kind);
  assert.ok(await q('sketch-smart-note').isVisible());
  assert.ok(await page.locator('#sketch-smart-guides path.guides').getAttribute('d'));
 }
 async function caseMargin(){
  await start('circle');await settings(true);await capture('settings');
  await q('sketch-snap-targets').click({timeout:6000});await capture('options');
  await page.keyboard.press('Escape');await settings(false);
  await hover(15.12,-14.9);await check('margin','margin');await capture('margin');
  await click(15.12,-14.9);await click(17.11,-14.96);
  const f=await saved('margin');near(f.x,15);near(f.y,-15);
  await start('circle');await targets({grid:false},3);
  await hover(17.08,-16.9);await check('margin-3','margin');
  await click(17.08,-16.9);await click(18.58,-16.9);
  const configured=await saved('margin3');near(configured.x,17);near(configured.y,-17);
  console.log('PASS exterior walls');
 }
 async function caseSteps(){
  await start('circle');await targets({grid:false,margin:false,align:false});
  await settings(true);
  for(const step of ['0.1','0.5','1','2','5','10'])await q('sketch-size-step').selectOption(step);
  await q('sketch-size-step').selectOption('0.5');await q('sketch-snap-strength').selectOption('strong');
  await settings(false);await click(-6,-4);await hover(-6,1.325);
  near(await q('live-diameter').inputValue(),10.5);await state('half');
  await page.keyboard.down('Alt');await wait(100);near(await q('live-diameter').inputValue(),10.65,.05);
  await page.keyboard.up('Alt');await wait(120);near(await q('live-diameter').inputValue(),10.5);
  await click(-6,1.325);near((await saved('step')).diameter,10.5);
  await page.reload();await q('forma-manual-style').waitFor({state:'attached'});
  await start('circle');await settings(true);
  assert.equal(await q('sketch-size-step').inputValue(),'0.5');assert.equal(await q('sketch-snap-strength').inputValue(),'strong');
  await q('sketch-size-step').selectOption('1');await q('sketch-snap-strength').selectOption('weak');await settings(false);
  await click(-6,-4);await hover(-6,1.135);near(await q('live-diameter').inputValue(),10.27,.05);
  await settings(true);await q('sketch-snap-strength').selectOption('standard');await settings(false);
  await hover(-6,1.05);near(await q('live-diameter').inputValue(),10);
  await hover(-6,1.155);near(await q('live-diameter').inputValue(),10);
  await hover(-6,1.23);near(await q('live-diameter').inputValue(),10.46,.05);
  await targets({size:false});await hover(-6,1.05);near(await q('live-diameter').inputValue(),10.1,.05);
  await targets({size:true,align:true});console.log('PASS steps, strength, holding, persistence, target switches');
 }
 async function caseShapes(){
  const cs=[circle('c1',-11,-8,2.125),circle('c2',1,-8,2.125),circle('c3',-6,5)];
  await start('circle',cs);
  await hover(1.1,5.08);await check('two axes','align');await capture('align');
  await click(1.1,5.08);await hover(3.14,5.02);await state('same size');await capture('equal');
  near(await q('live-diameter').inputValue(),4.25);
  assert.match(await q('sketch-smart-note').textContent(),/同じ直径/);
  await click(3.14,5.02);const f=await saved('same');near(f.x,1);near(f.y,5);near(f.diameter,4.25);
  await start('circle',cs);await hover(13.09,-8.11);await check('third circle','spacing');await capture('spacing');
  await page.keyboard.press('Tab');await wait(120);assert.notEqual((await state('tab')).kind,'spacing');
  await page.keyboard.press('Shift+Tab');await wait(100);await check('back','spacing');
  await click(13.09,-8.11);await click(13.1,-5.85);
  const g=await saved('spacing');near(g.x,13);near(g.y,-8);
  console.log('PASS alignment, same size, spacing and Tab');
 }

 async function caseLines(){
  const cs=[circle('base',-5,-5,5)];
  await start('line',cs);await hover(-5.1,.05);await check('quadrant','quadrant');await capture('quadrant');
  if(!process.argv.includes('--defaults'))await targets({align:false});
  await click(5,-5);
  const ty=-5+Math.sqrt(18.75);await hover(-2.42,ty-.04);await check('tangent','tangent');await capture('tangent');
  await click(-2.42,ty-.04);const t=await saved('tangent');
  near(t.width,Math.sqrt(75));near(t.angle,150);
  const ref=sketch('tilted','line',-3,12,{mode:'thin',width:15.25,angle:Math.atan2(3,4)*180/Math.PI});
  await start('line',[ref]);await click(-11,-12);
  await hover(1.3,-2.96);await check('parallel','parallel');await capture('parallel');
  await click(1.3,-2.96);const p=await saved('parallel');near(p.angle,ref.angle);near(p.width,15.25);
  await start('line',[ref]);await click(2,-12);await hover(-7.11,.25);
  await check('normal','normal');await click(-7.11,.25);const n=await saved('normal');near(n.angle,ref.angle+90);
  console.log('PASS quadrants, tangency, parallel and normal');
 }
 async function caseRows(){
  const ref=(id,x,y,width,angle)=>sketch(id,'line',x,y,{mode:'thin',width,angle});
  await start('line',[ref('long',-1,-12,30,0),ref('short',4,-4.5,14,180)]);
  await targets({spacing:false});await hover(2.13,3.14);
  assert.notEqual((await state('spacing disabled')).kind,'spacing');
  await targets({spacing:true});await hover(2.13,3.14);await check('line pitch','spacing');
  assert.match(await q('sketch-smart-note').textContent(),/平行線の間隔 7\.5 mm/);
  await capture('pitch');await click(2.13,3.14);await click(9.13,3);
  const line=await saved('pitch');near(line.y,3);near(line.width,7);near(line.angle,0);
  console.log('PASS equally spaced parallel lines');
 }
 async function casePolygon(){
  await start('polygon');await click(-3,-4);await hover(5.13,-4);
  near(await q('polygon-radius').inputValue(),8);
  await q('polygon-size-mode').selectOption('flats');await hover(-3,4.73);
  await state('hexagon');await capture('flats');near(await q('polygon-radius').inputValue(),15);
  await click(-3,4.73);const f=await saved('flats');assert.equal(f.points.length,6);
  const xs=f.points.map(p=>p[0]);near(Math.max(...xs)-Math.min(...xs),15);
  await start('polygon');await click(-4,-6);await hover(-4,1.45);
  await q('polygon-sides').fill('5');await wait(100);assert.equal(await q('polygon-size-mode').inputValue(),'radius');
  await q('polygon-radius').fill('7.125');await q('polygon-radius').press('Enter');
  const odd=await saved('pentagon');assert.equal(odd.points.length,5);near(odd.diameter,14.25);
  await start('line');await click(-5,-8);const s=await xy(-5,-8),e=await xy(3.14,.14);
  await mouse.move(s.x,s.y);await mouse.down();await mouse.move(e.x,e.y,{steps:6});await wait(150);
  const arc=await state('arc');assert.equal(arc.size,'arc');await capture('arc');
  await mouse.up();await wait(240);await capture('arc-placed');
  const curve=await saved('arc');assert.ok(curve.arc?.endTangent);assert.ok(curve.points.length>10);
  for(const [x,y] of curve.points)near(Math.hypot(x+5,y),8,.025);
  near(curve.points.at(-1)[0],3,.025);near(curve.points.at(-1)[1],0,.025);
  console.log('PASS polygon radius, across flats, odd polygon and tangent arc');
 }
 async function atMarker(guide,x,y,z=0){
  await guide.waitFor({state:'visible',timeout:4000});
  const box=await guide.locator('.opposite > path').boundingBox();
  const tip=await project(new THREE.Vector3(x,y,z));
  near(box.x+box.width/2,tip.x,.35);near(box.y+box.height/2,tip.y,.35);
  assert.equal(await page.evaluate(p=>document.elementFromPoint(p.x,p.y)?.tagName,tip),'CANVAS');
 }
 async function startOnFace(parts,x,y){
  await design(parts);await q('selection-mode').selectOption('face');
  const face=await project(new THREE.Vector3(x,y,15));await mouse.click(face.x,face.y);
  const picker=q('selection-candidates');await picker.waitFor({timeout:5000});
  if(await picker.locator('[data-toggle]').getAttribute('aria-expanded')==='false')await picker.locator('[data-toggle]').click();
  await picker.locator('[data-kind=face]').first().click();await picker.locator('[data-close]').click();
  await tool('new-rect');await page.waitForFunction(()=>document.getElementById('canvas-host').dataset.sketchViewAlignment==='1');
  await settings(false);await wait(320);
 }
 async function caseSymmetry(){
  const guide=q('rectangle-symmetry-guide'),active=()=>guide.evaluate(n=>n.classList.contains('snapped'));
  const width=q('sketch-dim-0'),height=q('sketch-dim-1');
  const marker=(...args)=>atMarker(guide,...args);
  await start('rect');await targets(null);
  assert.ok(!await guide.isVisible());await click(-15,-10);
  await marker(15,10);assert.equal(await active(),false);await capture('opposite');
  await hover(5,3);await marker(15,10);assert.notEqual((await state('far')).kind,'symmetry');
  await hover(15.14,10.11);await check('opposite corner','symmetry');
  assert.ok(await active());near(await width.inputValue(),30);near(await height.inputValue(),20);
  await capture('symmetric');
  await page.keyboard.down('Alt');await wait(140);assert.ok(!await guide.isVisible());
  assert.notEqual((await state('Alt')).kind,'symmetry');
  await page.keyboard.up('Alt');await wait(150);await check('restored','symmetry');
  await click(15.14,10.11);assert.ok(!await guide.isVisible());
  const f=await saved('symmetric');near(f.x,0);near(f.y,0);near(f.width,30);near(f.height,20);

  // A real top face away from the origin. Both margins must agree even
  // with a fractional start and nearby dimension/grid attractions.
  const part={...block,x:6,y:-3,width:40,height:30};
  await startOnFace([part],8,-1);
  const a=await project(new THREE.Vector3(-6.125,-11.375,15));
  await mouse.click(a.x,a.y);await wait(220);await marker(18.125,5.375,15);
  near(await width.inputValue(),24.25);near(await height.inputValue(),16.75);
  await capture('face-guide');
  const b=await project(new THREE.Vector3(18.125,5.375,15));
  await mouse.move(b.x-1,b.y+1);await wait(180);await check('selected face','symmetry');
  await mouse.click(b.x-1,b.y+1);const g=await saved('face-symmetric');
  near(g.x,6);near(g.y,-3);near(g.z,15);
  const dims=[g.width,g.height].sort((u,v)=>u-v);near(dims[0],16.75);near(dims[1],24.25);
  await q('selection-mode').selectOption('auto');

  await start('rect');await click(8.375,6.125);
  await marker(-8.375,-6.125);near(await width.inputValue(),16.75);near(await height.inputValue(),12.25);
  await page.keyboard.press('Enter');await wait(240);assert.ok(!await guide.isVisible());
  const enter=await saved('enter');near(enter.x,0);near(enter.y,0);near(enter.width,16.75);near(enter.height,12.25);
  await start('rect');await click(-10,-10);await mouse.wheel(0,-100);await wait(450);await marker(10,10);
  await hover(10.11,9.92);await check('zoom and grid','symmetry');
  await page.keyboard.press('Escape');assert.ok(!await guide.isVisible());
  await start('rect');await targets({symmetry:false});await click(-15,-10);await hover(15.1,10.1);
  assert.ok(!await guide.isVisible());assert.notEqual((await state('disabled')).kind,'symmetry');
  await targets({symmetry:true});await hover(15.1,10.1);await check('enabled','symmetry');
  await width.fill('28.125');await hover(15.12,10.1);near(await width.inputValue(),28.125);
  assert.ok(!await guide.isVisible());assert.notEqual((await state('typed')).kind,'symmetry');
  await click(15.12,10.1);near((await saved('typed')).width,28.125);
  await start('rect');await click(-22,-5);await hover(3,4);assert.ok(!await guide.isVisible());
  await start('center-rect');await click(-10,-10);await hover(5,3);assert.ok(!await guide.isVisible());
  await page.keyboard.press('Escape');assert.ok(!await guide.isVisible());
  console.log('PASS opposite corner on a solid and selected face, manual dimensions, Alt and opt-out');
 }
 async function caseEdge(){
  const edge=q('rectangle-edge-symmetry-0'),face=q('rectangle-symmetry-guide');
  const width=q('sketch-dim-0'),height=q('sketch-dim-1');
  // A 50 x 40 tray with a 2 mm wall. The two guides share the same
  // X coordinate. The lower edge of the wall is a real solid boundary.
  await page.keyboard.press('Escape');
  const tray={...block,x:25,y:20,width:50,height:40,z:-15};
  await design([tray,{...tray,id:'cut',name:'内側',width:46,height:36,z:-12,depth:13,operation:'cut',target:tray.id}]);
  await q('reference-plane').selectOption('XY');await tool('new-rect');
  await page.waitForFunction(()=>document.getElementById('canvas-host').dataset.sketchViewAlignment==='1');
  await targets(null);await tool('fit');await wait(350);
  await click(40,40);
  // The first click alone fixes a real diagonal, no cursor approach needed.
  await atMarker(edge,10,38);await atMarker(face,10,0);
  near(await width.inputValue(),30);near(await height.inputValue(),2);
  near(await q('width').inputValue(),30);near(await q('height').inputValue(),2);
  assert.ok(await edge.locator('.edge-normal').isVisible());
  const pivot=await edge.locator('.pivot circle').boundingBox(),center=await xy(25,39);
  near(pivot.x+pivot.width/2,center.x,.35);near(pivot.y+pivot.height/2,center.y,.35);
  await wait(2450);await capture('edge-start');
  assert.equal(await edge.locator('.tag text').textContent(),'辺の点対称');
  await hover(12.4,33);await atMarker(edge,10,38);await capture('edge-away');
  assert.equal(await edge.evaluate(n=>n.classList.contains('snapped')),false);
  await hover(10.1,33);await atMarker(edge,10,38);await check('only the width aligned','edgeSymmetry');
  assert.equal(await edge.evaluate(n=>n.classList.contains('snapped')),false);
  await hover(10.13,38.11);await capture('edge-locked');await check('edge and inner wall','edgeSymmetry');
  assert.equal(await edge.evaluate(n=>n.classList.contains('snapped')),true);
  assert.equal(JSON.parse(await host.getAttribute('data-snap-highlight')).segments.length,2);
  assert.match(await q('sketch-smart-note').innerText(),/両端 10 mm/);
  near(await width.inputValue(),30);near(await height.inputValue(),2);
  await atMarker(edge,10,38);
  await page.keyboard.down('Alt');await wait(170);assert.ok(!await edge.isVisible());
  await page.keyboard.up('Alt');await wait(170);await check('edge restored','edgeSymmetry');
  await hover(10.13,.11);await check('face priority','symmetry');
  await click(10.13,38.11);assert.ok(!await edge.isVisible());
  const f=await saved('edge');near(f.x,25);near(f.y,39);near(f.width,30);near(f.height,2);

  // Selected top face with off-grid margins and a non-integer inner wall.
  const box={...block,width:50};
  await startOnFace([box,{...box,id:'pocket',name:'内側',width:44.75,height:34.75,z:3,depth:13,operation:'cut',target:box.id}],0,19);
  const a=await project(new THREE.Vector3(15.375,20,15));await mouse.click(a.x,a.y);await wait(180);
  await atMarker(edge,-15.375,17.375,15);await atMarker(face,-15.375,-20,15);
  near(await width.inputValue(),30.75);near(await height.inputValue(),2.625);
  const b=await project(new THREE.Vector3(-15.375,17.375,15));
  await mouse.move(b.x+1,b.y-1);await wait(180);await check('off-grid inner wall','edgeSymmetry');
  await mouse.click(b.x+1,b.y-1);const pocket=await saved('edge-wall');
  near(pocket.x,0);near(pocket.y,18.6875);near(pocket.z,15);
  const sizes=[pocket.width,pocket.height].sort((a,b)=>a-b);near(sizes[0],2.625);near(sizes[1],30.75);
  await q('selection-mode').selectOption('auto');

  await design([tray,{...tray,id:'inner',name:'内側',width:46,height:36,z:-12,depth:13,operation:'cut',target:tray.id}]);
  await q('reference-plane').selectOption('XY');await tool('new-rect');
  await page.waitForFunction(()=>document.getElementById('canvas-host').dataset.sketchViewAlignment==='1');
  await settings(false);await tool('fit');await wait(350);
  await click(10,38);await atMarker(edge,40,40);
  await page.keyboard.press('Enter');await wait(200);
  const reverse=await saved('edge-reverse');near(reverse.x,25);near(reverse.y,39);near(reverse.width,30);near(reverse.height,2);
  await start('rect');await click(20,10);await atMarker(edge,20,-10);
  await hover(14.87,-10.12);await check('vertical side','edgeSymmetry');
  near(await width.inputValue(),5);near(await height.inputValue(),20);
  await targets({edgeSymmetry:false});await hover(14.87,-10.12);
  assert.ok(!await edge.isVisible());await atMarker(face,-20,-10);
  await targets({edgeSymmetry:true,symmetry:false});await hover(14.87,-10.12);
  await atMarker(edge,20,-10);assert.ok(!await face.isVisible());
  await width.fill('3.125');await hover(14.9,-10.12);
  await check('locked independent size','edgeSymmetry');near(await width.inputValue(),3.125);
  await height.fill('19.5');await hover(14.9,-10.12);assert.ok(!await edge.isVisible());
  await click(14.9,-10.12);const g=await saved('edge-typed');near(g.width,3.125);near(g.height,19.5);
  await start('rect');await targets(null);await click(12,11);assert.ok(!await edge.isVisible());
  await start('rect');await click(-20,20);assert.equal(await page.locator('.rectangle-symmetry-guide.edge:visible').count(),2);
  await start('center-rect');await click(20,10);assert.ok(!await edge.isVisible());
  await page.keyboard.press('Escape');assert.ok(!await edge.isVisible());
  // Both captions remain readable on a strip narrower than a line of text.
  await design([{...block,width:60,height:2}]);
  await q('reference-plane').selectOption('XY');await tool('new-rect');
  await page.waitForFunction(()=>document.getElementById('canvas-host').dataset.sketchViewAlignment==='1');
  await settings(false);await tool('fit');await wait(350);
  await click(20,1);await atMarker(edge,-20,1);await atMarker(face,-20,-1);
  const r=await edge.locator('.tag').boundingBox(),s=await face.locator('.tag').boundingBox();
  assert.ok(r.x+r.width<s.x||s.x+s.width<r.x||r.y+r.height<s.y||s.y+s.height<r.y);
  await capture('edge-strip');await page.keyboard.press('Escape');
  console.log('PASS start-edge symmetry, thin wall, whole face, vertical edge, Alt, settings and typed dimensions');
 }
 async function caseLayout(){
  await start('circle');const original=page.viewportSize();
  await page.setViewportSize({width:820,height:800});await wait(350);
  await settings(true);await capture('compact');
  await q('sketch-snap-targets').click({timeout:6000});const dialog=q('sketch-snap-options');
  await dialog.waitFor();assert.equal(await dialog.locator('input[type=checkbox]').count(),16);
  const toggle=q('snap-target-center'),enabled=await toggle.isChecked();
  await toggle.setChecked(!enabled);await page.keyboard.press('Tab');
  assert.ok(await dialog.evaluate(n=>n.contains(document.activeElement)));
  for(const [width,height] of [[820,800],[380,620]]){
   await page.setViewportSize({width,height});await wait(210);
   const dims=await dialog.evaluate(n=>({w:n.clientWidth,sw:n.scrollWidth,h:n.offsetHeight}));
   assert.ok(dims.sw<=dims.w+1&&dims.w<=width&&dims.h<=height,JSON.stringify(dims));
   await capture('options-'+width);
  }
  await page.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});
  await page.setViewportSize(original);await wait(320);
  await q('sketch-snap-targets').click({timeout:6000});assert.equal(await toggle.isChecked(),enabled);
  await dialog.locator('footer [data-dismiss]').click();await settings(false);
  console.log('PASS compact settings, focus, cancel');
 }
 const cases={margin:caseMargin,steps:caseSteps,shapes:caseShapes,lines:caseLines,rows:caseRows,polygon:casePolygon,symmetry:caseSymmetry,edge:caseEdge,layout:caseLayout};
 const only=process.argv.find(a=>a.startsWith('--smart='))?.slice(8);
 for(const [name,run] of Object.entries(cases)){
  if(only&&!only.split(',').includes(name))continue;
  if(only&&!process.argv.includes('--defaults')&&['shapes','lines','rows','polygon'].includes(name)){
   await start('line');await targets({grid:false,margin:false,align:name==='shapes'});
  }
  if(process.argv.includes('--defaults')){await start('circle');await targets(null);}
  await run();
 }
 await start('circle');await targets(null);await page.keyboard.press('Escape');
 console.log('PASS sketch inference');
}
