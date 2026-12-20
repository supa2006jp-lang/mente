import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {defaults,rebuild,volume} from '../src/geometry.js';
import {solidHoles,holeAtPoint,solidHistory} from '../src/solid-actions.js';
import {sourceAtPoint,changedSurface} from '../src/solid-source.js';
import {quickEditor,updatePreset,buildQuickChange,repeatFeature,threadStock} from '../src/solid-quick-edit.js';
import {capBoltPreset} from '../src/cap-bolt.js';
import {countersinkPreset} from '../src/countersink.js';
import {applyAllowances} from '../src/hole-fastener.js';
import {commandPreferences,recommend,nextBody} from '../src/solid-suggestions.js';
import {exampleGeometry,historyGeometry} from '../src/solid-action-preview.js';
import {findPanelSpace} from '../src/panel-placement.js';

const part={...defaults,id:'body',name:'試験板',kind:'extrusion',width:60,height:40,depth:10};
const face={plane:'CUSTOM',frame:{u:[1,0,0],v:[0,1,0],n:[0,0,1]},offset:10,
 outer:[[-30,-20],[30,-20],[30,20],[-30,20]],holes:[],area:2400,sourceIds:[]};
const hole=(id,x,d=4)=>({...defaults,kind:'extrusion',id,target:part.id,hole:true,operation:'cut',profile:'circle',
 x,z:10,depth:-d,diameter:4});
const context=(history,ids=[part.id])=>({history,ids,available:ids});
const form=(ctx,id)=>quickEditor(ctx,{editId:id});
const dispose=meshes=>{for(const m of meshes.values())m.geometry.dispose();};
const mockStore=()=>{let data='';return {getItem:()=>data,setItem:(k,v)=>data=v};};

test('recommendations, favorites and recent actions are limited to the current selection',()=>{
 const store=mockStore(),prefs=commandPreferences(store);
 const items=['direct-fillet','chamfer','snap-lid-tool','body-quick-move','extrude','fit-selection','hole','shell'].map(id=>({id}));
 const [round,bevel,lid]=items,edge=items.filter(a=>a!==lid&&a.id!=='extrude');
 prefs.toggle(lid);prefs.toggle(round);prefs.used(lid);prefs.used(bevel);
 prefs.used({id:'edit-any-personal-name',editId:'private-id'});
 assert.doesNotMatch(store.getItem(),/personal|private/);
 const restored=commandPreferences(store);
 assert.deepEqual(restored.recent(edge),[bevel]);
 assert.deepEqual(restored.favorites([{id:'fillet'}]),[{id:'fillet'}]);
 assert.deepEqual(restored.favorites(items),[lid,round]);
 const chosen=recommend(edge,{kind:'edge'},restored);
 assert.ok(chosen.length>=3&&chosen.length<=5);assert.equal(chosen[0],round);
 assert.ok(chosen.includes(bevel)&&!chosen.includes(lid));
 assert.equal(nextBody({id:'join-tool'},{ids:['a'],count:1}),'');
 assert.match(nextBody({id:'join-tool'},{ids:['a'],count:2}),/相手/);
 assert.equal(nextBody({id:'join'},{ids:['a','b'],count:2}),'');
 restored.clearRecent();assert.equal(restored.recent(items).length,0);
});

test('compact viewports prioritize keeping the pick clear when a full panel cannot fit beside the part',()=>{
 const args={width:570,height:470,panelWidth:285,panelHeight:298,obstacles:[
  {left:10,right:560,top:0,bottom:470},{left:380,right:416,top:140,bottom:175,weight:100000}
 ]};
 assert.equal(findPanelSpace(args),null);
 const pos=findPanelSpace({...args,allowOverlap:true});
 assert.ok(pos.x+args.panelWidth<380&&pos.x>=8&&pos.y>=8&&pos.y+args.panelHeight<=args.height);
});

test('same diameter and type can span batches while preserving separate depths, names and all other features',()=>{
 const a={...hole('a',-12),name:'左穴',holeBatch:{group:'one',role:'main'}};
 const b={...hole('b',8,6),holeBatch:{group:'two',role:'main'}};
 const other={...hole('c',19),diameter:3};
 const linked={...hole('linked',22),dimensionLinks:{diameter:'d'}};
 const hidden={...hole('hidden',0),machiningSuppressed:true};
 const ctx=context([part,a,b,other,linked,hidden]),edit=form(ctx,'a');
 assert.deepEqual(edit.matches.map(f=>f.id),['a','b']);
 assert.ok(!solidHoles(ctx.history,ctx.ids).some(h=>h.id==='hidden'));
 assert.equal(form(ctx,'linked'),null);
 const values={...edit.initial,diameter:5};
 const one=buildQuickChange(ctx,edit,values);
 assert.equal(one.features[2],b);
 const change=buildQuickChange(ctx,edit,values,['a','b']);
 assert.equal(change.count,2);assert.equal(change.start,1);
 assert.equal(change.features[1].name,'左穴');
 assert.deepEqual(change.features.slice(1,3).map(f=>[f.id,f.diameter,f.depth,f.holeBatch.group]),
  [['a',5,-4,'one'],['b',5,-6,'two']]);
 assert.equal(change.features[3],other);assert.equal(ctx.history[1].diameter,4);
 assert.throws(()=>buildQuickChange(ctx,edit,values,['c']),/選択/);
 assert.throws(()=>buildQuickChange(ctx,edit,{...values,diameter:NaN}),/穴径/);
 assert.throws(()=>buildQuickChange(ctx,edit,{...values,diameter:47}),/端|重な/);
 assert.throws(()=>buildQuickChange({...ctx,available:[]},edit,values),/ロック/);
 assert.throws(()=>buildQuickChange({...ctx,history:[part]},edit,values),/選択/);
});

test('holes track later transforms, preview geometry never owns the live mesh',()=>{
 const f=hole('cut',8);
 const move={kind:'cadop',id:'m',spec:{type:'move',x:10,axis:'Z',angle:90},outputs:[{id:part.id}]};
 const ctx=context([part,f,move]),holes=solidHoles(ctx.history,ctx.ids);
 assert.equal(holeAtPoint(holes,'body',[10,8,10]).id,'cut');
 assert.equal(holeAtPoint(holes,'body',[8,0,10]),null);
 const [g]=historyGeometry(ctx,f);g.computeBoundingBox();
 assert.ok(g.boundingBox.getCenter(new Vector3()).distanceTo(new Vector3(10,8,8))<1e-5);g.dispose();
 const meshes=rebuild([part]),body=meshes.get('body');
 try{
  for(const id of ['extrude','hole','shell','fillet','chamfer','body-quick-move','split-tool','direct-mirror']){
   const samples=exampleGeometry({...context([part]),meshes,face,point:[0,0,10]},{id});
   assert.ok(samples.length,id);
   for(const g of samples){assert.notEqual(g,body.geometry);assert.ok(g.attributes.position.count);g.dispose();}
  }
  assert.ok(body.visible);
 }finally{dispose(meshes);}
});

test('repeat creates fresh history IDs at intended centres and rejects a hole outside the face',()=>{
 const meshes=rebuild([part]),settings={type:'hole',options:{diameter:5,depth:3,through:true,shaft:0,rim:0}};
 try{
  const place=x=>repeatFeature(settings,{bodyId:'body',face,point:new Vector3(x,0,10)},meshes);
  const a=place(0),b=place(10);
  assert.notEqual(a.id,b.id);assert.equal(a.depth,-10.01);assert.equal(b.x,10);
  assert.equal(a.diameter,5);assert.ok(a.holeThrough);assert.throws(()=>place(29),/端|中心/);
  assert.throws(()=>repeatFeature(settings,{},meshes),/平面/);
 }finally{dispose(meshes);}
});

async function initKernel(){
 const {readFile}=await import('node:fs/promises');
 const {setOC}=await import('replicad');
 const {default:init}=await import('../node_modules/replicad-opencascadejs/dist/replicad_single.js');
 const {runOperation}=await import('../src/kernel.js');
 setOC(await init({wasmBinary:await readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
 return runOperation;
}
let getKernel;
const engine=()=>getKernel??=initKernel();

function replay(op,change){
 return op(change.features,{type:'replay',before:change.before,start:change.start}).features;
}
function append(op,history,f){
 const step=f.kind==='extrusion'?{...f,cadResult:op(history,{type:'extrusion',target:f.target,feature:f})}:
  {...f,...op(history,f.spec)};
 return [...history,step];
}
function bodyVolume(history){
 const meshes=rebuild(history);
 try{return volume(meshes.get('body').geometry);}finally{dispose(meshes);}
}

test('replay edits M3 seats independently, retaining the print correction and later operations',async()=>{
 const run=await engine();
 for(const preset of [countersinkPreset,capBoltPreset]){
  let original=[part];
  for(const [i,x] of [-12,12].entries()){
   const f={...hole('cut'+i,x,10.01),...preset('M3'),holeThrough:true,throughAll:true};
   original=append(run,original,applyAllowances(f,.2,.1));
  }
  const ctx=context(original),editor=form(ctx,'cut0');
  assert.equal(editor.matches.length,2);
  const v={...editor.initial,size:'M4'};updatePreset(editor,v,'size');
  assert.equal(v.diameter,4.5);
  const saved=JSON.parse(JSON.stringify(replay(run,buildQuickChange(ctx,editor,v,['cut0','cut1']))));
  assert.deepEqual(saved.map(f=>f.id),original.map(f=>f.id));
  for(const f of saved.slice(1)){
   assert.equal(f.diameter,4.7);assert.equal(f.holeAllowance.size,'M4');
   assert.equal(f.holeAllowance.seat,.1);
   assert.equal(f.counterboreDiameter||f.countersinkDiameter,preset===capBoltPreset?8.1:9.5);
  }
  assert.ok(bodyVolume(saved)<bodyVolume(original));
  assert.equal(form(context(saved),'cut1').initial.size,'M4');
 }
});

test('a curved or bevelled face finds its originating step, later independent edges can be edited together',async()=>{
 const run=await engine();
 for(const type of ['fillet','chamfer']){
  let original=[part];
  for(const y of [-20,20]){
   const edge={bodyId:'body',point:[0,y,10],a:[-30,y,10],b:[30,y,10]};
   const f=repeatFeature({type,value:1},{bodyId:'body',edge});
   original=append(run,original,f);
  }
  const ctx=context(original),actions=solidHistory(original,ctx.ids);
  const g=changedSurface(original,original[1],'body');
  const pos=g.attributes.position;
  const p=new Vector3();
  for(let j=0;j<3;j++)p.add(new Vector3().fromBufferAttribute(pos,j));
  p.multiplyScalar(1/3);g.dispose();
  assert.equal(sourceAtPoint({...ctx,point:p.toArray()},actions)?.editId,original[1].id);
  assert.equal(sourceAtPoint({...ctx,point:[0,0,10]},actions)?.editId,part.id);
  const editor=form(ctx,original[1].id),key=type==='fillet'?'radius':'distance';
  assert.equal(editor.matches.length,2);
  const updated=replay(run,buildQuickChange(ctx,editor,{[key]:2},editor.matches.map(f=>f.id)));
  assert.deepEqual(updated.slice(1).map(f=>f.spec[key]),[2,2]);
  assert.ok(bodyVolume(updated)<bodyVolume(original));
 }
});

test('the edge preview follows the two actual faces and distinguishes a round from a flat bevel',()=>{
 const meshes=rebuild([part]),body=meshes.get('body');
 const edge={bodyId:'body',a:[-30,-20,10],b:[30,-20,10],point:[0,-20,10]};
 const faceEdge={...context([part]),meshes,edges:[edge]};
 const [bevel]=exampleGeometry(faceEdge,{id:'chamfer'}),[round]=exampleGeometry(faceEdge,{id:'fillet'});
 try{
  const d=Math.hypot(60,40,10)*.09*.28;
  for(const g of [bevel,round]){
   g.computeBoundingBox();
   assert.ok(g.boundingBox.min.distanceTo(new Vector3(-30,-20,10-d))<1e-4);
   assert.ok(g.boundingBox.max.distanceTo(new Vector3(30,-20+d,10))<1e-4);
  }
  assert.ok(Math.abs(Math.abs(volume(bevel))-60*d*d*.5)<.02);
  assert.ok(Math.abs(Math.abs(volume(round))-60*d*d*(1-Math.PI/4))<.4);
 }finally{bevel.dispose();round.dispose();dispose(meshes);}
});

test('a hinge face resolves to the joint, even if created from a different selected body',async()=>{
 const run=await engine();
 const a={...part,id:'a',x:-10,width:20,height:30,depth:12},b={...a,id:'b',x:10};
 const spec={type:'offsetHinge',id:'hinge',target:'a',other:'b',bodyMode:'keep'};
 const original=append(run,[a,b],{id:'hinge',kind:'cadop',name:'ヒンジ接合',spec});
 for(const id of ['a','b']){
  const patch=changedSurface(original,original.at(-1),id),p=new Vector3();
  try{
   assert.ok(patch.attributes.position.count>0);
   for(let j=0;j<3;j++)p.add(new Vector3().fromBufferAttribute(patch.attributes.position,j));
   const action=sourceAtPoint({...context(original,[id]),point:p.multiplyScalar(1/3).toArray()},solidHistory(original,[id]));
   assert.equal(action?.op,'offsetHinge');assert.equal(action?.editId,'hinge');
  }finally{patch.dispose();}
 }
});

test('a tapped bore changes its inner wall and tap without resizing the host plate',async()=>{
 const run=await engine();
 const stock={...hole('bore',0,10.01),diameter:10,holeThrough:true};
 const prep=append(run,[part],stock);
 const spec={type:'thread',id:'t',target:'body',profile:'metric60',threadVersion:2,pitch:1.5,
  designation:'M10 × 1.5',surfacePoint:[5,0,5],fullLength:false,length:4,offset:0};
 const original=append(run,prep,{id:'t',kind:'cadop',name:'めねじ',spec});
 const ctx=context(original),editor=form(ctx,'t');
 assert.equal(form(ctx,'bore'),null);
 assert.equal(editor.initial.nominal,10);
 const values={...editor.initial,nominal:8,pitch:1.25,length:5,autoPull:true,pull:-.1};
 const changed=replay(run,buildQuickChange(ctx,editor,values));
 assert.equal(changed[0].width,60);assert.equal(changed[1].diameter,8);
 assert.equal(changed[2].spec.designation,'M8 × 1.25');
 assert.ok(Math.abs(changed[2].spec.surfacePoint[0]-4)<.001);
 assert.equal(form(context(changed),'t').initial.nominal,8);
});

test('independent tapped holes offer a common pitch without losing individual lengths',async()=>{
 const run=await engine();
 let original=[part];
 for(const x of [-12,12]){
  const stock={...hole('bore'+x,x,10.01),diameter:10,holeThrough:true};
  original=append(run,original,stock);
 }
 for(const [i,x] of [-12,12].entries()){
  const spec={type:'thread',id:'thread'+i,target:'body',profile:'metric60',threadVersion:2,pitch:1.5,
   designation:'M10 × 1.5',surfacePoint:[x+5,0,5],fullLength:false,length:4+i,offset:0};
  original=append(run,original,{id:spec.id,kind:'cadop',name:'めねじ',spec});
 }
 const ctx=context(original),editor=form(ctx,'thread0');
 assert.deepEqual(editor.matches.map(f=>f.id),['thread0','thread1']);
 const values={...editor.initial,pitch:1.25};
 const changed=replay(run,buildQuickChange(ctx,editor,values,['thread0','thread1']));
 assert.deepEqual(changed.slice(-2).map(f=>[f.spec.length,f.spec.pitch]),[[4,1.25],[5,1.25]]);
 assert.deepEqual(original.slice(-2).map(f=>f.spec.pitch),[1.5,1.5]);
 const smaller=replay(run,buildQuickChange(ctx,editor,{...values,nominal:8},['thread0','thread1']));
 assert.deepEqual(smaller.slice(1,3).map(f=>f.diameter),[8,8]);
 assert.deepEqual(smaller.slice(-2).map(f=>f.spec.surfacePoint[0]),[-8,16]);
 const wrong=structuredClone(original);
 wrong[4].spec.surfacePoint=[-7,0,5];wrong[3].spec.pitch=1.25;wrong[3].spec.designation='M10 × 1.25';
 assert.throws(()=>run(wrong,{type:'replay',before:original,start:3}),/ねじの基準となる円筒面/);
});

test('thread pitch, nominal diameter, direction and auto pull are edited on the original cylinder and thread',async()=>{
 const run=await engine();
 const rod={...part,profile:'circle',diameter:10,depth:8};
 const spec={type:'thread',id:'t',target:'body',profile:'metric60',threadVersion:2,pitch:1.5,
  designation:'M10 × 1.5',surfacePoint:[5,0,5],fullLength:false,length:4,offset:0};
 const original=append(run,[rod],{id:'t',kind:'cadop',name:'おねじ',spec});
 const ctx=context(original),editor=form(ctx,'t');
 assert.equal(threadStock(original,original[1]).source,rod);
 const values={...editor.initial,nominal:8,autoPull:true,pull:-.08,length:5,leftHand:true};
 updatePreset(editor,values,'nominal');values.pitch=1.25;
 const next=replay(run,buildQuickChange(ctx,editor,values));
 assert.deepEqual(next.map(f=>f.id),['body','t']);
 assert.equal(next[0].diameter,8);
 assert.equal(next[1].spec.length,5);
 assert.equal(next[1].spec.threadCylinderOffset,-.08);
 assert.equal(next[1].spec.leftHand,true);
 assert.equal(next[1].spec.pitch,1.25);
 assert.equal(next[1].spec.designation,'M8 × 1.25');
 assert.ok(Math.abs(next[1].spec.surfacePoint[0]-4)<.001);
 assert.equal(next[1].outputs[0].threadSource.features.length,1);
});
