import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {defaults,rebuild} from '../src/geometry.js';
import {bodyEdges} from '../src/body-edges.js';
import {featureCircularEdges} from '../src/circular-edges.js';
import {surfaceTable,faceHit} from '../src/selection-surfaces.js';
import {hitShape,matchingTable,itemKey} from '../src/selection-derived.js';
import {cornersOf,adjacentSelection,physicalEdges} from '../src/selection-neighbors.js';
import {rimChoices} from '../src/selection-rims.js';
import {sameFaces} from '../src/selection-similar.js';
import {detectRuns,spacedHits} from '../src/selection-spacing.js';
import {lassoRegion} from '../src/selection-region.js';
import {rangeFaceHits} from '../src/box-selection.js';
import {rangeEdgeHits} from '../src/selection-filter.js';
import {findThinFaces} from '../src/selection-thin-markers.js';
import {selectionScope,setSelectionScope,bodySelectionLocked,selectableSolidIds} from '../src/selection-locks.js';
import {saveSelectionGroup,restoreSelectionGroups,savedSelectionGroups,selectionGroupRevision} from '../src/selection-group-store.js';
import {repairPlan,repairHits,confirmRepair} from '../src/selection-repair.js';
import {strokeResult} from '../src/selection-session.js';
import {manualKey,searchManuals} from '../src/manual-catalog.js';

function display(geometry,id='b',features=[]){
 const mesh=new THREE.Mesh(geometry),g=bodyEdges(geometry,28);
 g.userData.circularEdges=featureCircularEdges(features,id,g);
 mesh.userData.bodyId=id;mesh.add(new THREE.LineSegments(g));mesh.updateMatrixWorld(true);
 return mesh;
}
const stock={...defaults,id:'b',name:'plate',kind:'extrusion',width:60,height:40,depth:10};
const bore=(x=0,y=0)=>({...stock,id:'hole-'+x+'-'+y,name:'drill',profile:'circle',hole:true,
 target:'b',operation:'cut',diameter:4,depth:-6,x,y,z:10});
function drilled(...holes){
 const features=[stock,...holes];
 const mesh=display(rebuild(features).get('b').geometry,'b',features);
 return {features,mesh,choices:(kind='body',h='b')=>rimChoices(mesh,features,kind,h)};
}
const box=(w=60,id='b',z=0)=>display(new THREE.BoxGeometry(w,40,10).translate(0,0,z),id);
const top=m=>faceHit(m,surfaceTable(m).faces.find(f=>f.normal.z>.99&&f.point.z>=4.9));
const mapCounts=items=>Object.fromEntries(Object.entries(items).map(([k,v])=>[k,v.length]));
const pts=points=>points.map(([x,y])=>({x,y}));
test('beginners can locate freehand, interval and repair help',()=>{
 for(const id of ['selection-lasso','selection-more','selection-step','selection-thin'])assert.equal(manualKey(id),'selectionScope');
 for(const word of ['投げ縄','等間隔で選択','選択グループの修復'])assert.equal(searchManuals(word)[0],'selectionScope');
 assert.ok(searchManuals('等間隔').includes('selectionScope'));
});
function frontView(){
 const c=new THREE.OrthographicCamera(-40,40,30,-30,.1,500);
 c.position.set(0,0,100);c.updateMatrixWorld(true);return c;
}

test('temporary scope excludes other objects without changing their permanent lock flags',()=>{
 const meshes=new Map([['a',box(60,'a')],['b',box()]]);
 assert.equal(selectionScope(),null);
 try{
  setSelectionScope('a');
  assert.ok(bodySelectionLocked('b'));assert.ok(!bodySelectionLocked('a'));
  assert.deepEqual(selectableSolidIds(meshes),['a']);
  const rect={scope:'through',crossing:true,left:0,top:0,bottom:600,right:800};
  const args=[[...meshes.values()],frontView(),800,600,rect];
  assert.equal(rangeFaceHits([],...args).length,6);
  assert.equal(rangeEdgeHits(...args).length,12);
 }finally{setSelectionScope(null);}
 assert.ok(!bodySelectionLocked('b'));assert.deepEqual(selectableSolidIds(meshes),['a','b']);
});
test('thin face markers match actual first visible faces and avoid occluded or ineligible parts',()=>{
 const thin=box(.45),cover=box(60,'cover',18),camera=frontView();
 const markers=(meshes,allowed=()=>true)=>findThinFaces(meshes,camera,800,600,allowed);
 const [m]=markers([thin]);assert.equal(m.bodyId,'b');assert.ok(m.width<5&&m.hit.face.normal.z>.9);
 assert.equal(markers([thin,cover]).length,0);
 assert.equal(markers([thin,cover],id=>id==='b').length,0);
 assert.equal(markers([thin],()=>false).length,0);
 cover.visible=false;assert.equal(markers([thin,cover]).length,1);
});
test('convex and concave corners, adjacent face growth and erosion on Boolean geometry',()=>{
 const b=box(),single=[top(b)];
 assert.deepEqual(mapCounts(cornersOf(b)),{convex:12,concave:0});
 assert.deepEqual(mapCounts(cornersOf(b,single[0])),{convex:4,concave:0});
 const around=adjacentSelection(single,true);
 assert.equal(around.length,5);assert.equal(adjacentSelection(around,true).length,6);
 assert.deepEqual(adjacentSelection(around,false),single);
 const {mesh,choices}=drilled(bore(-10),bore(10));
 assert.deepEqual(mapCounts(cornersOf(mesh)),{convex:14,concave:2});
 const up=faceHit(mesh,surfaceTable(mesh).faces.find(f=>f.normal.z>.99&&f.point.z>9.9));
 const grown=adjacentSelection([up],true);assert.equal(grown.length,7);
 assert.deepEqual(adjacentSelection(grown,false),[up]);
 assert.deepEqual(mapCounts(choices('face',up)),{entry:2,bottom:2});
 const first=choices().entry[0];
 assert.deepEqual(mapCounts(choices('edge',first)),{entry:1,bottom:1});
 assert.deepEqual(choices('edge',cornersOf(mesh).convex.find(e=>!e.circle)),{});
 const region=lassoRegion(pts([[270,272],[330,272],[330,328],[270,328]]));
 for(const outline of [null,region])for(const [scope,n] of [['visible',1],['through',2]]){
  const hits=rangeEdgeHits([mesh],frontView(),800,600,{...region,region:outline,crossing:true,scope});
  assert.equal(hits.length,n);assert.ok(hits.every(h=>h.circle));
 }
});
test('a single vertex or coincident geometry in separate bodies never joins two shells',()=>{
 const mesh=display(mergeGeometries([new THREE.BoxGeometry(2,2,2),new THREE.BoxGeometry(2,2,2).translate(2,2,2)]));
 const f=surfaceTable(mesh).faces.find(f=>f.normal.z>.99&&f.point.z===1);
 const grown=adjacentSelection([faceHit(mesh,f)],true);
 assert.equal(grown.length,5);assert.ok(grown.every(h=>h.point.z<=1));
 assert.equal(adjacentSelection([top(box()),top(box(60,'c'))],true).length,10);
});
test('through rims reference the real exit plane, including overtravel, seats and chamfers',()=>{
 const through={...bore(),depth:-12,throughAll:true};
 for(const [shape,seats] of [[{},0],[{counterbore:true,counterboreDiameter:8,counterboreDepth:3},2],
  [{countersink:true,countersinkDiameter:8,countersinkAngle:90},1],[{holeChamfer:{entry:.4,exit:.4,at:10}},0]]){
  const {choices,mesh}=drilled({...through,...shape}),result=choices();
  assert.deepEqual(mapCounts(result),{entry:1,exit:1,both:2,...(seats?{seat:seats}:{})});
  assert.ok(Math.abs(result.entry[0].circle.center[2]-10)<.001);
  assert.ok(Math.abs(result.exit[0].circle.center[2])<.001);
  for(const hit of result.both)assert.ok(matchingTable(mesh,'edge')(hitShape('edge',hit)));
  assert.equal(choices('edge',result.exit[0]).entry[0].circle.radius,result.entry[0].circle.radius);
 }
 const blind=drilled({...bore(),counterbore:true,counterboreDiameter:9,counterboreDepth:2});
 assert.deepEqual(mapCounts(blind.choices()),{entry:1,seat:2,bottom:1});
});
test('cut through the side leaves an arc and never invents a closed entry or exit',()=>{
 const {choices}=drilled({...bore(29,0),depth:-12});
 assert.deepEqual(choices(),{});
});
test('same outline tolerates rotation but compares all hole positions with the same transform',()=>{
 function plate(x,y,turn,offset){
  const shape=new THREE.Shape();
  shape.moveTo(-12,-10).lineTo(-12,10).lineTo(12,10).lineTo(12,-10).closePath();
  for(const sign of [-1,1]){
   const hole=new THREE.Path(),a=x*sign,b=y*sign;
   hole.moveTo(a-1,b-1).lineTo(a+1,b-1).lineTo(a+1,b+1).lineTo(a-1,b+1).closePath();
   shape.holes.push(hole);
  }
  return new THREE.ShapeGeometry(shape).rotateZ(turn).translate(offset,0,0);
 }
 // The outer rectangle, area, centroid and sum of second moments coincide.
 const mesh=display(mergeGeometries([plate(3,4,0,-40),plate(3,4,Math.PI/2,0),plate(4,3,0,40)]));
 const result=sameFaces(faceHit(mesh,surfaceTable(mesh).faces[0]));
 assert.equal(result.length,2);assert.ok(result.every(h=>h.point.x<20));
 const cube=display(new THREE.BoxGeometry(20,20,20));
 assert.equal(sameFaces(top(cube)).length,6);
});
test('linear runs are anchored at the seed, respect pitch and stop at the first gap',()=>{
 const mesh=display(mergeGeometries([-30,-20,-10,0,10,30].map(x=>new THREE.BoxGeometry(2,3,4).translate(x,0,0))));
 const seed=faceHit(mesh,surfaceTable(mesh).faces.find(f=>f.normal.z>.99&&Math.abs(f.point.x+10)<1));
 const row=detectRuns('face',seed)[0];assert.equal(row.shape,'row');assert.equal(row.hits.length,5);
 assert.ok(Math.abs(row.pitch-10)<.001);
 assert.equal(spacedHits(row,2).length,3);assert.ok(spacedHits(row,2).includes(seed));
 assert.deepEqual(spacedHits(row,0),[]);assert.deepEqual(spacedHits(row,1.5),[]);
});
test('circular arrays honor rotations, reject gaps, and select every Nth member',()=>{
 const radial=n=>display(mergeGeometries(Array.from({length:n},(_,i)=>
  new THREE.BoxGeometry(3,2,5).translate(15,0,0).rotateZ(i*Math.PI/4))));
 const outer=m=>physicalEdges(m).find(h=>h.a.x===16.5&&h.a.y===1&&h.b.z!==h.a.z);
 const m=radial(8),e=outer(m),ring=detectRuns('edge',e).find(r=>r.shape==='ring'&&r.hits.length===8);
 assert.ok(ring);assert.ok(Math.abs(ring.pitch-Math.PI/4)<1e-5);
 assert.equal(spacedHits(ring,2).length,4);assert.equal(spacedHits(ring,4).length,2);
 assert.equal(spacedHits(ring,2)[0],e);
 assert.ok(!detectRuns('edge',outer(radial(7))).some(r=>r.shape==='ring'&&r.hits.length===8));
 const f=surfaceTable(m).faces.find(f=>f.normal.x>.999&&f.point.x>16);
 assert.ok(detectRuns('face',faceHit(m,f)).some(r=>r.shape==='ring'&&r.hits.length===8));
});
test('concave and self-intersecting lassos check the full span and actual triangle coverage',()=>{
 const region=lassoRegion(pts([[0,0],[10,0],[10,10],[7,10],[7,3],[3,3],[3,10],[0,10]]));
 const bridge=pts([[1,5],[9,5]]);
 assert.deepEqual(region.spans(...bridge),[[0,.25],[.75,1]]);
 assert.equal(region.path(bridge,false),false);assert.equal(region.path(bridge,true),true);
 assert.equal(region.path(pts([[4,5],[6,5]]),true),false);
 const tri=pts([[1,8],[9,8],[4,1]]);
 assert.equal(region.triangles(tri,false).length,0);
 assert.ok(region.triangles(tri,true).length);
 assert.ok(region.triangles(pts([[-40,-40],[60,-40],[10,45]]),true).length);
 assert.equal(region.triangles(pts([[1,1],[9,1],[5,2]]),false).length,1);
 const bow=lassoRegion(pts([[0,0],[10,10],[0,10],[10,0]]));
 assert.equal(bow.path(pts([[4,1],[6,1]]),false),true);
 assert.equal(bow.path(pts([[.5,4],[1,6]]),true),false);
 assert.equal(lassoRegion(pts([[0,0],[2,2],[1,1]])),null);
});
test('lasso respects occluders, through mode, hidden solids and additive or subtractive strokes',()=>{
 const a=box(60,'front',20),b=box(),camera=frontView();
 const region=lassoRegion(pts([[90,50],[745,42],[750,563],[85,556]]));
 const args=scope=>[[a,b],camera,800,600,{...region,region,scope,crossing:false}];
 const edges=rangeEdgeHits(...args('visible')),all=rangeEdgeHits(...args('through'));
 assert.equal(edges.length,4);assert.equal(all.length,24);
 assert.equal(rangeFaceHits([],...args('visible')).length,1);
 assert.equal(rangeFaceHits([],...args('through')).length,12);
 assert.equal(strokeResult(all,edges,'edge','erase').length,20);
 assert.equal(strokeResult(all,edges,'edge','add').length,24);
 assert.deepEqual(strokeResult(all,edges,'edge','replace').map(h=>itemKey('edge',h)),edges.map(h=>itemKey('edge',h)));
 a.visible=false;assert.equal(rangeEdgeHits(...args('through')).length,12);
});
test('repair keeps strict matches, proposes changes and refuses stale, duplicate or locked plans',()=>{
 restoreSelectionGroups([]);
 const old=box(),mesh=box(62),history=[];
 const outer=m=>physicalEdges(m).filter(h=>h.a.z===5&&h.b.z===5&&h.a.x===h.b.x);
 const entries=outer(old).map(h=>({bodyId:'b',shape:hitShape('edge',h)}));
 const id=saveSelectionGroup('two edges','edge',entries);
 const api={getFeatures:()=>history,meshes:new Map([['b',mesh]]),allowed:()=>true};
 const revision=selectionGroupRevision(),[group]=savedSelectionGroups(),plan=repairPlan(group,api);
 assert.equal(plan.missing.length,2);assert.equal(revision,selectionGroupRevision());
 assert.deepEqual(savedSelectionGroups()[0],group);
 assert.ok(repairHits(plan).every(Boolean));
 const hit=repairHits(plan)[0];
 assert.throws(()=>confirmRepair(plan,api,[hit,hit]),/重複/);
 assert.throws(()=>confirmRepair(plan,{...api,allowed:()=>false}),/候補/);
 assert.throws(()=>confirmRepair(plan,{...api,getFeatures:()=>[]}),/モデル/);
 assert.equal(revision,selectionGroupRevision());confirmRepair(plan,api);
 assert.throws(()=>confirmRepair(plan,api),/グループ/);
 const [fixed]=savedSelectionGroups();
 assert.equal(fixed.id,id);assert.equal(fixed.name,group.name);
 assert.equal(repairPlan(fixed,api).missing.length,0);
 assert.ok(fixed.items.every(i=>Math.abs(i.shape.points[0][0])===31));
 restoreSelectionGroups([]);
});
