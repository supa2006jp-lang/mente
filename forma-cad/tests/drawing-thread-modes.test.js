import assert from 'node:assert/strict';
import {before,test} from 'node:test';
import {readFile} from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {defaults} from '../src/geometry.js';
import {runOperation} from '../src/kernel.js';
import {threadDisplaySettings,threadDisplayKey,validThreadDisplay,threadModeFor,aggregateThreads,
 fastestDrawingSettings,threadTableCSV,drawingThreadParts} from '../src/drawing-thread-settings.js';
import {threadListPages} from '../src/drawing-thread-panel.js';
import {automaticShaftLeader,threadSideAt,reconcileDrawingThreadLeaders} from '../src/drawing-thread-annotations.js';
import {drawingSheet} from '../src/drawing-sheet.js';
import {drawingCurves} from '../src/drawing-curves.js';
import {pipeThreadFields,pipeProfile} from '../src/pipe-thread.js';
import {readDrawingState} from '../src/drawing-state.js';

before(async()=>R.setOC(await init({wasmBinary:await readFile(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url))})));
const cad=(items,spec)=>({kind:'cadop',name:spec.id,id:spec.id,spec,...runOperation(items,spec)});
const stock={...defaults,kind:'extrusion',id:'pin',profile:'circle',name:'軸',diameter:8,depth:18};
const male={type:'thread',id:'shaft',target:'pin',profile:'metric60',threadVersion:2,surfacePoint:[4,0,17.95],
 fullLength:false,length:12.5,offset:1.5,pitch:1.25};
const project=(steps,targets,settings,extra={})=>runOperation(steps,{type:'orthographic',targets,
 views:['front','top','right'],threadDisplay:{...threadDisplaySettings(),...settings},...extra});
const saved={version:1,signature:'key',targetMode:'visible',targets:['pin'],scale:1,hidden:true,comment:'',dimensions:[],
 options:{positions:{},paper:'A4',orientation:'landscape',frame:true,name:'',material:'',date:''}};
const read=options=>readDrawingState({...saved,options:{...saved.options,...options}}).options;

test('new drawings use slanted strokes, earlier drawings preserve their exact or ring mode',()=>{
 assert.equal(threadDisplaySettings().metric,'slanted');
 assert.equal(threadDisplaySettings({}).pipe,'exact');
 assert.equal(threadDisplaySettings({simplifyMetricThreads:true}).metric,'parallel');
 const s={metric:'exact',pipe:'exact',bodies:[{id:'pin',mode:'exact'}],timeout:5};
 assert.deepEqual(read({threadDisplay:s}).threadDisplay,s);
 assert.equal(threadDisplayKey({threadDisplay:s}),threadDisplayKey({threadDisplay:{...s,timeout:0}}));
 const parts=[{id:'pin',families:['metric']},{id:'tube',families:['pipe']}];
 const fast=fastestDrawingSettings(s,parts);
 assert.equal(fast.metric,'exact');assert.equal(fast.pipe,'parallel');
 assert.equal(threadModeFor(fast,'pin',pipeProfile),'exact');
 assert.equal(threadModeFor(fast,'tube',pipeProfile),'parallel');
 assert.equal(fastestDrawingSettings(fast,parts),null);
 assert.equal(s.pipe,'exact');
 for(const bad of [{metric:'rough'},{pipe:'toString'},{timeout:'5'},{timeout:-1},
  {bodies:[...s.bodies,...s.bodies]},{bodies:[{id:'pin',mode:'auto'}]}]){
  assert.equal(validThreadDisplay({...s,...bad}),false);
  assert.throws(()=>read({threadDisplay:{...s,...bad}}));
 }
});

test('the slanted crest has the specified lead and hand without changing the CAD shape or the dimension edges',()=>{
 for(const leftHand of [true,false]){
  const features=[stock,cad([stock],{...male,leftHand})],original=JSON.stringify(features);
  const data=project(features,['pin'],{}, {sections:[{id:'section-1',view:'top',orientation:'horizontal',coordinate:0,reverse:true}]});
  const v=data.views.front,ink=v.threadInk[0],lines=drawingCurves([ink.thin]).lines;
  assert.equal(ink.mode,'slanted');
  assert.equal(Object.keys(v.threadContours).length,2);
  assert.ok(lines.length>=10);
  assert.ok(Math.abs(lines[0].b[1]-lines[0].a[1]-(leftHand?1:-1)*male.pitch/2)<1e-5);
  assert.ok(Math.abs(lines[0].a[1]-lines[2].a[1]-male.pitch)<1e-5);
  assert.equal(data.threads.length,1);assert.equal(data.threads[0].leftHand,leftHand);
  assert.equal(data.threads[0].offset,1.5);
  assert.equal(data.views['section-1'].threadInk[0].thin.length>0,true);
  const sheet=drawingSheet(data,3,false);
  assert.match(sheet.svg,/data-thread-mode="slanted"/);
  assert.ok(!sheet.svg.includes('NaN'));
  assert.ok(!sheet.svg.includes('data-thread-highlight'));
  assert.ok(JSON.stringify(features)===original);
  const side=threadSideAt(v,[3,-10],.15);
  assert.ok(side);assert.equal(threadSideAt(v,[3,-2],.15),undefined);
  const note={...automaticShaftLeader(sheet,'front',side),id:'leader-first'};
  assert.equal(note.text,'M8×1.25\nねじ長さ 12.5 mm · '+(leftHand?'左ねじ':'右ねじ'));
  assert.equal(read({leaders:[note]}).leaders[0].threadRef.end,'side');
  assert.throws(()=>read({leaders:[{...note,threadAt:2}]}));
  assert.equal(reconcileDrawingThreadLeaders([note],{})[0].review,true);
  const draft=project(features,['pin'],{metric:'draft'});
  const [kept]=reconcileDrawingThreadLeaders([{...note,review:true}],draft.views);
  assert.equal(kept.text,note.text);assert.equal(kept.review,undefined);
  assert.deepEqual(kept.at,note.at);
  assert.ok(draft.views.front.threadInk[0].thin);
  assert.ok(draft.views.front.threadInk[0].bold);
  assert.ok(!draft.views.front.threadContours);
  const arc=drawingCurves([draft.views.top.threadInk[0].thin]).lines;
  const a=arc[0].a,b=arc.at(-1).b;
  assert.ok(Math.abs(a[0]*b[0]+a[1]*b[1])<.001);
  assert.ok(arc.length>=64);
  assert.deepEqual(v.visible,draft.views.front.visible);
 }
});

test('a part override applies to both families on its own solid and a through thread counts only once',()=>{
 const g=pipeThreadFields('1/8');
 const tube={...stock,id:'tube',mode:'thin',side:'inside',diameter:g.diameter,depth:3,wall:(g.diameter-6)/2};
 const tap={...male,id:'tap',target:'tube',pitch:1,surfacePoint:[3,0,2.95],fullLength:true,offset:0};
 const outer={...tap,...g,id:'outer',stockDiameter:g.diameter,surfacePoint:[g.diameter/2,0,.05],fullLength:false,length:1.6};
 const features=[tube,cad([tube],tap)];
 features.push(cad(features,outer));
 const data=project(features,['tube'],{metric:'parallel',pipe:'exact',bodies:[{id:'tube',mode:'draft'}]});
 assert.deepEqual(data.threads.map(t=>t.mode),['draft','draft']);
 assert.deepEqual(data.simplifiedMetricThreads,['tube']);assert.deepEqual(data.simplifiedPipeThreads,['tube']);
 assert.deepEqual(aggregateThreads(data.threads).map(r=>[r.type,r.size,r.count]),[['おねじ','G 1/8',1],['めねじ','M6',1]]);
 assert.ok(data.views.top.threadReplaced.visible.length);
 assert.equal(data.views.top.threadInk.length,2);
 assert.equal(data.threadParts[0].reason,undefined);
 assert.equal(drawingThreadParts(features,['unrelated']).length,0);
});

test('later cutting blocks replay, but only surviving, confirmed tapped holes remain in the schedule',()=>{
 const plate={...defaults,kind:'extrusion',name:'台座',id:'plate',width:44,height:38,depth:12};
 const hole={...defaults,kind:'extrusion',name:'下穴',id:'hole',target:'plate',hole:true,
  profile:'circle',operation:'cut',diameter:6,z:12,depth:-5};
 const tap={...male,target:'plate',pitch:1,surfacePoint:[3,0,9],fullLength:true,offset:0};
 const features=[plate,hole,cad([plate,hole],tap)];
 for(const [x,diameter,count] of [[10,3,1],[0,9,0]]){
  const data=project([...features,{...hole,id:'cut',x,diameter,depth:-12}],['plate'],{},{views:['front']});
  assert.match(data.threadParts[0].reason,/後加工/);
  assert.ok(!data.simplifiedMetricThreads);
  assert.equal(data.views.front.threadRegions[0].bodyId,'plate');
  assert.equal(data.threads.length,count);
  if(count)assert.equal(aggregateThreads(data.threads)[0].size,'M6');
 }
});

test('a through bore does not expose the thread on the opposite end of a stepped mount',()=>{
 const features=[{...stock,diameter:6,depth:4},
  {...stock,operation:'join',target:'pin',id:'flange',diameter:16,z:4,depth:8},
  {...stock,operation:'cut',target:'pin',id:'sensor',diameter:2,z:12,depth:-12},
  {...stock,operation:'cut',target:'pin',id:'mouth',diameter:6,z:12,depth:-4}];
 for(const [id,z] of [['tap',11.95],['bolt',.05]]){
  features.push(cad(features,{...male,id,fullLength:true,surfacePoint:[3,0,z],pitch:1,offset:0}));
 }
 const data=project(features,['pin'],{metric:'draft'},{views:['top','bottom']});
 const {top,bottom}=data.views;
 assert.equal(data.threads.length,2);
 assert.equal(top.threadInk.length,1);assert.equal(bottom.threadInk.length,1);
 assert.ok(top.threadInk[0].bold);assert.equal(bottom.threadInk[0].bold,'');
 assert.equal(top.threadShafts,undefined);
 assert.equal(top.holeMachining.find(h=>h.thread)?.thread.id,'tap');
 assert.equal(bottom.threadShafts.length,1);
});

test('schedule groups by hand, pitch, length and kind, and exports UTF-8 spreadsheet data and paginated A4',()=>{
 const thread={diameter:10,pitch:1.5,length:6,internal:true};
 const rows=aggregateThreads([thread,{...thread,length:6+1e-9},{...thread,leftHand:true},{...thread,pitch:1.25},
  {...thread,length:5},{...thread,internal:false}]);
 assert.equal(rows.length,5);assert.deepEqual(rows.map(r=>r.count).sort(),[1,1,1,1,2]);
 const csv=threadTableCSV(rows);
 assert.ok(csv.startsWith('\uFEFF"種類"'));assert.match(csv,/"左ねじ"/);
 const many=aggregateThreads(Array.from({length:25},(_,i)=>({...thread,length:i+1})));
 const pages=threadListPages(many,'A&B <pin>',1);
 assert.equal(pages.length,2);
 for(const [index,page] of pages.entries()){
  assert.equal(page.width,210);assert.equal(page.height,297);assert.ok(page.svg.includes(index+1+' / 2'));
  assert.ok(page.svg.includes('A&amp;B &lt;pin&gt;'));assert.ok(page.svg.includes('要確認'));
  assert.ok(page.svg.includes('合計 25 か所'));
  assert.equal((page.svg.match(/>M10</g)||[]).length,index?1:24);
 }
});
