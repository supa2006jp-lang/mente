import assert from 'node:assert/strict';
import test from 'node:test';
import {organicPreset} from '../src/organic-profile.js';
import {organicSurface} from '../src/organic-field.js';
import {articulationPlan,dimensions,midSurface,jointSeed,mirroredJoint} from '../src/organic-articulation-plan.js';
import {dollGuides} from '../src/organic-doll.js';
import {suggestPins,useSuggestion} from '../src/organic-pin-sites.js';
import {packSections} from '../src/organic-packing.js';
import {jointPlan} from '../src/organic-joints.js';
import {printPlacementMatrix} from '../src/print-layout.js';
import {bendViews,keepAngles,sampleAngles,jointTransforms,motionTools} from '../src/organic-joint-motion.js';
import {Vector3} from 'three';

test('candidate pins stay within a broad envelope and permit the standard B4 operation',()=>{
 const s=organicPreset('cub'),m=organicSurface(s),options=suggestPins(s,m,{axis:'Z',wall:2});
 assert.ok(options.length>=1&&options.length<=3);
 for(const row of options){
  assert.equal(row.j.axis,'Z');assert.ok(row.wall>=2);
  assert.ok(!jointPlan({joint:row.j},m)[0].error);
 }
 const t={};useSuggestion(s,t,options[0].j);assert.equal(t.jointIndex,0);
 const tiny=organicSurface({type:'organic',mode:'shape',points:[],blobs:[[0,0,0,16,16,16]],blend:1});
 assert.throws(()=>suggestPins({},tiny),/B4/);
});
test('print groups use the same transform for the eyes and the skin; spill to a second A1 mini bed when necessary',()=>{
 const spec={joint:{center:[1,1,1],axis:'Z'},printPack:{gap:4,margin:4}};
 const partNames=[['a','A'],['pupil','A'],['b','B'],['pin','pin']].map(([id,section])=>({id,section,name:id}));
 const items=partNames.map(({id})=>({id,min:[0,0,-10],max:id==='pin'?[8,5,9]:id==='pupil'?[60,50,15]:[120,110,30]}));
 const {plates}=packSections(spec,{partNames},items);
 assert.equal(plates.length,2);assert.equal(plates.flatMap(p=>p.placements).length,3);
 const row=plates.flatMap(p=>p.placements).find(p=>p.id==='A');assert.deepEqual(row.members,['a','pupil']);
 const m=printPlacementMatrix(row);assert.ok(Math.abs(new Vector3(10,20,30).applyMatrix4(m).z)<1e-8);
 for(const plate of plates)for(const p of plate.placements){
  assert.equal(p.min[2],0);
  for(const k of [0,1])assert.ok(p.min[k]>=-86.001&&p.max[k]<=86.001);
 }
 assert.throws(()=>packSections({...spec,printPack:{margin:0}},{partNames},items));
});
test('figure guide generates 14 distinct centres with the correct parent section, fit and release',()=>{
 const s=organicPreset('doll');s.articulations=dollGuides(s);
 const m=organicSurface(s),plan=articulationPlan(s,m);
 assert.equal(plan.length,14);
 const left=plan.filter(q=>q.center[0]>0);
 assert.equal(left.find(q=>q.kind==='ankle').index,left.find(q=>q.kind==='knee').order);
 for(const p of plan){assert.ok(p.mouth<p.diameter&&p.seat>p.diameter&&p.stem>p.diameter*.44);assert.ok(p.base>p.edge&&p.cap+p.base<14);}
 assert.equal(plan.find(q=>q.kind==='ankle').mouth,7.5773);
 for(const p of plan)if(['neck','elbow','wrist','knee','ankle'].includes(p.kind))assert.equal(p.slits,false);
 assert.throws(()=>articulationPlan({...s,joint:{}}),/角ピン/);
 assert.throws(()=>articulationPlan({...s,articulations:[s.articulations[0],s.articulations[0]]}),/近すぎ/);
});
test('female-only adjustment, mirrored centre and picking halfway through a surface',()=>{
 const s=organicPreset('cub'),m=organicSurface(s),j=jointSeed(s,m,'neck');
 const fit=dimensions(j),tighter=dimensions({...j,adjust:-.05});
 assert.equal(fit.diameter,tighter.diameter);assert.equal(fit.stem,tighter.stem);
 assert.ok(fit.mouth>tighter.mouth&&fit.seat>tighter.seat);
 assert.throws(()=>dimensions({...j,adjust:.34}));
 const mirrored=mirroredJoint(s,{kind:'shoulder',axis:'x+',center:[15,-2,31]});
 assert.deepEqual(mirrored.center,[-15,-2,31]);assert.equal(mirrored.axis,'x-');
 const ball=organicSurface({type:'organic',mode:'shape',points:[],blobs:[[0,0,0,20,20,20]],blend:1});
 assert.ok(Math.abs(midSurface(ball,{point:[0,-10,0],normal:[0,-1,0]})[1])<.2);
});

test('incompatible joint poses can be removed without recalling their angles on a new body',()=>{
 const s=organicPreset('doll');s.articulations=dollGuides(s);
 const plan=articulationPlan(s);
 const partial=plan.slice(0,2);
 keepAngles(s,partial,sampleAngles(partial,'stand'),'旧構成');
 keepAngles(s,plan,sampleAngles(plan,'walk'),'歩く');
 const el={innerHTML:''},ui={shape:()=>s,el:()=>el,view:{posed(){}},metadata:work=>work(s)};
 const motion=motionTools({},ui);
 motion.show({outputs:[],analysis:{organic:{articulations:plan}}});
 assert.match(el.innerHTML,/disabled>旧構成/);
 assert.throws(()=>motion.action('bend-recall-0'),/関節の構成/);
 motion.action('bend-remove-0');
 assert.deepEqual(s.bendViews.map(q=>q.name),['歩く']);
 motion.action('bend-recall-0');
 assert.match(el.innerHTML,/この姿勢の接触を確認/);
 assert.doesNotMatch(el.innerHTML,/data-current-balance|bend-hands/,'do not measure before mesh generation');
});

test('named joint views persist, angle changes never edit the packed geometry, and changed rigs skip old poses',()=>{
 const s=organicPreset('doll');s.articulations=dollGuides(s);
 const plan=articulationPlan(s),angles=sampleAngles(plan,'sit');
 keepAngles(s,plan,angles,'座る');
 const saved=JSON.parse(JSON.stringify(s));
 assert.deepEqual(bendViews(saved,plan)[0].angles,angles);
 assert.throws(()=>keepAngles(saved,plan,angles,'座る'));
 assert.equal(bendViews(saved,plan.slice(1)).length,0);
 const outputs=[{id:'base'},{id:'torso'},{id:'thigh'},{id:'knee'}];
 const partNames=outputs.map(({id},i)=>({id,section:['A','B','G','H'][i]}));
 const f={outputs,analysis:{organic:{partNames,articulations:plan}}};
 const orig=JSON.stringify(f);
 const mats=jointTransforms(f,angles);
 assert.equal(JSON.stringify(f),orig);
 const q=plan.find(p=>p.section==='H'),point=new Vector3(...q.center);
 assert(point.clone().applyMatrix4(mats[2]).distanceTo(point.clone().applyMatrix4(mats[3]))<1e-5);
});
