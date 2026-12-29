import test from 'node:test';
import assert from 'node:assert/strict';
import {BoxGeometry} from 'three';
import {zipSync,strToU8} from 'three/addons/libs/fflate.module.js';
import {defaults,validateProject} from '../src/geometry.js';
import {applyProposals,proposeConstraints} from '../src/auto-constraints.js';
import {measureSpan,solveTarget,suggestSizeDriver} from '../src/size-target.js';
import {jointSizes,editableFields,followMates,matePlan,checkMates} from '../src/mate-dimensions.js';
import {replayHistory} from '../src/history-replay.js';
import {planGears} from '../src/gear-pair.js';
import {gasketPlan} from '../src/gasket-plan.js';
import {flexure} from '../src/flexure.js';
import {reversePass,pinchStatus} from '../src/pinch-motion.js';
import {strokeClusters} from '../src/stroke-clusters.js';
import {readSliceCosts,readPlateCost,costKey,estimateCosts} from '../src/slice-cost.js';
import {cameraRecord,recoveryPlan} from '../src/tab-recovery-store.js';

function body(id,params={}){
 return {...defaults,id,name:'設計'+id,kind:'extrusion',profile:'circle',diameter:10,depth:8,...params};
}
function close(a,b,tol=1e-6){assert(Math.abs(a-b)<tol,`${a} ≠ ${b}`);}

test('tab snapshots store views in a small head and rewrite only changed designs',()=>{
 const view={eye:[10,20,30],up:[0,0,1],target:[5,0,0],zoom:2};
 const a={features:[body('a')],view,settings:{printProfile:{material:'PETG'}},name:'設計A',modified:true,selected:['a'],
  past:[{private:true}],fileTarget:()=>{},sourceAccess:new Map(),draft:{id:'x'}};
 const b={features:[body('b')],name:'設計B',loaded:true};
 const snapshot={active:'b',items:[{key:'a',state:a},{key:'b',state:b},{key:'c',state:{practice:true,features:[body('c')]}}]};
 const initial=recoveryPlan('session',snapshot);
 assert.equal(initial.head.active,'b');assert.equal(initial.head.rows.length,2);
 assert.deepEqual([...initial.changes.keys()],['a','b']);
 const saved=initial.changes.get('a');
 for(const key of ['fileTarget','draft','sourceAccess','past','view','selected'])assert(!(key in saved));
 assert.equal(saved.printProfile.material,'PETG');assert.equal(validateProject(saved)[0].id,'a');
 assert.doesNotThrow(()=>structuredClone(initial.changes));
 a.view={...view,zoom:3};
 const second=recoveryPlan('session',snapshot,initial.fingerprints);
 assert.notEqual(second.signature,initial.signature);assert.equal(second.changes.size,0);
 b.features=[{...b.features[0],diameter:12}];
 const next=recoveryPlan('session',snapshot,second.fingerprints);
 assert.deepEqual([...next.changes.keys()],['b']);
 assert.equal(initial.changes.get('b').features[0].diameter,10);
 assert.equal(cameraRecord({...view,eye:view.target}),null);
 assert.equal(cameraRecord({...view,zoom:NaN}),null);
 assert.equal(cameraRecord({...view,up:[0,0,0]}),null);
 assert.equal(recoveryPlan('empty',{active:'a',items:[{key:'a',state:{features:[]}}]}).head.rows.length,0);
});

test('the measured span uses actual crossings, a selected wall and an explicit goal',async()=>{
 function model(w){
  const vertices=[],triangles=[];
  for(const x of [-1,1]){
   const g=new BoxGeometry(2,30,10).translate(x*(w-2)/2,0,0);
   triangles.push(...Array.from(g.index.array,i=>i+vertices.length/3));
   vertices.push(...g.attributes.position.array);g.dispose();
  }
  return {vertices,triangles};
 }
 const at=w=>measureSpan(model(w),0,'inside');
 const initial=at(40);
 close(initial.value,36);close(measureSpan(model(40),0,'skin').value,2);
 close(measureSpan(model(40),0,'outside').value,40);
 const r=await solveTarget(40,50,36,async value=>at(value));
 close(r.trial,54,.002);close(r.value,50,.002);assert.equal(r.crossings,4);
 await assert.rejects(solveTarget(40,50,36,async()=>initial));
 assert.throws(()=>measureSpan(model(40),2,'inside'));
});

test('diameter followers survive replay, multiple sides, later edits and lossless unlinking',()=>{
 const features=['axis','fit','cover'].map((id,i)=>body(id,{x:i*22}));
 const [a,b,c]=editableFields(features).filter(r=>r.key==='diameter');
 const result=matePlan(features,a.tag,12,[{tag:b.tag,gap:.15,sides:2},{tag:c.tag,gap:.4,sides:1}]);
 const next=replayHistory(features,result.next,result.start);
 assert.deepEqual(next.map(r=>r.diameter),[12,12.3,12.4]);checkMates(next,features);
 assert.equal(features[0].diameter,10);
 const edited=replayHistory(next,next.map((f,i)=>i?f:{...f,diameter:18}),0);
 assert.deepEqual(edited.map(r=>r.diameter),[18,18.3,18.4]);
 const off=matePlan(edited,a.tag,18,[{tag:b.tag,remove:true}]);
 const unlinked=replayHistory(edited,off.next,off.start);
 const last=followMates(unlinked.map((f,i)=>i?f:{...f,diameter:9}),unlinked);
 assert.deepEqual(last.next.map(r=>r.diameter),[9,18.3,9.4]);
 assert.throws(()=>followMates(edited.map((f,i)=>i===1?{...f,diameter:11}:f),edited),/追従/);
 assert.throws(()=>checkMates(edited.slice(1)));
});

test('reject malformed, cyclic, double and stale follower declarations before opening',()=>{
 const rule=master=>({master,key:'diameter',field:'diameter',gap:0,sides:1});
 const validate=rows=>validateProject({format:'forma-cad',version:1,features:rows});
 const a=body('a'),b=body('b',{mateDimensions:[rule('a')]});
 assert.doesNotThrow(()=>validate([a,b]));
 for(const invalid of [null,{},[false],[rule('a'),rule('a')],[{...rule('a'),gap:NaN}],[rule('absent')],[{...rule('a'),field:'prototype'}]]){
  assert.throws(()=>validate([a,{...b,mateDimensions:invalid}]));
 }
 assert.throws(()=>validate([{...a,mateDimensions:[rule('b')]},b]));
 assert.throws(()=>validate([a,{...b,diameter:11}]));
});

test('automatic suggestions include horizontal, vertical, equal and concentric, but skip other sketches',()=>{
 const sketch=(id,f)=>body(id,{kind:'sketch',profile:'line',mode:'thin',width:30,groupId:'g',...f});
 const features=[sketch('a',{}),sketch('b',{angle:90,x:25}),sketch('c',{profile:'circle',diameter:15}),sketch('d',{profile:'circle',diameter:9,x:.1}),sketch('e',{profile:'circle',groupId:'separate'})];
 const plan=proposeConstraints(features);
 for(const name of ['同心','水平','垂直','等長'])assert(plan.list.some(p=>p.label===name),name);
 assert(!plan.list.some(p=>p.second?.featureId==='e'));
 const result=applyProposals(features,plan.list);
 assert(result.preview.dof<plan.initial.dof);
 assert(result.accepted.length>=4);assert.equal(result.skipped.length,0);
 assert.equal(features[3].x,.1);close(result.next[2].x,result.next[3].x);
 const strict=proposeConstraints(features,{distance:.05});
 assert(!strict.list.some(p=>p.label==='同心'));
 assert.equal(proposeConstraints(features,{focus:['e']}).list.length,0);
 assert.throws(()=>proposeConstraints(features,{angle:12}));
 assert.equal(applyProposals(result.next,plan.list).accepted.length,0);
});

test('gear pairs use the two pitch radii, preserve shaft axes and reject impossible tooth thicknesses',()=>{
 const spec={id:'drive',teethA:20,teethB:40,module:1.5,thickness:5,boreA:5,boreB:8,axis:'Z',center:[5,8,3],backlash:.2};
 const {a,b,spacing,drive}=planGears(spec);
 close(a.pitch+b.pitch,45);close(spacing,45);close(a.tip,16.5);
 assert.deepEqual(drive.centerB,[50,8,3]);assert(drive.reverse);
 assert.deepEqual(planGears({...spec,axis:'X'}).drive.centerB,[5,53,3]);
 const larger=planGears({...spec,backlash:.3});assert(larger.b.land<b.land);
 for(const diff of [{teethA:10},{teethB:20.1},{module:0},{boreA:30},{backlash:1.5},{boreB:-1}]){
  assert.throws(()=>planGears({...spec,...diff}));
 }
});

test('gasket depth, area, rotated face offsets and impossible inner corners',()=>{
 const spec={shape:'ring',span:32,rise:25,corner:5,cord:2,squeeze:20,width:2.5,floor:1,
  normal:[0,0,1],center:[2,3,8],turn:90,dx:3,dy:-1};
 const g=gasketPlan(spec);close(g.depth,1.6);close(g.length,32*Math.PI);close(g.volume,32*Math.PI*4);
 close(g.origin[0],3);close(g.origin[1],6);close(g.origin[2],8);
 const box=gasketPlan({...spec,shape:'roundBox'});close(box.length,2*(32+25-20)+10*Math.PI);
 for(const diff of [{shape:'roundBox',corner:.8},{span:1},{floor:0},{normal:[-1,2,0]}])assert.throws(()=>gasketPlan({...spec,...diff}));
});

test('flexure comparison scales strain with thickness and force with width',()=>{
 const spec={length:25,thickness:1.6,width:8,hook:1.2,clearance:.15,modulus:2000,strainLimit:.4};
 const a=flexure(spec);close(a.delta,1.35);close(a.strain,.5184);assert(a.over);
 const b=flexure({...spec,width:16});close(a.strain,b.strain);close(a.load*2,b.load);
 const c=flexure({...spec,length:a.minLength});close(c.strain,.4);
 const d=flexure({...spec,modulus:0,strainLimit:0});assert.equal(d.stress,null);assert.equal(d.load,null);assert.equal(d.minLength,null);
 close(a.steps[0].strain,a.strain);close(a.steps.at(-1).y,1.35);close(a.steps.at(-1).strain,0);
 assert(flexure({...spec,length:6}).outside);assert.throws(()=>flexure({...spec,length:0}));
});

test('wire relief inverts the transformation and cannot relabel unknown samples as clear',()=>{
 const spec={moving:'lid',wire:'wire',axisVector:[0,1,0],motion:'rotate',amount:90,gap:.2,pivot:[30,0,6]};
 const op=reversePass(spec,'cut');
 assert.equal(op.angle,-90);assert.deepEqual(op.origin,[30,0,6]);assert.equal(op.sourceBody,'wire');assert.equal(op.target,'lid');
 assert.equal(reversePass({...spec,motion:'slide',amount:-6},'cut').travel,6);
 for(const [row,status] of [[{},'unknown'],[{complete:true,status:'interference'},'hit'],[{complete:true,distance:.15},'close'],[{complete:true,distance:.25},'ok']])assert.equal(pinchStatus(row,.2),status);
});

test('red segments are grouped only by the same part on adjacent layers',()=>{
 const layer=(number,owners)=>({number,z:number*.25,height:.25,red:Float32Array.from(owners.flatMap(()=>[0,0,2,0])),owners:Uint32Array.from(owners)});
 const groups=strokeClusters([layer(1,[0,1]),layer(2,[0]),layer(4,[0])]);
 assert.equal(groups.length,3);
 assert.equal(groups[0].owner,0);assert.equal(groups[0].length,4);assert.equal(groups[0].lines.length,2);
 assert.equal(groups[0].first,1);assert.equal(groups[0].last,2);
 assert.equal(strokeClusters([]).length,0);
});

const text=`; total estimated time: 3m 25s
; total filament weight [g] : 9.5,0.5
; filament_density: 1.27,1.27
; filament_diameter: 1.75,1.75
; filament: 1,3
; filament_colour = #008800;#FFFFFFFF;#BB1122
; filament_type = PETG;PLA;PETG
M83
T1000
T0
; Z_HEIGHT: 0.24
; FEATURE: Outer wall
G1 X5 Y10 E3
T2
; FLUSH_START
G1 E10
G1 E-5
; FLUSH_END
; FEATURE: Prime tower
G1 X6 Y12 E20
; FEATURE: Support
G1 X1 Y1 E3
; FEATURE: Brim
G1 X2 Y2 E4
T255
`;
test('slice costs include purging once and respect sparse slots, multiple plates and individual prices',()=>{
 const p=readPlateCost(text);
 assert(p.complete);
 assert.equal(p.items[1].index,2);assert.equal(p.items[1].color,'#BB1122');assert.equal(p.time,205);
 assert.equal(p.changes,1);assert.equal(p.options[0].compatible,true);
 const amount=1.27*Math.PI*1.75**2/4/1000;
 close(p.purge,10*amount);close(p.support,3*amount);close(p.other,4*amount);close(p.tower,20*amount);
 const files=zipSync({'Metadata/plate_12.gcode':strToU8(text),'Metadata/plate_2.gcode':strToU8(text),'Metadata/plate_5.png':strToU8('no')});
 const set=readSliceCosts(files);assert.deepEqual(set.map(r=>r.plate),[2,12]);
 const prices=new Map([[costKey(p.items[1]),3000]]);
 const totals=estimateCosts(set,2000,prices);
 close(totals.cost,(9.5*2+.5*3)*2);close(totals.grams,20);close(totals.discard,37*amount*2);
 assert.equal(totals.seconds,410);assert.equal(totals.changes,2);
 assert.throws(()=>readSliceCosts(zipSync({'model.model':strToU8('a')})));
 assert.throws(()=>estimateCosts([p],-9));
 assert(!readPlateCost(text.replace('FLUSH_START','unknown')).complete);
 assert(!readPlateCost(text.replace('PLA;PETG','PLA;ABS')).options[0].compatible);
 assert.throws(()=>readPlateCost('G1 X2 Y2 E2'));
});

test('socket inset, multiple joint clearances and full thread flanks remain consistent after size changes',()=>{
 const joint=(id,diameter,inset)=>({id,kind:'cadop',spec:{type:'ballJoint',ballDiameter:diameter,clearance:.25,socketInset:inset}});
 const parts=[joint('elbow',10,.1),joint('other',10,0)];
 const [a,b]=editableFields(parts).filter(x=>x.key==='clearance');
 assert.equal(a.value,.15);assert.equal(b.value,.25);
 const same=matePlan(parts,a.tag,.15,[{tag:b.tag,gap:0,sides:1}]);
 const [first,second]=editableFields(same.next).filter(x=>x.key==='ballDiameter');
 const bigger=matePlan(same.next,first.tag,12,[{tag:second.tag,gap:0,sides:1}]);
 for(const p of bigger.next)assert.deepEqual(jointSizes(p.spec),{diameter:12,gap:.15,inner:12.3});
 const loose=matePlan(bigger.next,a.tag,.2,[{tag:b.tag,gap:0,sides:1}]);
 assert.deepEqual(loose.next.map(p=>p.spec.clearance),[.3,.2]);
 assert.deepEqual(loose.next.map(p=>jointSizes(p.spec).inner),[12.4,12.4]);
 const bolts=['a','b'].map(id=>({id,kind:'cadop',spec:{type:'thread',pitch:1.5}}));
 const [master,follower]=editableFields(bolts);
 const result=matePlan(bolts,master.tag,-.15,[{tag:follower.tag,sides:1,gap:0}]);
 for(const p of result.next)assert.deepEqual(p.spec.threadFaceOffsets,[-.15,-.15,-.15,0]);
 assert.throws(()=>matePlan(bolts,master.tag,-.8,[]));
});

test('target suggestions prefer the cavity for an inside span and follow the sketch axes',()=>{
 const outer=body('s',{profile:'rect',width:60,height:44,depth:24});
 const cut={...outer,id:'c',target:'s',operation:'cut',width:54,height:38,z:3};
 const choose=(features,axis,mode)=>suggestSizeDriver(features,editableFields(features),'s',axis,mode);
 const box=[outer,cut];
 const inner=choose(box,0,'inside');
 assert.equal(inner.id,'c');assert.equal(inner.key,'width');assert.equal(inner.value,54);
 assert.equal(choose(box,1,'inside').key,'height');
 assert.equal(choose(box,0,'outside').id,'s');
 assert.equal(choose([outer],2,'outside').key,'depth');
 assert.equal(choose([{...outer,angle:90}],0,'outside').key,'height');
 assert.equal(choose([{...outer,plane:'YZ'}],0,'outside').key,'depth');
 assert.equal(choose([outer,{id:'skin',kind:'cadop',spec:{type:'shell',target:'s',thickness:3}}],0,'skin').key,'thickness');
});

test('sparse spool labels work with compact headers without guessing an unknown material',()=>{
 const compact=text.replace('#008800;#FFFFFFFF;#BB1122','#008800;#BB1122').replace('PETG;PLA;PETG','PETG;ABS');
 const data=readPlateCost(compact);
 assert.equal(data.items[1].color,'#BB1122');assert.equal(data.items[1].material,'ABS');
 assert(!data.options[0].compatible);
 const missing=readPlateCost(compact.replace('PETG;ABS','PETG').replace('#008800;#BB1122','#008800'));
 assert.equal(missing.items[1].material,'不明');assert.equal(missing.items[1].color,'');
 assert(!missing.options[0].compatible);
 assert(!readPlateCost(compact.replace('T0','T4')).complete);
 assert.equal(readPlateCost(compact.replace('3m 25s','..m')).time,null);
 assert.equal(readPlateCost(compact.replace('3m 25s','3m 59.9s')).time,240);
});
