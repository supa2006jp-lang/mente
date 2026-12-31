import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Vector3,OrthographicCamera,IcosahedronGeometry} from 'three';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {movementMap,depthWeight} from '../src/organic-clay-influence.js';
import {spanLength} from '../src/organic-clay-span.js';
import {shiftKnot} from '../src/organic-clay-guides.js';
import {foldLine} from '../src/organic-clay-fold.js';
import {clayHit} from '../src/organic-clay-view.js';
import {surfaceCopies} from '../src/organic-follow.js';
import {skinVolume} from '../src/organic-clay.js';
import {readGestures,paintPair} from '../src/organic-brush.js';
import {finishOrganic} from '../src/organic-finish.js';
import {drawOutline} from '../src/organic-clay-outline.js';

const near=(a,b,epsilon=.0001)=>assert.ok(Math.abs(a-b)<epsilon,a+' vs '+b);
const geo=mergeVertices(new IcosahedronGeometry(10,18).deleteAttribute('uv').deleteAttribute('normal'));
const m={vertices:[...geo.attributes.position.array],triangles:[...geo.index.array]};
const camera=new OrthographicCamera(-15,15,15,-15,.1,120);
camera.position.set(0,-40,0);camera.up.set(0,0,1);camera.lookAt(0,0,0);camera.updateMatrixWorld();
const pane={camera,width:300,height:300,mm:.1,index:0};
const row=(x,y)=>{const h=clayHit(m,camera,x,y,300,300,0);return [...h.point.toArray(),...h.normal.toArray()];};
test('depth is enforced on the compensation band, the mirror, a stored dab and heat field',()=>{
 const d={brush:'deflate',path:[row(150,150)],radius:15,strength:.22,depthAxis:[0,-1,0],reachDepth:4,clay:{action:'press',keep:true}};
 const mesh=finishOrganic(m,{surface:[d]},[]),heat=new Float32Array(m.vertices.length/3);
 near(skinVolume(m),skinVolume(mesh),.00001);
 assert.ok(movementMap(m.vertices,mesh.vertices,heat)>0);
 assert.ok(heat.some(n=>n>0&&n<.9));near(Math.max(...heat),1);
 for(let i=0;i<heat.length;i++)if(m.vertices[3*i+1]>=d.path[0][1]+4)assert.equal(heat[i],0);
 const flipped=surfaceCopies({},{...d,depthAxis:[1,0,0],mirror:true})[1];
 near(flipped.depthAxis[0],-1);near(depthWeight(flipped,3.5,0,0),.5);
 for(const invalid of [{reachDepth:0},{reachDepth:Infinity},{depthAxis:[]},{depthAxis:[0,2,0]}])
  assert.throws(()=>readGestures([{...d,...invalid}]),/奥行き/);
});
test('diagonal dimension uses the picked triangle, preserves transverse coordinates and reports guarded output',()=>{
 const path=[row(113.5,177),row(179,100.5)],initial=spanLength(path);
 const s={brush:'smooth',clay:{action:'span',keep:false,anchor:-1,target:initial+.7},radius:7,strength:1,mirror:false,path,reproject:true};
 const direction=new Vector3(...path[1]).sub(new Vector3(...path[0])).normalize();
 for(const anchor of [-1,1,0]){
  const stroke={...s,clay:{...s.clay,anchor}};
  const a=paintPair(m,stroke,{});near(a.measured(a.vertices),initial+.7);
  for(let i=0;i<m.vertices.length;i+=3){
   const d=new Vector3().fromArray(a.vertices,i).sub(new Vector3().fromArray(m.vertices,i));
   near(d.cross(direction).length(),0);
  }
  const b=finishOrganic(m,{surface:JSON.parse(JSON.stringify([stroke]))},[]);
  near(b.finish.measuredMm,initial+.7);
 }
 const hit=paintPair(m,s,{},[{kind:'ball',center:path[1].slice(0,3),normal:[0,0,1],radius:3}]);
 near(hit.measured(hit.vertices),initial);
 assert.throws(()=>readGestures([{...s,mirror:true}]),/2点/);
 assert.throws(()=>readGestures([{...s,path:[path[0],path[0]]}]),/2点/);
 assert.throws(()=>paintPair(m,{...s,clay:{...s.clay,target:100}},{}),/300/);
});
test('adjusting a saved contour preserves original samples and neighbouring control values',()=>{
 const line=Array.from({length:15},(_,j)=>[Math.sqrt(10000-(j-7)**2*25)+150+8*Math.sin(j*Math.PI/14),115+j*5]);
 const {stroke}=drawOutline(m,pane,line,5),last=stroke.path.length-1;
 const keys=[0,Math.floor(last/2),last],edited=shiftKnot(stroke,keys,1,.4);
 near(edited.offsets[keys[1]]-stroke.offsets[keys[1]],.08);
 assert.equal(edited.offsets[0],stroke.offsets[0]);assert.equal(edited.offsets[last],stroke.offsets[last]);
 assert.deepEqual(edited.path,stroke.path);
 assert.ok(skinVolume(finishOrganic(m,{surface:[edited]},[]))>skinVolume(finishOrganic(m,{surface:[stroke]},[])));
 assert.ok(shiftKnot(stroke,keys,1,100).offsets.every(x=>x<=.55));
});
test('folds follow the skin, differentiate a crease, wrinkle and ridge and reject jumps',()=>{
 const strokes=['wrinkle','ridge','crease'].map(k=>foldLine(m,pane,[[110,150],[190,150]],3,.6,false,k));
 readGestures(strokes);
 const outputs=strokes.map(s=>finishOrganic(m,{surface:[s]},[]));
 for(const o of outputs)assert.equal(o.finish.unchanged,0);
 const i=m.vertices.reduce((best,q,j)=>j%3===1&&q<m.vertices[best]?j:best,1);
 assert.ok(i>0);
 assert.ok(outputs[0].vertices[i]>m.vertices[i]&&outputs[1].vertices[i]<m.vertices[i]);
 assert.notEqual(outputs[2].vertices[i],outputs[0].vertices[i]);
 for(let i=0;i<m.vertices.length;i+=3)if(m.vertices[i+1]>0)for(const o of outputs)assert.equal(o.vertices[i+1],m.vertices[i+1]);
 assert.throws(()=>foldLine(m,pane,[[0,0],[150,150]],4,1,false,'wrinkle'),/離れ/);
 assert.throws(()=>readGestures([{...strokes[0],fold:'bad'}]),/しわ/);
});
