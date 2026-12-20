import assert from 'node:assert/strict';
import {before,test} from 'node:test';
import {readFile} from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {defaults,makeGeometry,volume} from '../src/geometry.js';
import {createPreciseStl} from '../src/stl-export-mesh.js';
import {kernelBodies,runOperation} from '../src/kernel.js';
import {capBoltPreset} from '../src/cap-bolt.js';
import * as THREE from 'three';
import {planarFace,basisFor} from '../src/frames.js';
import {planHoles} from '../src/hole-plan.js';
import {measureFinish} from '../src/command-finish.js';
import {searchManuals} from '../src/manual-catalog.js';
import {openHoleEdit,pickExistingHole} from '../src/hole-edit.js';
import {commitHolePlans} from '../src/hole-transaction.js';
import {parseLengths} from '../src/hole-bolt-check.js';
import {dragOnFace} from '../src/hole-drag.js';
import {compensationBook,holeOrientation,connectCompensation} from '../src/hole-compensation.js';
import {sectionImage} from '../src/hole-section.js';
import {axialSurface} from '../src/hole-clearance.js';

before(async()=>R.setOC(await init({wasmBinary:await readFile(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url))})));
const near=(actual,expected,tolerance=1e-6)=>assert.ok(Math.abs(actual-expected)<tolerance,actual+' != '+expected);
const plate={...defaults,id:'b',kind:'extrusion',width:60,height:40,depth:12,name:'板'};
const area=(r,travel=0)=>r*r*Math.PI+travel*2*r;
function cutVolume(f){
 const body=kernelBodies([plate,f]).get('b');
 try{
  const check=new (R.getOC().BRepCheck_Analyzer)(body.wrapped,true,false);
  try{assert.ok(check.IsValid(),'invalid CAD cut');}finally{check.delete();}
  return 60*40*12-R.measureVolume(body);
 }finally{body.delete();}
}
function checkTool(f,expected){
 const g=makeGeometry(f);
 try{near(volume(g)/expected,1,.0015);}finally{g.dispose();}
 near(cutVolume(f),expected,1e-5);
}

const under={...plate,id:'lower',z:-8,depth:8,name:'相手'};
function scene(){
 const geometry=makeGeometry(plate),other=makeGeometry(under);
 const normal=new THREE.Vector3(0,0,1),point=new THREE.Vector3(0,0,12);
 const meshes=new Map([['b',new THREE.Mesh(geometry)],['lower',new THREE.Mesh(other)]]);
 const hit=new THREE.Raycaster(new THREE.Vector3(0,0,24),normal.clone().negate()).intersectObject(meshes.get('b'))[0];
 const face=planarFace(geometry,hit.faceIndex),placement={point,face,bodyId:'b'};
 return {face,placement,meshes,geometry,dispose(){geometry.dispose();other.dispose();}};
}

const options={diameter:4,depth:6,seat:{},shaft:0,rim:0,through:false};
const run=(history,spec)=>runOperation(history,spec);
const checkClosed=async f=>{
 const solid=kernelBodies([plate,f]).get('b');
 try{
  const data=await createPreciseStl([{id:'b',brep:solid.serialize()}],run);
  const count=data.getUint32(80,true),edges=new Map();
  for(let i=0;i<count;i++){
   const points=[0,1,2].map(j=>[0,1,2].map(k=>data.getFloat32(84+50*i+12+12*j+4*k,true)).join(','));
   for(const [j,p] of points.entries()){
    const edge=[p,points[(j+1)%3]].sort().join('|');
    edges.set(edge,1+(edges.get(edge)||0));
   }
  }
  assert.ok([...edges.values()].every(n=>n===2),'all STL edges are paired');
 }finally{solid.delete();}
};

test('set remaining floor and chamfer both ends of the real bore',async()=>{
 const {placement,meshes,dispose}=scene();
 try{
  const plan=o=>planHoles([placement],{...options,...o},meshes)[0];
  const blind=plan({floor:2.4,chamfer:{entry:.6}});
  near(blind.feature.depth,-9.6);near(blind.report.bottom,2.4);
  const chamfer=(c,r=2,t=0)=>Math.PI*(r*c*c+c**3/3)+t*c*c;
  checkTool(blind.feature,area(2)*9.6+chamfer(.6));
  const through=plan({through:true,chamfer:{entry:.4,exit:.8}}).feature;
  near(through.holeChamfer.at,12);near(cutVolume(through),area(2)*12+chamfer(.4)+chamfer(.8),1e-5);
  await checkClosed(through);
  const slot=plan({through:true,modifiers:{holeSlot:{angle:36,travel:8}},chamfer:{entry:.5,exit:.4}}).feature;
  near(cutVolume(slot),area(2,8)*12+chamfer(.5,2,8)+chamfer(.4,2,8),1e-4);
  await checkClosed(slot);
  const cb=plan({through:true,diameter:3.4,seat:capBoltPreset('M3'),chamfer:{entry:.2,exit:.3}}).feature;
  near(cutVolume(cb),area(3.25)*3.3+area(1.7)*8.7+chamfer(.2,3.25)+chamfer(.3,1.7),1e-5);
  assert.throws(()=>plan({floor:12}),/底厚/);
  assert.throws(()=>plan({floor:1,chamfer:{exit:.5}}),/貫通/);
  assert.throws(()=>plan({floor:11.5,chamfer:{entry:.5}}),/面取り幅/);
 }finally{dispose();}
});

test('hex pocket is cut from the rear, the insert from the front, through holes stay aligned',async()=>{
 const {placement,meshes,dispose}=scene();
 try{
  const make=partner=>planHoles([placement],{...options,seat:capBoltPreset('M3'),partner,preview:true},meshes);
  for(const partner of [{kind:'nut',nut:{angle:15}},{kind:'insert',insert:{outer:4.6,length:5,fit:.3,extra:.5}},{kind:'pass'}]){
   const plans=make(partner),history=await commitHolePlans([plate,under],plans,null,run);
   assert.equal(history.length,4);
   const f=history.at(-1),m=plans[0].mate;
   const bodies=kernelBodies(history);
   try{
    const removed=60*40*8-R.measureVolume(bodies.get('lower'));
    if(partner.kind==='nut'){
     near(f.z,-8);near(f.holeNut.across,5.9);near(f.holeNut.depth,2.4);
     near(removed,Math.sqrt(3)/2*5.9**2*2.4+area(1.7)*5.6,1e-4);
     assert.ok(m.suggested>m.grip+7.99);
    }else if(partner.kind==='insert'){
     near(f.z,0);near(f.depth,-5.5);near(removed,area(2.15)*5.5,1e-5);
    }else near(removed,area(1.7)*8,1e-5);
   }finally{bodies.forEach(b=>b.delete());}
  }
  assert.throws(()=>make({kind:'nut',nut:{height:9}}),/壁/);
  assert.throws(()=>make({kind:'insert',insert:{outer:4.6,length:8,fit:.3,extra:.4}}),/裏面/);
 }finally{dispose();}
});
test('stock lengths honor engagement, depth and available inventory, detect obstructed tool access',()=>{
 const {placement,meshes,dispose}=scene(),block=makeGeometry({...plate,id:'block',z:16,x:2,width:3,height:4,depth:4});
 try{
  const make=()=>planHoles([placement],{...options,seat:capBoltPreset('M3'),partner:{kind:'thread',depth:4},
   preview:true,chooseLength:true,stock:'8 10 12 14',tool:{type:'key',diameter:3,length:30}},meshes)[0];
  const clear=make();
  near(clear.fit.length,12);
  assert.deepEqual(clear.choices.candidates,[12,10]);
  assert.ok(!clear.tool.blocked);
  meshes.set('block',new THREE.Mesh(block));
  const busy=make();assert.equal(busy.tool.blocked,'block');near(busy.tool.at,4.3);
  assert.match(busy.fit.warnings.join(''),/工具/);
  assert.throws(()=>parseLengths('6, -10, 12'));
  assert.deepEqual(parseLengths('６ １０、８, 6'),[6,8,10]);
 }finally{dispose();block.dispose();}
});
test('edit a batch after saving, cut smaller holes, undo by retaining original, preserve later holes',async()=>{
 const {placement,meshes,dispose}=scene();
 try{
  const points=[-10,10].map(x=>({...placement,point:new THREE.Vector3(x,0,12)}));
  const first=await commitHolePlans([plate],planHoles(points,{...options,diameter:6},meshes),null,run);
  const original=JSON.parse(JSON.stringify(await commitHolePlans(first,planHoles([placement],{...options,diameter:2},meshes),null,run)));
  const ray=new THREE.Ray(new THREE.Vector3(-10,0,30),new THREE.Vector3(0,0,-1));
  const picked=pickExistingHole(original,ray,.05);assert.equal(picked.id,original[1].id);
  const edit=openHoleEdit(original,picked.id,true);
  try{
   assert.equal(edit.count,2);assert.equal(edit.points.length,2);
   const plans=planHoles(edit.points,{...options,diameter:3,floor:2},edit.meshes);
   const updated=await commitHolePlans(original,plans,edit,run);
   assert.equal(original[1].diameter,6);assert.equal(updated[1].diameter,3);
   assert.deepEqual(updated.map(f=>f.id),original.map(f=>f.id));near(updated[2].depth,-10);
   const bodies=kernelBodies(updated);
   try{near(60*40*12-R.measureVolume(bodies.get('b')),area(1.5)*20+area(1)*6,1e-4);}
   finally{bodies.forEach(b=>b.delete());}
   await assert.rejects(commitHolePlans(original,plans,edit,run,()=>false),/中止/);
  }finally{edit.dispose();}
 }finally{dispose();}
});

test('minimum floor follows the low side of a tilted back and the end of a long slot',()=>{
 const {placement,meshes,geometry,dispose}=scene();
 try{
  const pos=geometry.attributes.position;
  const slope=new THREE.Vector3(.12,.08,0);
  for(let i=0;i<pos.count;i++){
   if(Math.abs(pos.getZ(i))<1e-6)pos.setZ(i,2+pos.getX(i)*slope.x+pos.getY(i)*slope.y);
  }
  geometry.computeBoundingSphere();geometry.computeBoundingBox();
  const plan=(o={})=>planHoles([placement],{...options,floor:2,...o},meshes)[0];
  const round=plan();
  near(-round.feature.depth,8-2*slope.length(),2e-6);
  const body=sectionImage(round,meshes);
  assert.match(body,/残り底厚 約 2 mm/);assert.doesNotMatch(body,/NaN|Infinity/);
  const angle=23*Math.PI/180,{u,v}=basisFor(placement.face);
  const end=u.multiplyScalar(Math.cos(angle)).addScaledVector(v,Math.sin(angle));
  const slot=plan({modifiers:{holeSlot:{travel:12,angle:23}}});
  near(-slot.feature.depth,8-2*slope.length()-6*Math.abs(slope.dot(end)),2e-6);
  assert.throws(()=>plan({through:true,chamfer:{exit:.3}}),/平らな面/);
 }finally{dispose();}
});

test('a small rib between radial tool probes is detected, the outside is clear',()=>{
 const {placement,meshes,dispose}=scene(),rib=new THREE.BoxGeometry(.08,.08,1);
 try{
  rib.translate(1.08,.23,17);
  const along=radius=>axialSurface(rib,placement.point,placement.face,{radius,outward:true});
  near(along(1.5),4.5);assert.equal(along(.9),Infinity);
  meshes.set('rib',new THREE.Mesh(rib));
  const plan=length=>planHoles([placement],{...options,seat:capBoltPreset('M3'),preview:true,
   tool:{type:'driver',diameter:3,length}},meshes)[0];
  const found=plan(6);
  assert.equal(found.tool.blocked,'rib');near(found.tool.at,4.8);
  assert.equal(plan(4.7).tool.blocked,undefined);
 }finally{rib.dispose();dispose();}
});

test('dragging on a vertical face respects grid, offset and face boundaries',()=>{
 const face={plane:'YZ',offset:7,outer:[[-20,-20],[20,-20],[20,20],[-20,20]],holes:[]};
 const ray=new THREE.Ray(new THREE.Vector3(20,8,-13),new THREE.Vector3(-1,0,0));
 assert.deepEqual(dragOnFace(ray,face,10).toArray(),[7,10,-10]);
 assert.deepEqual(dragOnFace(ray,face,0,[1,2]).toArray(),[7,10,-14]);
 assert.equal(dragOnFace(ray,face,10,[11,0]),null);
 face.holes.push([[8,8],[12,8],[12,12],[8,12]]);
 assert.equal(dragOnFace(ray,face,10),null);
 assert.equal(dragOnFace(new THREE.Ray(new THREE.Vector3(7,0,0),new THREE.Vector3(0,1,0)),face),null);
});

test('print compensation separates materials, nozzle diameters and axes, and preserves each saved bore',()=>{
 const db=new Map();
 const storage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)};
 let book=compensationBook(storage);
 const petg={material:'PETG',nozzleDiameter:.6},pla={...petg,material:'PLA'};
 const fine={...petg,nozzleDiameter:.4},zero={enabled:false,shaft:0,rim:0};
 const saved={enabled:true,shaft:.24,rim:.1};
 book.save(petg,'vertical',saved);book.save(pla,'vertical',{...saved,shaft:.11});
 book.save(fine,'horizontal',{...saved,shaft:.17});
 book=compensationBook(storage);
 near(book.read(petg,'vertical').shaft,.24);near(book.read(pla,'vertical').shaft,.11);
 near(book.read(fine,'horizontal').shaft,.17);
 assert.deepEqual(book.read(fine,'vertical'),zero);assert.deepEqual(book.read(petg,'horizontal'),zero);
 assert.equal(book.save(pla,'vertical',{...saved,shaft:NaN}),false);
 assert.equal(holeOrientation({plane:'YZ'},'X'),'vertical');
 assert.equal(holeOrientation({plane:'XY'},'-X'),'horizontal');
 const r=Math.SQRT1_2;
 assert.equal(holeOrientation({frame:{u:[1,0,0],v:[0,r,r],n:[0,-r,r]}},'Z'),'inclined');
 const controls={},el=id=>controls[id]??={};
 const controller=connectCompensation(el,()=>petg);
 const one={face:{plane:'XY'},source:{id:'a',holeAllowance:{shaft:.1,seat:.2}}};
 const two={face:{plane:'YZ'},source:{id:'b',holeAllowance:{shaft:.25,seat:0}}};
 controller.useSaved('Z');controller.follow(one);
 near(el('allow-shaft').value,.1);near(controller.forPoint(two,'Z',saved).shaft,.25);
 controller.changed(saved);
 near(controller.forPoint(one,'Z',saved).shaft,.24);near(controller.forPoint(two,'Z',saved).shaft,.25);
 controller.follow(two);near(el('allow-shaft').value,.25);
 controller.reset();
});

test('old through holes without a batch reopen as through bores and locked targets are left alone',()=>{
 const {placement,meshes,dispose}=scene();
 try{
  const old=planHoles([placement],{...options,through:true},meshes)[0].feature;
  delete old.holeThrough;
  assert.equal(old.throughAll,undefined);
  const history=[plate,old];
  assert.throws(()=>openHoleEdit(history,old.id,false,()=>true),/ロック/);
  const edit=openHoleEdit(history,old.id);
  try{assert.equal(edit.points[0].legacyThrough,true);}finally{edit.dispose();}
 }finally{dispose();}
});

test('hole search, floor, chamfer and finish dimensions match the active controls',()=>{
 for(const term of ['底厚指定','穴の再編集','工具干渉','縦穴補正','出口の面取り','六角ナット埋め込み'])
  assert.equal(searchManuals(term)[0],'hole');
 const rows=Object.fromEntries(measureFinish('hole-panel',{diameter:4,depth:77,'by-floor':true,floor:2,
  'chamfer-mode':'entry','entry-c':.4}).map(row=>[row.label,row.value]));
 near(rows['残す底厚'],2);near(rows['入口の面取り C'],.4);assert.ok(!('穴の深さ' in rows));
});

test('plain through bores only propose lengths reaching the rear and never report a blind bottom',()=>{
 const {placement,meshes,dispose}=scene();
 try{
  meshes.delete('lower');
  const make=(o={})=>planHoles([placement],{...options,diameter:3.4,through:true,preview:true,
   size:'M3',chooseLength:true,stock:'6, 8, 10, 12, 14, 20',...o},meshes)[0];
  const auto=make();
  assert.deepEqual(auto.choices.candidates,[12,14]);near(auto.fit.length,12);
  assert.deepEqual(auto.fit.warnings,[]);
  assert.match(make({length:10}).fit.warnings.join(''),/裏面まで届きません/);
  assert.match(make({length:14}).fit.warnings.join(''),/裏面から 2 mm/);
  assert.doesNotMatch(make({length:14}).fit.warnings.join(''),/底/);
  assert.match(make({through:false,length:14}).fit.warnings.join(''),/穴の底/);
  assert.deepEqual(make({stock:'6,8,10'}).choices.candidates,[]);
  assert.deepEqual(make({seat:capBoltPreset('M3')}).choices.candidates,[10]);
 }finally{dispose();}
});
