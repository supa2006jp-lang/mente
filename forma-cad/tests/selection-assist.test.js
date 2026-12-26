import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createSelectionProbe,pickRadii} from '../src/selection-probe.js';
import {lensPoint,createSelectionView} from '../src/selection-assist-view.js';
import {createSelectionUndo,restoreHits} from '../src/selection-undo.js';
import {bodyEdges} from '../src/body-edges.js';
import {searchManuals,manualKey} from '../src/manual-catalog.js';

function box(id,z){
 const g=new THREE.BoxGeometry(20,12,4).translate(0,0,z);
 const m=new THREE.Mesh(g);
 m.userData.bodyId=id;m.add(new THREE.LineSegments(bodyEdges(g)));
 m.updateMatrixWorld(true);
 return m;
}
const event=(clientX,clientY)=>({clientX,clientY});
const rect={left:147,top:51,width:400,height:240};

test('5x precision is anchored to the original point, even at all four viewport corners',()=>{
 for(const x of [0,200,400])for(const y of [0,120,240]){
  const anchor=event(rect.left+x,rect.top+y),p=lensPoint(anchor,anchor,rect,230);
  assert.equal(p.clientX,anchor.clientX);assert.equal(p.clientY,anchor.clientY);
  assert.ok(p.x>=115&&p.x<=285&&p.y>=115&&p.y<=125);
  const dx=x===400?-10:10,dy=y===240?-5:5;
  const moved=lensPoint(anchor,event(anchor.clientX+dx,anchor.clientY+dy),rect,230);
  assert.ok(Math.abs(moved.clientX-anchor.clientX-dx/5)<1e-7);
  assert.ok(Math.abs(moved.clientY-anchor.clientY-dy/5)<1e-7);
  assert.ok(Math.abs(moved.sourceX+(moved.u-115)/5+rect.left-moved.clientX)<1e-7);
  assert.ok(Math.abs(moved.sourceY+(moved.v-115)/5+rect.top-moved.clientY)<1e-7);
 }
 assert.deepEqual(pickRadii(null),{auto:2,edge:10,point:9});
 assert.deepEqual(pickRadii('toString'),pickRadii('standard'));
 assert.deepEqual(pickRadii('wide',5),{auto:.8,edge:2.8,point:2.6});
 assert.ok(pickRadii('precise').auto<pickRadii('standard').auto);
});
test('through picking includes back walls and co-projected edges at the silhouette',()=>{
 const front=box('front',10),rear=box('rear',0),meshes=new Map([['front',front],['rear',rear]]);
 const camera=new THREE.OrthographicCamera(-20,20,12,-12,.01,1000);camera.position.z=100;
 const probe=createSelectionProbe({camera,meshes,getFeatures:()=>[],preferPlane:()=>false,canvas:{getBoundingClientRect:()=>rect}});
 function at(mode,x=0,y=0,through=true){
  return probe(event(rect.left+200+x*10,rect.top+120-y*10),{mode,through,radii:pickRadii()});
 }
 const sides=()=>at('face').map(c=>[c.bodyId,Math.round(c.hit.point.z)]);
 assert.deepEqual(sides(),[['rear',2],['rear',-2],['front',8]]);
 assert.deepEqual(at('body').map(c=>c.bodyId),['rear']);
 assert.equal(at('face',2,1,false)[0].hit.point.z,12);
 assert.deepEqual(at('edge',10.1,1).map(c=>Math.round(c.hit.point.z)),[8,2,-2]);
 assert.equal(at('edge',10.1,1,false)[0].hit.point.z,12);
 assert.deepEqual(at('point',10,6).map(c=>Math.round(c.hit.point.z)),[8,2,-2]);
 rear.visible=false;
 assert.deepEqual(sides(),[['front',8]]);
 assert.equal(at('body').length,0);
 assert.deepEqual(at('edge',10.1,1).map(c=>Math.round(c.hit.point.z)),[8]);
 assert.equal(at('face',25,0).length,0);
});
test('transparency is scoped to a draw and restores materials even after a rendering exception',()=>{
 const mesh=box('check',5),edge=mesh.children[0],original=[mesh.material],stroke=edge.material;
 mesh.material=original;
 const host={toggleAttribute(){}},view=createSelectionView({host,render(){},meshes:new Map([['check',mesh]])});
 view.through(true);
 assert.throws(()=>view.withDepth(()=>{
  assert.notEqual(mesh.material,original);
  assert.equal(mesh.material[0].depthWrite,false);assert.equal(edge.material.transparent,true);
  throw Error('draw failed');
 }),/draw failed/);
 assert.equal(mesh.material,original);assert.equal(edge.material,stroke);
 view.through(false);view.withDepth(()=>assert.equal(mesh.material,original));
});
test('selection undo is bounded, ignores duplicate frames and never restores hidden or locked geometry',async()=>{
 const meshes=new Map([['a',box('a',0)],['b',box('b',10)]]);
 let state={point:null,bodies:new Set(),edges:[],faces:[]},features=[],blocked=null;
 const allowed=id=>id!==blocked;
 const history=createSelectionUndo({getState:()=>state,getFeatures:()=>features,meshes,allowed,changed(){},
  restore(kind,hits){state.bodies=new Set(hits);state.point=kind==='point'?hits[0]:null;}});
 const select=id=>{state.bodies=new Set(id?[id]:[]);history.sync();history.sync();};
 select(null);select('a');select('a');select('b');select(null);
 blocked='b';
 assert.ok(await history.back());assert.deepEqual([...state.bodies],['a']);
 assert.ok(await history.back());assert.equal(state.bodies.size,0);
 assert.equal(await history.back(),false);
 blocked=null;select('a');select('b');meshes.get('a').visible=false;
 assert.ok(await history.back());assert.equal(state.bodies.size,0);
 meshes.get('a').visible=true;select('a');select('b');state.bodies=new Set();features=[];history.sync();
 assert.equal(await history.back(),false);
 for(let i=0;i<36;i++)select(i%2?'b':'a');
 for(let i=0;i<32;i++)assert.ok(await history.back());
 assert.equal(await history.back(),false);
 const face={bodyId:'a',index:0,point:[0,2,2],normal:[1,0,0]};
 assert.equal(restoreHits({kind:'face',items:[face]},meshes,allowed)[0].faceIndex,0);
 assert.equal(restoreHits({kind:'face',items:[{...face,index:90}]},meshes,allowed),null);
});
test('selection assistant can be found from the panel and by common search phrases',()=>{
 assert.equal(manualKey('selection-assist-panel'),'selectionAssist');
 for(const phrase of ['ルーペ','内周だけ','同じ長さの辺','透過選択','選択感度'])
  assert.equal(searchManuals(phrase)[0],'selectionAssist',phrase);
});
