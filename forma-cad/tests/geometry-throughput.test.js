import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {displayInbox,displayReceipts} from '../src/display-receipts.js';
import {displayPacket,repairBuffers,expandRepairRecords} from '../src/display-repair-store.js';
import {sendDisplayPart,runDisplayBatches,partitionDisplay} from '../src/display-repair-pool.js';
import {nativeOutline} from '../src/native-edges.js';
import {bodyEdges} from '../src/body-edges.js';
import {cachedViewport,viewportQuery} from '../src/viewport-persistence.js';
import {viewportSnapshot} from '../src/viewport-details.js';
import {analyzeViewport} from '../src/viewport-analysis-worker.js';
import {cadGeometry} from '../src/geometry.js';
import {cadPosition} from '../src/cad-coordinates.js';
import {restoreLoadedBuffers} from '../src/document-transfer.js';

const record=i=>({featureIndex:i,outputIndex:0,mesh:{vertices:[0,0,0,1,0,0,0,1,i],triangles:[0,1,2],
 normals:[0,0,1,0,0,1,0,0,1],faceGroups:[],planarFaces:[]}});
test('a final receipt references only successful sends for this job, including a partial retry',()=>{
 const rows=[record(0),record(1),record(2),record(3)];
 const features=rows.map((_,id)=>({kind:'cadop',outputs:[{id,brep:'same'}]}));
 const receipts=displayReceipts(),inbox=displayInbox(),posted=[];
 for(const row of [rows[2],rows[1],rows[0]]){
  sendDisplayPart(({displayPart:p})=>{
   if(p.featureIndex===2)throw Error('post failed');
   posted.push(structuredClone(p));inbox.accept(posted.at(-1));
  },row,receipts);
 }
 rows[1]=record(1);rows[1].mesh.vertices[8]=12;
 const packed={...displayPacket(rows),checked:4};
 const sent=receipts.finish({packed},rows);
 assert.equal(sent.reusedPackets,1);assert.equal(sent.packed.meshes.length,3);
 assert.equal(packed.meshes.length,4);assert.ok(!packed.early);
 const wire=structuredClone(sent,{transfer:repairBuffers(sent.packed)});
 assert.equal(displayInbox().restore(wire),false);
 const wrong=structuredClone(wire);wrong.packed.early[0][2]=3;
 assert.equal(inbox.restore(wrong),false);
 assert.ok(inbox.restore(wire));
 assert.deepEqual(expandRepairRecords(wire.packed,features),rows);
 assert.equal(inbox.restore(structuredClone({...wire,packed:{...wire.packed,early:[[0,1,0,0]],meshes:[]}})),false);
});
test('empty and duplicate native shape groups are scheduled just once',async()=>{
 const groups=partitionDisplay(['abc','ab','abc','xyz','d'].map((brep,i)=>({i,output:{brep,triangles:[]}})),5);
 assert.equal(groups.length,4);
 assert.deepEqual(groups.find(g=>g.length===2).map(v=>v.i),[0,2]);
 const empty=await runDisplayBatches([],3,()=>assert.fail(),()=>assert.fail());
 assert.deepEqual(empty,{results:[],lanes:0,fallbacks:0});
});
test('free CAD lanes take new work without waiting for a slow lane and close on a retry',async()=>{
 let serial=0,closed=0,release;
 const gate=new Promise(done=>{release=done;}),assignments=[[],[],[]],local=[];
 const make=()=>{
  const id=serial++;
  return Object.assign(async i=>{
   assignments[id].push(i);
   if(!id)await gate;
   if(id===1&&i===3)throw Error('worker failure');
   return i;
  },{close:()=>{closed++;}});
 };
 const rows=[0,1,2,3,4,5,6,7];
 const result=await runDisplayBatches(rows,3,async i=>{local.push(i);if(i===2)await gate;return i;},
  async(i,run)=>{try{return await run(i);}finally{if(i===3)release();}},make);
 assert.equal(closed,2);assert.equal(result.lanes,2);assert.equal(result.fallbacks,1);
 assert.ok(local.includes(3));assert.deepEqual(assignments[1],[1,3]);
 assert.deepEqual(result.results,rows);
});

test('preflight hits never send geometry and a stale key, bad payload or version falls back',async()=>{
 const g=new THREE.TorusGeometry(4,1,45,48);
 const rows=new Map(),store={
  read:async key=>({revision:1,data:structuredClone(rows.get(key))}),
  write:async(k,r,val)=>rows.set(k,structuredClone(val)),
  viewportHints:async()=>new Set([...rows.keys()].map(k=>k.split(':').at(-1)))
 };
 const request=viewportSnapshot(g);
 const original=await cachedViewport(request,'v1',analyzeViewport,store);
 const {signal}=new AbortController();
 const key=await viewportQuery(request,signal,store);
 assert.ok(key);assert.ok(JSON.stringify(key).length<210);
 const get=(key,v='v1')=>cachedViewport({viewportQuery:key},v,()=>assert.fail('no geometry sent'),store);
 const hit=await get(key);
 assert.equal(hit.reused,true);assert.deepEqual(hit.positions,original.positions);
 assert.deepEqual(hit.picking,original.picking);
 const draw=await get(await viewportQuery({...request,drawOnly:true,indexFromDetail:true},signal,store));
 assert.equal(draw.positions,undefined);assert.deepEqual(draw.picking,original.picking);
 assert.equal((await get(key,'v2')).needGeometry,true);
 const changed=structuredClone(request);changed.indices[0]++;
 assert.equal(await viewportQuery(changed,signal,store),undefined);
 const index=rows.values().next().value.value.picking.indirectBuffer;
 assert.ok(index.length);index[0]^=1;
 assert.equal((await get(key)).needGeometry,true);
 rows.clear();assert.equal((await get(key)).needGeometry,true);
 g.dispose();
});
test('typed load buffers can be adopted only once and never overwrite a later edit',async()=>{
 const o={},vertices=new Float64Array(300),normals=new Float32Array(300);
 vertices[0]=1.0000000000002;normals[2]=1;
 const indices=Uint32Array.from({length:150},(_,i)=>i%100);
 await restoreLoadedBuffers([[o,'vertices',vertices],[o,'normals',normals],[o,'triangles',indices]]);
 const g=cadGeometry(o),h=cadGeometry(o);
 assert.equal(cadPosition(g).array,vertices);assert.notEqual(cadPosition(h).array,vertices);
 assert.equal(g.attributes.normal.array,normals);
 assert.deepEqual([...g.index.array],o.triangles);
 vertices[0]=83;normals[0]=78;
 assert.equal(o.vertices[0],1.0000000000002);assert.equal(o.normals[0],0);
 const edited={...o};await restoreLoadedBuffers([[edited,'vertices',vertices]]);
 edited.vertices[0]=-7;
 const q=cadGeometry(edited);
 assert.equal(cadPosition(q).getX(0),-7);assert.equal(vertices[0],83);
 g.dispose();h.dispose();q.dispose();
});

// Independent reference: keep the old, general EdgesGeometry ordering and
// filter same-face boundaries before comparing the ordered output bytes.
function expectedEdges(g,angle){
 const p=g.attributes.position,ix=g.index,raw=new THREE.EdgesGeometry(g,angle);
 const key=(a,i)=>[a.getX(i),a.getY(i),a.getZ(i)].map(n=>Math.round(n*1e4)).join(',');
 const pairs=(a,b)=>[a,b].sort().join('|');
 const faces=new Map(),kept=[];
 for(const {faceId,start,count} of g.userData.faceGroups){
  for(let i=start;i<start+count;i+=3)for(let j=0;j<3;j++){
   const a=i+j,b=i+(j+1)%3,k=pairs(key(p,ix?ix.getX(a):a),key(p,ix?ix.getX(b):b));
   const hits=faces.get(k)||[];hits.push(faceId);faces.set(k,hits);
  }
 }
 const q=raw.attributes.position;
 for(let i=0;i<q.count;i+=2){
  const hits=faces.get(pairs(key(q,i),key(q,i+1)));
  if(hits?.length>=2&&new Set(hits).size===1)continue;
  for(const j of [i,i+1])kept.push(q.getX(j),q.getY(j),q.getZ(j));
 }
 raw.dispose();return new Float32Array(kept);
}
test('ordered native segments agree with general edge filtering for open, closed, curved and mirrored bodies',()=>{
 for(const g of [new THREE.BoxGeometry(10,11,9,12,3,6),new THREE.PlaneGeometry(1,2,20,8),
  new THREE.TorusGeometry(10,2,18,32),new THREE.CylinderGeometry(4,5,8,60).toNonIndexed()]){
  const n=(g.index?.count??g.attributes.position.count)/3;
  g.userData.faceGroups=Array.from({length:n},(_,i)=>({start:3*i,count:3,faceId:i>>2}));
  for(const angle of [0,10,28,60,90]){
   const fast=nativeOutline(g,angle);
   assert.ok(fast);assert.deepEqual(fast.attributes.position.array,expectedEdges(g,angle));fast.dispose();
   g.scale(-1,1,1);
  }
  g.dispose();
 }
});
test('incomplete groups, duplicate winding and collapsed triangles use the general edge path',()=>{
 const g=new THREE.PlaneGeometry(1,1);
 for(const indices of [[0,1,2,0,1,3],[0,0,2,3,1,2],[0,1,2,1,0,3,2,0,1]]){
  g.setIndex(indices);g.userData.faceGroups=[{faceId:1,start:0,count:indices.length}];
  assert.equal(nativeOutline(g,28),undefined);
  const edges=bodyEdges(g);assert.deepEqual(edges.attributes.position.array,expectedEdges(g,28));edges.dispose();
 }
 g.userData.faceGroups[0].start=3;
 assert.equal(nativeOutline(g,28),undefined);
 g.dispose();
});
