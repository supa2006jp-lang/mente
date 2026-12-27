import test from 'node:test';
import assert from 'node:assert/strict';
import {Mesh,CylinderGeometry,MeshBasicMaterial} from 'three';
import {commandPreferences} from '../src/solid-suggestions.js';
import {searchSwitch} from '../src/solid-actions.js';
import {createSolidContinuation} from '../src/solid-navigation.js';
import {menuScales,menuLayout,menuSections,updateLayout,movableCommand} from '../src/solid-menu-layout.js';
import {otherPlacement} from '../src/solid-menu-flyout.js';
import {nextStep,boreWall} from '../src/solid-next-step.js';

const storage=()=>{
 const store=new Map();
 return {getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
};
const ctx={kind:'body',ids:['a'],count:1,history:[],faceCount:0};
const plane={...ctx,faceCount:1,kind:'plane'};
const actions=['body-quick-move','split-tool','drawing-tool','body-quick-copy','form-tool'].map(id=>({id,label:id}));
const ids=items=>items.map(x=>x.id);

test('layout is local per selection, invalid storage is harmless, and scale is independent',()=>{
 const s=storage(),layout=menuLayout(s);
 assert.equal(layout.scale,75);
 for(const scale of menuScales){layout.scale=scale;assert.equal(menuLayout(s).scale,scale);}
 layout.scale=3;assert.equal(layout.scale,100);
 layout.write(ctx,{main:['drawing-tool','drawing-tool'],other:['split-tool','not an id',12]});
 const loaded=menuLayout(s);
 assert.deepEqual(loaded.read(ctx),{main:['drawing-tool'],other:['split-tool'],order:[]});
 for(const kind of ['plane','surface','multi','edge','point']){
  assert.deepEqual(loaded.read({...ctx,kind}).other,[]);
 }
 loaded.read(ctx).other.length=0;assert.equal(loaded.read(ctx).other.length,1);
 loaded.write(ctx,null);assert.equal(menuLayout(s).read(ctx).other.length,0);
 assert.equal(menuLayout(s).scale,100);
 const fail=()=>{throw Error('unavailable');};
 const safe=menuLayout({getItem:fail,setItem:fail});safe.scale=85;
 safe.write(plane,{order:['hole','extrude']});assert.deepEqual(safe.read(plane).order,['hole','extrude']);
 assert.equal(menuLayout({getItem:()=>'{'}).scale,75);
});

test('manual moves override recent use without reviving unavailable commands or storing feature IDs',()=>{
 const prefs=commandPreferences(storage());
 let draft=null;
 const list=(items=actions)=>menuSections(items,ctx,prefs,draft);
 const move=(id,zone,i)=>{draft=updateLayout(draft,list(),id,zone,i);};
 move('split-tool','main',0);
 assert.equal(list().main[0].id,'split-tool');
 move('body-quick-move','other',0);
 for(let i=0;i<12;i++)prefs.used(actions[0]);
 assert.equal(list().other[0].id,'body-quick-move');
 move('drawing-tool','main',1);
 assert.deepEqual(ids(list().main),['split-tool','drawing-tool','body-quick-copy']);
 const partial=list(actions.slice(1));
 draft=updateLayout(draft,partial,'drawing-tool','main',0);
 assert.ok(!ids(partial.other).includes('body-quick-move'));
 assert.equal(list().other[0].id,'body-quick-move');
 assert.equal(list().main[0].id,'drawing-tool');
 assert.deepEqual(ids(list().main.concat(list().other)).sort(),ids(actions).sort());
 for(const item of [{editId:'b'},{holeId:'a'},{thread:{}},{reason:'不可'}])assert.equal(movableCommand(item),false);
});

test('a search requires the same visible body and matching geometry before offering a switch',()=>{
 const body={bodyId:'a',kind:'body'},face={bodyId:'a',kind:'face',key:'a:plane:1'};
 const choices=new Map([['body',body],['face',face]]);
 const lookup=()=>({getAttribute:()=>null});
 const find=(c,q)=>searchSwitch(c,q,[],choices,lookup);
 assert.equal(find(plane,'分離').kind,'body');
 assert.equal(find(ctx,'押し出し').kind,'face');
 assert.equal(find(plane,'被せ蓋'),undefined);
 assert.equal(find(ctx,'ねじ'),undefined);
 assert.equal(searchSwitch(plane,'穴あけ',[{id:'hole',label:'穴あけ'}],choices,lookup),undefined);
 assert.equal(find({...ctx,ids:['b']},'押し出し'),undefined);
 assert.equal(searchSwitch(plane,'分離',[],choices,()=>({disabled:true})),undefined);
 choices.set('face',{...face,key:'a:cylinder:4'});
 assert.equal(find(ctx,'押し出し'),undefined);
 assert.equal(find(ctx,'ねじ').kind,'face');
});

test('side panel stays within canvas on either side and falls back to inline on a narrow canvas',()=>{
 const canvas={left:220,right:1130,top:160,bottom:829};
 for(const scale of [.65,.75,.85,1]){
  const left=otherPlacement({left:800,right:1120,top:584},canvas,scale);
  const right=otherPlacement({left:230,right:560,top:170},canvas,scale);
  assert.equal(left.side,'left');assert.ok(left.left>=canvas.left&&left.left+left.width<800);
  assert.equal(right.side,'right');assert.ok(right.left>560&&right.left+right.width<canvas.right);
  assert.ok(left.top>=canvas.top&&left.top+left.height<canvas.bottom);
 }
 assert.equal(otherPlacement({left:300,right:610,top:200},{...canvas,right:700},.75),null);
});

test('only a newly committed feature on this solid suggests the next operation',()=>{
 const extrusion={id:'a',kind:'extrusion'};
 let doc=[extrusion];
 const c=createSolidContinuation({history:()=>doc});
 c.committed([],false);assert.equal(c.latest(doc),null);
 c.committed([],true);
 assert.deepEqual(nextStep(c.latest(doc),ctx,[]).ids,['direct-fillet','direct-chamfer']);
 assert.equal(nextStep(c.latest(doc),{...ctx,ids:['b']},[]),undefined);
 const prior=doc;
 doc=[{...extrusion,depth:12}];c.committed(prior,true);
 assert.equal(c.latest(doc),null);assert.equal(c.latest(prior),null);
});

test('the thread shortcut resolves a real wall in a single standard bore, never a slot, pair or a batch',()=>{
 const bore={id:'b',target:'a',hole:true,plane:'XY',x:0,y:0,z:5,diameter:8,depth:-10,holeBatch:{role:'main',group:'g'}};
 const holes=[{id:'b',mouths:[bore]}],current={...ctx,history:[bore]};
 assert.equal(nextStep(bore,current,holes).bore,bore);
 for(const field of ['holeSlot','countersink','counterbore','holeMate']){
  assert.equal(nextStep({...bore,[field]:{}},current,holes),undefined);
 }
 assert.equal(nextStep(bore,{...ctx,history:[bore,{...bore,id:'c'}]},holes),undefined);
 const geometry=new CylinderGeometry(4,4,10,64,1,true).rotateX(Math.PI/2).scale(-1,1,1);
 const mesh=new Mesh(geometry,new MeshBasicMaterial());
 mesh.userData.bodyId='a';
 assert.ok(boreWall(mesh,bore));
 assert.equal(boreWall(mesh,{...bore,diameter:6}),undefined);
 mesh.visible=false;assert.equal(boreWall(mesh,bore),undefined);
 geometry.dispose();mesh.material.dispose();
});
