import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {suggestedRibThickness,parseRibExclusions,reinforcementRibSettings} from '../src/reinforcement-rib-settings.js';
import {reinforcementBrimContours,showReinforcementBrim} from '../src/reinforcement-brim.js';

test('thickness is an integral layer count within the editable limits',()=>{
  for (const [pitch,layers,thickness] of [[0.16,4,.64],[.24,3,.72],[.20,3,.60],[.32,2,.64]]) {
    assert.deepEqual(suggestedRibThickness(pitch),{layers,thickness});
  }
  assert.equal(suggestedRibThickness(1),null);
  assert.equal(suggestedRibThickness(0),null);
  assert.equal(reinforcementRibSettings({target:'old-history'}).tabHeight,.64);
});

test('height bands accept Japanese punctuation, merge overlapping bands and reject incomplete input',()=>{
  const settings=text=>reinforcementRibSettings({target:'axle',excludedRanges:parseRibExclusions(text)});
  assert.deepEqual(settings('４２～４８、10–18, 16-22, 22〜25').excludedRanges,[[10,25],[42,48]]);
  assert.deepEqual(settings('').excludedRanges,[]);
  assert.equal(settings('5–8').exclusionLayerHeight,.24);
  assert.throws(()=>reinforcementRibSettings({target:'rod',excludedRanges:[[2,5]],exclusionLayerHeight:0}),/積層ピッチ/);
  for (const text of ['10–','12–12','-5–3','20–3','丸','10–12,']) assert.throws(()=>settings(text),/接合禁止範囲/);
});

const box=(w,d,h,x=0,y=0,z=h/2)=>new THREE.BoxGeometry(w,d,h).translate(x,y,z).toNonIndexed();
const bounds=ring=>new THREE.Box3().setFromPoints(ring);

test('outer brim derives from the contact section, merging close feet and skipping holes and raised overhangs',()=>{
  const ring=new THREE.Shape();
  ring.moveTo(-12,-12);ring.lineTo(12,-12);ring.lineTo(12,12);ring.lineTo(-12,12);ring.closePath();
  const hole=new THREE.Path();hole.absarc(0,0,6,0,2*Math.PI,true);ring.holes.push(hole);
  const geometry=mergeGeometries([new THREE.ExtrudeGeometry(ring,{depth:8,bevelEnabled:false}),
    box(4,4,10,32),box(3,3,10,38),box(100,100,2,0,0,6)]);
  const contours=reinforcementBrimContours(geometry).map(bounds).sort((a,b)=>a.min.x-b.min.x);
  assert.equal(contours.length,2);
  assert.equal(contours[0].min.x,-14.5);assert.equal(contours[0].max.y,14.5);
  assert.equal(contours[1].min.x,27.5);assert.equal(contours[1].max.x,42);
  const lShape=mergeGeometries([box(20,2,5,9,0),box(2,20,5,0,9)]);
  const [edge]=reinforcementBrimContours(lShape);
  assert(edge.some(p=>Math.abs(p.x-3.5)<.02&&Math.abs(p.y-3.5)<.02));
});

test('a displayed outline follows translation and Z rotation and is recomputed for a new bed-facing side',()=>{
  const mesh=new THREE.Mesh(mergeGeometries([box(4,6,14),box(16,8,2,0,0,15)]));
  assert.equal(showReinforcementBrim(mesh),1);
  const outline=mesh.children[0], first=outline.geometry;
  mesh.position.set(25,31,0);mesh.rotation.z=Math.PI/2;mesh.updateMatrix();mesh.updateMatrixWorld();
  showReinforcementBrim(mesh);
  assert.equal(outline.geometry,first);
  const onBed=new THREE.Box3().setFromObject(outline);
  assert(Math.abs(onBed.min.x-19.5)<.001);assert(Math.abs(onBed.min.y-26.5)<.001);
  mesh.rotation.set(Math.PI,0,0);mesh.position.z=16;mesh.updateMatrix();mesh.updateMatrixWorld();
  showReinforcementBrim(mesh);
  assert.notEqual(outline.geometry,first);
  assert(Math.abs(new THREE.Box3().setFromObject(outline).min.x-14.5)<.001);
  assert.equal(showReinforcementBrim(mesh,false),0);assert.equal(outline.visible,false);
  assert.equal(showReinforcementBrim(mesh),1);assert.equal(outline.visible,true);
});
