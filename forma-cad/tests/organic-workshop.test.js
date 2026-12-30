import assert from 'node:assert/strict';
import {test} from 'node:test';
import {organicProfile,organicPreset} from '../src/organic-profile.js';
import {organicSurface} from '../src/organic-field.js';
import {attachLayers} from '../src/organic-follow.js';
import {changeTarget,targetRanges,hitTarget} from '../src/organic-target-controls.js';
import {changeFace,faceState} from '../src/organic-face.js';
import {restorePart,partAnchor,hasPair,differs} from '../src/organic-part-tools.js';
import {resizeOrganic,proportion} from '../src/organic-proportions.js';
import {quickPose} from '../src/organic-quick-pose.js';
const shape=k=>{let s=organicPreset(k);attachLayers(s,organicProfile(s));return s;};
const controls=(s,id,k='both')=>Object.fromEntries(targetRanges(s,id,k).map(([name,,v])=>[name,v]));

import {massProperties} from '../src/organic-analysis.js';
import {brushDelta} from '../src/organic-brush-preview.js';
import {dragAmount} from '../src/organic-direct-part.js';
import {canMount,pedestalPlan,setMount,mountPanel} from '../src/organic-pedestal.js';
import {coachStep,coachGoals} from '../src/organic-live-coach.js';
import {challenges,challengeModel,cleanRecipe,sampleLine,readRecipes,saveRecipe} from '../src/organic-workshop-plan.js';
import {practiceEngine} from '../src/organic-tutorial-scene.js';
import {workshopList,exerciseHTML} from '../src/organic-workshop-panels.js';
import {previewSize} from '../src/organic-beginner.js';
const near=(x,y,eps=1e-7)=>assert.ok(Math.abs(x-y)<eps,x+' vs '+y);
const answer={"greet":{"face":"smile","pose":"wave","height":70},"listen":{"pose":"sit","left":18,"right":0},"welcome":{"pose":"raise","belly":115,"shape":"round"},"bear":{"ball":true,"ears":true,"face":true},"curve":{"path":[[-41,-15],[-20,0],[0,-10],[30,4],[35,18]],"tip":5},"handle":{"axis":true,"lip":5},"eye":{"gap":0},"ear":{"depth":8},"feet":{"level":true}};

test('independent ears pivot about the same root in any edit order and reset without affecting face or pose',()=>{
 for(const name of ['cub','rabbit','dog','cat']){
  const s=shape(name),ref=structuredClone(s);
  const mesh=organicSurface(s);
  assert.ok(hasPair(s,'ears'));
  changeFace(s,mesh,'smile',0,'both');quickPose(s,'wave');
  changeTarget(s,mesh,'ears','ear-rise',110,'right');
  const save=structuredClone(s);
  for(const [field,value] of [['size',115],['length',124],['angle',29],['rise',105]]){
   changeTarget(s,mesh,'ears','ear-'+field,value,'left');
  }
  assert.deepEqual(s.blobs[3],save.blobs[3]);
  assert.ok(differs(s,'ears'));assert.equal(controls(s,'ears','left')['ear-length'],124);
  const q=partAnchor(s,'ears','left');
  assert.ok(q.edge[0]<0&&q.span>0);assert.equal(q.control[0],'ear-length');
  assert.equal(dragAmount(q.control,9000),140);assert.equal(dragAmount(q.control,-9000),75);
  restorePart(s,mesh,'ears','left',ref);
  s.blobs[4].forEach((v,i)=>near(v,save.blobs[4][i]));
  assert.equal(s.quickPose.name,'wave');
  assert.ok(faceState(s).mouth.q.corner>.8);
  assert.deepEqual(s.blobs[3],save.blobs[3]);
  assert.equal(controls(s,'ears','right')['ear-rise'],110);
  assert.ok(organicSurface(s).triangles.length);
 }
});
test('split eye colour and shape travel together, reset respects resized head, opposite side can be matched',()=>{
 const s=shape('rabbit'),mesh=organicSurface(s),base=structuredClone(s);
 const initial=controls(s,'eyes','left');
 changeTarget(s,mesh,'eyes','face-size',6,'left');
 changeTarget(s,mesh,'eyes','face-opening',42,'left');
 changeTarget(s,mesh,'eyes','face-gap',9.1,'left');
 assert.deepEqual(controls(s,'eyes','right'),initial);
 const eyes=faceState(s).eyes;assert.equal(eyes.length,2);
 const left=eyes.find(e=>e.center[0]<0),ink=s.regions.find(p=>p.bundle===left.p.bundle);
 near(left.center[0],-9.1);assert.ok(ink.width>5.3);
 restorePart(s,mesh,'eyes','right',s,true);
 assert.ok(!differs(s,'eyes'));
 proportion(s,'head',110);resizeOrganic(s,.8);
 restorePart(s,organicSurface(s),'eyes','left',base);
 near(controls(s,'eyes','left')['face-size'],4.9*1.1*.8,.01);
 assert.equal(controls(s,'eyes','left')['face-opening'],100);
 assert.equal(controls(s,'eyes','right')['face-opening'],42);
 assert.ok(organicSurface(s).triangles.length);
});
test('arm and leg lengths are measured from their anchors and survive neutralization and the surface cache',()=>{
 for(const k of ['cub','doll','rabbit','penguin']){
  const s=shape(k),orig=structuredClone(s);
  const a0=partAnchor(s,'arms','left'),a1=partAnchor(s,'arms','right');
  const mesh=organicSurface(s);changeTarget(s,mesh,'arms','part-arms',126,'left');
  assert.deepEqual(partAnchor(s,'arms','right').edge,a1.edge);
  assert.notDeepEqual(partAnchor(s,'arms','left').edge,a0.edge);
  assert.equal(controls(s,'arms','left')['part-arms'],126);
  s.surface=[{brush:'inflate',path:[[0,-16,29,0,-1,0]],radius:8,strength:.5,hidden:true}];
  assert.notDeepEqual(organicSurface(s).vertices,mesh.vertices);
  quickPose(s,'wave');assert.equal(controls(s,'arms','left')['part-arms'],126);
  quickPose(s,'stand');restorePart(s,null,'arms','left',orig);assert.ok(!s.limbRatios);
  const prior=massProperties(organicSurface(s));
  changeTarget(s,null,'legs','part-legs',122,'right');
  assert.ok(massProperties(organicSurface(s)).z<prior.z-1);
  assert.throws(()=>organicProfile({...s,limbRatios:{legs:[0,1]}}),/60/);
  changeTarget(s,null,'legs','part-legs',100);
  assert.ok(!s.limbRatios);assert.deepEqual(organicSurface(s).vertices,mesh.vertices);
 }
});
test('the live guide presents only actionable goals and checks actual changes',()=>{
 const s=shape('rabbit'),c={s,part:'',page:1,which:'both',check:{}};
 assert.ok(coachGoals(s).includes('ears'));
 assert.ok(!coachGoals(shape('penguin')).includes('ears'));
 assert.ok(!coachGoals({...s,targets:['real-body']}).includes('base'));
 const a={value:100};
 assert.match(coachStep('ears',a,c).selector,/next/);
 c.page=2;assert.match(coachStep('ears',a,c).selector,/beginner-part/);
 c.part='ears';assert.match(coachStep('ears',a,c).selector,/ear-size/);
 changeTarget(s,null,'ears','ear-size',120);assert.ok(coachStep('ears',a,c).done);
 changeTarget(s,null,'ears','ear-size',80);assert.ok(!coachStep('ears',a,c).done);
});
test('brush overlay visits only edited faces, reports actual displacement and never mutates the input',()=>{
 const m={vertices:[0,0,0,1,0,0,1,1,0,0,1,0],triangles:[0,1,2,0,2,3]};
 const v=m.vertices.slice();v[3]+=3;v[4]+=4;
 assert.deepEqual(brushDelta(m,v),{max:5,selected:[0,1,2]});
 assert.deepEqual(brushDelta(m,m.vertices),{max:0,selected:[]});
 assert.equal(m.vertices[3],1);assert.throws(()=>brushDelta(m,[]));
});

test('all nine exercises grade actual geometry, preserve the native model and reject stale save fields',async()=>{
 const engine=practiceEngine({run:async(features,s)=>{
  assert.deepEqual(features,[]);assert.equal(s.type,'organicPreview');
  const mesh=organicSurface(s);
  return {outputs:[mesh],info:s.pedestal?{pedestal:pedestalPlan(s,mesh)}:{}};
 }});
 const inspect=s=>engine.inspect(s,new AbortController().signal);
 let data=null;const store={getItem:()=>data,setItem:(k,v)=>{data=v;}},book={};
 assert.equal(challenges.length,9);
 for(const c of challenges){
  const start=await challengeModel(c,c.initial,inspect);
  assert.equal(start.pass,false,c.id);
  assert.ok(exerciseHTML(c,c.initial,start,false,true).includes('data-cleared="false"'));
  const goal=await challengeModel(c,answer[c.id],inspect);
  assert.ok(goal.pass,c.id);assert.ok(goal.rows.every(row=>row.good));
  assert.ok(goal.mesh.triangles.length&&previewSize([goal.mesh]).every(n=>n>0));
  if(c.id==='greet')near(goal.dims[2],70,.05);
  if(c.id==='eye'){assert.equal(start.extra.length,1);assert.equal(goal.extra.length,0);}
  if(c.id==='feet'){assert.ok(massProperties(start.mesh).margin<0);assert.ok(massProperties(goal.mesh).margin>0);}
  assert.ok(saveRecipe(store,book,c,{...answer[c.id],targets:['x'],mode:'merge'},true));
  const restored=readRecipes(store)[c.id];
  assert.ok(restored.passed);assert.equal(restored.v.targets,undefined);
  assert.deepEqual(restored.v,cleanRecipe(c,answer[c.id]));
 }
 assert.ok(workshopList('free',book,true).includes('3 / 3'));
 assert.deepEqual(readRecipes({getItem:()=>'{'}),{});
 assert.equal(saveRecipe(null,book,challenges[0],{},false),false);
 const tail=challenges.find(c=>c.id==='curve');
 assert.deepEqual(cleanRecipe(tail,{path:Array(40).fill([11,0]),tip:-1}),tail.initial);
 assert.ok(!('targets' in cleanRecipe(tail,{targets:[4]})));
 assert.throws(()=>sampleLine([[0,0],[2,3]]),/長く/);
 assert.throws(()=>sampleLine([[-34,0],[35,0],[-34,0]]),/重な/);
 const line=sampleLine([[-45,0],[-20,11],[20,-12],[46,7]]);
 assert.ok(line.length>=4&&line.length<=16);assert.deepEqual(line.at(-1),[46,7]);
});
test('footprint and centre of mass both fit inside the base, pins never occupy the empty space between feet',()=>{
 for(const k of ['cat','rabbit','doll','dog','kakapo']){
  const s=shape(k),m=organicSurface(s),mass=massProperties(m);
  setMount(s,'shape','round');const disk=pedestalPlan(s,m);
  assert.equal(disk.rx,disk.ry);assert.ok(disk.overlap>0);
  setMount(s,'shape','oval');setMount(s,'mode','removable');
  const a=pedestalPlan(s,m);assert.ok(a.safe>=4);assert.equal(a.pins.length,2);
  assert.ok(a.pins[0][0]*a.pins[1][0]<0);
  for(const [x,y] of [...mass.hull,mass.center,...a.pins])assert.ok(Math.hypot((x-a.x)/a.rx,(y-a.y)/a.ry)<1);
  assert.equal(a.z+a.thickness,a.floor);
  setMount(s,'separate',true);const b=pedestalPlan(s,m);
  assert.ok(b.x+b.offset[0]-b.rx>Math.max(...m.vertices.filter((v,i)=>i%3===0))+6);
  near(b.z+b.offset[2],b.floor);
  assert.match(mountPanel(s,a),/片側すき間/);
  assert.throws(()=>setMount(s,'clearance',-.1));
  assert.throws(()=>setMount(s,'thickness',1.5));
  assert.ok(!canMount({...s,articulations:[{}]}));
  setMount(s,'shape','none');assert.equal(s.pedestal,undefined);
 }
 const narrow=shape('tail');narrow.points.forEach(q=>q[3]=3);
 setMount(narrow,'shape','round');setMount(narrow,'mode','removable');
 assert.throws(()=>pedestalPlan(narrow,organicSurface(narrow)),/厚み/);
});

test('levelling clears only the unequal legs after warning and preserves arm length',async()=>{
 const {standUp,contactStatus,stancePanel}=await import('../src/organic-stance.js');
 const s=shape('cub');
 changeTarget(s,null,'arms','part-arms',120,'left');
 changeTarget(s,null,'legs','part-legs',115,'right');
 const prev=structuredClone(s);
 assert.match(contactStatus(s,{},null),/左右の脚/);
 assert.match(stancePanel(s,{}),/脚の長さをそろえて接地/);
 const level=standUp(s,{});
 assert.deepEqual(s,prev);
 assert.deepEqual(level.limbRatios,{arms:prev.limbRatios.arms});
 assert.equal(controls(level,'arms','left')['part-arms'],120);
 assert.equal(controls(level,'legs','right')['part-legs'],100);
 assert.equal(contactStatus(level,{},organicSurface(level)),'両足の下に接地面あり');
});
test('retry keeps both the working draft and the last completed model after reloading',()=>{
 let data;const store={getItem:()=>data,setItem:(_,v)=>{data=v;}};
 const c=challenges.find(k=>k.id==='greet'),book={};
 saveRecipe(store,book,c,answer.greet,true);
 const first=readRecipes(store);
 saveRecipe(store,first,c,{height:62},false);
 const again=readRecipes(store);
 assert.ok(again.greet.passed&&!again.greet.done);
 assert.equal(again.greet.v.height,62);
 assert.deepEqual(again.greet.completed,cleanRecipe(c,answer.greet));
 assert.ok(workshopList('free',again,true).includes('1 / 3'));
});
