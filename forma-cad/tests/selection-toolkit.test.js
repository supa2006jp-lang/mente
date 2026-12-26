import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {bodyEdges} from '../src/body-edges.js';
import {defaults,rebuild} from '../src/geometry.js';
import {featureCircularEdges} from '../src/circular-edges.js';
import {surfaceTable,faceHit,orientedFaces} from '../src/selection-surfaces.js';
import {matchingTable,hitShape,filterMatchingEdges,tangentChain,mirrorSelection,sameShape,reflected} from '../src/selection-derived.js';
import {selectableEdges} from '../src/selection-edge-groups.js';
import {rangeEdgeHits} from '../src/selection-filter.js';
import {rangeFaceHits} from '../src/box-selection.js';
import {saveSelectionGroup,deleteSelectionGroup,restoreSelectionGroups,savedSelectionGroups} from '../src/selection-group-store.js';
import {restoreProjectSession,projectSessionFields,projectSessionRevision} from '../src/project-session.js';
import {screenEdgeCandidates,edgeCandidateKey} from '../src/selection-candidates.js';
import {restoreWorkflowState} from '../src/workflow-state.js';
import {strokeResult,samplesBetween} from '../src/selection-session.js';
import {steadyRadii,pickRadii} from '../src/selection-probe.js';
import {manualKey,searchManuals} from '../src/manual-catalog.js';

function box(id='box',z=0,x=0){
 const g=new THREE.BoxGeometry(60,40,10).translate(x,0,z);
 const mesh=new THREE.Mesh(g);mesh.userData.bodyId=id;
 mesh.add(new THREE.LineSegments(bodyEdges(g)));mesh.updateMatrixWorld(true);
 return mesh;
}
const top=mesh=>faceHit(mesh,surfaceTable(mesh).faces.find(f=>f.normal.z>.99));
const north=mesh=>selectableEdges(mesh).find(h=>h.point.y===20&&h.point.z===5);
test('range depth applies both to whole boxes and partial crossing, including a hidden body',()=>{
 const front=box('front',20),back=box(),camera=new THREE.OrthographicCamera(-40,40,30,-30,.1,500);
 camera.position.z=100;camera.updateMatrixWorld();
 const whole={left:10,right:790,top:12,bottom:588,crossing:false};
 const edges=(s,r=whole)=>rangeEdgeHits([front,back],camera,800,600,{...r,scope:s});
 const faces=(s,r=whole)=>rangeFaceHits([],[front,back],camera,800,600,{...r,scope:s});
 assert.equal(edges('through').length,24);
 assert.equal(faces('through').length,12);
 assert.equal(edges('visible').length,4);
 assert.ok(edges('visible').every(h=>h.point.z===25));
 assert.deepEqual(faces('visible').map(h=>h.object.userData.bodyId),['front']);
 const cross={left:190,right:230,top:95,bottom:105,crossing:true};
 assert.equal(edges('visible',cross).length,1);
 assert.equal(edges('through',cross).length,4);
 const centre={left:190,right:230,top:145,bottom:160,crossing:true};
 assert.equal(faces('through',centre).length,4);
 assert.equal(faces('visible',centre).length,1);
 front.visible=false;
 assert.equal(edges('through').length,12);
 assert.equal(faces('through').length,6);
});
test('grazing and oblique views count visible edges independently from the clipping interval',()=>{
 const rect={left:0,right:800,top:0,bottom:600,scope:'visible',crossing:false},m=box();
 for(const far of [200,500,3000,1e6])for(const [x,y,z,edges,faces] of [
  [50,50,50,9,3],[80,-60,100,9,3],[100,0,100,7,2],[0,0,100,4,1],[.6,.5,100,9,3],[.001,.006,100,9,3]
 ]){
  const camera=new THREE.OrthographicCamera(-60,60,45,-45,.1,far);
  camera.position.set(x,y,z);camera.lookAt(0,0,0);camera.updateMatrixWorld();
  assert.equal(rangeEdgeHits([m],camera,800,600,rect).length,edges);
  assert.equal(rangeFaceHits([],[m],camera,800,600,rect).length,faces);
 }
});
test('locked bodies still obscure visible-only selections and are never selected',()=>{
 const rect={left:0,right:800,top:0,bottom:600,scope:'visible',crossing:false};
 const m=[box('front',18),box('back')],camera=new THREE.OrthographicCamera(-50,50,40,-40,.1,300);
 camera.position.z=100;camera.updateMatrixWorld();
 restoreWorkflowState({parts:{locked:['body:front']}});
 try{
  assert.equal(rangeFaceHits([],m,camera,800,600,rect).length,0);
  assert.equal(rangeEdgeHits(m,camera,800,600,rect).length,0);
  rect.scope='through';
  assert.equal(rangeFaceHits([],m,camera,800,600,rect).length,6);
  assert.equal(rangeEdgeHits(m,camera,800,600,rect).length,12);
 }finally{restoreWorkflowState({});}
});
test('a vertex alone is not a common face, and updating index data invalidates surface ownership',()=>{
 const g=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([
  0,0,0,2,0,0,0,2,0,-2,0,0,0,-2,0
 ],3)).setIndex([0,1,2,0,3,4]);
 const mesh=new THREE.Mesh(g);
 assert.equal(surfaceTable(mesh).faces.length,2);
 g.setIndex([0,1,2,0,2,3]);assert.equal(surfaceTable(mesh).faces.length,1);
});
test('a cut plate with T-junctions retains a single top face, two bores and two independent floors',()=>{
 const base={...defaults,id:'b',name:'板',kind:'extrusion',width:60,height:40,depth:10};
 const features=[base,...[-10,10].map((x,i)=>({...base,id:'bore'+i,profile:'circle',hole:true,
  target:'b',operation:'cut',diameter:4,depth:-6,x,y:5,z:10}))];
 const mesh=rebuild(features).get('b'),outline=bodyEdges(mesh.geometry,28);
 outline.userData.circularEdges=featureCircularEdges(features,'b',outline);
 mesh.userData.bodyId='b';mesh.add(new THREE.LineSegments(outline));mesh.updateMatrixWorld();
 const rims=selectableEdges(mesh).filter(h=>h.circle);
 assert.equal(rims.length,4);
 const upper=rims.find(h=>h.circle.center[2]===10);
 assert.equal(filterMatchingEdges(upper,{face:true}).length,3);
 assert.equal(filterMatchingEdges(upper,{face:true,height:true}).length,2);
 assert.equal(mirrorSelection('edge',[upper],0,null).hits.length,2);
 const faces=surfaceTable(mesh).faces;
 assert.equal(faces.filter(f=>f.normal.z>.99&&f.point.z>9.99).length,1);
 assert.equal(faces.filter(f=>f.normal.z>.99&&f.point.z<9.99).length,2);
 assert.equal(faces.filter(f=>f.curved).length,2);
});
test('matches mirror using the body centre or an explicit position, excluding false counterparts',()=>{
 const mesh=box('b',0,12),edge=north(mesh);
 const pair=mirrorSelection('edge',[edge],1,null);
 assert.equal(pair.hits.length,2);assert.equal(pair.hits[1].point.y,-20);
 assert.equal(mirrorSelection('edge',[edge],1,6).missing,1);
 const one=surfaceTable(mesh).faces.find(f=>f.normal.x<-.99);
 const both=mirrorSelection('face',[faceHit(mesh,one)],0,null);
 assert.equal(both.missing,0);assert.equal(both.hits.length,2);assert.equal(both.hits[1].face.normal.x,1);
 assert.equal(mirrorSelection('face',both.hits,0,null).hits.length,2);
 assert.equal(mirrorSelection('face',[top(mesh)],0,null).hits.length,1);
});
test('face groups distinguish moved holes even when total area, centre and bounding box agree',()=>{
 function plate(dir,spacing=5){
  const shape=new THREE.Shape();
  shape.moveTo(-15,-15).lineTo(-15,15).lineTo(15,15).lineTo(15,-15).closePath();
  for(const sign of [-1,1]){
   const x=spacing*sign,y=spacing*sign*dir,hole=new THREE.Path();
   hole.moveTo(x-1,y-1).lineTo(x+1,y-1).lineTo(x+1,y+1).lineTo(x-1,y+1).closePath();
   shape.holes.push(hole);
  }
  const m=new THREE.Mesh(new THREE.ShapeGeometry(shape));
  return hitShape('face',top(m));
 }
 const a=plate(1),b=plate(-1);
 assert.equal(a.measure,b.measure);assert.deepEqual(a.size,b.size);
 assert.equal(sameShape(a,b),false);assert.equal(sameShape(a,plate(1,6)),false);
 assert.equal(sameShape(reflected(a,0,0),b),true);
 assert.equal(sameShape(reflected(a,1,0),b),true);
 assert.equal(sameShape(a,plate(1)),true);
});
test('box normals include only corresponding planes and the right common faces',()=>{
 const mesh=box(),seed=top(mesh);
 assert.equal(surfaceTable(mesh).faces.length,6);
 assert.equal(orientedFaces(seed,'parallel').length,1);
 assert.equal(orientedFaces(seed,'opposite')[0].point.z,-5);
 assert.equal(orientedFaces(seed,'perpendicular').length,4);
 const e=north(mesh);
 assert.equal(filterMatchingEdges(e).length,4);
 assert.equal(filterMatchingEdges(e,{height:true}).length,2);
 assert.equal(filterMatchingEdges(e,{face:true}).length,3);
 const cube=box();cube.geometry.scale(1,1.5,1);cube.children[0].geometry=bodyEdges(cube.geometry);
 const h=selectableEdges(cube).find(e=>e.point.y===30&&e.point.z===5);
 assert.equal(filterMatchingEdges(h,{height:true}).length,4);
 assert.equal(filterMatchingEdges(h,{height:true,direction:true}).length,2);
});
test('line to tangent arc to line stops at a corner and ambiguous fork',()=>{
 const points=Array.from({length:13},(_,i)=>[Math.sin(i*Math.PI/24),1-Math.cos(i*Math.PI/24),0]);
 points[12]=[1,1,0];
 function path(branch){
  const line=[-2,0,0,0,0,0],arc={key:'arc',center:[0,1,0],radius:1,points},segments=new Map();
  for(let i=1;i<points.length;i++){segments.set(line.length/3,arc);line.push(...points[i-1],...points[i]);}
  line.push(1,1,0,1,5,0,1,5,0,2,5,0);
  if(branch)line.push(1,1,0,1,3,0);
  const g=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(line,3));
  g.userData.arcEdges=segments;
  const mesh=new THREE.Mesh();mesh.add(new THREE.LineSegments(g));
  return tangentChain(mesh,{a:[-2,0,0],b:[0,0,0]});
 }
 const hits=path(false);assert.equal(hits.length,3);assert.equal(hits[1].arc.key,'arc');
 assert.equal(path(true).length,2);
 assert.equal(tangentChain(box(),north(box())).length,1);
});
test('paint strokes are idempotent and symmetric clicks complete a pair before removing it',()=>{
 const m=box(),a=north(m),both=mirrorSelection('edge',[a],1,null).hits;
 assert.equal(strokeResult([a],[a,a],'edge','add').length,1);
 assert.equal(strokeResult([a],both,'edge','pair').length,2);
 assert.equal(strokeResult(both,both,'edge','pair').length,0);
 assert.equal(strokeResult(both,[a,a],'edge','erase').length,1);
 const from={clientX:0,clientY:0},to={clientX:350,clientY:234},pts=[from,...samplesBetween(from,to)];
 assert.deepEqual(pts.at(-1),to);
 for(let i=1;i<pts.length;i++)assert.ok(Math.hypot(pts[i].clientX-pts[i-1].clientX,pts[i].clientY-pts[i-1].clientY)<=4);
 const base=pickRadii('standard');
 for(const kind of ['edge','face']){
  const prev={x:0,y:0,kind};
  assert.equal(steadyRadii(base,prev,{clientX:1,clientY:0}).auto,kind==='face'?1.4:2.6);
  assert.equal(steadyRadii(base,prev,{clientX:2,clientY:0}).auto,base.auto);
 }
});
test('cached brush picks have the same order as direct picks after zoom, translation and sensitivity change',()=>{
 const mesh=new THREE.Mesh(new THREE.CylinderGeometry(16,16,25,96).rotateX(Math.PI/2));
 mesh.userData.bodyId='rod';mesh.add(new THREE.LineSegments(bodyEdges(mesh.geometry)));
 const cache=new WeakMap(),camera=new THREE.OrthographicCamera(-40,40,30,-30,.1,500);
 camera.position.z=100;
 for(const [zoom,shift,radius] of [[1,0,6],[.8,0,10],[.8,3,14],[1.5,2,14]]){
  mesh.position.x=shift;camera.zoom=zoom;camera.updateProjectionMatrix();
  for(let i=0;i<32;i++){
   const rad=i*Math.PI/16,x=400+zoom*10*(shift+16*Math.cos(rad)),y=300-zoom*160*Math.sin(rad);
   const picks=c=>screenEdgeCandidates([mesh],camera,800,600,x,y,radius,c).map(h=>[edgeCandidateKey(h),h.distance]);
   const expected=picks();assert.ok(expected.length>0);assert.deepEqual(picks(cache),expected);
  }
 }
 assert.ok(cache.has(mesh));
});
test('new controls lead to the illustrated multi-selection manual',()=>{
 assert.equal(manualKey('selection-session'),'selectionTools');
 for(const term of ['なぞって選択','選択グループ','対称位置も選択','手ぶれ防止'])assert.ok(searchManuals(term).includes('selectionTools'));
});
test('named groups survive save/reload, reject invalid names and never use a stale triangle index',()=>{
 const storage=new Map();
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
  getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)
 }});
 restoreProjectSession();
 const mesh=box(),revision=projectSessionRevision();
 for(const [kind,hit] of [['face',top(mesh)],['edge',north(mesh)]]){
  const data=[{bodyId:'box',shape:hitShape(kind,hit)}];
  saveSelectionGroup(kind,kind,data);
  assert.throws(()=>saveSelectionGroup(kind,kind,data),/同じ名前/);
  assert.throws(()=>saveSelectionGroup(' ',kind,data));
 }
 assert.ok(projectSessionRevision()>revision);
 const copy=JSON.parse(JSON.stringify(projectSessionFields(null)));
 restoreProjectSession({});assert.deepEqual(savedSelectionGroups(),[]);
 restoreProjectSession(copy);
 const saved=savedSelectionGroups();assert.equal(saved.length,2);
 for(const g of saved){
  const shape=g.items[0].shape;
  assert.ok(matchingTable(box(),g.kind)(shape));
  assert.equal(matchingTable(box('box',1),g.kind)(shape),null);
  deleteSelectionGroup(g.id);
 }
 restoreSelectionGroups([null,{id:'x',items:[null]},...saved,...saved]);assert.equal(savedSelectionGroups().length,2);
 restoreProjectSession({});
});
