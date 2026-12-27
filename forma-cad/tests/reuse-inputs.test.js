import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BoxGeometry,Mesh,MeshBasicMaterial,Raycaster,Vector3,DoubleSide} from 'three';
import {pickBodies} from '../src/body-picking.js';
import {KernelClient,subscribeKernelActivity} from '../src/kernel-client.js';
import {restorePreview} from '../src/preview-transfer.js';

test('broad phase preserves hits, ties, back faces, transforms, custom offsets and geometry revisions',()=>{
 const bodies=Array.from({length:100},(_,i)=>{
  const mesh=new Mesh(new BoxGeometry(1,1,1),new MeshBasicMaterial({side:DoubleSide}));
  mesh.position.set(i%10,Math.floor(i/10),0);mesh.updateMatrixWorld();return mesh;
 });
 const ray=new Raycaster(new Vector3(0,0,20),new Vector3(0,0,-1));
 const hits=list=>list.map(h=>[h.object.id,h.faceIndex,h.distance]);
 const compare=()=>assert.deepEqual(hits(pickBodies(ray,bodies)),hits(ray.intersectObjects(bodies.filter(b=>b.visible),false)));
 const original=bodies[0].raycast;
 let calls=0;
 for(const body of bodies)body.raycast=function(r,results){calls++;original.call(this,r,results);};
 const first=pickBodies(ray,new Map(bodies.entries()));
 assert.equal(calls,1);assert.ok(first.length>=2);
 bodies[44].position.set(0,0,-3);bodies[44].updateMatrixWorld();compare();
 bodies[1].position.set(0,0,0);bodies[1].updateMatrixWorld();compare();
 bodies[0].visible=false;bodies[1].visible=false;compare();
 bodies[2].geometry.translate(-2,0,1);compare();
 bodies[9].userData.displayMoved=()=>true;
 bodies[9].raycast=bodies[9].userData.displayRaycast=(_,out)=>out.push({object:bodies[9],faceIndex:40,distance:1});
 compare();
 for(let i=0;i<70;i++){
  ray.ray.origin.set(i*.15,(i%8)+.5,8);ray.ray.direction.set(.02,-.1,-1).normalize();
  compare();
 }
});

test('a verified worker reuses exact inputs across preview and commit and recovers after a cache loss',async()=>{
 const sent=[],done=[],client=new KernelClient(()=>({terminate(){},postMessage(data){sent.push(structuredClone(data));}}));
 const off=subscribeKernelActivity(event=>{if(event.state==='completed')done.push(event.reusedInputBytes);});
 const vertices=Array.from({length:8000},(_,i)=>i/3),brep='BREP'.repeat(10000);
 const features=[{id:'part',cadResult:{outputs:[{id:'a',vertices,brep,triangles:new Uint32Array(3000)}]}}];
 let cache={};
 function finish(){
  const wire=sent.at(-1);
  restorePreview(cache,wire);assert.deepEqual(wire.features,features);
  wire.features[0].cadResult.outputs[0].vertices[1]=99;
  client.worker.onmessage({data:{id:wire.id,acceptedPreviewId:wire.previewTransfer&&wire.id,result:{}}});
 }
 try{
  const spec={type:'move',x:1},start=client.run(features,{type:'preview',operation:spec});
  assert.equal(client.canCommitPreview(features,spec),false);
  finish();await start;
  assert.equal(client.canCommitPreview(features,spec),true);
  assert.equal(client.canCommitPreview([...features],spec),false);
  const first=client.run(features,{...spec,x:2});
  assert.equal(sent.at(-1).spec.x,2);assert.equal(sent.at(-1).features[0].cadResult.outputs[0].brep,null);
  finish();await first;assert.equal(done.at(-1),156000);
  vertices[10]=123;
  const second=client.run(features,spec);finish();await second;
  assert.equal(done.at(-1),92000);
  cache={};
  const third=client.run(features,spec),wire=sent.at(-1);
  assert.throws(()=>restorePreview(cache,wire),{code:'missing-preview-inputs'});
  client.worker.onmessage({data:{id:wire.id,error:'resend',details:{code:'missing-preview-inputs'}}});
  assert.equal(sent.at(-1).commitInputs,undefined);
  finish();await third;assert.equal(done.at(-1),0);
  client.reset();assert.equal(client.canCommitPreview(features,spec),false);
 }finally{client.reset();off();}
});
