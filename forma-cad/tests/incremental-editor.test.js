import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {defaults,volume,rebuild} from '../src/geometry.js';
import {cadPosition} from '../src/cad-coordinates.js';
import {markRebuildSource,preparedBodies} from '../src/body-rebuild.js';
import {captureBodyRenderSource} from '../src/body-render-reuse.js';
import {onFirstOpen,firstUse} from '../src/command-startup.js';
import {syncChildren,setTreeRows,connectTreeRows,forgetTreeRow} from '../src/tree-rows.js';
import {captureHistory,restoreHistory} from '../src/document-history.js';
import {sameValue} from '../src/document-values.js';

import {restoreRibPresets} from '../src/reinforcement-rib-presets.js';
import {restoreRibTrials} from '../src/reinforcement-rib-trials.js';
import {restoreRibCalibrations,ribCalibrationRevision} from '../src/reinforcement-rib-calibration.js';
test('opening empty or identical calibration data avoids redundant storage writes and invalidations',()=>{
 const prior=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 let reads=0,writes=0,cache;
 const revision=ribCalibrationRevision();
 try{
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
   getItem(){reads++;return cache;},setItem(key,data){writes++;cache=data;}
  }});
  restoreRibPresets([]);restoreRibTrials([]);restoreRibCalibrations([]);assert.equal(reads,0);assert.equal(writes,0);
  const record={id:'a',printer:'A1 mini',material:'PETG',result:'good',removal:'snap',nozzleDiameter:.6,lineWidth:.65,layerHeight:.2,lines:2,layers:2,number:1};
  restoreRibCalibrations([record]);restoreRibCalibrations([record]);
  restoreRibCalibrations([{...record,result:'unrated'}]);
  assert.equal(writes,1);assert.equal(ribCalibrationRevision(),revision+1);
  restoreRibCalibrations([{...record,notes:'edited'}]);assert.equal(writes,2);
  assert.equal(JSON.parse(cache)[0].notes,'edited');
 }finally{
  if(prior)Object.defineProperty(globalThis,'localStorage',prior);else delete globalThis.localStorage;
 }
});

const solid=(id,x=0)=>({...defaults,id,kind:'extrusion',name:'箱',width:35,height:22,depth:14,x});
const meshData=()=>{
 const g=new THREE.BoxGeometry(12,12,12);
 const o={id:'native',vertices:[...g.attributes.position.array],triangles:[...g.index.array],normals:[...g.attributes.normal.array],cadCoordinatePrecision:true};
 g.dispose();return o;
};
const feature=o=>({kind:'cadop',id:'feature-'+o.id,name:'部品',remove:[],outputs:[o]});
const link=(id,target)=>({...feature({...meshData(),id}),spec:{id,target,type:'linkedCopy',rotation:[0,0,20],translation:[40,10,0]}});
function displayed(features){
 const results=rebuild(features,{retain:()=>false});
 const meshes=new Map();
 for(const [id,brush] of results){
  const {geometry:g}=brush;
  markRebuildSource(g,brush);
  meshes.set(id,{geometry:g,userData:{renderDetailReady:true,renderSource:captureBodyRenderSource(g,{})}});
 }
 return meshes;
}
function assertIdentical(next,partial){
 const full=rebuild(next);
 assert.deepEqual([...partial.keys()],[...full.keys()]);
 for(const [id,brush] of partial){
  const old=full.get(id).geometry,g=brush.reference||brush.geometry;
  assert.deepEqual(cadPosition(g).array,cadPosition(old).array,id);
  assert.deepEqual(g.index?.array,old.index?.array,id);
  assert.deepEqual(g.attributes.normal?.array,old.attributes.normal?.array,id);
  assert.equal(volume(g),volume(old),id);
  if(brush.retained)assert.deepEqual(brush.walls,old.userData.circularWalls||[]);
 }
}
test('history shares unchanged owned subtrees across reordered features without exposing editor arrays',()=>{
 const data=meshData();data.vertices=Array.from({length:60000},(_,i)=>i%23);data.nested={a:new Float64Array([1,1e-9,2]),b:[{x:4}]};
 const f=[solid('a'),feature(data)],first=captureHistory(f),second=captureHistory(f,first);
 assert.notEqual(first,second);assert.equal(first[0],second[0]);assert.equal(first[1],second[1]);
 const meta=new WeakMap([[first,'hidden'],[second,'visible']]);assert.equal(meta.get(first),'hidden');
 data.vertices[59999]=71;data.nested.a[2]=3;
 const third=captureHistory(f.slice().reverse(),second),a=first[1].outputs[0],b=third[0].outputs[0];
 assert.notEqual(a.vertices,b.vertices);assert.notEqual(a.vertices,data.vertices);assert.notEqual(b.vertices,data.vertices);
 assert.equal(a.triangles,b.triangles);assert.equal(a.nested.b,b.nested.b);
 assert.equal(a.nested.a[2],2);assert.equal(b.nested.a[2],3);
 assert.equal(third[1],first[0]);
 const live=restoreHistory(first,f);
 assert.equal(live[0],f[0]);assert.notEqual(live[1].outputs[0].vertices,a.vertices);
 assert.deepEqual(live,first);live[1].outputs[0].vertices[0]=88;assert.equal(a.vertices[0],0);
 const redo=restoreHistory(third,live);assert.deepEqual(redo,third);
 redo[0].outputs[0].nested.a[0]=5;assert.equal(b.nested.a[0],1);
});
test('history handles deletion, missing properties, new records and sparse arrays',()=>{
 const first=captureHistory([{id:'a',name:'old',info:[,1,2],hidden:null},{id:'b'}]);
 const next=[{id:'a',name:'next',info:[undefined,1,2],flag:undefined},{id:'c',nested:[{i:3}]}];
 const snap=captureHistory(next,first);
 assert.deepEqual(snap,next);assert.notEqual(snap[1],next[1]);
 assert.deepEqual(restoreHistory(first,next),first);
 assert.equal(sameValue([1,-0],[1,0]),false);
 assert.equal(sameValue([,1],[undefined,1]),false);
 assert.equal(sameValue(new Uint8Array(4),new Int8Array(4)),false);
});
test('only one primitive rebuilds out of 100 after a change, including metadata-only renames',()=>{
 const old=Array.from({length:100},(_,i)=>solid('p'+i,45*i)),meshes=displayed(old);
 const next=structuredClone(old);next[23].depth+=5;next[90].name='本体';
 const partial=rebuild(next,preparedBodies(meshes,()=>({})));
 assert.equal([...partial.values()].filter(b=>b.retained).length,99);
 assert.ok(partial.get('p23').geometry);assertIdentical(next,partial);
});
test('legacy Booleans and cut-volume validation always get an independent brush',()=>{
 const old=[solid('a'),solid('b',80)],meshes=displayed(old);
 const hole={...solid('h'),profile:'circle',target:'b',operation:'cut',x:80,diameter:3,depth:-20,z:14};
 const next=[...old,hole],partial=rebuild(next,preparedBodies(meshes,()=>({})));
 assert.equal(partial.get('a').retained,true);assert.ok(partial.get('b').geometry);assertIdentical(next,partial);
 assert.equal(volume(meshes.get('b').geometry),35*22*14);
 const checked=rebuild(old,preparedBodies(meshes,()=>({}),'b'));assert.ok(checked.get('b').geometry);
});
test('native buffers are retained with full CAD precision, with and without supplied normals',()=>{
 for(const derived of [true,false]){
  const o=meshData();if(derived)delete o.normals;
  const src=[feature(o)],meshes=displayed(src),plan=preparedBodies(meshes,()=>({}));
  const p=rebuild(src,plan);assert.ok(p.get(o.id).retained);assertIdentical(src,p);
  for(const edit of [v=>v.vertices[0]+=1e-10,v=>v.triangles.reverse(),v=>v.planarFaces=[1],v=>v.cadCoordinatePrecision=false,
   v=>v.normals=[...(v.normals||meshData().normals)].fill(.7)]){
   const next=structuredClone(src);edit(next[0].outputs[0]);
   const changed=rebuild(next,plan);assert.ok(changed.get(o.id).geometry);assertIdentical(next,changed);
  }
 }
});
test('linked chains use exact previous sources and rebuild on any changed ancestor or placement',()=>{
 const src=[solid('a'),link('b','a'),link('c','b'),solid('d',130)],meshes=displayed(src);
 const run=(next,retained)=>{
  const result=rebuild(next,preparedBodies(meshes,()=>({})));
  assert.deepEqual([...result.keys()].filter(id=>result.get(id).retained),retained);
  assertIdentical(next,result);
 };
 run(src,['a','b','c','d']);
 const moved=structuredClone(src);moved[1].spec.translation[0]=55;run(moved,['a','d']);
 run([{...src[0],depth:12},...src.slice(1)],['d']);
 run([...src.slice(0,3),{...src[3],width:5}],['a','b','c']);
});
test('no early reuse for partial rendering, painting, modified buffers or invalidated appearance',()=>{
 const f=[solid('p')],meshes=displayed(f),m=meshes.get('p');
 for(const ctx of [{style:{color:'red'}},{faceColors:[{id:1}]},{qr:true},{volumes:[{}]}])
  assert.ok(rebuild(f,preparedBodies(meshes,()=>ctx)).get('p').geometry);
 m.userData.renderDetailReady=false;
 assert.ok(rebuild(f,preparedBodies(meshes,()=>({}))).get('p').geometry);
 m.userData.renderDetailReady=true;m.geometry.attributes.position.array[0]++;
 assert.ok(rebuild(f,preparedBodies(meshes,()=>({}))).get('p').geometry);
});
test('unopened commands stay cold during redraw, cancel, and cross-command checks',()=>{
 let count=0;
 const tool=onFirstOpen(()=>{count++;return {open(arg){this.active=true;return arg;},close(){this.active=false;}};});
 assert.equal(tool.active,false);tool.close();assert.equal(tool.current,undefined);assert.equal(count,0);
 assert.equal(tool.open(7),7);assert.equal(tool.active,true);tool.close();assert.equal(tool.active,false);tool.open(8);assert.equal(count,1);
 const cb=firstUse(()=>{count++;return arg=>arg+1;});assert.equal(count,1);assert.equal(cb(9),10);assert.equal(cb(4),5);assert.equal(count,2);
});
test('row reconciliation preserves identities, emits changes once and keeps an empty tree correct',()=>{
 const nodes=[];let writes=0;
 const root={get childNodes(){return nodes;},get firstChild(){return nodes[0]||null;},insertBefore(a,b){writes++;if(nodes.includes(a))nodes.splice(nodes.indexOf(a),1);nodes.splice(b===null?nodes.length:nodes.indexOf(b),0,a);}};
 const node=()=>({get nextSibling(){return nodes[nodes.indexOf(this)+1]||null;},remove(){writes++;nodes.splice(nodes.indexOf(this),1);}});
 const a=node(),b=node(),c=node(),d=node();
 setTreeRows(root,[a,b,c]);assert.equal(writes,3);
 let draws=0;connectTreeRows(root,rows=>{draws++;syncChildren(root,rows);});
 setTreeRows(root,[a,b,c]);assert.equal(draws,1);assert.equal(writes,3);
 setTreeRows(root,[a,d,c]);assert.equal(draws,2);assert.equal(writes,5);
 setTreeRows(root,[c,a,d]);assert.equal(writes,6);assert.equal(nodes[0],c);assert.equal(nodes[1],a);
 forgetTreeRow(root,c);assert.equal(nodes.length,2);assert.equal(nodes[0],a);
 setTreeRows(root,[]);assert.equal(nodes.length,0);
});
