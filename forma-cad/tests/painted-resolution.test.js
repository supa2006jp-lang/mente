import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {displayIndex} from '../src/viewport-simplify.js';
import {adaptiveDisplay} from '../src/viewport-resolution.js';
import {viewportSnapshot} from '../src/viewport-details.js';
import {cachedViewport} from '../src/viewport-persistence.js';

function painted(size=4){
 const g=new THREE.PlaneGeometry(12,12,80,80).toNonIndexed();
 const p=g.attributes.position,colors=new Float32Array(p.count*size);
 for(let i=0;i<p.count;i+=3){
  const middle=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3;
  const rgb=i===300?[0,0,1]:middle>0?[1,0,0]:[0,1,0];
  for(let j=0;j<3;j++)colors.set(size===3?rgb:[...rgb,1],(i+j)*size);
 }
 g.setAttribute('color',new THREE.BufferAttribute(colors,size));
 return g;
}
test('painted RGB and RGBA motion index preserves each colour, all seams and a one-triangle mark',async()=>{
 for(const size of [3,4]){
  const g=painted(size),colors=g.attributes.color;
  const snapshot=viewportSnapshot(g),original=structuredClone(snapshot);
  const level=await displayIndex(snapshot),seen=new Set();
  assert.ok(level?.index.length<snapshot.positions.length/6);
  assert.equal(level.colorSize,size);
  for(let i=0;i<level.index.length;i+=3){
   const j=level.index[i],rgb=colors.getX(j)?'red':colors.getY(j)?'green':'blue';
   seen.add(rgb);
   for(const k of level.index.subarray(i,i+3)){
    assert.equal(colors.getX(k),colors.getX(j));assert.equal(colors.getY(k),colors.getY(j));assert.equal(colors.getZ(k),colors.getZ(j));
    const x=g.attributes.position.getX(k);
    if(rgb==='red')assert.ok(x>=0);
    if(rgb==='green')assert.ok(x<=0);
    if(rgb==='blue')assert.ok(k>=300&&k<=302);
   }
  }
  assert.equal(seen.size,3);
  assert.deepEqual(original,snapshot);
  const mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true}));
  const camera=new THREE.OrthographicCamera(-100,100,100,-100,.1,100);
  const view=adaptiveDisplay(),draw=cb=>view.render(camera,900,new Set(),cb);
  view.install(mesh,level);
  const full=()=>assert.equal(mesh.geometry,g);
  assert.throws(()=>draw(()=>{
   assert.notEqual(mesh.geometry,g);
   assert.equal(mesh.geometry.attributes.color,colors);
   assert.equal(mesh.geometry.attributes.position,g.attributes.position);
   throw Error('renderer');
  }),/renderer/);
  assert.ok(view.saved>0);full();
  colors.needsUpdate=true;
  draw(full);
  view.install(mesh,await displayIndex(viewportSnapshot(g)));
  draw(()=>assert.equal(mesh.geometry.attributes.color,colors));assert.ok(view.saved>0);
  mesh.material.transparent=true;draw(full);
  mesh.material.transparent=false;mesh.userData.qrColors=true;draw(full);
  mesh.userData.qrColors=false;g.deleteAttribute('color');draw(full);
  mesh.material.dispose();g.dispose();
 }
});
test('a transparent face, gradient, interleaved or QR paint never gets an approximation',async()=>{
 const g=painted(),attr=g.attributes.color;
 attr.setW(120,.25);assert.equal(await displayIndex(viewportSnapshot(g)),undefined);
 attr.setW(120,1);attr.setX(121,.5);assert.equal(await displayIndex(viewportSnapshot(g)),undefined);
 attr.setX(121,attr.getX(120));g.userData.qrColors=true;
 assert.equal(await displayIndex(viewportSnapshot(g)),undefined);
 g.userData.qrColors=false;attr.normalized=true;
 assert.equal(await displayIndex(viewportSnapshot(g)),undefined);
 g.dispose();
});
test('viewport cache identity includes the paint in a draw-only request',async()=>{
 const g=painted(),rows=new Map();
 const store={read:async key=>({data:rows.get(key),revision:1}),write:async (key,rev,value)=>rows.set(key,structuredClone(value))};
 const run=()=>cachedViewport({...viewportSnapshot(g),drawOnly:true},'paint-v1',
  async input=>({level:await displayIndex(input)}),store);
 assert.ok((await run()).level);
 assert.ok((await run()).reused);
 for(let i=300;i<303;i++)g.attributes.color.setY(i,.5);
 assert.equal((await run()).reused,undefined);
 g.dispose();
});
