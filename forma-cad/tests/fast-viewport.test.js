import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {defaults,rebuild,volume} from '../src/geometry.js';
import {basisFor} from '../src/frames.js';
import {facePaintReference,prepareBodyPaint,bodyPaint} from '../src/body-face-paint.js';
import {prepareDisplayJob} from '../src/display-job.js';
import {roundPlatePlan,roundPlateOutput} from '../src/round-plate.js';
import {LegacyDisplayCache} from '../src/legacy-rebuild.js';
import {analyzeViewport} from '../src/viewport-analysis-worker.js';
import {cachedViewport} from '../src/viewport-persistence.js';
import {persistedJob} from '../src/legacy-persistence.js';

const box={...defaults,kind:'extrusion',id:'base',name:'Plate',width:60,height:40,depth:10};
const bore=(x,y,i=0)=>({...box,x,y,z:10,diameter:4,hole:true,depth:-6,profile:'circle',operation:'cut',target:box.id,id:'h'+i});
const sample=[box,...Array.from({length:8},(_,i)=>bore(12*Math.cos(i*Math.PI/4),12*Math.sin(i*Math.PI/4),i))];
function geometry(o){
 return new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(o.vertices,3))
  .setAttribute('normal',new THREE.BufferAttribute(o.normals,3)).setIndex(new THREE.BufferAttribute(o.triangles,1));
}
function checkClosed(o,depths){
 const g=geometry(o),sides=new Map();
 const point=i=>o.vertices.subarray(3*o.triangles[i],3*o.triangles[i]+3).join(',');
 for(let i=0;i<o.triangles.length;i+=3)for(let j=0;j<3;j++){
  const a=point(i+j),b=point(i+(j+1)%3);
  const pair=[a,b].sort().join('/'),sign=a<b?1:-1;
  const edge=sides.get(pair)??{n:0,w:0};
  edge.n++;edge.w+=sign;sides.set(pair,edge);
 }
 assert.ok([...sides.values()].every(e=>e.n===2&&e.w===0));
 const boreArea=128*2*Math.sin(Math.PI*2/128);
 const expected=24000-boreArea*depths.reduce((s,d)=>s+d,0);
 assert.ok(Math.abs(volume(g)-expected)<1e-6,volume(g)+' vs '+expected);
 for(let i=0;i<o.normals.length;i+=3)assert.ok(Math.abs(Math.hypot(...o.normals.subarray(i,i+3))-1)<1e-6);
 g.dispose();
}
test('direct plate matches 128 segment circular cuts, bowl floors, reference centres and angular phase',()=>{
 const history=structuredClone(sample),{current,queue}=prepareDisplayJob({features:history});
 assert.deepEqual(history,sample);
 assert.equal(current.length,1);
 const output=current[0].output;
 assert.ok(output.roundPlate);assert.equal(output.triangles.length,4124*3);
 checkClosed(output,Array(8).fill(6));
 const cache=new LegacyDisplayCache();
 cache.store(current,sample);assert.equal(cache.missing(sample).length,0);
 assert.equal(cache.missing(sample.slice(0,2)).length,1);
 const prefix=queue[0]();cache.store([prefix],sample);
 assert.equal(cache.missing(sample.slice(0,2)).length,0);
 const slot=[...sample,{...bore(0,0,10),profile:'rect',width:6,height:4}];
 assert.equal(cache.work(slot,cache.missing(slot)).seeds,undefined);
 const drawn=rebuild(cache.augmented(sample));
 const g=drawn.get(box.id).geometry;
 assert.equal(g.userData.cadCoordinatePrecision,true);
 assert.ok(g.userData.circularWalls.length>=8);g.dispose();
});
test('plate colours keep the exact triangle order and older face references use the original mesh',()=>{
 const features=[box,bore(0,0)],cache=new LegacyDisplayCache();
 const initial=prepareDisplayJob({features}).current;
 cache.store(initial,features);
 cache.store([{...initial[0],output:{...initial[0].output,roundPlate:false}}],features);
 assert.ok(cache.rows.get(initial[0].key).output.roundPlate);
 assert.equal(cache.missing([{...box,bodyColors:{base:'#ffe122'}},features[1]]).length,0);
 const g=rebuild(cache.augmented(features)).get('base').geometry;
 const paint={...facePaintReference(g,[{start:24,count:6}]),color:'#34aa55'};
 const withPaint=[{...box,bodyFaceColors:{base:[paint]}},features[1]];
 const painted=prepareDisplayJob({features:withPaint}).current;
 assert.equal(painted[0].output.roundPlate,true);
 cache.store(painted,withPaint);
 const restored=rebuild(cache.augmented(withPaint)).get('base').geometry;
 const applied=prepareBodyPaint(restored,[paint]);
 assert.deepEqual(bodyPaint(applied).layers,[paint]);
 const older=rebuild(features).get('base').geometry;
 const oldFace={...facePaintReference(older,[{start:0,count:6}]),color:'#ab5624'};
 const legacy=[{...box,bodyFaceColors:{base:[oldFace]}},features[1]];
 const oldMesh=prepareDisplayJob({features:legacy}).current;
 assert.ok(!oldMesh[0].output.roundPlate);
 cache.store(oldMesh,legacy);
 const reloaded=rebuild(cache.augmented(legacy)).get('base').geometry;
 const result=prepareBodyPaint(reloaded,[oldFace]);
 assert.deepEqual(bodyPaint(result).layers,[oldFace]);
 for(const mesh of [g,restored,applied,older,reloaded,result])mesh.dispose();
});
test('mixed through holes, blind holes from both faces and rotated plates are watertight on every principal plane',()=>{
 for(const plane of ['XY','XZ','YZ']){
  const {u,n}=basisFor({plane}),center=new THREE.Vector3(3.45678901,-3,19);
  const at=(x,z)=>{const p=center.clone().addScaledVector(u,x).addScaledVector(n,z);return {x:p.x,y:p.y,z:p.z,plane};};
  const steps=[{...box,angle:18,...at(0,0)},{...bore(0,0),...at(0,10),depth:-15},
   {...bore(0,0,1),...at(-10,0),depth:3},{...bore(0,0,2),...at(10,10),depth:-5}];
  const o=roundPlateOutput(roundPlatePlan(steps));checkClosed(o,[10,3,5]);
 }
 const holes=Array.from({length:5},(_,i)=>({...bore(8*(i-2),0,i),depth:-10}));
 checkClosed(roundPlateOutput(roundPlatePlan([box,...holes])),Array(5).fill(10));
 checkClosed(roundPlateOutput(roundPlatePlan([{...box,depth:-10},{...bore(0,0),z:0}])),[6]);
});
test('unsupported cuts and unexposed cavities stay on the original path',()=>{
 for(const patch of [{x:28},{x:27.99999999},{z:6,depth:-4},{z:13,depth:-2},{plane:'XZ'},
  {taperAngle:5},{symmetric:true},{mode:'thin'},{holeSlot:true},{holeChamfer:{}},{holePrint:{}},
  {counterbore:{}},{countersink:{}},{target:'other'},{operation:'join'},{profile:'rect'},{cadResult:{}}]){
  assert.equal(roundPlatePlan([box,{...bore(0,0),...patch}]),undefined,JSON.stringify(patch));
 }
 assert.equal(roundPlatePlan([box,bore(1,0),bore(-1,0,1)]),undefined);
 const features=[box,{...bore(0,0),profile:'rect',width:2,height:7},{...bore(12,0,2),profile:'rect',width:2,height:7}];
 const job=prepareDisplayJob({features});
 assert.equal(job.current.length,1);assert.equal(job.queue.length,1);assert.ok(!job.current[0].output.roundPlate);
 const prefix=job.queue[0]();assert.equal(prefix.stepCount,2);
 assert.ok(Math.abs(volume(geometry(prefix.output))-(24000-84))<.001);
});
function storage(){
 const data=new Map();
 return {data,read:async k=>({revision:1,data:structuredClone(data.get(k))}),write:async(k,r,v)=>{
  assert.equal(r,1);data.set(k,structuredClone(v));return true;
 }};
}
test('only finished bodies are mandatory for persistent display, undo shortcuts can be reconstructed after opening',async()=>{
 const store=storage(),job=await persistedJob(sample,'v1',store);
 const {current}=prepareDisplayJob({features:sample});
 assert.ok(await job.save(current));
 const restore=await persistedJob(sample,'v1',store);
 const loaded=await restore.restore();
 assert.deepEqual(loaded,current);
 const ready=prepareDisplayJob({features:sample},loaded);
 assert.equal(ready.queue[0]().stepCount,2);
});
test('cached edges, references, plane boundaries and cylinder walls match a fresh analysis and reject damaged records',async()=>{
 const store=storage(),o=prepareDisplayJob({features:sample}).current[0].output;
 const payload={positions:new Float32Array(o.vertices),native:o.vertices,indices:o.triangles,normals:o.normals};
 for(const warmOnly of [false,true]){
  const p={...payload,warmOnly};
  const a=await cachedViewport(p,'v',analyzeViewport,store);
  if(warmOnly){assert.equal(a.rims.length,8);assert.ok(a.patches.length);}else{assert.ok(a.refs.length>=8);assert.equal(a.circles.size,2048);}
  const {reused,...b}=await cachedViewport(structuredClone(p),'v',()=>assert.fail(),store);
  assert.ok(reused);assert.deepEqual(b,structuredClone(a)); // Worker messages clone Clipper points.
  const last=[...store.data.values()].at(-1).value;
  if(warmOnly)last.rims[0].origin[0]+=1;else last.positions[0]+=1;
  const c=await cachedViewport(p,'v',analyzeViewport,store);assert.deepEqual(a,c);
  const d=await cachedViewport(p,'v2',analyzeViewport,store);assert.ok(!d.reused);
  const changed=structuredClone(p);changed.native[0]+=.00001;
  let attempts=0;await cachedViewport(changed,'v',()=>{attempts++;return {};},store);
  assert.equal(attempts,1);
 }
});
