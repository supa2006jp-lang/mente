import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BoxGeometry,Box3,Matrix4} from 'three';
import {unzipSync,strFromU8} from 'three/addons/libs/fflate.module.js';
import {bentParts} from '../src/organic-kit-kinematics.js';
import {poseScale} from '../src/organic-kit-pose-balance.js';
import {pinPose,mirroredPose,samePose} from '../src/organic-pose-pins.js';
import {jointLoads,loadLevel,trialTorque,loadSignature} from '../src/organic-pose-load.js';
import {travelPath,inspectTravel,travelAlerts} from '../src/organic-pose-travel.js';
import {poseEntry,restorePose} from '../src/organic-pose-library.js';
import {footLock} from '../src/organic-planted.js';
import {dimensions} from '../src/organic-articulation-plan.js';
import {figurePalette,figureGroups} from '../src/organic-figure-groups.js';
import {figureOutput} from '../src/organic-figure-output.js';
import {figurePlates} from '../src/organic-figure-layout.js';
import {castFigure} from '../src/organic-statue.js';
import {inspectStlMesh} from '../src/stl-mesh-health.js';

const almost=(a,b=0)=>assert.ok(Math.abs(a-b)<1e-7,a+' / '+b);
const box=(key,x,y,z,w=2)=>{
 const g=new BoxGeometry(w,w,w).translate(x,y,z);
 const vertices=Array.from(g.attributes.position.array);
 return {name:key,key,id:key,vertices,triangles:Array.from(g.index.array),box:new Box3().setFromArray(vertices)};
};
function legs(quad=false){
 const parts=[box('main',0,0,36,10)];
 for(const [k,x,y] of (quad?[['a',-5,8],['b',5,8],['c',-5,-8],['d',5,-8]]:[['a',-5,0],['b',5,0]])){
  let parent='main';
  const types=y<0?['shoulder','elbow','ankle']:['hip','knee','ankle'];
  for(let i=0;i<3;i++){
   const key=k+i,center=[x,y+(i===1?(y<0?1:-1):0),32-i*14];
   const spec={kind:types[i],center,axis:'z-',facing:(i===1)===(y<0)?'y+':'y-'};
   parts.push({...box(key,...center),joint:{spec,parent}});parent=key;
  }
 }
 return parts;
}

const member=(key,parent,kind,axis,center,xyz=center,w=2)=>({...box(key,...xyz,w),joint:{parent,spec:{kind,axis,center}}});
function arms(){
 const parts=[box('main',0,0,0,12),member('back','main','waist','z+',[0,0,20])];
 for(const k of [-1,1]){
  const axis=k<0?'x-':'x+';
  parts.push(member('a'+k,'back','shoulder',axis,[k*11,0,40]),member('b'+k,'a'+k,'elbow',axis,[k*34,0,40]),
   member('c'+k,'b'+k,'wrist',axis,[k*54,0,40]));
 }
 return parts;
}
test('individual anchors preserve an entire foot or both wrists while the root moves',()=>{
 const parts=legs(true),feet=footLock(parts),p={angles:{},pinned:['c2'],lower:0};
 const next=pinPose(parts,p,{angles:{a1:[5,0,0]},lower:3});
 assert.ok(samePose(parts,p,next,['c2'])&&!samePose(parts,p,next,['d2']));
 assert.deepEqual(next.angles.a1,[5,0,0]);assert.ok(Math.abs(next.angles.c1[0])>1);
 const saved=JSON.parse(JSON.stringify(poseEntry('one',parts,next)));
 assert.deepEqual(restorePose(saved,parts,feet).pinned,['c2']);
 assert.throws(()=>poseEntry('bad',parts,{...p,pinned:['no']}),/固定/);
 assert.throws(()=>pinPose(parts,p,{angles:{},lower:100}),/固定/);
 const body=arms(),hands={angles:{b1:[32,0,0],'b-1':[32,0,0]},pinned:['c1','c-1']};
 const lean=pinPose(body,hands,{angles:{...hands.angles,back:[4,0,0]},lower:1});
 assert.ok(samePose(body,hands,lean,hands.pinned));
 assert.ok(!samePose(body,hands,lean,['back']));
 assert.throws(()=>pinPose(body,{angles:{},pinned:['c1']},{angles:{},lower:4}),/固定/);
 assert.throws(()=>pinPose(body,{angles:{},pinned:['back']},{angles:{back:[10,0,0]}}),/固定/);
});
test('mirror conjugates every world frame including yaw, twist and self-mapped parts; two reflections restore the pose',()=>{
 for(const parts of [arms(),legs(true)]){
  const keys=parts.filter(p=>p.joint).map(p=>p.key);
  const p={angles:Object.fromEntries(keys.map((k,i)=>[k,[i-12,i+23,39-i]])),lower:2.5,pinned:[keys.at(-1)]};
  const m=mirroredPose(parts,p),a=bentParts(parts,p.angles,p.lower),b=bentParts(parts,m.angles,m.lower);
  assert.notDeepEqual(m.pinned,p.pinned);
  for(const [i,q]of parts.entries())if(q.joint){
   const reflected=mirroredPose(parts,{...p,joint:q.key}).joint;
   const j=parts.findIndex(r=>r.key===reflected);
   const h=new Matrix4().makeScale(-1,1,1);
   h.clone().multiply(a[i]).multiply(h).elements.forEach((n,k)=>almost(n,b[j].elements[k]));
  }
  assert.ok(samePose(parts,p,mirroredPose(parts,m),keys));
  assert.throws(()=>mirroredPose(parts.slice(0,-1),{angles:{}}),/対称/);
 }
});
test('gravity torque includes carried accessories and balances the reactions at the floor',()=>{
 const parts=[box('main',0,0,0,40),member('arm','main','shoulder','x+',[10,0,32],[20,0,32]),{...box('item',40,0,32),owner:'arm'}];
 const cfg={rows:[{part:'main',grams:200},{part:'arm',grams:15},{part:'item',grams:35}]};
 const mass=poseScale(parts,()=>cfg),mat=bentParts(parts,{}),r=mass(mat);
 const q=jointLoads(parts,mat,mass.bodies,r),arm=q.rows[0];
 assert.equal(arm.grams,50);
 almost(arm.torque,trialTorque(15,10)+trialTorque(35,30));assert.equal(arm.level,'unknown');
 assert.equal(loadLevel(arm.torque,2*arm.torque),'ok');assert.equal(loadLevel(arm.torque,arm.torque),'near');
 assert.equal(loadLevel(arm.torque,1),'over');assert.throws(()=>trialTorque(-2,4));
 const sig=loadSignature(parts);parts[1].joint.spec.adjust=.02;assert.notEqual(loadSignature(parts),sig);
 const pat=legs(),calc=poseScale(pat),m=bentParts(pat,{}),report=calc(m);
 const {rows,reactions}=jointLoads(pat,m,calc.bodies,report);
 almost(reactions.reduce((a,t)=>a+t.grams,0),report.total);
 for(let k=0;k<2;k++)almost(reactions.reduce((a,t)=>a+t.grams*t.point[k],0),report.total*report.center[k]);
 almost(rows[2].support,report.total/2);
 assert.equal(jointLoads(pat,m,calc.bodies,{...report,stable:false}).reactions.length,0);
});
test('path checks an intermediate collision and fall, observes pinned feet and the maximum step at a straight knee',()=>{
 const part=member('arm','main','hip','z-',[0,0,0],[0,0,-10]);part.joint.spec.facing='y+';
 const parts=[box('main',0,7,-7),part],poses=[{angles:{}},{angles:{arm:[90,0,0]}}];
 function finish(it){let q,prev=0;while(!(q=it.next()).done){assert.ok(q.value.progress>=prev);prev=q.value.progress;}return q.value.frames;}
 const frames=finish(inspectTravel(parts,poses));
 assert.ok(!frames[0].hits.length&&!frames.at(-1).hits.length);
 assert.ok(frames.some(f=>f.hits.includes('main × arm')));assert.ok(travelAlerts(frames).some(a=>a.label.includes('接触')&&a.t>0&&a.t<1));
 const l=legs(),feet=footLock(l),list=[feet.solve({},0),feet.solve({},feet.max),feet.solve({},0)];
 const path=travelPath(l,list,feet);let prior=list[0];
 const steps=finish(inspectTravel(l,list,feet,null,p=>{
  assert.ok(path.distance(prior,p)<=1.00002);assert.ok(samePose(l,list[0],p,['a2','b2']));prior=p;
  return {hits:[],risk:p.lower>2?'fall':''};
 }));
 assert.equal(travelAlerts(steps).filter(a=>a.label==='転倒の恐れ').length,1);
 const a={angles:{},pinned:['a2']},b=pinPose(l,a,{angles:{},lower:3});
 assert.ok(samePose(l,a,travelPath(l,[a,b],feet).at(.4),a.pinned));
 assert.throws(()=>travelPath(l,[list[0]],feet),/つなぐ/);
});
test('fusing selected joints preserves face colours and per-joint groups in the printable project',async()=>{
 const spec={axis:'z+',kind:'neck',center:[0,0,10]},q=dimensions(spec);
 const parts=[box('main',0,0,10-q.base-4,8),{...box('head',0,0,10+q.cap+4,8),joint:{spec,parent:'main'}}];
 const colors=['#e9aa30','#1c6273'],pose={angles:{head:[14,4,7]}};
 const baseline=structuredClone(parts.map(p=>p.vertices));
 assert.equal(figureGroups(parts,['head']).groups[1].parent,'main');
 assert.throws(()=>figureGroups(parts,['none']),/残す/);
 for(const separate of [[],['head']]){
  const solids=await castFigure(parts,pose,{separate,colors});
  assert.equal(solids.length,1+separate.length);
  assert.deepEqual(new Set(solids.flatMap(s=>s.colors)),new Set(colors));
  for(const solid of solids){
   assert.equal(solid.colors.length*3,solid.triangles.length);
   const r=inspectStlMesh(solid,{includeComponents:true});
   assert.ok(r.ok&&r.components.length===1);
  }
  const r=figureOutput(solids),unzip=unzipSync(r.data);
  assert.equal(r.manifest[0].units.length,solids.length);
  const config=JSON.parse(strFromU8(unzip['Metadata/project_settings.config']));
  assert.match(config.printer_settings_id,/A1 mini/);
  assert.equal(config.enable_support,'1');
  assert.equal(config.filament_colour.length,2);
  const ordered=figureOutput(solids,{filamentOrder:['#bfa830',colors[1],colors[0],colors[1]]});
  const settings=JSON.parse(strFromU8(unzipSync(ordered.data)['Metadata/project_settings.config']));
  assert.deepEqual(settings.filament_colour,['#1C6273','#E9AA30']);
  assert.deepEqual(ordered.manifest[0].colors,[colors[1],colors[0]]);
  const model=strFromU8(unzip['3D/3dmodel.model']);
  assert.match(model,/paint_color/);assert.match(model,/#E9AA30/i);
  const mono=figureOutput(solids,{format:'stl'});
  assert.match(mono.name,/stl$/);assert.ok(mono.data.length>84);
 }
 assert.deepEqual(parts.map(p=>p.vertices),baseline);
 const clash=[parts[0],{...box('head',0,0,10-q.base-4,8),joint:{spec,parent:'main'}}];
 await assert.rejects(castFigure(clash,{angles:{}},{separate:['head']}),/重なり/);
});
test('4-colour reduction and packing keep original scale, the bed, gaps and tower area',()=>{
 const source=legs(true);assert.ok(figurePalette(source).swatches.length<=4);
 const items=Array.from({length:4},(_,i)=>box(i?'b'+i:'main',0,0,0,94));
 const sheets=figurePlates(items,true);assert.ok(sheets.length>1);
 for(const plate of sheets){
  for(const u of plate){
   const b=new Box3().setFromArray(u.vertices);
   almost(b.min.z);almost(b.max.z,94);assert.ok(b.min.x>=7.999&&b.min.y>=7.999&&b.max.x<=172.001&&b.max.y<=172.001);
   assert.ok(b.min.x>=62||b.min.y>=68);
  }
 }
 assert.throws(()=>figurePlates([box('main',0,0,0,184)],false),/A1 mini/);
});
