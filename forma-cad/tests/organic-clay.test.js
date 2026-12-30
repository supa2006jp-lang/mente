import {test} from 'node:test';
import assert from 'node:assert/strict';
import {tintGeometry,followTint} from '../src/organic-region-view.js';
import {BufferGeometry,Float32BufferAttribute,IcosahedronGeometry,OrthographicCamera} from 'three';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {paintPair,readGestures} from '../src/organic-brush.js';
import {finishOrganic} from '../src/organic-finish.js';
import {skinVolume,clayBrush} from '../src/organic-clay.js';
import {clayHit,onScreen} from '../src/organic-clay-view.js';

const geo=mergeVertices(new IcosahedronGeometry(10,9).deleteAttribute('uv').deleteAttribute('normal'));
const m={vertices:Array.from(geo.attributes.position.array),triangles:Array.from(geo.index.array)};
const dab=(action,keep=true)=>({clay:{action,keep},brush:clayBrush(action),radius:6,strength:.75,path:[[0,-10,0,0,-1,0]],...(action==='pull'?{delta:[2,-1,0]}:{})});
test('clay conserves volume in an annulus, including when the safety limiter shortens a stroke',()=>{
 const volume=skinVolume(m);assert.ok(volume>4000);
 const simple=paintPair(m,dab('press',false),{});
 assert.ok(skinVolume(simple)<volume-15);
 for(const action of ['press','puff','pull','smooth','sharpen']){
  const s=dab(action),res=paintPair(m,s,{});
  assert.ok(res.moved>10&&res.moved<m.vertices.length/5);
  assert.ok(Math.abs(skinVolume(res)-volume)<1e-5);
  assert.ok(Math.abs(skinVolume({...m,vertices:res.resolve(.25)})-volume)<1e-5);
  if(action==='press')assert.ok(res.vertices.some((n,i)=>i%3===1&&n<m.vertices[i]-.04));
  const actual=finishOrganic(m,{surface:readGestures([s])},[]);
  assert.ok(Math.abs(skinVolume(actual)-volume)<1e-5);
  assert.ok(actual.finish.clayScale>0);
 }
 const limited=finishOrganic(m,{surface:[{...dab('pull'),delta:[-11,0,0]}]},[]);
 assert.ok(limited.finish.clayScale<1&&Math.abs(skinVolume(limited)-volume)<1e-5);
});
test('local smoothing and sharpening have opposite effects, skip protected faces, floor and nearby sheets',()=>{
 const soft=paintPair(m,dab('smooth',false),{}),sharp=paintPair(m,dab('sharpen',false),{});
 assert.ok(skinVolume(soft)<skinVolume(m)&&skinVolume(sharp)>skinVolume(m));
 const blocked=paintPair(m,dab('pull'),{},[{kind:'ball',normal:[0,0,1],center:[0,-10,0],radius:16}]);
 assert.equal(blocked.moved,0);
 const sheet={vertices:m.vertices.concat(m.vertices.map((n,i)=>i%3===1?n-20.1:n)),triangles:m.triangles.concat(m.triangles.map(n=>n+m.vertices.length/3))};
 const result=paintPair(sheet,dab('pull'),{},[],undefined,0);
 assert.ok(result.moved);
 for(let j=0;j<sheet.vertices.length;j+=3){
  if(sheet.vertices[j+2]<=0||j>=m.vertices.length)assert.deepEqual(result.vertices.slice(j,j+3),sheet.vertices.slice(j,j+3));
 }
 assert.throws(()=>readGestures([{...dab('press'),clay:{action:'bad'}}]),/輪郭/);
 assert.throws(()=>readGestures([{...dab('press'),brush:'smooth'}]),/輪郭/);
});
test('clay accepts an exterior silhouette hit and maps drag vectors to camera axes',()=>{
 const c=new OrthographicCamera(-15,15,15,-15,1,100);
 c.position.set(0,-50,0);c.up.set(0,0,1);c.lookAt(0,0,0);c.updateMatrixWorld();
 assert.equal(clayHit(m,c,255,150,300,300).outline,true);
 assert.equal(clayHit(m,c,265,150,300,300),null);
 assert.ok(clayHit(m,c,150,150,300,300).point.y<-9.9);
 assert.deepEqual(onScreen(c,15,-12,.1).toArray().map(n=>+n.toFixed(4)),[1.5,0,1.2]);
 c.position.set(50,0,0);c.lookAt(0,0,0);c.updateMatrixWorld();
 assert.ok(onScreen(c,15,0,.1).y>1.49);
});

test('face colour stays clipped to its own moving triangle during a live drag',()=>{
 const g=new BufferGeometry();
 g.setAttribute('position',new Float32BufferAttribute([0,0,0, 12,0,0, 0,12,0],3));
 g.setIndex([1,2,0]);g.computeVertexNormals();
 const tint=tintGeometry(g,{right:[1,0,0],up:[0,1,0],normal:[0,0,1],origin:[0,0,0],
  loop:[[2,2],[4,2],[4,4],[2,4]]},2,true);
 const old=tint.attributes.position.array.slice();
 g.attributes.position.setZ(1,3);g.computeVertexNormals();followTint(g,tint);
 const v=tint.attributes.position.array;
 assert.equal(v.length,18);
 for(let j=0;j<v.length;j+=3){
  assert.ok(Math.abs(v[j]-old[j])<1e-6&&Math.abs(v[j+1]-old[j+1])<1e-6);
  assert.ok(Math.abs(v[j+2]-old[j]*.25)<1e-6);
 }
});
