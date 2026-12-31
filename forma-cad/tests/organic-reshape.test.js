import {test} from 'node:test';
import assert from 'node:assert/strict';
import {IcosahedronGeometry,OrthographicCamera,Vector3} from 'three';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {measureWindow,measureRange} from '../src/organic-clay-dimension.js';
import {drawOutline} from '../src/organic-clay-outline.js';
import {paintPair,readGestures} from '../src/organic-brush.js';
import {surfaceCopies} from '../src/organic-follow.js';
import {finishOrganic} from '../src/organic-finish.js';
import {clayBrush,skinVolume} from '../src/organic-clay.js';

const geo=mergeVertices(new IcosahedronGeometry(10,12).deleteAttribute('uv').deleteAttribute('normal'));
const m={vertices:Array.from(geo.attributes.position.array),triangles:Array.from(geo.index.array)};
const near=(a,b,d=1e-5)=>assert.ok(Math.abs(a-b)<d,a+' / '+b);
const pane=(index=0)=>{
 const camera=new OrthographicCamera(-15,15,15,-15,1,200);
 camera.position.fromArray([[0,-50,0],[50,0,0],[0,0,50],[40,-30,26]][index]);
 camera.up.set(0,index===2?1:0,index===2?0:1);camera.lookAt(0,0,0);camera.updateMatrixWorld();
 return {camera,width:300,height:300,mm:.1,index};
};
const dab=(action,params={},keep=false)=>({clay:{action,keep,...params},brush:clayBrush(action),radius:7,strength:1,path:[[0,-10,0,0,-1,0]],...(action==='move'?{delta:[1,0,0]}:{})});
test('each projection matches a drawn cheek line to a real silhouette and keeps it in millimetres',()=>{
 for(let i=0;i<4;i++){
  const p=pane(i),line=Array.from({length:15},(_,j)=>[Math.sqrt(10000-(j-7)**2*25)+150+10*Math.sin(j*Math.PI/14),115+j*5]);
  const {stroke:s}=drawOutline(m,p,line,5);
  assert.ok(s.path.length>=10&&s.offsets.every(x=>Math.abs(x)<.3));
  readGestures([s]);
  const result=finishOrganic(m,{surface:[JSON.parse(JSON.stringify(s))]},[]);
  assert.equal(result.finish.unchanged,0);
  assert.ok(skinVolume(result)>skinVolume(m));
  const extent=vertices=>{
   let x=-Infinity;
   for(let k=0;k<vertices.length;k+=3)x=Math.max(x,new Vector3().fromArray(vertices,k).project(p.camera).x*15);
   return x;
  };
  assert.ok(extent(result.vertices)>extent(m.vertices)+.45);
  const back=paintPair(m,drawOutline(m,p,line.slice().reverse(),5).stroke,{});
  near(extent(back.vertices),extent(result.vertices),.02);
 }
 assert.throws(()=>drawOutline(m,pane(),[[136,135],[136,164]],3),/輪郭/);
 assert.throws(()=>drawOutline(m,pane(),[[200,135],[200,136]],3),/長い線/);
});
test('resize a through selection in world millimetres, hold one side, and re-evaluate after serialization',()=>{
 const p=pane();
 const {stroke:s,range}=measureWindow(m,p,38,40,265,150);
 assert.ok(range.size[0]>19.8&&range.size[2]>9.8&&range.size[2]<11);
 assert.deepEqual(measureRange(m.vertices,s).ids,range.ids);
 s.radius=5;s.clay.target=21;s.clay.anchor=-1;
 const saved=JSON.parse(JSON.stringify(s));readGestures([saved]);
 const out=finishOrganic(m,{surface:[saved]},[]);
 near(out.finish.measuredMm,21);near(Math.min(...range.ids.map(i=>out.vertices[i])),range.min[0]);
 const moved=paintPair(m,s,{});
 for(let i=0;i<m.vertices.length;i+=3){
  if(m.vertices[i+2]<-5)near(moved.vertices[i],m.vertices[i]);
  near(moved.vertices[i+1],m.vertices[i+1]);near(moved.vertices[i+2],m.vertices[i+2]);
 }
 assert.equal(paintPair(m,s,{},[{kind:'ball',center:[0,0,0],normal:[0,0,1],radius:30}]).moved,0);
 assert.throws(()=>measureWindow(m,p,1,1,5,100),/囲んで/);
 assert.throws(()=>paintPair(m,{...s,clay:{...s.clay,target:86}},{}),/300/);
 for(const bad of [{u:[0,0,0]},{v:s.clay.u},{half:[-2,-1]},{axis:-1},{target:Infinity},{keep:true}]){
  assert.throws(()=>readGestures([{...s,clay:{...s.clay,...bad}}]),/寸法/);
 }
});
test('surface grip moves a solid core, rotates about the visible pivot, scales, and honours masks, volume and symmetry',()=>{
 for(const s of [dab('move'),dab('turn',{angle:.15,normal:[0,-1,0]}),dab('resize',{ratio:1.1})]){
  readGestures([s]);
  const r=paintPair(m,s,{});
  assert.ok(r.moved>10);
  const p=new Vector3(...s.path[0]),v=new Vector3();
  let count=0;
  for(let j=0;j<m.vertices.length;j+=3){
   v.fromArray(m.vertices,j);
   if(v.y>0){assert.deepEqual(r.vertices.slice(j,j+3),m.vertices.slice(j,j+3));continue;}
   if(v.distanceTo(p)>1.4)continue;
   if(s.clay.action==='move')v.x+=1;
   if(s.clay.action==='turn')v.sub(p).applyAxisAngle(new Vector3(0,-1,0),.15).add(p);
   if(s.clay.action==='resize')v.sub(p).multiplyScalar(1.1).add(p);
   v.toArray().forEach((a,i)=>near(r.vertices[j+i],a));count++;
  }
  assert.ok(count>0);
  const out=finishOrganic(m,{surface:[{...s,clay:{...s.clay,keep:true}}]},[]);
  near(skinVolume(out),skinVolume(m));
 }
 const s=dab('turn',{angle:.2,normal:[0,-1,0]});
 const copy=surfaceCopies({},{...s,mirror:true})[1];
 near(copy.clay.angle,-.2);near(copy.clay.normal[1],-1);
 assert.throws(()=>readGestures([dab('turn',{angle:3,normal:[0,0,1]})]),/回転/);
 assert.throws(()=>readGestures([dab('resize',{ratio:.01})]),/拡縮/);
});
