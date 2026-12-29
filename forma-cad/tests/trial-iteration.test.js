import test from 'node:test';
import assert from 'node:assert/strict';
import {zipSync,unzipSync} from 'three/addons/libs/fflate.module.js';
import {assemblySource,exchangedRows,defaultExchange,sampleRegion,partBounds,printPlans,placedParts,cleanName} from '../src/trial-core.js';
import {plateAudit} from '../src/trial-export.js';
import {guideSteps,planGuide,guidePage,diagramLayout} from '../src/trial-guide-plan.js';
import {fitContext,gradeFit,featureConditions,commandConditions} from '../src/trial-fit-profile.js';
import {fitSamples} from '../src/design-learning.js';
import {readLimits,limitJudgments,updateLimits,savedLimits} from '../src/trial-limits.js';
import {costLevel,noteCompletion,rememberDuration,savedTimes,restoreTimes,timingRows} from '../src/trial-times.js';
import {createBackup,reviewBackup,restoreBackup,cleanPreferences,mergeRatings,ratingRows} from '../src/trial-backup.js';

const shape=(id,low,high,name=id)=>({id,name,vertices:new Float64Array([...low,...high]),brep:'untransformed'});
const floor=shape('floor',[-35,-22,0],[35,22,9],'台座');
const spindle=shape('pin',[-5,-5,9],[5,5,37],'シャフト');
const lid=shape('plate',[-26,-17,37],[26,17,43],'上板');
const knob=shape('knob',[-7,-7,43],[7,7,59],'つまみ');
const bed=[180,180,180];

test('the assembly recovers the last consecutive layouts without skipping a downstream edit',()=>{
 const plane={spec:{type:'printLayout',orientations:{pin:'y+'}}},plan={spec:{type:'printLayoutPlan'}},cut={spec:{type:'cut'}};
 const a=assemblySource([floor,plane,plane,plan]);
 assert.equal(a.moved,true);assert.equal(a.earlier,false);assert.deepEqual(a.source,[floor]);assert.equal(a.plan,plan.spec);
 const b=[floor,plane,cut,plan],c=assemblySource(b);
 assert.equal(c.source,b);assert.equal(c.earlier,true);assert.equal(c.moved,false);
});
test('exchange selects new, changed and repainted parts only and leaves the source untouched',()=>{
 const rows=['same','changed','same','removed','added','unknown'].map((state,i)=>({state,id:String(i)}));
 const all=exchangedRows(rows,new Map([['2','blue']]),new Map([['2','red']]));
 assert.deepEqual(defaultExchange(all),['1','2','4']);
 assert.equal(rows[2].state,'same');assert.equal(all[2].state,'appearance');
 assert.equal(cleanName(' a/b:c '),'a_b_c');
});
test('a rotated print plate has all parts, grounded in slicer coordinates, with no stale BREP',()=>{
 const parts=[floor,spindle,lid,knob],saved={bed,orientations:{pin:'x+'}};
 const layout=printPlans(parts,bed,saved);
 assert.equal(layout.plates.length,1);
 const plate=layout.plates[0],arranged=placedParts(plate,parts,{positive:true});
 plateAudit(plate,arranged);
 const ext=partBounds(arranged.find(p=>p.id==='pin'));
 assert(Math.abs(ext.max[2]-10)<1e-6);assert(Math.abs(ext.min[2])<1e-6);
 assert(arranged.every(p=>!('brep' in p)));assert.equal(spindle.brep,'untransformed');
 assert.throws(()=>plateAudit(plate,arranged.slice(1)),/一致/);
 const raised=structuredClone(arranged);raised[0].vertices[2]+=1;raised[0].vertices[5]+=1;
 assert.throws(()=>plateAudit(plate,raised),/接して/);
 assert.throws(()=>plateAudit(plate,[floor,...arranged.slice(1)]),/はみ出し/);
});
test('a small plate splits a job and each model is emitted exactly once',()=>{
 const parts=[shape('a',[0,0,0],[140,140,20]),shape('b',[3,21,57],[148,163,86])];
 const {plates}=printPlans(parts,bed);
 assert.equal(plates.length,2);
 for(const p of plates)plateAudit(p,placedParts(p,parts,{positive:true}));
 assert.deepEqual(plates.flatMap(p=>p.placements.map(q=>q.id)).sort(),['a','b']);
});
test('the starting sample encloses both sides of the joint including a gap',()=>{
 const a=sampleRegion([floor,spindle,lid],['pin','plate']);
 assert.deepEqual(a.center,[0,0,37]);assert.equal(a.size[2],8);
 const b=sampleRegion([floor,lid],['floor','plate']);
 assert(b.center[2]+b.size[2]/2>37&&b.center[2]-b.size[2]/2<9);
});
test('assembly starts at the base and only inserts along an unobstructed axis when possible',()=>{
 const order=planGuide([spindle,knob,lid,floor]),steps=guideSteps(order);
 assert.deepEqual(steps.map(x=>x.id),['floor','pin','plate','knob']);
 assert.equal(steps[0].en,'Base');assert.equal(steps[2].en,'Top plate');
 assert(steps.every(s=>s.blockers.length===0));
 assert(steps.slice(1).every(s=>s.direction==='+Z'&&s.instructions[1].includes('above')));
 const page=guidePage(steps,1);
 assert.deepEqual(page.batch.map(s=>s.id),['knob']);assert.equal(page.prior.length,3);
 assert.throws(()=>guidePage(steps,2));
 const offsets=diagramLayout(steps,0,3);
 assert(offsets.get('plate')[2]>offsets.get('pin')[2]);assert.deepEqual(offsets.get('floor'),[0,0,0]);
});
test('ambiguous insertions still get numbered, warnings, editable bilingual notes and renumbered fallback names',()=>{
 const items=planGuide([floor,shape('internal',[-12,-2,2],[12,2,8],'不明な部品')]);
 items[1].noteJa='仮組み';items[1].noteEn='Test fit';
 const steps=guideSteps(items);assert.equal(steps[1].en,'Part 02');assert.equal(steps[1].blockers[0],'floor');
 assert.deepEqual(steps[1].instructions,['仮組み','Test fit']);assert.equal(guideSteps(items.slice(1))[0].en,'Part 01');
});
test('limit rules reject ambiguous, out of range and malformed references; missing measurements never pass',()=>{
 const r={id:'rule',kind:'wall',target:'floor',label:'壁厚',min:2,max:4,normal:[0,0,1],anchor:[0,0,1]};
 for(const patch of [{min:6},{kind:'gap',other:'floor'},{normal:[0,0,2]},{anchor:[1,NaN,2]},{kind:'diameter'},{kind:'named'},{min:null,max:null}])
  assert.throws(()=>readLimits([{...r,...patch}]));
 assert.throws(()=>readLimits([r,r]));assert.throws(()=>readLimits(new Array(129)));
 const rules=readLimits([r]);
 const assess=value=>limitJudgments(rules,[{id:'rule',value}])[0].state;
 assert.deepEqual([undefined,NaN,1.99,2,4.0000001,5].map(assess),['missing','missing','below','ok','ok','above']);
 updateLimits(rules,true);rules[0].anchor[0]=999;assert.equal(savedLimits()[0].anchor[0],0);updateLimits([],true);
});
test('history shows actual calculation time separately from waiting and restores only known operations',()=>{
 const features=['a','b'].map(id=>({id,spec:{id,type:'fillet'}}));
 restoreTimes(null);
 noteCompletion({state:'completed',spec:{type:'fillet',id:'a'},started:301,created:1,elapsedMs:3050});
 noteCompletion({state:'completed',spec:{type:'preview',operation:{type:'fillet',id:'a'}},elapsedMs:12});
 noteCompletion({state:'completed',spec:{type:'replay'},steps:[{id:'b',type:'fillet',ms:800}]});
 noteCompletion({state:'failed',spec:{type:'fillet',id:'b'},elapsedMs:4000});
 rememberDuration({id:'a',type:'fillet',mode:'reuse',ms:0});
 const snapshot=savedTimes(features);assert.equal(snapshot.featureTimes[0].ms,3050);
 assert.deepEqual([799,800,2999,3000].map(costLevel),['low','medium','medium','high']);
 restoreTimes(null);assert.deepEqual(savedTimes(features),{});
 restoreTimes([...snapshot.featureTimes,{...snapshot.featureTimes[0],ms:-1}]);
 assert.deepEqual(timingRows(features).map(t=>[t.mode,t.ms]),[['reuse',3050],['replay',800]]);
 assert.equal(timingRows([{id:'a',spec:{type:'shell'}}]).length,0);
 restoreTimes(null);
});
test('clearance estimates separate print axes, materials, sizes and layer heights, even for older matches',()=>{
 const profile={printer:'A1 mini',material:'PETG',nozzleDiameter:.6,layerHeight:.24};
 const context={orientation:'vertical',layer:.24,ball:10,shaft:4,wall:2};
 const row={kind:'ballJoint',rating:'tight',value:.2,key:JSON.stringify(['A1 mini','PETG',.6]),context};
 const horizontal={...row,context:{...context,orientation:'horizontal'}};
 const far={...row,context:{...context,ball:15}};
 const pool=fitSamples([row,...Array(40).fill(far),horizontal],profile,'ballJoint');
 assert.deepEqual(gradeFit(pool,context),{match:'exact',records:[row]});
 assert.deepEqual(gradeFit([row,horizontal],{...context,orientation:'unknown'}).records,[horizontal]);
 assert.equal(gradeFit([row],{...context,layer:.4}).match,'none');
 assert.equal(gradeFit([row],{...context,shaft:3.9}).match,'similar');
 assert.equal(fitSamples(pool,{...profile,material:'PLA'},'ballJoint').length,0);
 assert.deepEqual(fitContext({orientation:'free',shaft:-2,layer:40}),{});
 assert.deepEqual(featureConditions('ballJoint',{neckDiameter:4,ballDiameter:10,wall:2},profile),{layer:.24,shaft:4,ball:10,wall:2});
 const dialog={querySelector:s=>s==='#ball-joint-ballDiameter'?{value:'14'}:null};
 assert.equal(commandConditions(dialog,'ballJoint',profile,context).ball,14);
});

function prefs(data={}){
 const rows=new Map(Object.entries(data));
 return {getItem:k=>rows.get(k)??null,setItem:(k,v)=>rows.set(k,v),removeItem:k=>rows.delete(k)};
}
test('a portable archive checks the index, content, embedded revision and conflicts before writing',async()=>{
 const body=new Blob(['{"format":"forma-cad"}']);
 const r={id:'revision-0001',version:1,project:'project-a1',parent:null,number:1,name:'新設計',comment:'初回',time:100,count:1,bytes:body.size};
 const db={list:async()=>[],read:async()=>body};
 const zip=await createBackup({db,includePrint:false,records:[r],store:prefs({'forma.top-menu.size':'110','other-key':'true'})});
 const validate=async()=>r;
 const result=await reviewBackup(zip,{db,validate});
 assert.equal(result.versions.length,1);assert.equal(result.settings['forma.top-menu.size'],110);assert(!('other-key' in result.settings));
 assert.equal((await reviewBackup(zip,{db:{...db,list:async()=>[r]},validate})).duplicates,1);
 await assert.rejects(reviewBackup(zip,{db:{list:async()=>[r],read:async()=>new Blob(['wrong'])},validate}),/別の設計/);
 await assert.rejects(reviewBackup(zip,{db,validate:async()=>({...r,id:'different-id'})}),/組み合わせ/);
 const files=unzipSync(new Uint8Array(await zip.arrayBuffer()));
 const damaged=name=>{
  const bytes=files[name].slice();bytes[0]^=1;
  return new Blob([zipSync({...files,[name]:bytes})]);
 };
 await assert.rejects(reviewBackup(damaged('backup.json'),{db,validate}),/破損/);
 await assert.rejects(reviewBackup(damaged('versions/'+r.id+'.forma.json'),{db,validate}),/照合/);
 const extra=new Blob([zipSync({...files,'extras.json':new Uint8Array([0])})]);
 await assert.rejects(reviewBackup(extra,{db,validate}),/想定外/);
});
test('preference changes roll back when the history store cannot commit',async()=>{
 const db={importMany:async()=>{throw Error('storage full');}};
 const store=prefs({'forma.top-menu.size':'85'});
 const settings=cleanPreferences({'forma.top-menu.size':120,'forma.top-menu.rows':2,'unrelated':1});
 await assert.rejects(restoreBackup({settings,versions:[{}]},{db,store}),/storage full/);
 assert.equal(store.getItem('forma.top-menu.size'),'85');assert.equal(store.getItem('forma.top-menu.rows'),null);
 assert(!('unrelated' in settings));
});
test('restored print records keep the local copy and reject dimensions outside command bounds',()=>{
 const r={id:'abc-1',time:100,key:JSON.stringify(['A1 mini','PETG',.6]),kind:'thread',rating:'ok',value:.15,context:{shaft:8}};
 const old=ratingRows([r]);
 const mixed=mergeRatings(old,[{...r,id:'other',time:80},{...r,rating:'tight'}]);
 assert.equal(mixed.length,2);assert.equal(mixed[1].rating,'ok');assert.equal(mixed[1].context.shaft,8);
 assert.throws(()=>ratingRows([{...r,value:-3}]));
});
