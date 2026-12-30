import test from 'node:test';
import assert from 'node:assert/strict';
import {organicPreset,organicProfile} from '../src/organic-profile.js';
import {organicSurface} from '../src/organic-field.js';
import {attachLayers} from '../src/organic-follow.js';
import {colorRegions} from '../src/organic-regions.js';
import {proportion,resizeOrganic} from '../src/organic-proportions.js';
import {animalNames} from '../src/organic-animals.js';
import {quickPose,poseAvailable} from '../src/organic-quick-pose.js';
import {hitTarget,targetRanges,changeTarget} from '../src/organic-target-controls.js';
import {faceGuards} from '../src/organic-expression-print.js';
import {guardWeight} from '../src/organic-brush.js';
import {changeFace,faceState} from '../src/organic-face.js';
import {preflight,shellCount,diagnosticPanel} from '../src/organic-preflight.js';
import {fitPreview,lockInfo} from '../src/organic-size-lock.js';
import {previewSize,finishPanel,adjustSimple} from '../src/organic-beginner.js';
import {draftStorage,workKey} from '../src/organic-workcopies.js';
import {massProperties} from '../src/organic-analysis.js';
import {inspectSculptSurface} from '../src/sculpt-safety.js';
import {dollGuides} from '../src/organic-doll.js';
import {draftMesh} from '../src/organic-lattice.js';
const shape=name=>{const s=organicPreset(name);attachLayers(s,organicProfile(s));return s;};
const near=(x,y,tol=1e-6)=>assert.ok(Math.abs(x-y)<=tol,x+' vs '+y);
const geometry=s=>[...s.blobs.flat(),...s.branches.flatMap(b=>b.points.flat())];
const preview=s=>({outputs:[organicSurface(s)]});

test('every animal makes a coloured solid with flat supported soles, open eyes and a mirrored pair of movable limbs',()=>{
 assert.deepEqual(Object.keys(animalNames),['rabbit','cat','dog','kakapo','penguin']);
 for(const name of Object.keys(animalNames)){
  const s=shape(name),mesh=organicSurface(s);
  assert.equal(shellCount(mesh),1);assert.ok(massProperties(mesh).margin>.5,name);
  assert.equal(s.inks.length,4);assert.equal(faceState(s).eyes.length,1);
  for(const cell of colorRegions(s))for(const tool of cell.tools){
   let found=false;
   for(let i=0;i<mesh.vertices.length;i+=3)if(tool.contains(...mesh.vertices.slice(i,i+3))){found=true;break;}
   assert.ok(found,name+cell.name);
  }
  assert.equal(s.branches[2].mirror,true);assert.ok(poseAvailable(s));
 }
});
test('part clicks follow either side, adjust the actual tilted ears, and move both the eyes and their ink',()=>{
 const s=shape('rabbit'),mesh=organicSurface(s),before=JSON.stringify(draftMesh(organicProfile(s)).vertices);
 assert.equal(hitTarget(s,{point:[-13,-5,76]}),'ears');
 assert.equal(hitTarget(s,{point:[-8.7,-17.25,54]}),'eyes');
 assert.equal(hitTarget(s,{point:[0,-15,29.7]}),'belly');
 const ink=()=>colorRegions(s).find(f=>f.name==='耳の内側').tools;
 for(const [id,value] of [['ear-size',110],['ear-rise',107],['ear-angle',25]])changeTarget(s,mesh,'ears',id,value);
 near(s.blobs[3][3],13.75);near(s.blobs[3][0],-s.blobs[4][0]);
 near(ink()[0].origin[0],-ink()[1].origin[0]);
 near(ink()[0].right[2],-Math.sin(25*Math.PI/180));
 assert.notEqual(JSON.stringify(draftMesh(organicProfile(s)).vertices),before);
 changeTarget(s,mesh,'eyes','face-gap',20);
 near(faceState(s).eyes[0].center[0],10);near(10,colorRegions(s).find(c=>c.id===1).tools[0].origin[0]);
 assert.throws(()=>changeTarget(s,mesh,'ears','ear-angle',60));
 assert.equal(targetRanges(shape('kakapo'),'ears').length,0);
 assert.ok(organicSurface(s).triangles.length>0);
 const tail=shape('tail');const w=tail.points[1][3];
 changeTarget(tail,null,'points-1','direct-points-1-3',w+1);
 assert.equal(tail.points[1][3],w+1);
});
test('pose changes never accumulate and a pose can be scaled then reset without losing the original limb placement',()=>{
 for(const name of ['doll','cub',...Object.keys(animalNames)]){
  const s=shape(name),original=geometry(s);
  for(const k of ['walk','wave','raise','sit']){
   quickPose(s,k);const mesh=organicSurface(s);
   assert.equal(shellCount(mesh),1,name+' '+k);
   assert.ok(massProperties(mesh).margin>0,name+' '+k);
   if(name==='doll')assert.equal(dollGuides(s).length,0);
   if(k==='wave'&&name!=='doll')assert.ok(s.branches[2].points.at(-1)[0]>s.blobs[1][3]/2);
  }
  resizeOrganic(s,.8);
  quickPose(s,'stand');
  assert.equal(s.quickPose,undefined);assert.equal(geometry(s).length,original.length);
  geometry(s).forEach((v,i)=>near(v,original[i]*.8));
  if(name==='doll')assert.equal(dollGuides(s).length,14);
 }
 const doll=shape('doll');doll.articulations=[{}];
 assert.equal(poseAvailable(doll),false);assert.throws(()=>quickPose(doll,'raise'));
 assert.equal(poseAvailable(shape('grip')),false);
});
test('protected brush samples leave the two eyes, nose and smile fixed while nearby skin is still editable',()=>{
 const s=shape('cub');
 changeFace(s,organicSurface(s),'smile');
 const base=organicSurface(s),guards=faceGuards(s);
 assert.ok(guards.length>=6);
 const stroke={brush:'inflate',path:[[8.7,-18,54,0,-1,0]],radius:15,strength:.4};
 function apply(protectFace){
  const mesh=organicSurface({...s,surface:[{...stroke,protectFace}]}),d=[0,0];
  for(let i=0;i<base.vertices.length;i+=3){
   const p=base.vertices.slice(i,i+3),k=Number(guardWeight(guards,...p)===1);
   d[k]=Math.max(d[k],Math.hypot(...p.map((x,j)=>x-mesh.vertices[i+j])));
  }
  return d;
 }
 const [free,fixed]=apply(true);
 assert.equal(fixed,0);assert.ok(free>.1);assert.ok(apply(false)[1]>.1);
});
test('an 80 mm height lock applies measured geometry after a head change, pose change and leg adjustment',async()=>{
 for(const name of ['cub','doll']){
  let s=shape(name);s.sizeLock={axis:2,mm:80};
  for(const change of [s=>adjustSimple(s,'head',116),s=>quickPose(s,'walk'),s=>proportion(s,'legs',114)]){
   change(s);let passes=0;
   const fit=await fitPreview(s,preview(s),o=>{passes++;return preview(o);});
   s=fit.s;
   near(previewSize(fit.data.outputs)[2],80,.05);
   assert.ok(passes<=3);assert.equal(s.sizeLock.mm,80);
  }
  assert.equal(lockInfo({...s,targets:['stock']}),null);
  assert.equal(lockInfo({...s,sizeLock:{axis:9,mm:80}}),null);
  assert.equal(lockInfo({...s,sizeLock:{axis:2,mm:NaN}}),null);
 }
});
test('a one-colour expression physically changes the closed mesh and preserves the editable colour definitions',()=>{
 const s=shape('cub');changeFace(s,organicSurface(s),'smile');
 const cells=JSON.stringify(s.regions),original=organicSurface(s);
 const mono=organicSurface({...s,monochrome:true});
 assert.ok(mono.triangles.length>original.triangles.length);
 assert.ok(inspectSculptSurface(mono).ok);assert.equal(shellCount(mono),1);
 assert.equal(mono.relief.depths.length,4);assert.ok(mono.relief.depths.every(a=>a.depth>.15));
 assert.equal(JSON.stringify(s.regions),cells);assert.deepEqual(organicSurface(s).vertices,original.vertices);
 assert.doesNotMatch(finishPanel({...s,monochrome:true},[60,40,80],false),/色の断面を確認/);
});

test('the print report distinguishes narrow, floating, poorly grounded and missing coloured features and cancels cleanly',async()=>{
 const s=shape('cub'),mesh=organicSurface(s);
 s.regions[0].center=[35,-17,52];delete s.regions[0].pins;
 s.regions[1].height=.5;
 const report=await preflight(s,mesh,mesh,{checkNozzle:.6,checkLayer:.24});
 const problems=report.checks.filter(c=>c.warn).map(c=>c.name);
 for(const k of ['厚み・細部','接地・重心','色の欠け'])assert.ok(problems.includes(k),k);
 assert.ok(report.checks.some(c=>c.action==='stand'));
 assert.equal(shellCount({vertices:Array(18).fill(0),triangles:[0,1,2,3,4,5]}),2);
 assert.match(diagnosticPanel(report),/黒目/);
 assert.equal(await preflight(s,mesh,mesh,{},()=>false),null);
 const mono=organicSurface({...shape('cub'),monochrome:true});
 const single=await preflight({...shape('cub'),monochrome:true},mono,mono);
 assert.ok(single.checks.some(c=>c.name==='単色の凹凸'));
 assert.ok(!single.checks.some(c=>c.name==='色の浮き'));
});
test('draft fallback is scoped to a project/feature, checks source references and supports discard even without IndexedDB',async()=>{
 const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage'),store=new Map();
 try{
  Object.defineProperty(globalThis,'localStorage',{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},configurable:true});
  const key=workKey(null,[{id:'abc'}]);
  assert.notEqual(key,workKey({id:'edit'},[{id:'abc'}]));assert.notEqual(key,workKey(null,[{id:'other'}]));
  const row={time:8,copy:{s:{...shape('tail'),targets:['abc']}},size:{axis:2,raw:'80.5'}};
  const first=draftStorage(key,['abc']);assert.ok(await first.write(row));await first.close();
  const missing=draftStorage(key,[]);assert.equal(await missing.load(),undefined);await missing.close();
  const db=draftStorage(key,['abc']);assert.deepEqual((await db.load()).size,row.size);await db.write(null);
  assert.equal(await db.load(),undefined);await db.close();
 }finally{if(original)Object.defineProperty(globalThis,'localStorage',original);else delete globalThis.localStorage;}
});
