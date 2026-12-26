import test,{before} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {defaults} from '../src/geometry.js';
import {runOperation} from '../src/kernel.js';
import {cutFromPoints,cutPosition,cutTrace,validCutPath} from '../src/drawing-cut-path.js';
import {dragCutPick,pivotCutAngle} from '../src/drawing-cut-controls.js';
import {sectionMaterial,clearSectionSeams} from '../src/drawing-section-material.js';
import {drawingProjectionNames} from '../src/drawing-view-preferences.js';
import {drawingCurves} from '../src/drawing-curves.js';
import {productionCuts,sectionMeasurements} from '../src/drawing-production-cuts.js';
import {productionDetails} from '../src/drawing-production-details.js';
import {productionLayout} from '../src/drawing-production-layout.js';
import {productionCandidates,placeProductionItems} from '../src/drawing-production.js';
import {followProductionDimensions} from '../src/drawing-production-references.js';
import {dimensionLabel,dimensionValue} from '../src/drawing-dimensions.js';
import {groupDrawingDimensions} from '../src/drawing-dimension-groups.js';
import {drawingChangeSnapshot,drawingChanges} from '../src/drawing-changes.js';
import {drawingSheet} from '../src/drawing-sheet.js';
import {readDrawingState} from '../src/drawing-state.js';

before(async()=>R.setOC(await init({wasmBinary:await readFile(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url))})));
const near=(x,y)=>assert.ok(Math.abs(x-y)<.001,x+' vs '+y);
const base={...defaults,kind:'extrusion',id:'block',name:'プレート',width:60,height:38,depth:15};
const centers=[[-14,-6],[11,4],[20,-8]];
const holes=centers.map(([x,y],i)=>({...base,operation:'cut',id:'hole'+i,target:base.id,hole:true,profile:'circle',diameter:6,depth:i?-8:-15,z:15,x,y:-y}));
const step={id:'section-A',...cutFromPoints('top','step-horizontal',centers,true)};
const diagonal={id:'section-B',...cutFromPoints('top','angled',centers.slice(0,2),true)};
const options={paper:'A4',orientation:'landscape',positions:{},name:'試験片',revision:'02',date:'',material:'',frame:true,
 viewSelection:['top','front','right'],isoMode:'hidden',layout:'compact',sections:[step]};
const saved=(dimensions,opts=options)=>({version:1,signature:'v1',targetMode:'visible',targets:['block'],scale:1,hidden:true,comment:'',dimensions,options:opts});
const op={type:'orthographic',targets:['block'],views:options.viewSelection};
const plate=()=>runOperation([base,...holes],{...op,sections:[step]});
const rect=(x,y,r,b)=>[[[x,y],[r,y],[x,b]],[[x,b],[r,y],[r,b]]];
const outline=(x,y,r,b)=>'M '+x+' '+y+' L '+r+' '+y+' L '+r+' '+b+' L '+x+' '+b+' Z';

test('angle and step picks keep the section on the selected points, translating all depths together',()=>{
 assert.equal(validCutPath(diagonal),true);
 near(diagonal.angle,158.19859);
 for(const p of centers.slice(0,2))near(cutPosition(diagonal,p),diagonal.coordinate);
 for(const p of centers)near(cutPosition(step,p),step.coordinate);
 const frame={scale:1},shape={visible:[],holeMachining:centers.map(center=>({center,radius:3}))};
 near(dragCutPick(step,shape,frame,[11,6],true,0),-4);
 near(dragCutPick(step,shape,frame,[11,4.25],false,0),-6);
 assert.ok(Number.isFinite(pivotCutAngle(diagonal,[-30,-19,60,38],160).coordinate));
 assert.deepEqual(cutTrace(step,[-30,-19,60,38]),[[-30,-6],[-1.5,-6],[-1.5,4],[15.5,4],[15.5,-8],[30,-8]]);
 assert.throws(()=>cutFromPoints('top','step-horizontal',[[2,1],[2,9]]));
 assert.throws(()=>cutFromPoints('top','angled',[[0,0],[0,0]]));
 assert.equal(validCutPath({...diagonal,angle:180}),false);
 assert.throws(()=>readDrawingState(saved([],{...options,sections:[{...step,steps:[{at:0,offset:0}]}]})));
 assert.deepEqual(readDrawingState(saved([],{...options,sections:[step,diagonal]})).options.sections,[step,diagonal]);
});

test('cap seam cleanup leaves actual material boundaries on a partially open fold',()=>{
 const view={visible:['M 5 0 L 5 8'],hidden:[],triangles:[...rect(0,0,5,8),...rect(5,0,10,4)]};
 clearSectionSeams(view,[{at:5}],[1,0]);
 assert.deepEqual(drawingCurves(view.visible).lines,[{a:[5,4],b:[5,8]}]);
});

test('both directions of native cuts, hatch voids and progressive previews use actual geometry',()=>{
 const updates=[];
 const cuts=[step,diagonal,...[step,diagonal].map(s=>({...s,id:s.id+'-flip',reverse:false}))];
 const data=runOperation([base,...holes],{...op,sections:cuts,progressive:true},u=>{if(u.preview)updates.push(u.preview);});
 assert.deepEqual(data.sectionErrors,{});
 assert.equal(updates.filter(u=>u.mask).length,3);
 assert.ok(updates.slice(0,3).every(u=>u.mask.some(n=>n>0)));
 assert.ok(updates.slice(3,6).every(u=>u.paths.length&&!u.hidden));
 assert.ok(updates.slice(6).some(u=>u.hidden&&u.paths.length));
 const pick=productionCuts(data)[0];assert.deepEqual(pick.cut,cutFromPoints('top','step-horizontal',centers,true));
 for(const cut of cuts){
  const view=data.views[cut.id];assert.ok(view.triangles.length);
  const measures=sectionMeasurements(data,cut);
  assert.ok(measures.some(m=>m.title==='穴深さ'&&dimensionValue(m)===8));
  assert.ok(measures.some(m=>m.title==='底厚'&&dimensionValue(m)===7));
  assert.equal(measures.filter(m=>m.diameterSymbol).length,cut.steps?3:2);
  if(cut.steps){
   const sign=cut.reverse?1:-1;
   assert.deepEqual(sectionMaterial(view.triangles,0,11*sign),[[-7,0]]);
   assert.deepEqual(sectionMaterial(view.triangles,0,-14*sign),[]);
   const lines=drawingCurves(view.visible).lines;
   for(const t of cut.steps)assert.ok(!lines.some(l=>l.a[0]===t.at*sign&&l.b[0]===t.at*sign));
  }
 }
});

test('ordinary side and top cuts preserve the depth direction on all six views',()=>{
 const stock={...base,width:30,height:30,depth:30,z:-15};
 for(const name of drawingProjectionNames){
  const cuts=['horizontal','vertical'].flatMap(orientation=>[false,true].map(reverse=>({
   id:'section-'+orientation+Number(reverse),view:name,orientation,reverse,coordinate:0,
  })));
  const data=runOperation([stock],{...op,views:[name],sections:cuts});
  assert.deepEqual(data.sectionErrors,{});
  for(const s of cuts){
   const v=data.views[s.id];near(v.viewBox[2],30);near(v.viewBox[3],30);
   assert.deepEqual(sectionMeasurements(data,s),[]);
  }
 }
});

test('a stepped bore distinguishes thread length, machining depth, wall, final bore and bottom',()=>{
 const s={id:'section-A',...cutFromPoints('top','horizontal',[[0,0]],true)};
 const triangles=[];
 for(const [a,b,r,R] of [[-31,-21,10.4775,13.5],[-21,-15,10.4775,17],[-15,-12,5,17],[-12,-2,5,10.4775],[-2,0,2.25,10.4775]]){
  triangles.push(...rect(-R,a,-r,b),...rect(r,a,R,b));
 }
 const thread={id:'thread',bodyId:'block',end:'high',diameter:20.955,major:10.4775,pitch:25.4/14,length:14.5,pipeSize:'1/2'};
 const top={visible:[],viewBox:[-17,-17,34,34],holeMachining:[{center:[0,0],radius:10.4775,thread}]};
 const section={visible:[],viewBox:[-17,-31,34,31],triangles};
 const data={views:{top,[s.id]:section},threads:[{...thread,internal:true,origin:[0,0,16.5],axis:[0,0,1]}]};
 const measurements=sectionMeasurements(data,s);
 const values=title=>measurements.filter(m=>m.title===title).map(d=>Number(dimensionValue(d).toFixed(4)));
 assert.deepEqual(values('ねじ加工深さ'),[14.5]);
 assert.deepEqual(values('穴深さ'),[16]);assert.deepEqual(values('底厚'),[2]);
 assert.deepEqual(values('穴径'),[10,4.5]);assert.ok(values('壁厚').includes(3.0225));
 data.threads.push({...thread,internal:false,origin:[0,0,0],axis:[0,0,1],length:12});
 const combined=sectionMeasurements(data,s);
 assert.equal(combined.filter(d=>d.title==='おねじ長さ'&&dimensionValue(d)===12).length,1);
 assert.ok(!combined.some(d=>d.title==='外側の段差'&&dimensionValue(d)===12));
 // The two shoulders are dimensioned on FRONT, where projected
 // fillets may remove the nominal end points from the edge list.
 section.plane={horizontal:[1,0,0],vertical:[0,0,-1]};
 data.views.front={viewBox:section.viewBox,visible:[]};
 const projected=combined.filter(m=>m.shoulder).map(m=>({...m,view:'front',feature:'production-section',
  measurement:m.title,review:true,at:[-23,m.a[1]]}));
 const checked=followProductionDimensions(data,projected,[s]);
 assert.deepEqual(checked.map(d=>dimensionValue(d)),[10,9]);
 assert.ok(checked.every(d=>!d.review));
 assert.ok(followProductionDimensions(data,projected,[]).every(d=>d.review));
 const d={...measurements[0],feature:'production-section',measurement:'ねじ加工深さ',view:s.id,at:[22,-23.75],review:true};
 data.threads[0].length=13;
 const [updated]=followProductionDimensions(data,[d],[s]);
 near(dimensionValue(updated),13);assert.equal(updated.review,undefined);
});

test('an edited bore keeps its own depth reference when two equal holes diverge',()=>{
 const data=plate(),cut=step.id,opts={...options,positions:productionLayout(data,options).positions};
 const sheet=drawingSheet(data,1,true,[],'',opts);
 const candidates=productionCandidates(data,sheet,opts);
 const depth=candidates.find(i=>i.title==='穴深さ').dimension;
 const idx=holes.findIndex(f=>f.x===depth.a[0]+3);
 assert.ok(idx>0);
 const revised=runOperation([{...base,width:68},...holes.map((h,i)=>i===idx?{...h,depth:-10}:h)],{...op,sections:[step]});
 const d={...depth,at:[34,-11]};
 const refs={[cut]:{box:data.views[cut].viewBox}};
 const [next]=followProductionDimensions(revised,[d],[step],undefined,undefined,refs);
 near(dimensionValue(next),10);near(next.at[0],38);
 const box=data.views[cut].viewBox.slice();box[2]+=1e-6;
 const [stable]=followProductionDimensions(data,[d],[step],undefined,undefined,{[cut]:{box}});
 assert.deepEqual(stable.at,d.at);
 const other=productionCandidates(revised,sheet,{...opts,dimensions:[next]});
 assert.ok(other.some(i=>i.title==='穴深さ'&&dimensionValue(i.dimension)===8));
 assert.ok(!other.some(i=>i.title==='穴深さ'&&dimensionValue(i.dimension)===10));
});

test('wrench flats, 45-degree chamfers and fillets exclude plain boxes and inset lips',()=>{
 const shape=visible=>productionDetails({visible,viewBox:[-17,-17,34,34]});
 assert.equal(shape([outline(-10,-5,10,5)]).flats.length,0);
 const circle=r=>'M '+r+' 0 A '+r+' '+r+' 0 0 1 -'+r+' 0 A '+r+' '+r+' 0 0 1 '+r+' 0 Z';
 const chord=(x,y)=>'M '+x+' '+(-y)+' L '+x+' '+y;
 const details=shape([circle(17),circle(16.5),chord(-13.5,Math.sqrt(17**2-13.5**2)),chord(13.5,Math.sqrt(17**2-13.5**2)),
  chord(-13,Math.sqrt(16.5**2-13**2)),chord(13,Math.sqrt(16.5**2-13**2))]);
 assert.deepEqual(details.flats.map(f=>f.width),[27]);
 const hex=Array.from({length:6},(_,i)=>[10*Math.cos(i*Math.PI/3+.21),10*Math.sin(i*Math.PI/3+.21)]);
 const flat=shape(['M '+hex.map(p=>p.join(' ')).join(' L ')+' Z']).flats;
 assert.equal(flat.length,1);near(flat[0].width,10*Math.sqrt(3));assert.equal(flat[0].kind,'aligned');
 assert.deepEqual(shape(['M 0 10 L 0 0.5 L 0.5 0 L 12 0 L 12 10']).finish.map(f=>f.text),['C0.5']);
 assert.deepEqual(shape(['M 0 10 L 0 2 A 2 2 0 0 1 2 0 L 10 0']).finish.map(f=>f.text),['R2']);
 assert.deepEqual(shape(['M 0 10 L 0 2 L 1 0 L 10 0']).finish,[]);
});

test('independent tolerances round trip without grouping different limits or accepting reversed limits',()=>{
 const d={view:'front',kind:'horizontal',a:[0,0],b:[27,0],at:[0,9],deviations:{upper:.2,lower:-.1}};
 assert.equal(dimensionLabel(d),'27 +0.2 / −0.1');
 assert.equal(dimensionLabel({...d,deviations:undefined,tolerance:0.1}),'27 ±0.1');
 assert.equal(dimensionLabel({...d,kind:'angle',vertex:[0,0],a:[0,2]}),'90° +0.2° / −0.1°');
 assert.deepEqual(readDrawingState(saved([d])).dimensions,[d]);
 for(const wrong of [{...d,tolerance:.1},{...d,deviations:{lower:.2,upper:.1}},{...d,deviations:{lower:NaN,upper:1}}])
  assert.throws(()=>readDrawingState(saved([wrong])));
 const c={kind:'diameter',view:'top',center:[1,1],radius:1,at:[5,6],deviations:d.deviations};
 assert.equal(groupDrawingDimensions([c,{...c,center:[8,1],deviations:{lower:0,upper:.2}}]).length,2);
});

test('drawing comparison ignores sheet placement, detects edited solids and rejects malformed stored rows',()=>{
 const stock=runOperation([base],op);
 const after=runOperation([{...base,width:65}],op);
 const d={view:'front',kind:'horizontal',a:[0,0],b:[60,0],at:[0,8]};
 const snap=(model,scale,dim)=>drawingChangeSnapshot(model,drawingSheet(model,scale,true,[dim],'',options),{dimensions:[dim]});
 const original=snap(stock,1,d);
 const moved=drawingChanges(original,snap(stock,2,{...d,at:[3,9]}));
 assert.equal(moved.dimensions.length,0);assert.equal(moved.views.length,0);
 const changes=drawingChanges(original,snap(after,1,{...d,b:[65,0]}));
 assert.ok(changes.views.some(x=>x.added.length&&x.removed.length));
 assert.equal(changes.dimensions[0].before,'60');assert.equal(changes.dimensions[0].after,'65');
 assert.ok(readDrawingState(saved([d],{...options,comparison:original})).options.comparison);
 original.views.front.lines.push(['<script>']);
 assert.throws(()=>readDrawingState(saved([d],{...options,comparison:original})));
});

test('one-click suggestions are editable, omit unsupported guesses and do not duplicate on repeat',()=>{
 const data=plate(),layout=productionLayout(data,options);
 assert.ok(layout.scale>0);assert.equal(layout.positions.top[0],layout.positions.front[0]);
 const o={...options,positions:layout.positions};
 const sheet=drawingSheet(data,layout.scale,true,[],'',o);
 const all=productionCandidates(data,sheet,o);
 assert.ok(all.some(i=>i.title==='穴深さ'));assert.ok(all.some(i=>i.title==='穴中心位置'));
 assert.ok(!all.some(i=>i.group==='finish'||i.group==='flat'));
 const result=placeProductionItems(all,sheet,[],[]);
 assert.equal(result.skipped,0);assert.equal(result.dimensions.length,all.length);
 const next=drawingSheet(data,layout.scale,true,result.dimensions,'',o);
 assert.equal(productionCandidates(data,next,{...o,...result}).length,0);
 assert.ok(readDrawingState(saved(result.dimensions,o)));
 assert.doesNotMatch(next.svg,/data-(?:production|change)-overlay/);
});
