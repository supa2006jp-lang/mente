import test from 'node:test';
import assert from 'node:assert/strict';
import {BoxGeometry,Matrix4,Box3} from 'three';
import {footLock} from '../src/organic-planted.js';
import {bentParts} from '../src/organic-kit-kinematics.js';
import {kitContacts} from '../src/organic-kit-contact.js';
import {poseEntry,restorePose} from '../src/organic-pose-library.js';
import {sweepPose} from '../src/organic-pose-sweep.js';
import {poseScale} from '../src/organic-kit-pose-balance.js';
import {organicPreset} from '../src/organic-profile.js';
import {organicSurface} from '../src/organic-field.js';
import {footprint} from '../src/balance.js';
import {dimensions} from '../src/organic-articulation-plan.js';
import {surfaceArea,masses,massInputs} from '../src/organic-part-mass.js';
import {fixedFigure} from '../src/organic-statue.js';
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
test('waist drop pins every sole including orientation in 2 and 4 leg frames',()=>{
 for(const quad of [false,true]){
  const parts=legs(quad),feet=footLock(parts);
  assert.equal(feet.count,quad?4:2);
  for(const drop of [0,.1,2,5,feet.max]){
   const p=feet.solve({},drop),matrices=bentParts(parts,p.angles,drop);
   almost(matrices[0].elements[14],-drop);
   for(const [i,part] of parts.entries()){
    if(part.joint?.spec.kind==='ankle')matrices[i].elements.forEach((v,j)=>almost(v,new Matrix4().elements[j]));
   }
   assert.ok(!drop||Math.abs(p.angles.a1[0])>1);
   assert.ok(Object.values(p.angles).flat().every(x=>Math.abs(x)<=90));
  }
  assert.throws(()=>feet.solve({},feet.max+1),/高さ/);
  assert.equal(footLock(parts.slice(0,3)),null);
  assert.equal(footLock(parts.slice(0,-1)),null);
  const raised=legs(quad);raised.at(-1).box.min.z+=2;
  assert.equal(footLock(raised),null);
  const fixed=legs(quad);fixed[0].box.min.z=fixed.at(-1).box.min.z;
  assert.equal(footLock(fixed),null);
 }
});
test('saved views survive JSON and include all three axes, feet and root height',()=>{
 const parts=legs(),feet=footLock(parts);
 parts.push({...box('head',0,0,50),joint:{spec:{kind:'neck',axis:'z+',center:[0,0,44]},parent:'main'}});
 const p=feet.solve({head:[8,-27.5,16]},3.5);
 const entry=JSON.parse(JSON.stringify(poseEntry('  前かがみ  ',parts,p)));
 assert.equal(entry.name,'前かがみ');
 assert.deepEqual(restorePose(entry,parts,feet).angles,p.angles);
 assert.equal(entry.lower,3.5);
 assert.throws(()=>restorePose({...entry,axis:4},parts,feet),/向き/);
 assert.throws(()=>restorePose({...entry,angles:{head:[102,0,0]}},parts,feet),/角度/);
 parts[1].joint.spec.center[2]+=1;
 assert.throws(()=>restorePose(entry,parts,feet),/関節/);
});
test('sweep stops on an intermediate collision even when the destination is clear',()=>{
 const part=box('arm',0,0,-10);
 part.joint={parent:'main',spec:{kind:'hip',axis:'z-',facing:'y+',center:[0,0,0]}};
 const parts=[box('main',0,7,-7),part];
 const move=d=>({angles:{arm:[d,0,0]}});
 const clear=p=>!kitContacts(parts,bentParts(parts,p.angles)).other.length;
 assert.ok(clear(move(0))&&clear(move(90))&&!clear(move(45)));
 const run=(...args)=>{const s=sweepPose(parts,...args);for(;;){const v=s.next();if(v.done)return v.value;}};
 const result=run(move(0),move(90));assert.match(result.hit,/main × arm/);
 const deg=result.pose.angles.arm[0];assert.ok(deg>20&&deg<45&&clear(result.pose)&&!clear(move(deg+.1)));
 assert.equal(run(move(45),move(0)).hit,undefined);
 const back=run(move(90),move(0));assert.ok(back.hit&&back.pose.angles.arm[0]>45);
});
test('mass is computed from geometry, per-part fill and measured override, not plate positions',()=>{
 const a=box('a',0,0,10,20),b=box('b',30,0,40,20);
 almost(surfaceArea(a),2400);
 const cfg={fill:20,density:1,shell:1,rows:[{part:'a',fill:0},{part:'b',grams:20,fill:90}]};
 const props=masses([a,b].map(p=>({...p,volume:8000,area:2400})),cfg);
 assert.equal(props.measured,1);almost(props.weights.get('b'),20);
 almost(props.weights.get('a'),8*(1-.9**3));
 let settings;
 const pose=poseScale([a,b],()=>settings),m=[new Matrix4(),new Matrix4()];
 almost(pose(m).center[0],15);settings=cfg;
 const next=pose(m);almost(next.total,props.total);
 assert.ok(next.center[0]>27&&!next.stable);
 m[1].makeTranslation(-30,0,0);assert.ok(pose(m).stable);
 assert.throws(()=>massInputs({rows:[{part:'a',grams:-1}]}),/実測/);
 assert.throws(()=>massInputs({fill:101}),/充填/);
});
test('fixed export fuses an angled socket across a real gap, leaves source intact and rejects a loose piece',async()=>{
 const spec={axis:'z+',kind:'neck',center:[0,0,10]},q=dimensions(spec);
 const parts=[box('main',0,0,10-q.base-4,8),{...box('head',0,0,10+q.cap+4,8),joint:{spec,parent:'main'}}];
 const original=structuredClone(parts.map(p=>p.vertices));
 const pose={angles:{head:[14,4,7]}};
 const result=await fixedFigure(parts,pose);
 const check=inspectStlMesh(result,{includeComponents:true});
 assert.ok(check.ok&&check.components.length===1&&result.volume>1024);
 almost(check.components[0].bounds[0][2]);
 assert.deepEqual(parts.map(p=>p.vertices),original);
 await assert.rejects(fixedFigure([...parts,box('free',100,0,0)],pose),/離れた/);
});

test('the standing figure starts with an actual floor patch on each foot at every quality',()=>{
 for(const detail of ['draft','normal','fine']){
  const f=organicPreset('doll'),mesh=organicSurface({...f,detail}),v=mesh.vertices;
  for(const side of [-1,1]){
   const points=[];
   for(let i=0;i<v.length;i+=3){
    assert.ok(v[i+2]>=-1e-6);
    if(v[i]*side>0&&Math.abs(v[i+2])<1e-6)points.push([v[i],v[i+1]]);
   }
   const h=footprint(points);
   assert.ok(h.length>=3);
   const area=h.reduce((sum,[x,y],i)=>sum+x*h[(i+1)%h.length][1]-y*h[(i+1)%h.length][0],0)/2;
   assert.ok(Math.abs(area)>20,detail+' sole '+side+' area '+area);
  }
 }
});
