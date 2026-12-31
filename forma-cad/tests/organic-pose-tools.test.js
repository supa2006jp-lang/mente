import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Box3,BoxGeometry,Matrix4,Vector3,BufferGeometry,Float32BufferAttribute} from 'three';
import {inspectRange} from '../src/organic-pose-range.js';
import {readLimits,checkLimits} from '../src/organic-pose-bend.js';
import {reachPose,reachTargets} from '../src/organic-kit-reach.js';
import {planeGap,snapLimb} from '../src/organic-pose-snap.js';
import {pickedPlane} from '../src/organic-pose-face.js';
import {bentParts} from '../src/organic-kit-kinematics.js';
import {footLock} from '../src/organic-planted.js';
import {pinPose,samePose} from '../src/organic-pose-pins.js';
import {inspectTravel,travelPath} from '../src/organic-pose-travel.js';
import {poseScale} from '../src/organic-kit-pose-balance.js';
import {payloadAnchors} from '../src/organic-pose-payload.js';
import {jointLoads,trialTorque} from '../src/organic-pose-load.js';
import {poseEntry,restorePose} from '../src/organic-pose-library.js';

const close=(a,b=0,precision=1e-6)=>assert.ok(Math.abs(a-b)<precision,a+' vs '+b);
const box=(key,x,y,z,w=3)=>{
 const g=new BoxGeometry(w,w,w).translate(x,y,z),vertices=[...g.attributes.position.array];
 return {name:key,key,id:key,vertices,triangles:[...g.index.array],box:new Box3().setFromArray(vertices)};
};
const joint=(key,parent,kind,center,axis='z-',size=3)=>({...box(key,...center,size),joint:{parent,spec:{kind,axis,center}}});
const legs=()=>[box('main',0,0,43,12),...[-6,6].flatMap((x,i)=>[
 joint('hip'+i,'main','hip',[x,0,36]),joint('knee'+i,'hip'+i,'knee',[x,0,20]),joint('sole'+i,'knee'+i,'ankle',[x,0,5],'z-',10)])];
const arms=()=>[box('main',0,0,0,20),joint('a','main','shoulder',[14,0,27],'x+'),
 joint('b','a','elbow',[32,0,27],'x+'),joint('c','b','wrist',[48,0,27],'x+',6)];
const finish=it=>{let row;do{row=it.next();}while(!row.done);return row.value;};

test('arc keeps separated contact bands, identifies blocked intervals and ignores unrelated collisions',()=>{
 const parts=legs(),p={joint:'knee0',axis:'0',angles:{},limits:{knee0:1}};
 const sample=q=>[12,13,17].includes(q.angles.knee0[0])?['foot × body']:[];
 const r=finish(inspectRange(parts,p,sample));
 assert.deepEqual(r.bands.map(({start,end,state})=>[start,end,state]),
  [[-90,-1,'limited'],[0,11,'free'],[12,13,'hit'],[14,16,'free'],[17,17,'hit'],[18,90,'free']]);
 assert.equal(r.samples[102].reason,'foot × body');assert.deepEqual(p.angles,{});
 const withHit=[...parts,{...box('fixed',6,0,20.5,3),owner:'main'}];
 const actual=finish(inspectRange(withHit,p));assert.equal(actual.samples[90].state,'free');
 const touched=[...parts,{...box('obstacle',-6,0,5,8),owner:'main'}];
 touched.at(-1).vertices=touched.at(-1).vertices.map((v,i)=>i%3===0?v+3:v);
 touched.at(-1).box.setFromArray(touched.at(-1).vertices);
 assert.equal(finish(inspectRange(touched,p)).samples[90].state,'hit');
 assert.throws(()=>finish(inspectRange(parts,{...p,axis:5})),/回転軸/);
});
test('elbow and knee rules are kept during dragging, foot placement, pinning and saved-pose transitions',()=>{
 const parts=legs(),feet=footLock(parts),t=reachTargets(parts)[0];
 for(const sign of [1,-1]){
  const limits={knee0:sign},next=feet.solve({},3,limits);
  assert.ok(next.angles.knee0[0]*sign>1);
  const item=poseEntry('planted',parts,next);
  assert.throws(()=>restorePose(item,parts,feet,{knee0:-sign}),/逆/);
  const restored=restorePose(item,parts,feet,{});
  close(restored.angles.knee0[0],next.angles.knee0[0]);
  const mid=travelPath(parts,[feet.solve({},0),restored],feet).at(.5);
  assert.ok(mid.angles.knee0[0]*sign>1);
  const solved=reachPose(t,{},new Matrix4(),new Vector3(0,1,0),new Vector3(0,0,1),2,5,limits);
  assert.ok(solved.angles.knee0[0]*sign>0);
  const pose={angles:{},limits,pinned:['sole0']};
  const pinned=pinPose(parts,pose,{angles:{},lower:3});
  assert.ok(pinned.angles.knee0[0]*sign>0);
  assert.ok(samePose(parts,pose,pinned,['sole0']));
  const bad={angles:{knee0:[-sign*15,0,0]},limits};
  assert.throws(()=>checkLimits(parts,bad.angles,limits),/逆/);
  assert.throws(()=>restorePose(poseEntry('reverse',parts,bad),parts,feet,limits),/逆/);
  assert.throws(()=>travelPath(parts,[pose,bad],feet),/逆/);
 }
 assert.throws(()=>readLimits(parts,{sole0:1}),/肘・膝/);
 assert.throws(()=>readLimits(parts,{knee0:4}),/肘・膝/);
});
test('plane snaps use the end mesh, preserve the other leg and keep the original pose on impossible goals',()=>{
 const parts=legs(),t=reachTargets(parts)[0],p={angles:{},pinned:[]};
 for(const normal of [[0,0,1],[0,.12,1]]){
  const point=[-6,0,4],plane={normal,point,exact:true};
  const {pose,contact}=snapLimb(parts,t,p,plane);close(contact.gap);
  close(contact.point.distanceTo(new Vector3(...point)));
  const m=bentParts(parts,pose.angles);
  close(planeGap(parts,t,m,plane).gap);
  close(new Vector3(0,0,1).transformDirection(m[t.index]).dot(new Vector3(...normal).normalize()),1);
  assert.ok(samePose(parts,p,pose,['sole1']));
 }
 const plane={normal:[0,0,1],point:[0,0,4]};
 assert.throws(()=>snapLimb(parts,t,{...p,pinned:['sole0']},plane),/固定/);
 assert.throws(()=>snapLimb(parts,t,p,{...plane,point:[0,0,500]}),/届きません/);
 assert.throws(()=>snapLimb(parts,t,p,{...plane,contains:()=>false}),/範囲外|外れ/);
 assert.throws(()=>snapLimb(parts,t,p,{...plane,normal:[0,0,0]}),/平面/);
 assert.deepEqual(p.angles,{});
 const v=arms();close(snapLimb(v,reachTargets(v)[0],p,{...plane,point:[0,0,18]}).contact.gap);
});
test('picked CAD face accepts adjacent triangles and excludes holes, disconnected islands and surrounding space',()=>{
 const g=new BufferGeometry();
 g.setAttribute('position',new Float32BufferAttribute([0,0,2, 3,0,2, 3,3,2, 0,0,2, 3,3,2, 0,3,2,
  6,6,2, 9,6,2, 9,9,2, 0,0,2, 3,0,2, 3,0,4],3));
 const p=pickedPlane(g,0,new Vector3(2,1,2));
 close(new Vector3(...p.normal).distanceTo(new Vector3(0,0,1)));assert.equal(p.vertices.length,18);
 assert.ok(p.contains(new Vector3(.2,2,2)));assert.ok(!p.contains(new Vector3(8,7,2)));
 assert.ok(!p.contains(new Vector3(5,2,2)));assert.ok(!p.contains(new Vector3(1,1,2.2)));
});
test('a held point mass moves with the wrist, affects upstream torque, stability and intermediate frames',()=>{
 const parts=arms(),items=[{key:'c',grams:50,offset:[4,0,0]}];
 const calc=poseScale(parts,()=>null,()=>items),m=bentParts(parts,{}),r=calc(m);
 assert.ok(r.unloaded.stable&&!r.stable);
 close(r.total-r.unloaded.total,50);
 const at=r.payload[0].point;
 const before=jointLoads(parts,m,calc.bodies,r.unloaded),after=jointLoads(parts,m,calc.bodies,r);
 for(const [i,row]of after.rows.entries()){
  close(row.grams-before.rows[i].grams,50);
  close(row.torque-before.rows[i].torque,trialTorque(50,at[0]-row.pivot.x));
 }
 const lifted={angles:{c:[37,0,0]}};
 const second=calc(bentParts(parts,lifted.angles));
 assert.notDeepEqual(second.payload[0].point,at);
 const risk=finish(inspectTravel(parts,[{angles:{}},lifted],null,null,undefined,items));
 assert.equal(risk.frames[0].risk,'fall');
 for(const bad of [[...items,...items],[{...items[0],grams:-1}],[{...items[0],offset:[0]}],[{...items[0],key:'a'}]])
  assert.throws(()=>payloadAnchors(parts,bad));
});
