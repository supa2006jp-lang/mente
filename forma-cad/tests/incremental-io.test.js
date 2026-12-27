import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {unzipSync} from 'three/addons/libs/fflate.module.js';
import {defaults,volume,rebuild} from '../src/geometry.js';
import {basisFor} from '../src/frames.js';
import {roundPlatePlan} from '../src/round-plate.js';
import {prepareDisplayJob} from '../src/display-job.js';
import {retainedDisplayRows,DISPLAY_BYTES} from '../src/display-store.js';
import {persistedJob} from '../src/legacy-persistence.js';
import {assemblePlateZip,zipLayoutPlates} from '../src/plate-archive.js';
import {packColor3mf,packColor3mfAsync} from '../src/color-3mf.js';

const plate={...defaults,kind:'extrusion',profile:'rect',width:70,height:50,depth:12,name:'Plate',id:'p'};
const bore=(a=0)=>({...plate,profile:'circle',id:'hole'+a,target:'p',operation:'cut',z:12,x:a,depth:-15,diameter:4,hole:true});
const cone={countersink:true,countersinkDiameter:8,countersinkAngle:90};
const cap={counterbore:true,capBolt:true,counterboreDiameter:10,counterboreDepth:3};
const geo=o=>new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(o.vertices,3)).setIndex(new THREE.BufferAttribute(o.triangles,1));
function seams(o){
 const seen=new Set();
 const vertex=k=>o.vertices.slice(o.triangles[k]*3,o.triangles[k]*3+3).join(',');
 for(let i=0;i<o.triangles.length;i+=3)for(let j=0;j<3;j++){
  const a=vertex(i+j),b=vertex(i+(j+1)%3);
  assert.notEqual(a,b);assert.ok(!seen.has(a+'/'+b));seen.add(a+'/'+b);
 }
 for(const edge of seen)assert.ok(seen.has(edge.split('/').reverse().join('/')));
}
test('direct seats share each shoulder edge exactly twice and preserve the specified volume from both sides',()=>{
 for(const plane of ['XY','XZ','YZ'])for(const sign of [1,-1]){
  const {u,n}=basisFor({plane});
  const at=(x,z)=>{const p=n.clone().multiplyScalar(z).addScaledVector(u,x);return {x:p.x,y:p.y,z:p.z,plane};};
  const features=[{...plate,plane,angle:22,depth:sign*12},
   {...bore(-12),...at(-12,sign*12),depth:-sign*16,...cone,angle:13},
   {...bore(0),...at(0,0),depth:sign*8,...cap},
   {...bore(12),...at(12,sign*12),depth:-sign*7}];
  const {current,queue}=prepareDisplayJob({features});
  const o=current[0].output;assert.equal(o.roundPlate,true);seams(o);
  assert.ok(queue.length>=2);for(const work of queue)assert.equal(work().output.roundPlate,true);
  const factor=64*Math.sin(Math.PI*2/128);
  const expected=70*50*12-factor*(2*(16+8+4)/3+10*4+25*3+5*4+7*4);
  const g=geo(o);assert.ok(Math.abs(volume(g)-expected)<1e-7);g.dispose();
 }
});
test('recessed cuts agree with previous boolean volumes, including nonstandard angle',()=>{
 for(const [i,options]of [cap,{...cone,countersinkAngle:82}].entries()){
  const features=[plate,{...bore(),...options,angle:28,depth:-8.5}];
  const original=rebuild(features).get('p').geometry;
  const o=prepareDisplayJob({features}).current[0].output;assert.equal(o.roundPlate,true);
  const direct=geo(o);assert.ok(Math.abs(volume(direct)-volume(original))<.01,'seat '+i);
  original.dispose();direct.dispose();
 }
});
test('overlapping mouths, partially clipped seats, non-round profiles and invalid seats keep boolean handling',()=>{
 const cut={...bore(),...cap};
 for(const patch of [{x:30},{z:13},{z:10},{holeSlot:true},{counterboreDepth:12},{counterboreDepth:0},{...cone}]){
  assert.equal(roundPlatePlan([plate,{...cut,...patch}]),undefined);
 }
 assert.equal(roundPlatePlan([plate,cut,{...bore(8),...cone}]),undefined);
});
test('verified display records accrue bounded credit, age out and respect byte and entry budgets',async()=>{
 const now=50000000,hour=3600000;
 const a=Array.from({length:48},(_,i)=>({id:'item'+i,time:now-5000+i,bytes:256,hits:i===0?4:0}));
 const keep=retainedDisplayRows(a,'new',1024,now);
 assert.equal(keep.size,47);assert.ok(keep.has('item0'));assert.ok(!keep.has('item1'));
 assert.equal(retainedDisplayRows(a,'new',DISPLAY_BYTES-256,now).size,1);
 assert.ok(!retainedDisplayRows(a,'new',1024,now+10*hour).has('item0'));
 assert.ok(!retainedDisplayRows(a,'item0',500,now).has('item0'));
 let data,hits=0;
 const fake={read:()=>({data,revision:0,reused:()=>hits++}),write:(k,revision,d)=>{data=d;return true;}};
 const features=[plate,{...bore(),...cone}],job=()=>persistedJob(features,'now',fake);
 await (await job()).save(prepareDisplayJob({features}).current);
 await (await job()).restore();assert.equal(hits,1);
 data.items[0].vertices[0]++;assert.equal(await (await job()).restore(),undefined);assert.equal(hits,1);
});
test('batch ZIP keeps independent, byte-equivalent 3MF members and checks cancellation',async()=>{
 const g=new THREE.BoxGeometry(),vertices=Array.from(g.attributes.position.array),triangles=Array.from(g.index.array);g.dispose();
 const entries=[];
 for(let i=1;i<=3;i++){
  const parts=[{id:'body'+i,name:'部品 '+i,vertices,triangles,color:'#ff2200'}];
  const expected=unzipSync(packColor3mf(parts).data);
  const {data}=await packColor3mfAsync(parts,{asBlob:true,background:true});
  assert.deepEqual(unzipSync(new Uint8Array(await data.arrayBuffer())),expected);
  entries.push({name:'試料-plate-'+i+'.3mf',data});
 }
 const zip=await zipLayoutPlates(entries,()=>true);
 const files=unzipSync(new Uint8Array(await zip.arrayBuffer()));
 assert.deepEqual(Object.keys(files),entries.map(e=>e.name));
 for(const e of entries)assert.deepEqual(files[e.name],new Uint8Array(await e.data.arrayBuffer()));
 let ticks=0;await assert.rejects(assemblePlateZip(entries,()=>++ticks<3),/中止/);
});
