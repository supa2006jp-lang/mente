import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {bodyIndex,indexedBodyName} from '../src/body-names.js';
import {createBodyDetailIndex} from '../src/body-details.js';
import {bodyEdges} from '../src/body-edges.js';
import {solidReferencePoints} from '../src/reference-points.js';
import {cadPosition,retainCadCoordinates} from '../src/cad-coordinates.js';
import {restoreOutline} from '../src/viewport-details.js';
import {createBodyBatches} from '../src/body-batches.js';
import {createProjectPreviewCache} from '../src/project-preview.js';
import {projectDisplayPlan} from '../src/project-display-data.js';

const box=()=>new THREE.BoxGeometry(7,9,13);
const block=(x,width=7)=>{
 const g=new THREE.BoxGeometry(width,9,13).translate(x,2,4);
 const mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial());
 mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(g),new THREE.LineBasicMaterial()));
 return mesh;
};
function reflect(g){
 g.scale(-1,1,1);
 const v=g.index.array;
 for(let i=0;i<v.length;i+=3)[v[i+1],v[i+2]]=[v[i+2],v[i+1]];
 return g;
}
function store(index,g){
 const outline=bodyEdges(g);
 const refs=solidReferencePoints(g,outline);
 index.remember(g,outline,refs);
 return {outline,refs};
}
function check(g,result){
 assert.ok(result);
 const expected=bodyEdges(g),refs=solidReferencePoints(g,expected),actual=restoreOutline(result);
 assert.deepEqual([...actual.attributes.position.array],[...expected.attributes.position.array]);
 assert.deepEqual([...cadPosition(actual).array],[...cadPosition(expected).array]);
 assert.equal(refs.length,result.refs.length);
 for(const ref of refs){
  const match=result.refs.find(r=>r.kind===ref.kind&&r.name===ref.name&&r.point.every((x,i)=>Math.abs(x-ref.point[i])<1e-7));
  assert.ok(match,'missing '+ref.name+' '+ref.point);
  assert.ok(match.normal.every((x,i)=>Math.abs(x-ref.normal[i])<1e-7));
 }
 assert.equal(actual.userData.circularEdges.size,expected.userData.circularEdges.size);
 assert.equal(actual.userData.arcEdges.size,expected.userData.arcEdges.size);
}
test('body index respects custom names, assembly labels, feature order, history replacement and QR text',()=>{
 const extrusion={kind:'extrusion',id:'case',name:'六角形',operation:'new'};
 const lid={kind:'cadop',id:'a',spec:{type:'snapLid',target:'case'},outputs:[{id:'case'},{id:'lid'}]};
 const list=[extrusion,lid],name=(items,id,number=1,qr)=>indexedBodyName(items,id,number,qr,x=>'QR '+x);
 assert.equal(bodyIndex(list),bodyIndex(list));
 assert.equal(bodyIndex(list).original.get('case'),extrusion);
 assert.equal(name([extrusion],'case'),'六角形（1）');
 assert.equal(name(list,'case'),'被せ蓋 本体（1）');
 assert.equal(name(list,'lid',2),'被せ蓋 蓋（2）');
 assert.equal(name(list,'case',2,'abc'),'QR abc');
 const hole={...extrusion,profile:'circle',operation:'cut',target:'case'};
 const index=bodyIndex([...list,hole,{kind:'sketch',profile:'circle'},{kind:'cadop',spec:{type:'fillet'}}]);
 assert.deepEqual(index.circular.get('case'),[hole]);assert.equal(index.hasFillets,true);
 assert.equal(bodyIndex(list).hasFillets,false);
 const copy=[...list,{kind:'cadop',spec:{type:'printLayout',copy:true},analysis:{placements:[{outputId:'lid'}]},outputs:[{id:'lid'}]}];
 assert.equal(name(copy,'lid',8),'印刷用コピー（8）');
 const renamed=[extrusion,{...lid,bodyNames:{lid:'上ぶた'}}];
 assert.equal(name(renamed,'lid'),'上ぶた');
 assert.equal(name(list,'lid',2),'被せ蓋 蓋（2）');
});
test('only current exact solids need native display verification',()=>{
 const hasNativeDisplay=features=>projectDisplayPlan(features).hasNative;
 const cad={kind:'cadop',remove:[],outputs:[{id:'a',brep:'shape',triangles:[]}]},mesh={kind:'cadop',remove:[],outputs:[{id:'b',triangles:[]}]};
 assert.deepEqual(projectDisplayPlan([{...mesh,outputs:Array.from({length:30},(_,id)=>({id,triangles:[]}))}]),{progressive:true,hasNative:false});
 assert.equal(hasNativeDisplay([mesh]),false);
 assert.equal(hasNativeDisplay([cad,mesh]),true);
 assert.equal(hasNativeDisplay([cad,{...mesh,remove:['a']}]),false);
 assert.equal(hasNativeDisplay([cad,{...mesh,outputs:[{id:'a',triangles:[]}]}]),false);
 assert.equal(hasNativeDisplay([{kind:'extrusion',cadResult:cad}]),true);
});
test('translated, rotated and mirrored bodies keep exact endpoints and selectable centers',()=>{
 const index=createBodyDetailIndex(),g=box();
 assert.equal(index.find(g),undefined);
 const first=store(index,g);
 for(const other of [box().translate(10,21,4),box().rotateZ(Math.PI/2),reflect(box()).translate(6,3,4)]){
  const result=index.find(other);
  check(other,result);
  result.refs[0].point.fill(0);
  assert.notDeepEqual(first.refs[0].point,[0,0,0]);
 }
 assert.equal(index.reused,3);assert.equal(index.mirrored,1);
 const later=createBodyDetailIndex();later.include(g);
 check(box(),later.find(box()));
 g.attributes.position.needsUpdate=true;
 assert.equal(later.find(box()),undefined);
});
test('CAD face IDs may change but their topology, orientation, normals and coordinates must match',()=>{
 const shape=(offset,base=0)=>{
  const g=box().translate(offset,0,0);
  const p=Float64Array.from(g.attributes.position.array,(x,i)=>i%3===0?x+1e-9:x);
  retainCadCoordinates(g,p);
  g.userData.faceGroups=Array.from({length:6},(_,i)=>({start:i*6,count:6,faceId:i+base}));
  g.userData.planarFaces=g.userData.faceGroups.map(r=>r.faceId);
  return g;
 };
 const index=createBodyDetailIndex(),source=shape(0);
 index.find(source);store(index,source);
 const good=shape(23,100);
 check(good,index.find(good));
 const change=fn=>{const g=shape(23,100);fn(g);assert.equal(index.find(g),undefined);};
 change(g=>cadPosition(g).setX(21,20.125));
 change(g=>g.attributes.position.setY(10,21));
 change(g=>g.index.setX(14,0));
 change(g=>g.attributes.normal.setXYZ(7,0,1,0));
 change(g=>g.userData.faceGroups[1].faceId=100);
 change(g=>g.userData.planarFaces.pop());
 assert.equal(index.find(good,true),undefined);
});
test('circles and mirrored rims never share mutable analytic feature maps',()=>{
 const cylinder=()=>new THREE.CylinderGeometry(4,4,8,48);
 const g=cylinder(),other=reflect(cylinder()).translate(0,20,0),index=createBodyDetailIndex();
 index.find(g);const a=store(index,g);
 const b=index.find(other);check(other,b);
 assert.ok(b.circles.size>0);
 assert.notEqual(a.outline.userData.circularEdges,b.circles);
 b.circles.clear();assert.ok(a.outline.userData.circularEdges.size);
});
test('a commit with unrelated edits retains both instance buffers and merged lines, disposes replaced groups',()=>{
 const parent=new THREE.Group(),items=[block(0),block(10),block(20,4),block(30,4)];
 parent.add(...items);
 const batches=createBodyBatches(parent,{schedule:fn=>{fn();return ()=>{};}});
 function inspect(){
  return batches.render(()=>parent.children.filter(c=>c.isInstancedMesh||c.isLineSegments));
 }
 batches.prepare(items);
 const original=inspect();
 assert.equal(original.length,4);
 const extra=block(70,10);parent.add(extra);
 batches.prepare([...items,extra]);
 assert.equal(batches.preserved,2);assert.deepEqual(inspect(),original);
 let disposed=0;original[2].addEventListener('dispose',()=>disposed++);
 parent.remove(items[3]);batches.retain(new Set([...items.slice(0,3),extra]));
 assert.equal(disposed,1);assert.equal(batches.preserved,1);
 assert.deepEqual(inspect(),original.slice(0,2));
 const replacement=block(33,4);parent.add(replacement);
 batches.prepare([...items.slice(0,3),extra,replacement]);
 assert.equal(batches.groups,2);assert.equal(batches.preserved,1);
 const changed=inspect();
 assert.equal(changed[0],original[0]);assert.equal(changed[1],original[1]);
 assert.notEqual(changed[2],original[2]);
 items[1].children[0].geometry.attributes.position.needsUpdate=true;
 batches.prepare([...items.slice(0,3),replacement,extra]);
 assert.equal(batches.preserved,1);
 batches.reset();assert.equal(inspect().length,0);
});
test('stale scheduled work cannot replace the latest grouping',()=>{
 const parent=new THREE.Group(),a=[block(2),block(4)],b=[block(6,4),block(8,4)],tasks=[];
 const groups=createBodyBatches(parent,{schedule:fn=>{tasks.push(fn);return ()=>{};}});
 parent.add(...a,...b);
 groups.prepare(a);groups.prepare(b);
 tasks[1]();tasks[0]();
 groups.render(()=>{assert.equal(a[0].layers.mask,1);assert.equal(b[0].layers.mask,0);});
 groups.reset();
});
test('save reuses one thumbnail until a material, view or surface changes, including pending requests',async()=>{
 const mesh=block(2),camera=new THREE.OrthographicCamera(),renderer={},cache=createProjectPreviewCache(async()=>({stamp:++calls}));
 let calls=0;
 const shot=()=>cache.get({renderer,camera,meshes:[mesh].values(),sketches:[]});
 const [a,b]=await Promise.all([shot(),shot()]);
 assert.equal(a,b);assert.equal(calls,1);
 camera.position.x+=1e-12;camera.quaternion.z+=Number.EPSILON;
 assert.equal(await shot(),a,'tiny orbit-control drift must not regenerate the same image');
 mesh.visible=false;mesh.material.color.set('purple');mesh.name='part 2';
 assert.equal(await shot(),b,'saved preview ignores transient highlights and hiding');
 const change=async fn=>{const last=calls;fn();await shot();assert.equal(calls,last+1);await shot();assert.equal(calls,last+1);};
 await change(()=>mesh.userData.bodyAppearance={color:0xee1133,customColor:true});
 await change(()=>mesh.position.x++);
 await change(()=>mesh.geometry.attributes.position.needsUpdate=true);
 await change(()=>mesh.children[0].geometry.attributes.position.needsUpdate=true);
 await change(()=>camera.rotateX(.25));
 await change(()=>camera.zoom++);
 await change(()=>cache.clear());
 const sketch=new THREE.Line(box(),new THREE.LineBasicMaterial());
 const sketchShot=()=>cache.get({renderer,camera,meshes:[],sketches:[sketch]});
 const previous=await sketchShot();assert.equal(previous,await sketchShot());
 sketch.geometry.attributes.position.needsUpdate=true;assert.notEqual(previous,await sketchShot());
});
test('a failed preview is retried and never poisons future saves',async()=>{
 const camera=new THREE.OrthographicCamera(),mesh=block(0);
 let n=0;
 const cache=createProjectPreviewCache(async()=>{if(++n===1)throw Error('context lost');return n===2?null:{ok:true};});
 const shot=()=>cache.get({renderer:{},camera,meshes:[mesh]});
 await assert.rejects(shot(),/context lost/);assert.equal(await shot(),null);
 assert.deepEqual(await shot(),{ok:true});assert.deepEqual(await shot(),{ok:true});assert.equal(n,3);
});
