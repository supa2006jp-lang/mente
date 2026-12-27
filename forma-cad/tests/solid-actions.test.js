import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3,Ray} from 'three';
import {editableThread,changedThreadSpec} from '../src/thread-edit.js';
import {defaults,makeGeometry,rebuild} from '../src/geometry.js';
import {commandAvailability} from '../src/command-selection.js';
import {countersinkPreset} from '../src/countersink.js';
import {capBoltPreset} from '../src/cap-bolt.js';
import {solidHoles,holeAtPoint,pickSolidOpening,solidHistory,solidCommands,matchSolidCommands} from '../src/solid-actions.js';

const bore=(id,target='p',x=0)=>({...defaults,kind:'extrusion',operation:'cut',profile:'circle',
 id,x,y:0,z:10,depth:-10.01,holeThrough:true,target,hole:true,diameter:4});
const screw={...bore('s'),...countersinkPreset('M3')};
const cap={...bore('c','p',12),...capBoltPreset('M4')};
const history=[screw,cap,bore('different','q'),{...bore('old'),suppressed:true}];
const setup=overrides=>solidCommands({ids:['p'],history,count:1,buttons:[],bodyName:id=>id,
 holes:solidHoles(history,['p']),lookup:id=>({id,getAttribute:()=>null}),...overrides});
const ray=(x,z=21,dz=-1)=>new Ray(new Vector3(x,0,z),new Vector3(0,0,dz));

test('The body scopes the hole list, suppresses unrelated cuts and keeps editable IDs',()=>{
 const choices=solidHoles([...history,{...bore('sketch'),hole:false}],['p']);
 assert.deepEqual(choices.map(h=>h.id),['s','c']);
 assert.match(choices[0].label,/皿ねじ穴 M3/);
 assert.match(choices[1].label,/キャップボルト穴 M4/);
 assert.equal(holeAtPoint(choices,'p',[3.1,0,10]).id,'s');
 assert.equal(holeAtPoint(choices,'p',[14.25,0,4]).id,'c');
 assert.equal(holeAtPoint(choices,'p',[6.5,0,10]),null);
 assert.equal(holeAtPoint(choices,'q',[1.7,0,5]),null);
 assert.equal(holeAtPoint(choices,'p',[1.7,0,-2]),null);
});

test('Through hole centres pick the right operation from either end, subject to occlusion',()=>{
 const choices=solidHoles(history,['p']);
 assert.deepEqual(pickSolidOpening(choices,ray(12),.02),{bodyId:'p',id:'c'});
 assert.equal(pickSolidOpening(choices,ray(0,-6,1),.02).id,'s');
 assert.equal(pickSolidOpening(choices,ray(12),.02,8),null);
 assert.equal(pickSolidOpening(choices,ray(7),.02),null);
 assert.equal(pickSolidOpening([],ray(0),.02),null);
});
test('Rotated slots and a custom plane use the feature basis',()=>{
 const k=Math.SQRT1_2;
 const slot={...bore('slot'),holeSlot:{angle:90,travel:12},plane:'CUSTOM',
  frame:{u:[0,1,0],v:[-k,0,k],n:[k,0,k]}};
 const choices=solidHoles([slot],['p']);
 assert.equal(holeAtPoint(choices,'p',[-10.9*k,0,10+4.9*k]).id,'slot');
 assert.equal(holeAtPoint(choices,'p',[0,6,10]),null);
 const r=new Ray(new Vector3(9*k,0,10+21*k),new Vector3(-k,0,-k));
 assert.equal(pickSolidOpening(choices,r,.02).id,'slot');
});

test('The partner thread and bore route to the owner once, retaining lock information',()=>{
 const link=role=>({role,owner:'s',group:'g'});
 const related=[{...screw,holeBatch:link('main'),holeMate:{body:'other',kind:'thread'}},
  {...bore('bore','other',5),holeBatch:link('bore')},{kind:'cadop',id:'thread',holeBatch:link('thread')}];
 const [choice]=solidHoles(related,['other']);
 assert.equal(choice.id,'s');assert.equal(choice.mouths[0].target,'other');
 assert.equal(pickSolidOpening([choice],ray(5),.03).id,'s');
 assert.equal(solidHoles(related,['p','other']).length,1);
 assert.equal(solidHoles(related,['other'],id=>id==='p'?'ロック':'')[0].reason,'ロック');
 assert.equal(solidHoles(related.slice(1),['other']).length,0);
});

test('Menu conditions preserve real controls, hide unavailable commands and avoid duplicate entries',()=>{
 const control=(id,hidden=false)=>({id,dataset:{},style:{},textContent:id,closest:()=>hidden,title:''});
 const button={...control(''),dataset:{selectionAction:'hole'},textContent:'穴あけ'};
 const one=setup({buttons:[button,control('thread-selected-surface',true)],plane:true,pull:true});
 const ids=one.map(i=>i.id);
 assert.equal(one.find(i=>i.id==='hole').button,button);
 for(const id of ['cut-tool','join-tool','body-quick-cut','offsetHinge-tool','thread-selected-surface'])assert.ok(!ids.includes(id),id);
 for(const id of ['hole','body-quick-move','direct-pull','split-tool','offset-plane-tool','export'])assert.ok(ids.includes(id),id);
 assert.equal(new Set(ids).size,ids.length);
 const many=setup({count:2,ids:['p','q'],lookup:id=>id==='direct-fillet'?{disabled:true}:{getAttribute:()=>null}});
 assert.ok(many.some(i=>i.id==='join-tool'));
 assert.ok(!many.some(i=>['rename','direct-fillet','split-tool'].includes(i.id)));
});
test('Face and body menus filter the actual command IDs before search and favourites',()=>{
 const buttons=['extrude','shell','hole','mirror-selected-face','color-selected-faces','align',
  'thread-selected-surface','pattern-selected-cylinder','move-contact-selected-face','select-whole-body',
  'selection-library-save-selected','thread-mate-selected','select-interior-edges'].map(id=>({
   id,dataset:{},style:{},textContent:id,closest:()=>null,title:''
  }));
 const own=ctx=>setup({...ctx,count:2,buttons,plane:true,pull:true}).map(a=>a.id);
 const face=['extrude','hole','shell','align','mirror-selected-face','color-selected-faces',
  'thread-selected-surface','pattern-selected-cylinder','offset-plane-tool','direct-pull','move-contact-selected-face'];
 const body=['body-quick-move','split-tool','direct-mirror','model-resize-tool','body-selection-color',
  'cut-tool','shell-tool','hide','delete','print-layout-tool','selection-library-save-selected',
  'thread-mate-selected','export','drawing-tool'];
 for(const [kind,faceCount] of [['plane',1],['surface',1],['multi',2],['surface',2]]){
  const faces=own({kind,faceCount});
  for(const id of face)assert.ok(faces.includes(id),kind+' '+id);
  for(const id of body)assert.ok(!faces.includes(id),kind+' '+id);
  assert.ok(faces.includes('dimension-measure-open')&&faces.includes('fit-selection')&&faces.includes('select-interior-edges')&&faces.includes('hole-s'));
 }
 for(const kind of ['body','multi']){
  const ids=own({kind,faceCount:0});
  for(const id of face)assert.ok(!ids.includes(id),kind+' '+id);
  for(const id of body)assert.ok(ids.includes(id),kind+' '+id);
 }
 const edges=own({kind:'edge',edges:[{}]});
 assert.ok(edges.includes('direct-mirror')&&edges.includes('select-whole-body'));
});

test('The selected solid has to be one half of a matching XY lid, in either selection order',()=>{
 const base={...defaults,id:'base',kind:'extrusion',depth:20,angle:15};
 const lid={...base,z:20,depth:9,id:'lid'};
 const loose={...base,x:95,id:'loose'};
 const wrong={...lid,width:base.width-1,id:'wrong'};
 const round={...lid,profile:'circle',diameter:40,id:'round'};
 const rod={...round,z:0,depth:20,id:'rod'};
 const history=[loose,base,wrong,lid,round,rod];
 const meshes=new Map(history.map(feature=>[feature.id,{geometry:makeGeometry(feature)}]));
 const options=(ids,available=[...meshes.keys()])=>setup({ids,available,count:available.length,history,meshes,holes:[]});
 const pair=(...args)=>options(...args).find(i=>i.id==='snap-lid-tool')?.pair;
 try{
  for(const ids of [['base'],['lid'],['base','lid'],['lid','base']])assert.deepEqual(pair(ids),['base','lid']);
  assert.deepEqual(pair(['round']),['rod','round']);
  assert.equal(pair(['loose']),undefined);
  assert.equal(pair(['base','round']),undefined);
  assert.equal(pair(['wrong']),undefined);
  assert.equal(pair(['base'],['base','loose']),undefined);
  assert.equal(pair(['base'],['base','wrong']),undefined);
  assert.ok(!options(['base','loose']).some(i=>['offsetHinge-tool','dovetail-tool'].includes(i.id)));
  assert.ok(options(['base','lid']).some(i=>i.id==='offsetHinge-tool'));
  const onBox=options(['base']).map(i=>i.id),onRod=options(['rod']).map(i=>i.id);
  assert.ok(onBox.includes('slide-lid-tool')&&!onRod.includes('slide-lid-tool'));
  for(const id of ['cylinder-hinge-tool','ball-joint-tool'])assert.ok(!onBox.includes(id)&&onRod.includes(id),id);
 }finally{for(const mesh of meshes.values())mesh.geometry.dispose();}
});

test('A new snap lid needs two available solids, unlike a slide lid or a split boss',()=>{
 const single=setup({});
 for(const id of ['snap-lid-tool','offsetHinge-tool','dovetail-tool','join-tool','body-quick-cut','assembly-tool','assembly-audit-tool','motionSetup-tool','body-quick-fillet'])
  assert.ok(!single.some(item=>item.id===id),id);
 assert.deepEqual(matchSolidCommands(single,'被せ蓋'),[]);
 for(const id of ['slide-lid-tool','boss-joint-tool'])assert.ok(single.some(item=>item.id===id),id);
 for(const ids of [['p'],['p','q'],['q','p']]){
  const result=setup({count:2,ids});
  assert.equal(result.filter(item=>item.id==='snap-lid-tool').length,1);
 }
 assert.ok(!setup({count:3,ids:['p','q','r']}).some(item=>item.id==='snap-lid-tool'));
 assert.equal(commandAvailability('snapLid',{bodies:1}).enabled,false);
 assert.equal(commandAvailability('snapLid',{bodies:2,selectableBodies:1}).enabled,false);
 assert.equal(commandAvailability('snapLid',{bodies:2,selectableBodies:2}).enabled,true);
 assert.equal(commandAvailability('slideLid',{bodies:1}).enabled,true);
 const shared=[{kind:'cadop',id:'radius',spec:{type:'fillet',edges:[{bodyId:'p'},{bodyId:'q'}]}}];
 assert.ok(setup({history:shared}).some(i=>i.id==='body-quick-fillet'));
 assert.ok(!setup({history:shared,ids:['else']}).some(i=>i.id==='body-quick-fillet'));
});

test('An unavailable partner cannot leave a disabled hole or a duplicate selection shortcut',()=>{
 const blocked=[{...screw,holeMate:{kind:'bore',body:'locked'}}];
 const holes=solidHoles(blocked,['p'],id=>id==='locked'?'ロック':'');
 const controls=['join','align'].map(selectionAction=>({dataset:{selectionAction},textContent:selectionAction,closest:()=>false}));
 const items=setup({history:blocked,holes,buttons:controls});
 assert.ok(!items.some(i=>i.holeId||['join','align'].includes(i.id)));
 assert.deepEqual(matchSolidCommands(items,'M3'),[]);
});

test('Search accepts kana and full-width size designations and history is limited to the selected body',()=>{
 const items=setup({});
 assert.equal(matchSolidCommands(items,'ネジ Ｍ３')[0].holeId,'s');
 assert.equal(matchSolidCommands(items,'ぼると m4')[0].holeId,'c');
 assert.equal(matchSolidCommands(items,'コピー').some(i=>i.id==='body-quick-copy'),true);
 const features=[...history,{kind:'extrusion',id:'p',operation:'new'},
  {kind:'cadop',id:'lid',spec:{type:'snapLid',target:'q'},outputs:[{id:'p'}]},
  {kind:'cadop',id:'other',spec:{type:'fillet',target:'q'}}];
 assert.deepEqual(solidHistory(features,['p']).map(i=>i.editId),['lid','p']);
});

test('A standalone thread keeps the source face, changes pitch and retains custom offsets',()=>{
 const spec={type:'thread',id:'t',target:'p',profile:'metric60',threadVersion:2,pitch:1.5,
  designation:'M10 × 1.5',surfacePoint:[5,0,5],threadFaceOffsets:[-.1,-.2,-.1,0],threadCylinderOffset:-.1};
 const thread={kind:'cadop',id:'t',spec,outputs:[{id:'p',threadSource:{spec:{...spec,threadInternal:true}}}]};
 const [item]=setup({history:[thread],holes:[]}).filter(i=>i.thread);
 assert.match(item.label,/めねじを変更/);
 assert.equal(item.thread.surface.radius,5);
 const changed=changedThreadSpec(item.thread,{pitch:1.25,designation:'M10 × 1.25',target:'q',surfacePoint:[0,0,0]});
 assert.equal(changed.target,'p');assert.equal(changed.pitch,1.25);
 assert.deepEqual(changed.threadFaceOffsets,spec.threadFaceOffsets);assert.deepEqual(changed.surfacePoint,spec.surfacePoint);
 const ordinary=editableThread({...thread,spec:{...spec,threadFaceOffsets:[-.1,-.1,-.1,0]}});
 assert.equal(changedThreadSpec(ordinary,{pitch:1.25}).threadFaceOffsets,undefined);
 assert.equal(editableThread({...thread,holeBatch:{role:'thread'}}),null);
 assert.equal(editableThread({...thread,suppressed:true}),null);
});

async function initKernel(){
 const {readFile}=await import('node:fs/promises');
 const {setOC}=await import('replicad');
 const {default:init}=await import('../node_modules/replicad-opencascadejs/dist/replicad_single.js');
 const {runOperation}=await import('../src/kernel.js');
 setOC(await init({wasmBinary:await readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
 return runOperation;
}

test('Native XY splits retain both snap lid candidates and shape-specific commands',async()=>{
 const runOperation=await initKernel();
 for(const profile of ['rect','circle']){
  const stock={...defaults,id:'body',kind:'extrusion',name:'本体',profile,depth:40,diameter:50,x:12,y:-7};
  const spec={type:'split',id:'lid',target:'body',plane:'XY',offset:28};
  const history=[stock,{kind:'cadop',id:'lid',name:'分離',spec,...runOperation([stock],spec)}];
  const meshes=rebuild(history),available=[...meshes.keys()];
  try{
   const options=setup({ids:['lid'],history,meshes,available,count:2,holes:[]});
   assert.deepEqual(options.find(i=>i.id==='snap-lid-tool')?.pair,['body','lid']);
   for(const id of ['ball-joint-tool','cylinder-hinge-tool','slide-lid-tool']){
    assert.equal(options.some(item=>item.id===id),id==='slide-lid-tool'?profile==='rect':profile==='circle',id+' '+profile);
   }
  }finally{for(const {geometry} of meshes.values())geometry.dispose();}
 }
});

test('Replaying a thread never stores the feature itself in its input history',async()=>{
 const runOperation=await initKernel();
 const stock={...defaults,id:'rod',kind:'extrusion',name:'円柱',profile:'circle',diameter:10,depth:8};
 const spec={type:'thread',id:'t',target:'rod',profile:'metric60',threadVersion:2,pitch:1.5,
  designation:'M10 × 1.5',surfacePoint:[5,0,5],fullLength:false,length:4,offset:0};
 const original=[stock,{kind:'cadop',name:'おねじ',id:'t',spec,...runOperation([stock],spec)}];
 const edit=editableThread(original[1]);
 assert.equal(edit.surface.internal,false);
 const next=[stock,{...original[1],spec:changedThreadSpec(edit,{length:5})}];
 const result=runOperation(next,{type:'replay',before:original,start:1});
 const saved=JSON.parse(JSON.stringify(result.features));
 assert.equal(saved[1].outputs[0].threadSource.features.length,1);
 assert.equal(saved[1].outputs[0].threadSource.spec.length,5);
 assert.equal(saved[1].id,'t');
});
