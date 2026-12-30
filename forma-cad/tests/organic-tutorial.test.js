import test from 'node:test';
import assert from 'node:assert/strict';
import {courses,readProgress,writeProgress,checkpoint,practiceModel,applyStroke} from '../src/organic-tutorial-plan.js';
import {practiceEngine} from '../src/organic-tutorial-scene.js';
import {organicSurface} from '../src/organic-field.js';
import {organicPreset} from '../src/organic-profile.js';
import {previewSize} from '../src/organic-beginner.js';
import {courseList,lessonPanel,summaryPanel} from '../src/organic-tutorial-panels.js';
import {searchCommands} from '../src/command-search.js';
import {faceState} from '../src/organic-face.js';

const [rabbit,cub,kakapo]=courses;
const path=[[-2,-15,29,0,-1,0],[0,-15,29,0,-1,0],[2,-15,29,0,-1,0]];
const setup=()=>{
 const calls=[];
 const kernel={async run(history,spec,options){
  assert.deepEqual(history,[]);
  assert(options.signal&&options.foreground);
  calls.push(spec.type);
  const mesh=organicSurface(spec);
  return {outputs:[mesh],info:mesh};
 }};
 return {engine:practiceEngine(kernel,{nozzleDiameter:.6,layerHeight:.24}),calls};
};
const signal=()=>new AbortController().signal;

test('command search finds organic modeling by the tutorial, all three titles and sample names',()=>{
 const rows=[{name:'スカルプト'},{name:'有機造形'},{name:'立体編集'}];
 const queries=['チュートリアル','うさぎ','ウサギ','こぐま','かかぽ','カカポ','うさぎ 練習',...courses.map(c=>c.name)];
 for(const query of queries)assert.equal(searchCommands(rows,query)[0],rows[1],query);
});
test('each exercise has a unique action, a hint, feedback and its own progress',()=>{
 const entries=new Map(),storage={getItem:key=>entries.get(key),setItem:(k,v)=>entries.set(k,v)};
 const p=readProgress(storage);
 assert.equal(Object.keys(p).length,3);
 for(const c of courses){
  assert.equal(new Set(c.steps.map(s=>s.id)).size,c.steps.length);
  assert(c.steps.every(s=>s.title&&s.task&&s.hint&&s.done));
  assert.equal(p[c.id].cursor,0);
 }
 p.rabbit={cursor:5,values:{angle:23},finished:false};
 p.cub={cursor:6,values:{dab:path,polish:path},finished:false};
 p.kakapo={cursor:5,values:{},finished:true};
 assert(writeProgress(storage,p));
 assert.equal(entries.size,1);assert.deepEqual(readProgress(storage),p);
 const html=courseList(p,true);
 assert.match(html,/1 \/ 3 完了/);assert.match(html,/review-kakapo/);
 assert(!/draft|geometry|features/.test([...entries.values()][0]));
 assert.equal(writeProgress(null,p),false);
});
test('the last completed model is available even during a repeat attempt',()=>{
 const p=readProgress(null);
 p.rabbit=checkpoint(rabbit,p.rabbit,6,{angle:26});
 p.rabbit=checkpoint(rabbit,p.rabbit,0,{});
 p.rabbit=checkpoint(rabbit,p.rabbit,4,{angle:18});
 const saved=readProgress({getItem:()=>JSON.stringify(p)});
 assert.deepEqual(saved.rabbit.completed,{angle:26});
 assert.match(courseList(saved,true),/review-rabbit/);
 assert.equal(saved.rabbit.values.angle,18);
 saved.rabbit=checkpoint(rabbit,saved.rabbit,6,{angle:18});
 assert.equal(saved.rabbit.completed,undefined);
 assert.equal(saved.rabbit.values.angle,18);
});
test('malformed checkpoints never become CAD commands or raw HTML and can be restarted',()=>{
 const storage={getItem:()=>JSON.stringify({
  rabbit:{cursor:6,values:{angle:'<b>bad</b>',targets:['x']}},
  cub:{cursor:7,values:{dab:[[Infinity,0,0,0,0,0]],polish:path}},
  kakapo:{cursor:999,values:{type:'other',name:'<b>bad</b>'}}
 })};
 const p=readProgress(storage);
 assert.equal(p.rabbit.cursor,3);assert.equal(p.cub.cursor,1);assert.equal(p.kakapo.cursor,0);
 assert.deepEqual(p.rabbit.values,{});assert.deepEqual(p.kakapo.values,{});
 assert.doesNotMatch(courseList(p,false),/<b>bad/);
 assert.deepEqual(readProgress({getItem:()=>'{'}),readProgress(null));
 assert.throws(()=>applyStroke(organicPreset('cub'),'dab',[]));
});
test('all 18 practice checkpoints can render with real CAD geometry and no active feature list',async()=>{
 const {engine}=setup();
 for(const c of courses){
  const values={angle:18,dab:path,polish:path};
  for(const i of c.steps.keys()){
   const m=await engine.model(c,i,values,signal());
   assert(m.dims?.every(x=>x>0));
   assert(m.mesh.triangles?.length>0);
   const html=lessonPanel(c,i,m.s,m.dims);
   assert(html.includes(c.steps[i].title));
   assert.doesNotMatch(html,/undefined|NaN/);
  }
  const m=await engine.model(c,c.steps.length,values,signal());
  assert(!m.s.id&&!m.s.tutorial&&!m.s.targets?.length);
  assert.match(summaryPanel(c,m.dims,true),/この形で編集する/);
  assert.doesNotMatch(summaryPanel(c,m.dims,false),/data-tutor="use"/);
  engine.reset();
 }
});
test('going back and replaying a pose never accumulates scaling, mouth regions or stray targets',async()=>{
 const {engine,calls}=setup();
 for(const angle of [15,20,38]){
  const first=await engine.model(rabbit,6,{angle},signal());
  assert.equal(first.s.animal,'rabbit');assert.equal(first.s.ears.angle,angle);
  assert.equal(first.s.quickPose.name,'wave');assert(faceState(first.s).mouth);
  const count=calls.length;
  const repeat=await engine.model(rabbit,6,{angle},signal());
  assert.equal(calls.length,count);
  assert.deepEqual(repeat.s,first.s);
  assert.deepEqual(repeat.mesh.vertices,first.mesh.vertices);
  const back=await engine.model(rabbit,3,{angle},signal());
  assert.equal(back.s.ears.angle,11);assert(!back.s.quickPose);
 }
});
test('brush exercise undo restores the exact mesh, redo replays one protected stroke',async()=>{
 const {engine}=setup(),values={dab:path,polish:path};
 const at=n=>engine.model(cub,n,values,signal());
 const before=await at(1),dab=await at(2),undo=await at(3),redo=await at(4),done=await at(7);
 assert.notDeepEqual(dab.mesh.vertices,before.mesh.vertices);
 assert.deepEqual(undo.mesh.vertices,before.mesh.vertices);
 assert.deepEqual(redo.mesh.vertices,dab.mesh.vertices);
 assert.equal(redo.s.surface.length,1);
 assert.deepEqual(done.s.surface.map(q=>q.brush),['inflate','smooth']);
 assert(done.s.surface.every(q=>q.protectFace));
 assert.notDeepEqual(done.mesh.vertices,dab.mesh.vertices);
});
test('print exercise uses the actual layer and nozzle and fits the monochrome model to 80 mm',async()=>{
 const {engine}=setup(),sig=signal();
 const m=await engine.model(kakapo,4,{},sig);
 assert(Math.abs(m.dims[2]-80)<.05);assert(m.s.monochrome);
 assert.deepEqual(m.s.sizeLock,{axis:2,mm:80});
 assert(m.info.relief.depths.length>0);
 const report=await engine.diagnose(m,sig,()=>{});
 assert.equal(report.nozzle,.6);assert.equal(report.layerHeight,.24);
 assert.equal(report.checks.length,4);assert(report.checks.every(q=>!q.warn));
 const other=await practiceModel(kakapo,1,{},s=>({outputs:[organicSurface(s)]}));
 assert(!other.sizeLock&&!other.monochrome);
 assert(Math.abs(previewSize([organicSurface(other)])[2]-80)<.05);
 // A preview-only mesh is not enough to mark the final "create" task as complete.
 await assert.rejects(engine.solid(m.s,sig),/80 mm/);
});
test('interrupted exercises do not display stale worker results',async()=>{
 const control=new AbortController();
 const engine=practiceEngine({run:async()=>{
  control.abort();return {outputs:[]};
 }});
 await assert.rejects(engine.model(cub,0,{},control.signal),{name:'AbortError'});
 await assert.rejects(engine.model(cub,0,{},control.signal),{name:'AbortError'});
});
