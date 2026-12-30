import test from 'node:test';
import assert from 'node:assert/strict';
import {organicPreset,organicProfile} from '../src/organic-profile.js';
import {organicSurface} from '../src/organic-field.js';
import {variant,makeVariants} from '../src/organic-variants.js';
import {coatScan} from '../src/organic-coat-scan.js';
import {traceCoat} from '../src/organic-coat.js';
import {colorRegions} from '../src/organic-regions.js';
import {stylize} from '../src/organic-mix.js';
import {setOption} from '../src/organic-wardrobe.js';
const pet=(name='cat')=>({...organicPreset(name),id:'cat-a',detail:'draft'});

test('protect face or body while varying the other, even after previous stylization',async()=>{
 const a=pet();stylize(a,33);setOption(a,'cheek',12);
 const source=structuredClone(a);
 const list=[];
 await makeVariants(a,async s=>({outputs:[s]}),()=>true,row=>list.push(row.spec),'face');
 assert.equal(new Set(list.map(s=>s.blobs[0][3])).size,6);
 for(const f of list){
  assert.deepEqual(f.blobs[1].slice(3),source.blobs[1].slice(3));
  assert.equal(f.outfit.cheek,12);assert.deepEqual(f.inks,a.inks);
  assert.equal(f.regions[0].width,a.regions[0].width);
 }
 const b=variant(a,4,'body');
 assert.notEqual(b.outfit.cheek,12);assert.deepEqual(b.blobs[0],a.blobs[0]);assert.deepEqual(b.branches,a.branches);
 const c=variant(a,2,'eyes');assert.equal(c.regions[0].width,a.regions[0].width);
 assert.throws(()=>variant(a,0,'other'));assert.deepEqual(a,source);
});
function photo(){
 const data=new Uint8ClampedArray(160*160*4);
 for(let x=0;x<160;x++)for(let y=0;y<160;y++){
  const pixel=(x-54)**2+(y-55)**2<17**2?[55,42,30]:x>98&&y<83?[250,230,145]:[210,124,31];
  data.set([...pixel,255],(x+y*160)*4);
 }
 return {width:160,height:160,data};
}
test('photo scan captures the real palette and marking positions; replacing spots preserves the eyes and stores no pixels',()=>{
 const s=pet(),m=organicSurface(s),img=photo(),marks=[[14,80],[146,80]];
 const scan=coatScan(img,marks),colors=scan.inks.map((c,i)=>c||s.inks[i]);
 assert.equal(scan.tones,3);
 const left=scan.patches.find(p=>p.loop.every(t=>t[0]<0));
 assert.ok(Number.parseInt(colors[left.ink].slice(1,3),16)<95,'dark marking must stay on left');
 const right=scan.patches.find(p=>p.loop.every(t=>t[0]>0));
 assert.ok(Number.parseInt(colors[right.ink].slice(3,5),16)>195,'light marking must stay on right');assert.equal(scan.patches.length,2);
 assert.ok(scan.patches.every(p=>p.loop.length>=4&&p.loop.length<=22));
 assert.equal(coatScan(img,marks,{count:2}).tones,2);
 assert.throws(()=>coatScan(img,marks.slice().reverse()));
 const base=s.regions.length;
 traceCoat(s,m,scan,[0,1],colors);
 assert.equal(s.regions.length,base+2);assert.equal(s.inks.length,4);
 assert.ok(s.regions[0].center[0]*s.regions[1].center[0]<0);
 assert.equal(colorRegions(s).length,base+2);
 assert(!JSON.stringify(s).includes('"data":'));
 traceCoat(s,m,scan,[0],colors);
 assert.equal(s.regions.length,base+1);
 assert(s.regions.some(r=>r.name==='黒目'));
});

test('fitted clothing is connected and follows proportions across the six animals',()=>{
 for(const animal of ['cat','rabbit','dog','cub','penguin','kakapo']){
  const s=pet(animal),plain=organicSurface(s);
  const v=massProperties(plain).volume;
  setOption(s,'shirt',animal==='cat'?'vest':'pouch');
  setOption(s,'collar',animal==='cub'?'tag':'scarf');setOption(s,'pack','bag');
  const dressed=organicSurface(s);
  assert.ok(massProperties(dressed).volume>v*1.04,animal);assert.notDeepEqual(plain.vertices,dressed.vertices);
  if(animal==='cat'){
   stylize(s,42);setOption(s,'loft',115);assert(organicSurface(s).vertices.length);
  }
 }
});
import {massProperties} from '../src/organic-analysis.js';

import {standReport} from '../src/organic-tail-stand.js';
test('tail stand produces three physical contact patches and a positive margin on the real mesh',()=>{
 for(const animal of ['cat','rabbit','dog','cub','penguin','kakapo']){
  const s=pet(animal),m=organicSurface(s),before=massProperties(m);
  s.tailStand='rear';
  const r=standReport(organicSurface(s),organicProfile(s).tripod);
  assert.ok(r.ok,animal+' '+r.margin+' areas '+r.areas.join());
  if(animal==='cat')assert.ok(r.margin>before.margin+1);
  delete s.tailStand;assert.deepEqual(m.vertices,organicSurface(s).vertices);
 }
});

import {captureAccessory,dressWith} from '../src/organic-accessory.js';
import {BoxGeometry} from 'three';
test('a registered solid survives a completely separate design and can switch back to catalogue parts',()=>{
 const geo=new BoxGeometry(18,14,10),asset=captureAccessory(geo.attributes.position.array,geo.index.array,'つみき');
 for(const name of ['cat','dog']){
  const s=pet(name),base=massProperties(organicSurface(s)).volume;
  for(const slot of ['hat','prop']){
   dressWith(s,asset,slot,100,15);
   const copy=JSON.parse(JSON.stringify(s));
   assert.ok(organicProfile(copy).accessories.length);
   assert.ok(massProperties(organicSurface(copy)).volume>base+100);
   setOption(s,slot,'none');
   assert(!s.own);
  }
 }
 assert.throws(()=>captureAccessory(geo.attributes.position.array,[0,1,2],'穴'));
 geo.dispose();
});

test('separate face and torso markings survive an update and ignore marked landmarks',()=>{
 const s=pet(),m=organicSurface(s),img=photo(),ends=[[14,80],[146,80]];
 const scan=coatScan(img,ends,{torso:true});
 const colors=scan.inks.map((c,i)=>c||s.inks[i]);
 traceCoat(s,m,scan,[0],colors);
 const fromFace=coatScan(img,ends);
 traceCoat(s,m,fromFace,[1],colors);
 assert.equal(s.regions.filter(p=>p.coat==='head').length,1);
 assert.equal(s.regions.filter(p=>p.coat==='body').length,1);
 traceCoat(s,m,scan,[],colors);
 assert.ok(!s.regions.some(p=>p.coat==='body')&&s.regions.some(p=>p.coat==='head'));
 const gray=photo();
 for(let y=0;y<160;y++)for(let x=0;x<160;x++){
  const dot=(x-50)**2+(y-80)**2<=6**2;
  gray.data.set(dot?[32,24,19,255]:[215,154,85,255],(y*160+x)*4);
 }
 assert.equal(coatScan(gray,[...ends,[50,80],[110,80]]).patches.length,0);
});
