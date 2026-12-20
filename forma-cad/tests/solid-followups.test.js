import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Vector3,LineSegments,BufferGeometry,Float32BufferAttribute} from 'three';
import {defaults,rebuild} from '../src/geometry.js';
import {worldPoint,planarFace} from '../src/frames.js';
import {bodyEdges} from '../src/body-edges.js';
import {faceAroundHole,repeatHolePoint,shiftedFaceGrid} from '../src/solid-hole-grid.js';
import {patternPoints,orientSlot,patternPlan,patternDefaults} from '../src/solid-hole-pattern.js';
import {holeInspection} from '../src/solid-hole-section.js';
import {closedEdgeLoops} from '../src/solid-edge-loop.js';
import {machiningImpact} from '../src/solid-impact.js';
import {machiningPresets,presetSettings} from '../src/solid-presets.js';
import {repeatFeature,savedHoleOptions} from '../src/solid-quick-edit.js';
import {capBoltPreset} from '../src/cap-bolt.js';

const part={...defaults,id:'plate',name:'板',kind:'extrusion',width:60,height:40,depth:10};
const hole={...defaults,kind:'extrusion',id:'first',profile:'circle',target:'plate',hole:true,operation:'cut',x:-13,y:-8,z:10,depth:-6,diameter:4};
const face={plane:'CUSTOM',frame:{u:[1,0,0],v:[0,1,0],n:[0,0,1]},offset:10,
 outer:[[-30,-20],[30,-20],[30,20],[-30,20]],holes:[],area:2400,sourceIds:[]};
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b);
const dispose=ms=>{for(const m of ms.values())m.traverse(x=>x.geometry?.dispose());};

test('the original bore is the zero of the painted grid and the snap on inclined faces',()=>{
 const c=Math.SQRT1_2,origin=[-13.2,-8.5];
 for(const f of [face,{...face,frame:{u:[0,1,0],v:[-c,0,c],n:[c,0,c]},offset:-7.2}]){
  const raw=worldPoint(f,[.3,4]),target=worldPoint(f,[-3.2,1.5]);
  const grid=shiftedFaceGrid(f,10,origin).grid;
  try{
   assert.ok(grid.position.distanceTo(worldPoint(f,origin))<.025);
   const snapped=repeatHolePoint(f,raw,10,{diameter:4},origin);
   assert.ok(snapped.point.distanceTo(target)<1e-6);
   assert.ok(repeatHolePoint(f,raw,0,{diameter:4},origin).point.distanceTo(raw)<1e-6);
   assert.ok(repeatHolePoint(f,raw,10,{diameter:4}).point.distanceTo(worldPoint(f,[0,0]))<1e-6);
   const positions=grid.geometry.attributes.position;
   grid.updateMatrixWorld(true);
   let matches=0;
   for(let i=0;i<positions.count;i+=2){
    const [a,b]=[i,i+1].map(j=>new Vector3().fromBufferAttribute(positions,j).applyMatrix4(grid.matrixWorld));
    if(a.distanceTo(target)+b.distanceTo(target)-a.distanceTo(b)<.001)matches++;
   }
   assert.equal(matches,2);
  }finally{grid.geometry.dispose();grid.material.dispose();}
 }
});

test('mirror, rectangular, linear and radial copies count the existing hole once',()=>{
 const src={face:{...face,outer:[[10,5],[50,5],[50,25],[10,25]]},uv:[45,20]};
 const params=patternDefaults(src,10);
 assert.deepEqual([params.cu,params.cv,params.du,params.dv],[30,15,-10,-10]);
 const coords=(mode,p={})=>patternPoints(src.uv,mode,{...params,...p}).map(e=>e.uv);
 assert.deepEqual(coords('mirrorU'),[[15,20]]);
 assert.deepEqual(coords('mirrorV'),[[45,10]]);
 assert.deepEqual(coords('corners'),[[15,20],[45,10],[15,10]]);
 assert.deepEqual(coords('matrix',{cols:3}),[[35,20],[25,20],[45,10],[35,10],[25,10]]);
 assert.deepEqual(coords('matrix',{cols:1}),[[45,10]]);
 assert.deepEqual(coords('line',{count:3,pitch:5,angle:-90}),[[45,15],[45,10]]);
 assert.deepEqual(coords('circle'),[[25,30],[15,10],[35,0]]);
 for(const [mode,p] of [['circle',{cv:20,cu:45}],['line',{count:1.5}],['matrix',{rows:80,cols:2}],
  ['matrix',{du:0}],['corners',{cu:45}],['circle',{units:0}],['line',{pitch:NaN}]]){
  assert.throws(()=>coords(mode,p));
 }
});

test('a transformed long hole mirrors and rotates in the local face without changing the source',()=>{
 const options={modifiers:{holeSlot:{travel:7,angle:30}}};
 const rotated={...face,frame:{u:[0,1,0],v:[-1,0,0],n:[0,0,1]}};
 const dir=(src,t)=>orientSlot(options,src,face,t).modifiers.holeSlot.angle;
 close(dir(face,{flipU:true}),150);close(dir(face,{flipV:true}),150);
 close(dir(face,{rotation:Math.PI/2}),120);close(dir(rotated,{flipV:true}),60);
 assert.equal(options.modifiers.holeSlot.angle,30);
});

test('no partial pattern crosses a hole, counterbore, plate edge or history limit',()=>{
 const ms=rebuild([part]),src={face,uv:[-13,-8],bodyId:'plate',hole};
 const plan=(p,settings=savedHoleOptions(hole),n=2)=>
  patternPlan(src,settings,'line',{count:3,pitch:13,angle:0,...p},ms,n);
 try{
  assert.equal(plan({}).plans.length,2,plan({}).error);
  const crowded=plan({pitch:3});
  assert.equal(crowded.plans.length,0);assert.ok(crowded.entries.every(e=>e.error));
  const edge=plan({pitch:20});
  assert.equal(edge.error,'');
  const wide=plan({pitch:20},savedHoleOptions({...hole,...capBoltPreset('M3')}));
  assert.equal(wide.plans.length,0);assert.ok(wide.entries[1].error);assert.ok(!wide.entries[0].error);
  assert.match(plan({pitch:25}).error,/端/);
  assert.match(plan({},undefined,149).error,/上限/);assert.equal(plan({},undefined,148).plans.length,2);
  src.face={...face,holes:[[[-2,-10],[2,-10],[2,-6],[-2,-6]]]};
  assert.equal(plan({}).plans.length,0);assert.ok(plan({}).entries[0].error);
 }finally{dispose(ms);}
});

test('choose either closed rim of a box; never follow a branch or a gap',()=>{
 const ms=rebuild([part]),mesh=ms.get('plate'),a=[-30,-20,10],b=[30,-20,10],pick={a,b};
 const outline=new LineSegments(bodyEdges(mesh.geometry));mesh.add(outline);
 try{
  for(const p of [pick,{a:b,b:a}]){
   const loops=closedEdgeLoops(mesh,p);
   assert.deepEqual(loops.map(e=>e.label),['上面','手前']);
   assert.deepEqual(loops.map(e=>e.hits.length),[4,4]);
   assert.deepEqual(loops.map(e=>e.hits.reduce((s,h)=>s+h.a.distanceTo(h.b),0)),[200,140]);
  }
  assert.deepEqual(closedEdgeLoops(mesh,{circle:true}),[]);
  mesh.visible=false;assert.deepEqual(closedEdgeLoops(mesh,pick),[]);mesh.visible=true;
  const c=[0,20,10],d=[20,15,10];
  for(const segments of [[a,b,b,c],[a,b,b,c,c,a,c,d]]){
   outline.geometry.dispose();outline.geometry=new BufferGeometry();
   outline.geometry.setAttribute('position',new Float32BufferAttribute(segments.flat(),3));
   assert.deepEqual(closedEdgeLoops(mesh,pick),[]);
  }
 }finally{dispose(ms);}
});

test('impact follows split and join references but skips independent and suppressed work',()=>{
 const op=(id,target,outputs=[])=>({id,kind:'cadop',spec:{type:'split',target},outputs:outputs.map(id=>({id}))});
 const history=[part,{...part,id:'other'},hole,op('split','plate',['extra']),op('only','other'),
  {...op('join','other',['result']),spec:{type:'join',target:'other',tools:['extra']}},
  {...op('skip','result'),suppressed:true},op('driven','result')];
 const impact=machiningImpact(history,['first'],['first','driven']);
 assert.deepEqual(impact.rows.map(e=>[e.feature.id,e.kind]),[['first','direct'],['split','later'],['join','later'],['driven','linked']]);
 assert.equal(impact.later,3);
 assert.deepEqual(impact.targets,['plate','extra','other','result']);
});

test('favorites preserve real dimensions, strip project references and place on a fresh body',()=>{
 let data='';
 const storage={getItem:()=>data,setItem:(key,value)=>data=value};
 const store=machiningPresets(storage);
 const cut={...hole,...capBoltPreset('M3'),holeThrough:true,holeChamfer:{entry:0,exit:.2,at:10}};
 const input={type:'hole',sourceId:'old',copy:true,options:{...savedHoleOptions(cut),
  partner:{id:'old'},links:'old',point:[9,9,9],modifiers:{target:'old'}}};
 store.save('取付用',input);
 assert.ok(!data.includes('old')&&!data.includes('point')&&!data.includes('"at"'));
 const entry=machiningPresets(storage).list()[0];assert.match(entry.detail,/M3.*貫通.*6.5 × 3.3/);
 const ms=rebuild([{...part,depth:17,id:'next'}]);
 try{
  const h=repeatFeature(entry.settings,{bodyId:'next',point:new Vector3(0,0,17),face:{...face,offset:17}},ms);
  assert.equal(h.target,'next');assert.ok(h.holeThrough);close(h.holeChamfer.at,17);
  for(const k of ['capBolt','counterboreDepth','counterboreDiameter','diameter'])assert.equal(h[k],cut[k]);
 }finally{dispose(ms);}
 const next={type:'fillet',value:2,sourceId:'old'};
 assert.ok(store.save('取付用',next).duplicate);assert.equal(store.list()[0].settings.type,'hole');
 store.save('取付用',next,true);assert.equal(store.list()[0].settings.type,'fillet');
 store.save('',{type:'chamfer',value:1});store.remove('取付用');assert.equal(store.list()[0].label,'面取り 1 mm');
 data='not-json';assert.deepEqual(store.list(),[]);
 data='[{"label":"bad","settings":{"type":"fillet","value":-1}}]';assert.deepEqual(store.list(),[]);
 assert.throws(()=>machiningPresets({setItem(){throw Error();},getItem:()=>null}).save('条件',next),/保存/);
});

test('a thread preset preserves pull and direction, never a previous surface or outputs',()=>{
 const spec={type:'thread',target:'unrelated',surfacePoint:[1,2,3],profile:'metric60',pitch:1.5,threadVersion:2,modeled:true,
  fullLength:false,length:5,offset:1,leftHand:true,threadCylinderOffset:-.12,threadFaceOffsets:[-.12,-.12,-.12,0]};
 const settings=presetSettings({type:'thread',spec,internal:true,diameter:10});
 const placed=repeatFeature(settings,{radius:5,internal:true,bodyId:'work',point:new Vector3(1,0,5)});
 assert.equal(placed.spec.target,'work');assert.deepEqual(placed.spec.surfacePoint,[1,0,5]);
 assert.deepEqual(placed.spec.threadFaceOffsets,spec.threadFaceOffsets);
 assert.equal(placed.spec.threadCylinderOffset,-.12);assert.equal(placed.spec.leftHand,true);
 assert.throws(()=>repeatFeature(settings,{radius:5,internal:false,point:new Vector3()}),/同じ径/);
});

test('a real blind bore is sectioned through its own axis and does not measure through a cavity',async()=>{
 const {setOC}=await import('replicad');
 const {default:init}=await import('../node_modules/replicad-opencascadejs/dist/replicad_single.js');
 const {runOperation}=await import('../src/kernel.js');
 setOC(await init({wasmBinary:await readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
 for(const through of [false,true]){
  const cut=through?{...hole,depth:-10.01,holeThrough:true}:hole;
  const f={...cut,cadResult:runOperation([part],{type:'extrusion',target:'plate',feature:cut})};
  const ms=rebuild([part,f]),view=new Vector3(0,1,-1).normalize();
  try{
   const {report,html,view:state}=holeInspection(cut,ms,view);
   assert.match(html,/svg/);assert.equal(state.target,'plate');
   if(through)assert.equal(report.bottom,null);else close(report.bottom,4);
   const n=new Vector3(...state.frame.n);
   close(n.dot(new Vector3(-13,-8,10)),state.offset);close(n.dot(new Vector3(-13,-8,0)),state.offset);
   assert.notEqual(state.reverse,holeInspection(cut,ms,view.clone().negate()).view.reverse);
   const target=faceAroundHole(ms.get('plate'),cut,hit=>planarFace(hit.object.geometry,hit.faceIndex));
   const src={face:target,bodyId:'plate',uv:[-13,-8],hole:cut};
   const p=patternPlan(src,savedHoleOptions(cut),'corners',patternDefaults(src,10),ms,2);
   assert.equal(p.plans.length,3);
   for(const plan of p.plans)close(plan.feature.depth,cut.depth);
   assert.match(patternPlan(src,savedHoleOptions(cut),'line',{count:3,pitch:1,angle:0},ms,2).error,/既存/);
   if(!through){
    const rear={...hole,id:'rear',z:0,depth:2,diameter:5};
    const other=rebuild([part,f,{...rear,cadResult:runOperation([part,f],{type:'extrusion',target:'plate',feature:rear})}]);
    try{
     close(holeInspection(cut,other,view).report.bottom,2);
     close(holeInspection(rear,other,view).report.bottom,2);
    }finally{dispose(other);}
   }
  }finally{dispose(ms);}
 }
});
