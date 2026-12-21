import {before,test} from 'node:test';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {Vector3,BoxGeometry,Euler,Quaternion,Box3} from 'three';
import {setOC} from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {runOperation as run} from '../src/kernel.js';
import {defaults,rebuild,volume} from '../src/geometry.js';
import {pickOptions,dockRight,createSolidContinuation} from '../src/solid-navigation.js';
import {partnerCandidates,checkedPartners} from '../src/solid-partners.js';
import {printBedPlacement} from '../src/opposite-face-placement.js';
import {fitTarget,fitSize,fitChange} from '../src/solid-fit.js';
import {edgeFoot,centerDistance} from '../src/solid-dimension-lines.js';
import {alignedUV,alignChange,samePlaneHoles,transferChange,transferReady} from '../src/solid-hole-tools.js';
import {holeLayouts,prepareLayout,inferLayout} from '../src/solid-layout-edit.js';
import {patternPoints} from '../src/solid-hole-pattern.js';
import {savedHoleOptions} from '../src/solid-quick-edit.js';
import {capBoltPreset} from '../src/cap-bolt.js';
import {countersinkPreset} from '../src/countersink.js';

before(async()=>setOC(await init({wasmBinary:await readFile(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url))})));
const plate={...defaults,kind:'extrusion',id:'b',width:66,height:50,depth:10};
const hole=(id,x,y=0,diameter=4)=>({...defaults,kind:'extrusion',id,target:'b',operation:'cut',hole:true,profile:'circle',x,y,z:10,depth:-6,diameter});
const close=(v,w,epsilon=1e-6)=>assert.ok(Math.abs(v-w)<epsilon,v+' != '+w);
const ctx=history=>({history,ids:['b'],available:['b'],size:1});
const replay=c=>run(c.features,{type:'replay',before:c.before,start:c.start}).features;
const add=(history,f)=>[...history,{...f,cadResult:run(history,{type:'extrusion',target:f.target,feature:f})}];
const dispose=meshes=>{for(const m of meshes.values())m.geometry.dispose();};
function size(history){
 const meshes=rebuild(history);
 try{return volume(meshes.get('b').geometry);}finally{dispose(meshes);}
}

test('switch targets from the same picked part, prioritizing the actual corner',()=>{
 const choices=pickOptions(['vertex','midpoint','face','body','edge','vertex'].map((kind,i)=>({kind,bodyId:i?'b':'x',i})),'b');
 assert.deepEqual([...choices.keys()],['body','face','edge','point']);assert.equal(choices.get('point').i,5);
 assert.equal(dockRight(85,900,310),true);assert.equal(dockRight(350,900,310),false);
 assert.equal(dockRight(250,520,310),false);
});
test('continuation never highlights a deleted, undone or foreign body and respects the off switch',t=>{
 const before=globalThis.requestAnimationFrame;
 globalThis.requestAnimationFrame=()=>0;
 try{
  let doc=[],ready=false;const seen=[];
  const c=createSolidContinuation({history:()=>doc,restore:ids=>seen.push(ids),ready:()=>ready,available:id=>id!=='gone'});
  // Reusing a Web Storage profile must not let a previous test's unchecked
  // "加工後も選択" change the starting state of this selection-menu test.
  const previous=c.enabled;
  t.after(()=>{c.enabled=previous;});
  c.enabled=true;
  const save=record=>{const old=doc;doc=[...doc,{}];c.committed(old,record);c.update();};
  c.remember(['b','gone']);save(true);assert.equal(seen.length,0);ready=true;c.update();assert.deepEqual(seen,[['b']]);
  c.remember(['b']);save(false);c.resume(['b']);doc=[];c.update();c.enabled=false;c.remember(['b']);save(true);
  assert.equal(seen.length,1);
 }finally{globalThis.requestAnimationFrame=before;}
});
test('contact candidate pass removes false bounds overlap, rejects a touch for cutting and ignores locked bodies',()=>{
 const disc={...plate,profile:'circle',diameter:20};
 const history=[disc,{...disc,x:19,y:19,id:'gap'},{...disc,x:20,id:'touch'},
  {...disc,x:-18,id:'cut'},{...disc,y:-17,id:'locked'},{...disc,x:100,id:'far'}];
 const meshes=rebuild(history);
 try{
  const context={...ctx(history),available:[...meshes.keys()],meshes};
  const ids=partnerCandidates(context,'join-tool',id=>id==='locked');
  assert.deepEqual(ids,['gap','touch','cut']);
  const report=run(history,{type:'assemblyAudit',targets:['b',...ids],against:['b'],gapLimit:0});
  assert.deepEqual([...checkedPartners(ids,'b','join-tool',report)].sort(),['cut','touch']);
  assert.deepEqual([...checkedPartners(ids,'b','body-quick-cut',report)],['cut']);
 }finally{dispose(meshes);}
});
test('print bed flips the actual outward normal and handles inclined support planes without burying geometry',()=>{
 for(const angle of [0,.73]){
  const rotation=new Quaternion().setFromEuler(new Euler(angle,.24,0));
  const g=new BoxGeometry(20,25,10).applyQuaternion(rotation).translate(3,-6,-15);
  const n=new Vector3(0,0,1).applyQuaternion(rotation);
  const cap=new Vector3(3,-6,-15).addScaledVector(n,5);
  const f={frame:{n:n.toArray()},offset:n.dot(cap)};
  assert.equal(printBedPlacement(g,{...f,offset:f.offset-1}),null);
  const spec=printBedPlacement(g,f);
  assert.ok(spec);
  const r=new Euler(...spec.rotation.map(a=>a*Math.PI/180),'ZYX'),p=new Vector3(...spec.pivot);
  close(n.applyEuler(r).z,-1);
  g.translate(-p.x,-p.y,-p.z).applyQuaternion(new Quaternion().setFromEuler(r)).translate(p.x,p.y,p.z+spec.z);
  close(new Box3().setFromBufferAttribute(g.attributes.position).min.z,0,.00001);
  g.dispose();
 }
});
test('joint-specific contact filtering accepts cylinder tangencies only for a hinge, planar seats for all, and no edge-only box contacts',()=>{
 const a={...plate,width:20,height:20},flat={...a,id:'flat',x:20},edge={...a,id:'edge',x:20,y:20};
 const cylinder={...a,id:'round',profile:'circle',diameter:20,x:-20};
 const overlap={...a,id:'overlap',x:18};
 const bodies=[a,flat,edge,cylinder,overlap],targets=bodies.map(f=>f.id);
 for(const [cmd,partnerKind,expected] of [['offsetHinge-tool','hinge',['flat','round']],['dovetail-tool','dovetail',['flat']],['join-tool','join',['flat','overlap']]]){
  const report=run(bodies,{type:'assemblyAudit',targets,against:['b'],gapLimit:0,partnerKind});
  assert.deepEqual([...checkedPartners(targets.slice(1),'b',cmd,report)].sort(),expected);
 }
});
test('loose means a bigger bore and a smaller shaft. Steps are diametral, not radial',()=>{
 for(const step of [.05,.1,.2])for(const internal of [true,false])for(const loose of [true,false]){
  const s=fitSize(10,internal,loose,step);close(s.after,10+(internal===loose?step:-step));close(s.distance,(loose?-step:step)/2);
 }
 const stock={...plate,profile:'circle',diameter:10};
 const shaft={...ctx([stock]),surface:{point:[0,5,5],bodyId:'b',radius:5,internal:false},kind:'surface',normal:[0,1,0]};
 const change=fitChange(shaft,fitTarget(shaft),true,.2);
 const next=replay(change);close(next[0].diameter,9.8);assert.ok(size(next)<size(shaft.history));
 const h=hole('first',0);const c=ctx(add([plate],h));
 const bore=c.history.at(-1),larger=replay(fitChange(c,fitTarget(c,bore),true,.05));
 close(larger[1].diameter,4.05);assert.ok(size(larger)<size(c.history));
 assert.equal(fitTarget(c,{...bore,holeMate:{body:'other'}}),undefined);
 assert.throws(()=>fitSize(.1,true,false,.05));
});
test('cylindrical pull fallback works on a real existing wall',()=>{
 const h=hole('first',0);
 const c={...ctx(add([plate],h)),kind:'surface',surface:{point:[0,2,8],bodyId:'b',radius:2,internal:true},normal:[0,-1,0]};
 const target=fitTarget(c);
 assert.equal(target.face.bodyId,'b');
 for(const loose of [true,false]){
  const next=replay(fitChange(c,target,loose,.1));const delta=size(next)-size(c.history);
  assert.equal(delta<0,loose);close(Math.abs(delta),Math.PI*6*Math.abs(4-(loose?2.05:1.95)**2),.6);
 }
});
test('transfer replaces the seat instead of overlaying two cuts, maintains IDs and handles a thicker second part',()=>{
 const source={...hole('a',-14),...capBoltPreset('M3'),depth:-10.01,holeThrough:true};
 const target={...hole('d',80),...countersinkPreset('M4'),target:'stock',z:17,name:'残す名前'};
 const other={...plate,id:'stock',depth:17,x:80};
 const history=add(add([plate,other],source),target);
 const input=history.at(-1);
 const settings={sourceId:source.id,options:savedHoleOptions(source)};
 const result=replay(transferChange(history,settings,input));
 const q=result.at(-1);
 assert.equal(result.length,history.length);assert.equal(q.id,'d');assert.equal(q.target,'stock');assert.equal(q.name,target.name);
 assert.equal(q.counterbore,true);assert.ok(!q.countersink);assert.equal(q.capBolt,true);close(q.depth,-17.01);
 close(q.x,80);close(q.z,17);assert.equal(input.countersink,true);
 assert.equal(transferReady(history,{...input,dimensionLinks:{diameter:'d'}}),false);
 assert.throws(()=>transferChange(history,settings,history[2]),/別の穴/);
});
test('horizontal, vertical and both distribution modes use true local centres, not projected coordinates',()=>{
 const rows=[{id:'a',uv:[-9,10]},{id:'b',uv:[0,-10]},{id:'c',uv:[15,5]}];
 assert.deepEqual(alignedUV(rows,'a','vertical').get('c'),[-9,5]);
 assert.deepEqual(alignedUV(rows,'a','horizontal').get('b'),[0,10]);
 assert.deepEqual(alignedUV(rows,'a','evenU').get('b'),[3,-10]);
 assert.deepEqual(alignedUV(rows,'a','evenV').get('c'),[15,0]);
 assert.throws(()=>alignedUV(rows.slice(0,2),'a','evenU'),/3個/);
 assert.deepEqual(centerDistance([4,5],[1,1],10),[7,9]);assert.throws(()=>centerDistance([1,1],[1,1],10));
 assert.deepEqual(edgeFoot({n:[-1,0],offset:-25},[2,4]),[25,4]);
});
test('alignment preserves nonparticipants and fails closed on collision',()=>{
 const c=ctx([plate,hole('a',-15),hole('c',5,8),hole('d',5),{...hole('bottom',9),z:0,depth:3}]);
 const ref=c.history[1],rows=samePlaneHoles(c,ref,{movable:true});
 assert.deepEqual(rows.map(q=>q.id),['a','c','d']);
 assert.throws(()=>alignChange(c,ref,rows.slice(0,2),'horizontal'),/重な/);
 const move=alignChange(c,ref,rows.filter(q=>q.id!=='d'),'vertical');
 assert.deepEqual(move.changed,['c']);assert.equal(move.features[3],c.history[3]);close(move.features[2].x,-15);
});
function makeLayout(mode,params,recorded=true){
 const base=hole('a',-12,-8),pts=patternPoints([base.x,base.y],mode,params);
 const copies=pts.map(({uv},i)=>({...hole('m'+i,...uv),holeBatch:{group:'matrix',owner:'m'+i,role:'main'},
  ...(recorded?{solidLayout:{sourceId:'a',mode,params,index:i}}:{})}));
 return ctx([plate,base,...copies]);
}
test('reopen old, fully verifiable batches but never guess a partial or unrelated group',()=>{
 for(const [mode,params] of [['matrix',{cols:3,rows:2,du:12,dv:16}],['line',{count:3,angle:15,pitch:12}],
  ['circle',{units:5,cu:0,cv:0}],['corners',{cu:0,cv:0}]]){
  const c=makeLayout(mode,params,false);
  const layouts=holeLayouts(c,c.history.at(-1));assert.equal(layouts.length,1);assert.equal(layouts[0].mode,mode);
  assert.equal(layouts[0].inferred,true);
 }
 assert.equal(inferLayout([0,0],[[7,0],[12,10],[15,8]]),undefined);
 const c=makeLayout('matrix',{cols:3,rows:2,du:12,dv:16});c.history.splice(3,1);
 assert.deepEqual(holeLayouts(c,c.history[1]),[]);
});
test('edit any copied hole, preserve separately sized members, maintain row identity and downstream stock',()=>{
 const c=makeLayout('matrix',{cols:3,rows:2,du:12,dv:16});
 c.history[4].diameter=5;c.history.push(hole('later',26,0));
 const [layout]=holeLayouts(c,c.history[3]);
 const edit=prepareLayout(c,layout);
 try{
  const plan=edit.plan('matrix',{...edit.params,cols:4,du:9});
  assert.equal(plan.error,'');const change=plan.build();
  assert.equal(change.features[5].id,'m2');assert.equal(change.features[5].diameter,5);
  assert.equal(change.features.at(-1).id,'later');assert.equal(change.features.length,c.history.length+2);
  const next=replay(change);
  assert.ok(size(next)<size(c.history));
  assert.equal(holeLayouts(ctx(next),next[1]).length,1);
  assert.ok(edit.plan('matrix',{...edit.params,du:2}).error);
 }finally{edit.dispose();}
});
test('native four-corner batches retain their own anchor, IDs and group across subsequent layout edits',()=>{
 const c=makeLayout('corners',{cu:0,cv:0},false);
 const anchor=c.history[1];
 anchor.holeBatch={group:'matrix',owner:anchor.id,role:'main'};
 const [layout]=holeLayouts(c,anchor);assert.equal(layout.mode,'corners');
 const session=prepareLayout(c,layout);
 try{
  const next=replay(session.plan('corners',{cu:1,cv:2}).build());
  assert.deepEqual(next.slice(1).map(g=>[g.x,g.y]),[[-12,-8],[14,-8],[-12,12],[14,12]]);
  assert.deepEqual(next.map(g=>g.id),c.history.map(g=>g.id));
  assert.ok(next.slice(1).every(f=>f.holeBatch.group==='matrix'));
  assert.equal(holeLayouts(ctx(next),next[1])[0].mode,'corners');
  assert.equal(holeLayouts(ctx(next),next[3])[0].params.cu,1);
 }finally{session.dispose();}
});
test('symmetry and circle edits preserve the source; deleted members require acknowledgement',()=>{
 const c=makeLayout('circle',{units:5,cu:0,cv:0});
 const [layout]=holeLayouts(c,c.history[1]);const edit=prepareLayout(c,layout);
 try{
  for(const mode of ['mirrorU','mirrorV','corners']){
   const change=edit.plan(mode,{cu:0,cv:0}).build();
   assert.ok(change.confirm);assert.equal(change.features[1],c.history[1]);assert.equal(change.features[2].solidLayout.mode,mode);
  }
 }finally{edit.dispose();}
});
