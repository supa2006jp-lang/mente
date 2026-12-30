import {figureParts} from '../src/organic-figure-reach.js';
import {jointTransforms} from '../src/organic-joint-motion.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3,Matrix4,BoxGeometry} from 'three';
import {dimensions,ballSizes} from '../src/organic-articulation-plan.js';
import {organicPreset,organicProfile} from '../src/organic-profile.js';
import {walk} from '../src/organic-quadruped.js';
import {kitPlan} from '../src/organic-kit-plan.js';
import {trialSteps,trialSpec} from '../src/organic-ball-trial.js';
import {readTuning,setJointField,proposeRepair,recallRepair,storeRepair} from '../src/organic-joint-fit.js';
import {reachTargets,reachPose} from '../src/organic-kit-reach.js';
import {poseScale,leanVector} from '../src/organic-kit-pose-balance.js';
import {massProperties} from '../src/organic-analysis.js';
import {bentParts} from '../src/organic-kit-kinematics.js';
import {balanceReport} from '../src/balance.js';

const near=(a,b,eps=1e-5)=>assert.ok(Math.abs(a-b)<eps,a+' vs '+b);
const box=(id,x,y,z,w,d,h,joint)=>{
 const geo=new BoxGeometry(w,d,h);geo.translate(x,y,z);
 return {id,key:id,name:id,vertices:geo.attributes.position.array,triangles:geo.index.array,joint};
};
function stand(){
 const s=organicPreset('cat');walk(s,'stand');
 s.kit={version:2,parts:[],inlays:[],pin:3,gap:.2,depth:3,layout:'plate',moving:'full'};
 return s;
}
const joint=(kind,x,y,z,parent='main')=>({parent,spec:{kind,center:[x,y,z],axis:'z-',facing:kind==='knee'?'y-':'y+'}});
const scene=()=>[box('main',0,0,39,26,22,14),
 box('hipL',-6,1,29,6,6,12,joint('hip',-6,0,35)),
 box('kneeL',-6,1,17,6,6,12,joint('knee',-6,2,23,'hipL')),
 box('rearAnkleL',-6,-2,5.5,8,15,11,joint('ankle',-6,0,11,'kneeL')),
 box('hipR',6,0,17.5,8,12,35,joint('hip',6,0,35))];
test('a toe drag moves its ancestors in view space, keeps twist and unrelated joints fixed and respects limits',()=>{
 const parts=scene(),targets=reachTargets(parts);
 assert.deepEqual(targets.map(t=>t.part.key),['rearAnkleL','hipR']);
 const t=targets[0];assert.deepEqual(t.chain.map(p=>p.key),['hipL','kneeL','rearAnkleL']);
 const start={hipL:[0,0,7],hipR:[0,0,-9],kneeL:[10,0,5]};
 const right=new Vector3(0,1,0),up=new Vector3(0,0,1);
 const root=new Matrix4().makeRotationZ(.29);
 const screen=pose=>{
  const p=t.tip.clone().applyMatrix4(bentParts(parts,pose)[t.index]).applyMatrix4(root);
  return [p.dot(right),p.dot(up)];
 };
 const result=reachPose(t,start,root,right,up,5,5);
 const a=screen(start),b=screen(result.angles);
 near(b[0]-a[0],5,.65);near(b[1]-a[1],5,.65);
 assert.equal(result.angles.hipL[2],7);assert.equal(result.angles.kneeL[2],5);
 assert.ok(result.angles.kneeL[0]!==10&&result.angles.hipL[0]!==0);
 assert.ok(!Object.hasOwn(result.angles,'hipR'));
 assert.deepEqual(start.kneeL,[10,0,5]);
 const corner=reachPose(t,start,root,right,up,1e4,1e4);
 assert.ok(Object.values(corner.angles).flat().every(a=>Number.isFinite(a)&&Math.abs(a)<=90));
 assert.throws(()=>reachPose(t,start,root,right,up,NaN,0));
});
test('live balance equals full remeshing of the posed parts, with up to date contacts and a lean direction',()=>{
 const parts=scene(),fit=poseScale(parts);
 const rest=fit(bentParts(parts,{}));
 assert.equal(rest.stable,true);assert.deepEqual(rest.contacts,['rearAnkleL','hipR']);
 const m=bentParts(parts,{hipL:[55,3,0],kneeL:[7,0,13]});
 const report=fit(m),exact=balanceReport(parts.map((part,i)=>{
  const vertices=Array.from(part.vertices),v=new Vector3();
  for(let j=0;j<vertices.length;j+=3)v.fromArray(vertices,j).applyMatrix4(m[i]).toArray(vertices,j);
  return {id:part.id,vertices,...massProperties({...part,vertices})};
 }));
 assert.deepEqual(report.contacts,['hipR']);assert.ok(!report.stable);
 assert.deepEqual(report.contacts,exact.contacts);
 for(const [i,x] of exact.center.entries())near(report.center[i],x);
 near(report.margin,exact.margin);assert.notDeepEqual(report.center,rest.center);
 assert.deepEqual(leanVector({center:[1,7,0],polygon:[[0,0],[2,0]]}),[0,1]);
 assert.deepEqual(leanVector({center:[0,-1,0],polygon:[[0,0]]}),[0,-1]);
 assert.equal(leanVector({center:[0,0,1],polygon:[[0,0]]}),undefined);
 near(fit(bentParts(parts,{})).margin,rest.margin);
});
test('each side keeps its own throat, depth, wall and stem in the actual cutting plan',()=>{
 const s=stand(),stock=structuredClone(s);
 const initial=organicProfile(s).mobility;
 const key='kneeL',r=initial.find(p=>p.key===key).spec;
 const q=dimensions(r);
 const next=setJointField(r,'mouth',q.mouth-.05);
 s.kit.tuning={kneeL:{adjust:next.adjust,depth:q.depth+.2,wall:q.wall+.15,stem:q.stem+.2}};
 const changed=kitPlan(JSON.parse(JSON.stringify(s))),a=changed.find(p=>p.id===key).joint;
 assert.equal(a.diameter,q.diameter);
 near(a.mouth,q.mouth-.05);near(a.wall,q.wall+.15);near(a.stem,q.stem+.2);near(a.depth,q.depth+.2);
 assert.deepEqual(changed.filter(p=>p.id!==key),kitPlan(stock).filter(p=>p.id!==key));
 const b=organicPreset('cat');b.kit={...s.kit,moving:'all',tuning:{shoulderR:{adjust:-.06}}};
 assert.equal(kitPlan(b).find(p=>p.id==='shoulderR').joint.spec.adjust,-.06);
 for(const invalid of [{hi:{}},{neck:{adjust:NaN}},{hipR:{diameter:1}},{neck:{stem:-.3}},JSON.parse('{"__proto__":{"wall":2}}')])
  assert.throws(()=>readTuning(invalid));
 assert.throws(()=>organicProfile({...b,kit:{...b.kit,tuning:{neck:{stem:4}}}}),/姿勢にない/);
});
test('all fit proposals preserve ball diameter, respect safe bounds and pass into manual test coupons',()=>{
 for(const kind of Object.keys(ballSizes)){
  const j={kind,axis:'z+',center:[0,0,0]},q=dimensions(j);
  for(const key of ['loose','tight','escape','broken']){
   const next=proposeRepair(j,key),r=dimensions(next);
   assert.equal(r.diameter,q.diameter);
   if(key==='loose')assert.ok(r.mouth<q.mouth);
   if(key==='tight')assert.ok(r.mouth>q.mouth&&r.mouth<q.diameter);
   if(key==='broken')near(r.stem,q.stem+.2);
   if(key==='escape')near(r.depth,q.depth+.2);
  }
  const fixed=proposeRepair(proposeRepair(j,'escape'),'broken');
  const t=trialSpec({articulations:[fixed]},{ballIndex:0,trialMaterial:'PETG',sliceNozzle:.6});
  for(const {q:p} of trialSteps(t.ballTrial)){
   near(p.depth,q.depth+.2);near(p.stem,q.stem+.2);
  }
  for(const patch of [{depth:1},{stem:0},{depth:NaN},{stem:q.diameter},{wall:0},{depth:91}]){
   assert.throws(()=>dimensions({...j,...patch}));
  }
 }
});
test('A1 mini memory is explicit and segregated by joint, material, nozzle and geometry',()=>{
 const j=organicProfile(stand()).mobility.find(p=>p.key==='frontAnkleL').spec;
 const next=proposeRepair(j,'loose'),profile={material:'PETG',nozzle:.6},key='frontAnkleL';
 const mem=new Map(),store={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)};
 assert.ok(storeRepair(next,key,profile,store));
 const read=(spec=j,id=key,opts=profile)=>recallRepair(spec,id,opts,store);
 near(dimensions(read()).mouth,dimensions(next).mouth);
 for(const arg of [[j,key,{...profile,nozzle:.4}],[j,key,{...profile,material:'PLA'}],[j,'frontAnkleR'],[{...j,diameter:j.diameter+.3}],[{...j,slits:!j.slits}]]){
  assert.equal(read(...arg),undefined);
 }
 assert.equal(storeRepair(next,key,profile,{}),false);
 assert.equal(recallRepair(j,key,profile,{getItem:()=>'[{"id":42}]'}),undefined);
});

test('manual joints restore coloured pieces and the same angles before grabbing a hand or toe',()=>{
 const outputs=scene();
 const plans=outputs.slice(1).map((p,i)=>({...dimensions(p.joint.spec),order:i+1,index:i===3?0:i,name:p.name}));
 outputs.push(box('toe paint',-6,-4,6,2,1,2));
 const partNames=outputs.map((p,i)=>({id:p.id,section:'ABCDED'[i]}));
 const data={outputs,analysis:{organic:{articulations:plans,partNames}}};
 const specs=outputs.slice(1,-1).map(p=>p.joint.spec);
 const parts=figureParts(data,jointTransforms(data,[]),specs);
 assert.equal(parts[5].owner,'ball3');
 const [toe]=reachTargets(parts);
 assert.deepEqual(toe.part.group,[3,5]);
 assert.deepEqual(toe.chain.map(p=>p.key),['ball1','ball2','ball3']);
 const angles=[28.5,18.4,2,0];
 const pose=Object.fromEntries(angles.map((a,i)=>['ball'+(i+1),[a,0,0]]));
 const original=jointTransforms(data,angles);
 for(const [i,m] of bentParts(parts,pose).entries())m.elements.forEach((v,j)=>near(v,original[i].elements[j]));
 const r=reachPose(toe,pose,original[0],new Vector3(0,1,0),new Vector3(0,0,1),0,0);
 near(r.angles.ball1[0],28.5);near(r.angles.ball2[0],18.4);near(r.residual,0);
});
