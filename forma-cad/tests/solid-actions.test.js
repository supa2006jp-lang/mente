import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3,Ray} from 'three';
import {editableThread,changedThreadSpec} from '../src/thread-edit.js';
import {defaults} from '../src/geometry.js';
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

test('Replaying a thread never stores the feature itself in its input history',async()=>{
 const {readFile}=await import('node:fs/promises');
 const {setOC}=await import('replicad');
 const {default:init}=await import('../node_modules/replicad-opencascadejs/dist/replicad_single.js');
 const {runOperation}=await import('../src/kernel.js');
 setOC(await init({wasmBinary:await readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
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
