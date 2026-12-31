import assert from 'node:assert/strict';
import test from 'node:test';
import {surfaceCopies} from '../src/organic-follow.js';
import {seedShape,hasShape,guidedOrigin,centeredPlane} from '../src/organic-start-shapes.js';
import {organicProfile,organicPreset} from '../src/organic-profile.js';
import {organicSurface} from '../src/organic-field.js';
import {massProperties} from '../src/organic-analysis.js';
import {draftMesh} from '../src/organic-lattice.js';
import {inspectSculptSurface} from '../src/sculpt-safety.js';
import {erase,addBlob,symmetry} from '../src/organic-edit.js';
import {redraw} from '../src/organic-studio.js';
import {previewSize} from '../src/organic-beginner.js';
import {ways} from '../src/organic-start-menu.js';

test('six creation paths, including an empty workspace with no phantom geometry',()=>{
 assert.equal(Object.keys(ways).length,6);
 const empty=seedShape('empty');
 assert.equal(hasShape(empty),false);
 assert.throws(()=>organicProfile(empty),/中心線/);
 assert.throws(()=>seedShape('other'));
 for(const v of [0,-1,Infinity,NaN,600,'40'])assert.throws(()=>seedShape('sphere',v));
 assert.throws(()=>seedShape('cylinder',40,2));
 for(const blobShapes of [1,['cone'],['box','sphere']])assert.throws(()=>organicProfile({...seedShape('box'),blobShapes}));
 redraw(empty,[[0,0,7,14],[15,0,7,10],[22,6,7,5]],{ink:'new'});
 assert.ok(hasShape(empty));
 assert.ok(inspectSculptSurface(organicSurface(empty)).ok);
});

test('the basic solids, including a shorter cylinder, keep their section in draft, fine and saved surfaces',()=>{
 for(const [kind,h,volume] of [['sphere',40,4/3*Math.PI*20**3],['box',40,64000],['cylinder',28,Math.PI*20**2*28]]){
  const original=seedShape(kind,40,h);
  if(kind!=='cylinder')assert.deepEqual(organicPreset(kind),original);
  const saved=JSON.parse(JSON.stringify(original));
  const live=draftMesh(organicProfile(saved));
  assert.ok(live.vertices.length);
  const b=organicSurface(saved);
  assert.deepEqual(live.vertices,b.vertices);
  assert.deepEqual(live.triangles,b.triangles);
  if(kind==='cylinder')for(let i=0;i<b.vertices.length;i+=3){
   const [x,y,z]=b.vertices.slice(i,i+3);
   if(z>0&&z<h)assert.ok(Math.abs(Math.hypot(x,y)-20)<1e-8);
  }
  for(const detail of ['draft','normal','fine']){
   const m=organicSurface({...saved,detail});
   const check=inspectSculptSurface(m);
   assert.ok(check.ok);assert.equal(check.checked.shells.length,1);
   assert.ok(Math.abs(massProperties(m).volume/volume-1)<.05,kind+' '+detail);
   assert.ok(previewSize([m]).every((n,i)=>Math.abs(n-[40,40,h][i])<1e-6));
  }
 }
});
test('different primitives with identical controls cannot share a brush base',()=>{
 let previous;
 for(const kind of ['box','cylinder','sphere','box']){
  const s=seedShape(kind);
  s.surface=[{brush:'inflate',radius:7,path:[[0,0,40,0,0,1]],strength:.5}];
  const result=organicSurface(s);
  const volume=massProperties(result).volume;
  assert.ok(Math.abs(volume/({box:64000,cylinder:50265,sphere:33510})[kind]-1)<.04);
  if(previous)assert.notEqual(volume,previous);
  previous=volume;
 }
});
test('shape controls follow mirroring, removal and redrawing',()=>{
 const s=seedShape('cylinder');
 s.blobs[0][0]=-9;symmetry(s,null,true);
 assert.deepEqual(s.blobShapes,['cylinder','cylinder']);
 s.symmetric=false;
 addBlob(s,{kind:'blobs',i:0});erase(s,{kind:'blobs',i:0});
 assert.deepEqual(s.blobShapes,['cylinder','sphere']);
 erase(s,{kind:'blobs',i:0});
 assert.deepEqual(s.blobShapes,['sphere']);
 assert.deepEqual(guidedOrigin(s),['basics','sphere']);
 const b=seedShape('box');
 redraw(b,[[0,0,3,6],[18,0,3,6]],{ink:'new'});
 assert.equal(b.blobShapes,undefined);
 assert.deepEqual(guidedOrigin(b),['ink','']);
 assert.ok(organicProfile(b).path.length>1);
});

test('reopen a guided shape without redirecting old presets',()=>{
 for(const name of ['cub','tail','grip','ear','formula','doll','limb'])assert.equal(guidedOrigin(organicPreset(name)),null);
 for(const name of ['sphere','box','cylinder'])assert.deepEqual(guidedOrigin(seedShape(name)),['basics',name]);
 const s=seedShape('empty');s.targets=['remote'];assert.deepEqual(guidedOrigin(s),['solid','']);
 s.points=[[5,4,7,4],[2,3,4,5]];assert.equal(guidedOrigin(s),null);
});
test('two-sided brushes on translated geometry use its centre rather than the document origin',()=>{
 assert.equal(centeredPlane([]),undefined);
 assert.equal(centeredPlane([-12,2,5,12,3,4]),undefined);
 const plane=centeredPlane(new Float32Array([37.5,12,5,49,8,14,72.5,3,22]));
 assert.deepEqual(plane,{normal:[1,0,0],offset:55});
 const a={path:[[61,0,25,0,0,1]],delta:[2,0,4],mirror:true};
 const [,twin]=surfaceCopies({plane},a);
 assert.deepEqual(twin.path[0].slice(0,3),[49,0,25]);
 assert.equal(twin.delta[0],-2);
 assert.equal(centeredPlane([-31,2,1]).offset,-31);
});
