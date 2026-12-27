import test from 'node:test';
import assert from 'node:assert/strict';
import {worldPoint} from '../src/frames.js';
import {holeReferences,snapHolePosition} from '../src/hole-position-snap.js';
import {menuView,briefActions} from '../src/solid-brief.js';
import {commandPreferences,recommend,selectionPriority,mainCommands} from '../src/solid-suggestions.js';

const project=([x,y])=>({x:320+10*x,y:260-10*y});
const plate=(holes=[])=>({plane:'XY',outer:[[-30,-20],[30,-20],[30,20],[-30,20]],holes,offset:10});
const ring=([x,y],r=2,n=32)=>Array.from({length:n},(_,i)=>{
 const a=i*Math.PI*2/n;
 return [x+Math.cos(a)*r,y+Math.sin(a)*r];
});
const bore=(id,x,y)=>({id,x,y,z:10,depth:-6,diameter:4,hole:true,target:'b',plane:'XY'});
const refs=(face=plate(),history=[],more={})=>holeReferences({face,history,bodyId:'b',...more});
const at=(r,uv,grid=uv,extra={})=>snapHolePosition(r,uv,grid,project,{shape:{diameter:3},...extra});
const a=[-14,-7],b=[8,11];
const pair=()=>refs(plate([ring(a),ring(b)]),[bore('a',...a),bore('b',...b)]);

test('face centre ignores cutouts, rejects missing material and respects zoom in CSS pixels',()=>{
 const r=pair();
 assert.deepEqual(at(r,[.5,.3]).uv,[0,0]);
 assert.equal(at(r,[.5,.3]).kind,'face-center');
 assert.equal(at(r,[1,1]),null);
 assert.equal(at(refs(plate([ring([0,0])])),[.1,.1]),null);
 const u=refs({...plate(),outer:[[-6,-6],[6,-6],[6,6],[3,6],[3,-3],[-3,-3],[-3,6],[-6,6]]});
 assert.equal(at(u,u.center),null);
 assert.equal(snapHolePosition(r,[0,0],[0,0],([x])=>({x,y:0})),null);
 assert.equal(snapHolePosition(r,[.5,.3],[0,0],([x,y])=>({x:x*30,y:y*30})),null);
});

test('edge extension uses the nearest real midpoint, preserves inset and honours the entry footprint',()=>{
 const face=plate();face.outer.splice(1,0,[-7,-20],[11,-20]);
 const r=refs(face);
 assert.equal(r.edges.length,4);
 const p=at(r,[.47,-12],[0,-10]);
 assert.equal(p.kind,'edge-mid');assert.deepEqual(p.uv,[0,-10]);assert.deepEqual(p.from,[[0,-20]]);
 assert.deepEqual(at(r,[.47,-12]).uv,[0,-12]);
 assert.deepEqual(at(r,[.47,10]).from,[[0,20]]);
 assert.equal(at(r,[.4,19.2]),null);
 const seat={diameter:3,counterbore:true,counterboreDiameter:10};
 assert.equal(at(r,[.1,16],[0,16],{shape:seat}),null);
 assert.equal(at(r,[.1,16],[0,16],{shape:{diameter:3,holeSlot:{travel:10,angle:90}}}),null);
 const circle=refs({...plate(),outer:ring([0,0],19,24)});
 assert.equal(circle.edges.length,0);
 assert.equal(at(circle,[.2,.1]).kind,'face-center');
});

test('diagonal edges, a tilted view and locked axes use local plane coordinates',()=>{
 const face={...plate(),plane:'YZ',outer:[[0,-20],[20,0],[0,20],[-20,0]]};
 const r=refs(face),oblique=([u,v])=>({x:6*u+v,y:2*u+7*v});
 const target=snapHolePosition(r,[6.3,-6],[6.3,-6],oblique,{shape:{diameter:3}});
 assert.deepEqual(target.from,[[10,-10]]);assert.deepEqual(target.uv,[6.15,-6.15]);
 assert.deepEqual(worldPoint(face,target.uv).toArray(),[10,-6.15,-6.15]);
 const fixed=-6.123456789012;
 const locked=at(r,[6.3,fixed],[10,fixed],{axis:0});
 assert.equal(locked.uv[1],fixed);
 assert.ok(Math.abs(locked.uv[0]+fixed)<1e-7);
});

test('two real bores give one pair, exact off-grid midpoint, line and crossing',()=>{
 const r=pair();
 assert.equal(r.holes.length,2);
 const p=at(r,[-2.6,1.55],[0,0]);
 assert.equal(p.kind,'holes-mid');assert.deepEqual(p.uv,[-3,2]);assert.deepEqual(p.from,[a,b]);
 const line=at(r,[-13.6,8.2],[-10,10]);
 assert.equal(line.kind,'hole-line');assert.deepEqual(line.uv,[-14,10]);
 const crossing=at(r,[8.4,-7.4],[10,-10]);
 assert.equal(crossing.kind,'hole-cross');assert.deepEqual(crossing.uv,[8,-7]);
 assert.deepEqual(at(r,[8.4,-7.4],[10,-7.4],{axis:0}).uv,[8,-7.4]);
 assert.equal(at(r,[-2.6,1.55],[0,1.55],{axis:0}),null);
 assert.equal(at(r,[8.1,10.8],[10,10]),null);
});

test('round imported openings work without history and a polygonal slot is not a circle',()=>{
 const face=plate([ring(a),ring(b),ring([19,7]).map(([x,y])=>[x,2*y])]);
 const r=refs(face);
 assert.equal(r.holes.length,2);
 assert.deepEqual(at(r,[-3.2,1.9]).uv,[-3,2]);
 const p=refs(plate([ring([-10,0]),ring([10,0])]));
 assert.equal(at(p,[.1,.1]).kind,'holes-mid');
});

test('editing ignores the moving hole, other bodies, other planes and suppressed operations',()=>{
 const f=bore('moving',12,-9),history=[bore('a',...a),f,bore('b',...b),
  {...bore('not-mine',3,3),target:'other'},{...bore('below',2,3),z:1},
  {...bore('hidden',5,7),suppressed:true},{...bore('reverse',5,7),depth:4},
  bore('outside',40,60)];
 const face=plate([ring(a)]);
 const base=refs(face,history,{source:f});
 assert.deepEqual(base.holes.map(h=>h.uv),[a,b]);
 assert.equal(base,refs(face,history,{source:f}));
 assert.equal(at(base,[8.3,10.9]),null);
 assert.deepEqual(at(base,[-3,2]).uv,[-3,2]);
 assert.equal(refs(face,history).holes.length,1);
 const moved=[...history,{kind:'cadop',spec:{type:'move',target:'b',x:5,y:-2,angle:90},outputs:[{id:'b'}]},
  bore('after',1,13)];
 const edit=refs(face,moved,{source:f});
 assert.equal(edit.holes.length,3);
 const end=edit.holes.find(h=>h.feature?.id==='after');
 assert.ok(Math.abs(end.uv[0]-15)<1e-6&&Math.abs(end.uv[1]-4)<1e-6);
 const now=refs(plate([ring([12,-16])]),moved);
 assert.equal(now.holes[0].feature.id,'a');
});

test('many openings retain exact slot and screw-head clearance checks at a midpoint',()=>{
 const extra=[[-26,16],[-22,16],[-17,16],[-11,16],[27,4]];
 const r=refs(plate([a,b,[3,2],...extra].map(uv=>ring(uv))));
 assert.equal(at(r,[-3,2]).kind,'holes-mid');
 const seat={diameter:2,counterbore:true,counterboreDiameter:9};
 assert.equal(at(r,[-3,2],[-3,2],{shape:seat}),null);
 const slot={diameter:2,holeSlot:{travel:8,angle:0}};
 assert.equal(at(r,[-3,2],[-3,2],{shape:slot}),null);
 assert.equal(at(r,[3,2]),null);
});

test('pending holes are local, de-duplicated and kept out of the face reference cache',()=>{
 const face=plate(),history=[],one=uv=>({point:worldPoint(face,uv),face,bodyId:'b'});
 const others=[one(a),one(b),one(a),{...one([17,17]),bodyId:'other'},one([6,5])];
 const r=refs(face,history,{others});
 assert.equal(r.holes.length,3);assert.deepEqual(at(r,[-3,2]).uv,[-3,2]);
 assert.equal(at(r,[6.1,5.1]),null);
 assert.equal(refs(face,history).holes.length,0);
});

function storage(){
 const data=new Map();
 return {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
}
test('The default list keeps everyday tools, pinned commands, frequent commands and a picked dovetail visible',()=>{
 const s=storage(),prefs=commandPreferences(s),tools=['extrude','hole','body-quick-move','drawing-tool',
  'export','direct-enclose','print-preflight-tool','delete'].map(id=>({id}));
 const edge={id:'dovetail-tool',entryEdge:{}};
 tools.push(edge);
 const ids=()=>[...mainCommands(tools,commandPreferences(s))].map(a=>a.id);
 assert.deepEqual(ids(),['extrude','hole','body-quick-move','dovetail-tool']);
 prefs.used(tools[3]);assert.ok(!ids().includes('drawing-tool'));
 prefs.used(tools[3]);assert.ok(ids().includes('drawing-tool'));
 prefs.toggle(tools[4]);assert.ok(ids().includes('export'));
 prefs.used(tools[7]);prefs.used(tools[7]);assert.ok(!ids().includes('delete'));
 assert.deepEqual([...mainCommands(tools.slice(0,2),prefs)],tools.slice(0,2));
 prefs.clearRecent();assert.ok(!ids().includes('drawing-tool')&&ids().includes('export'));
 prefs.toggle(tools[4]);assert.ok(!ids().includes('export'));
});

test('list view opens by default and all three menu views work with or without storage',()=>{
 const s=storage();s.setItem('forma.solid.menu-view.v1','simple');
 const view=menuView(s);assert.equal(view.mode,'all');assert.equal(view.simple,false);
 for(const mode of ['simple','standard','all']){
  view.mode=mode;assert.equal(menuView(s).mode,mode);assert.equal(view.simple,mode==='simple');
 }
 const fail=()=>{throw Error('storage unavailable');};
 const temp=menuView({getItem:fail,setItem:fail});assert.equal(temp.mode,'all');
 temp.mode='simple';assert.equal(temp.simple,true);
 temp.mode='bad';assert.equal(temp.mode,'simple');
});

test('compact menu preserves direct edits, prioritises context and caps unique actions at six',()=>{
 const primary=['edit','size'],tools=['position','copy','layout','fit'],suggested=['fillet','chamfer','measure','move','shell'];
 assert.deepEqual(briefActions({primary,tools,suggested,pinned:['size','split'],frequent:['copy','align']}),
  ['edit','size','position','copy','split','align']);
 assert.deepEqual(briefActions({suggested,pinned:['split'],frequent:['measure']}),
  ['fillet','chamfer','split','measure','move','shell']);
 assert.deepEqual(briefActions({suggested:['only','only']}),['only']);
 const order=recommend(['shell','hole','extrude','sketch-on-face-grid','offset-plane-tool','direct-pull'].map(id=>({id})),{kind:'plane'},null,6);
 assert.equal(order.length,6);assert.deepEqual(order.slice(0,2).map(a=>a.id),['extrude','hole']);
});

test('face and body priority use the actual commands without losing an action or elevating unrelated holes',()=>{
 const actions=['body-quick-move','hole-a','sketch-on-face-grid','direct-mirror','model-resize-tool','mirror-selected-face',
  'split-tool','color-selected-faces','body-quick-copy','direct-pull','extrude','hole','offset-plane-tool','shell','delete']
  .map(id=>({id,...(id==='hole-a'?{holeId:'a'}:{})}));
 const ids=items=>items.map(a=>a.id);
 const prefs=commandPreferences(storage());
 prefs.toggle({id:'split-tool'});prefs.used({id:'body-quick-move'});
 const face=selectionPriority(actions,{kind:'plane'},prefs);
 assert.deepEqual(ids(face.primary),['extrude','hole','sketch-on-face-grid','direct-pull','shell','offset-plane-tool','mirror-selected-face','color-selected-faces']);
 assert.deepEqual(ids(face.rest).slice(0,2),['split-tool','body-quick-move']);
 assert.deepEqual(ids(recommend(actions,{kind:'plane'},prefs)),ids(face.primary).slice(0,5));
 const body=selectionPriority(actions,{kind:'body'},prefs);
 assert.deepEqual(ids(body.primary),['split-tool','body-quick-move','body-quick-copy','direct-mirror','model-resize-tool']);
 assert.deepEqual(ids(recommend(actions,{kind:'body'},prefs)),ids(body.primary));
 for(const {primary,rest} of [body,face]){
  assert.equal(primary.length+rest.length,actions.length);
  assert.deepEqual(new Set([...primary,...rest]),new Set(actions));
  assert.ok(rest.some(a=>a.holeId==='a'));
 }
 assert.deepEqual(ids(actions.slice(0,2)),['body-quick-move','hole-a']);
 assert.equal(selectionPriority(actions,{kind:'edge'},prefs),null);
 assert.equal(selectionPriority(actions,{kind:'point'},prefs),null);
});

test('selected cylinder walls, two faces and a multi-body selection have independent priorities',()=>{
 const actions=['join','body-quick-copy','assembly-tool','color-selected-faces','pull','align','thread-selected-surface',
  'pattern-selected-cylinder','shell','extrude','body-quick-cut','body-quick-move'].map(id=>({id}));
 const first=ctx=>selectionPriority(actions,ctx).primary.map(a=>a.id);
 assert.deepEqual(first({kind:'surface',faceCount:1}),['thread-selected-surface','pull','color-selected-faces','pattern-selected-cylinder']);
 for(const kind of ['multi','surface'])assert.deepEqual(first({kind,faceCount:2}),['extrude','shell','align','color-selected-faces']);
 assert.deepEqual(first({kind:'multi',faceCount:0}),['join','body-quick-cut','assembly-tool','body-quick-move','body-quick-copy']);
 assert.equal(selectionPriority([{id:'hole',reason:'選択ロック'}],{kind:'plane'}),null);
 assert.equal(selectionPriority(actions,{kind:'multi',edges:[{}]}),null);
});

test('usage ranking stores only recent command families and keeps unavailable operations out',()=>{
 const s=storage(),prefs=commandPreferences(s),fillet={id:'fillet'},lid={id:'snap-lid-tool'},hole={id:'hole'};
 for(const c of [fillet,lid,lid,hole,fillet,lid,fillet,fillet])prefs.used(c);
 prefs.used({id:'secret',holeId:'hidden-id'});prefs.used({id:'private',editId:'abc'});
 const revived=commandPreferences(s);
 assert.deepEqual(revived.frequent([fillet,lid,hole]),[fillet,lid]);
 assert.deepEqual(revived.frequent([hole,{...lid,reason:'not enough bodies'},{id:'direct-fillet'}]),[{id:'direct-fillet'}]);
 for(let i=0;i<62;i++)revived.used(hole);
 assert.deepEqual(revived.frequent([fillet,lid,hole]),[hole]);
 assert.equal(JSON.parse(s.getItem('forma.solid-actions.v1')).usage.length,60);
 revived.clearRecent();assert.deepEqual(commandPreferences(s).frequent([hole]),[]);
});
