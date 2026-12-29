import {poseMatrix} from '../src/motion-pose.js';
import {Vector3} from 'three';
import test from 'node:test';
import assert from 'node:assert/strict';
import {inventoryRows,loadInventory} from '../src/trial-inventory.js';
import {productionFields,restoreProduction,setProduction,productionRevision,partCodes,codedName,productionTitle,productionStem,savedProduction,readProduction} from '../src/production-records.js';
import {resumeGuide,saveGuide} from '../src/production-guide.js';
import {fitOperation,fitSeries} from '../src/fit-series-plan.js';
import {wallChanges,changedViolations} from '../src/dimension-precheck.js';
import {gapColors} from '../src/production-gap-view.js';
import {bestReplacement,unambiguousBatch} from '../src/reference-batch.js';
import {searchInterval,notMeasured,testedLimit} from '../src/design-rescue.js';

const shape=(id,z=1)=>({id,name:id,vertices:[0,0,0, 1,0,0, 0,1,z],triangles:[0,1,2]});
const a={id:'aaaaaaaa',project:'12345678',number:2},b={id:'bbbbbbbb',project:a.project,number:12};
const parts=[shape('base'),shape('lid'),shape('pin')];
const printed=inventoryRows(parts,[],new Map([['base',a],['lid',b],['pin',a]]));
const current=()=>true;

test('printed parts read each version once and keep the per-part labels',async()=>{
 const reads=[];
 const info=await loadInventory(printed,[a,b],async id=>{reads.push(id);return [];},current);
 assert.deepEqual(reads,[a.id,b.id]);
 assert.deepEqual(info.editions.map(e=>e.ids),[['base','pin'],['lid']]);
 assert.equal(info.names.get('pin'),'R02 pin');
 assert.equal(info.names.get('lid'),'R12 lid');
 assert.deepEqual(inventoryRows([parts[2]],printed,new Map()).map(p=>p.id),['base','lid']);
});
test('a missing version or changed document stops mixed comparison',async()=>{
 await assert.rejects(loadInventory(printed,[{...a,project:'33333333'},b],async()=>[],current),/R02/);
 await assert.rejects(loadInventory(printed,[a,b],async()=>[],()=>false),/中止/);
 await assert.rejects(loadInventory([],[],null,current),/版/);
});
test('production metadata is optional, independent and validated atomically',()=>{
 restoreProduction(null);assert.deepEqual(productionFields(),{});
 setProduction({printed});
 const revision=productionRevision();
 const fields=productionFields();
 fields.production.printed[0].name='detached';
 assert.equal(savedProduction().printed[0].name,'base');
 setProduction({printed});
 assert.equal(productionRevision(),revision);
 assert.throws(()=>setProduction({printed:[printed[0],printed[0]]}));
 assert.throws(()=>setProduction({numbers:[{id:'p1',code:'x9'},{id:'p2',code:'X9'}]}),/部品番号/);
 assert.throws(()=>setProduction({numbers:[{id:'x',code:'..'}]}));
 assert.throws(()=>readProduction({version:42}));
 assert.deepEqual(savedProduction().printed,printed);
 restoreProduction();
 assert.deepEqual(productionFields(),{});
});
test('stable codes survive reordering, insertion, and file round-trip with multilingual instructions',()=>{
 restoreProduction();
 const {order,include,numbers}=resumeGuide(parts);
 order.reverse();
 const first=order[0];first.direction='-X';first.ja='軸';first.noteJa='左から挿入';first.noteEn='Insert from the left';first.code='S17';
 include.delete(order[1].id);
 saveGuide('組立図',order,include,numbers);
 const copy=JSON.parse(JSON.stringify(productionFields()));
 restoreProduction();restoreProduction(copy.production);
 const next=resumeGuide([...parts.slice().reverse(),shape('new')]);
 assert.deepEqual(next.order.map(t=>t.id),[...order.map(p=>p.id),'new']);
 assert.equal(next.order[0].direction,'-X');
 assert.equal(next.order[0].noteEn,'Insert from the left');
 assert.equal(next.order[0].code,'S17');
 assert(!next.include.has(order[1].id));
 assert.equal(next.order.filter(r=>r.review).length,1);
 assert.equal(codedName(first.id,'S17 Shaft'),'S17 Shaft');
 assert.equal(productionTitle([first.id],'[v3] part'),'[S17] [v3] part');
 assert.equal(productionTitle([first.id],'[S17] part'),'[S17] part');
 assert.equal(productionStem('model',[first.id]),'model-S17');
 assert.equal(productionStem('model',['pin','base']),'model');
 const changed=resumeGuide([shape(first.id,5)]);
 assert(changed.order[0].review);assert.equal(changed.missing.length,2);
 const codes=partCodes(['a','b'],[{id:'gone',code:'P01'},{id:'a',code:'p02'}]);
 assert.equal(codes.get('b'),'P03');restoreProduction();
});
const series={count:5,step:.1,centerValue:0,mode:'inside',initialGap:0};
const face={point:[1,2,3],normal:[1,0,0],bodyId:'lid'};
test('diameter corrections use half the amount with the correct material direction',()=>{
 for(const mode of ['inside','outside']){
  const choices=fitSeries({...series,mode});
  assert.deepEqual(choices.map(c=>c.code),[...'ABCDE']);
  assert.deepEqual(choices.map(c=>c.value),[-.2,-.1,0,.1,.2]);
  assert.equal(choices[4].distance,mode==='inside'?-.1:.1);
  const operation=fitOperation('p',face,choices[4],mode);
  assert.equal(operation.type,'pull');assert.equal(operation.target,'lid');
  assert.deepEqual(operation.faces,[face]);
  assert.equal(operation.distance,choices[4].distance);
 }
});
test('side-clearance trials generate symmetric variants, reject invalid controls',()=>{
 const s={...series,mode:'gap',initialGap:.2,centerValue:.2,step:.05,count:3};
 assert.deepEqual(fitSeries(s).map(c=>[c.value,c.distance]),[[.15,.05],[.2,0],[.25,-.05]]);
 for(const patch of [{step:0},{count:4},{centerValue:0},{mode:'bad'},{initialGap:NaN},{step:3},{centerValue:5}]){
  assert.throws(()=>fitSeries({...s,...patch}));
 }
});
test('remembered trial stores only replay parameters and validates its surface',()=>{
 restoreProduction();
 const fit={...series,face,signature:'123-123-91'};
 setProduction({fit:{...fit,brep:'never copy geometry'}});
 assert.deepEqual(savedProduction().fit,fit);
 assert.throws(()=>setProduction({fit:{...fit,face:{...face,normal:[0,0,0]}}}));
 assert.throws(()=>setProduction({fit:{...fit,face:{...face,point:[1,2,NaN]}}}));
 setProduction({fit:null});assert.deepEqual(productionFields(),{});
});
test('gap map preserves sample index and includes exact tolerance boundaries',()=>{
 const values=[-.1,.1,.15,.35,.350002,.4],points=Array.from({length:54},(_,i)=>i);
 const layers=gapColors({values,points},.15,.35);
 assert.deepEqual(layers.map(p=>p.readings),[[-.1,.1],[.15,.35],[.350002,.4]]);
 assert.deepEqual(layers[1].vertices,points.slice(18,36));
 assert.deepEqual(layers[2].triangles,[0,1,2,3,4,5]);
 assert.throws(()=>gapColors({values,points},1,0));
});
test('preflight checks only new or changed thin walls, including thin extrusion and form',()=>{
 const a={id:1,spec:{type:'shell',thickness:1}},b={id:2,spec:{type:'enclose',thickness:.8}},
 c={id:3,kind:'extrusion',mode:'thin',wall:.65},d={id:4,spec:{type:'form',form:{wall:{thickness:.72}}}};
 const warnings=wallChanges([a],[a,b,c,d,{...c,mode:'solid'},{...c,wall:1.2}],1.2);
 assert.deepEqual(warnings.map(w=>w.value),[.8,.65,.72]);
 assert.deepEqual(wallChanges([b],[{...b,spec:{...b.spec,thickness:1.4}}],1.2),[]);
});
test('preflight flags a new violation or lost measurement but not an unchanged old warning',()=>{
 const r={id:'a',state:'below',value:.05},before=[r,{...r,id:'b'},{id:'c',state:'ok',value:3}];
 const warnings=changedViolations(before,[r,{...r,id:'b',value:.03},{id:'c',state:'missing'},{id:'d',state:'ok'}]);
 assert.deepEqual(warnings.map(v=>[v.id,v.from]),[['b',.05],['c',3]]);
});
test('batch repair requires matching direction, distance separation and unique assignments',()=>{
 const slot={kind:'face',bodyId:'lid',original:face};
 const hit={point:[2,0,0],normal:[1,0,0],distance:.2},tie={...hit,distance:.21},opposite={...hit,normal:[-1,0,0],distance:0};
 assert.equal(bestReplacement(slot,[hit,tie]),null);
 assert.equal(bestReplacement(slot,[opposite]),null);
 const suggestion=bestReplacement(slot,[opposite,hit]);
 assert.deepEqual(suggestion.point,hit.point);
 const edge={kind:'edge',bodyId:'lid',highlight:[0,0,0,0,0,6]};
 assert.equal(bestReplacement(edge,[{...hit,points:[0,0,0,1,0,0]}]),null);
 assert(bestReplacement(edge,[{...hit,points:[1,0,6,1,0,0]}]));
 assert.equal(bestReplacement(edge,[{...hit,points:[1,0,6,1,0,0],distance:5}]),null);
 assert.deepEqual(unambiguousBatch([slot,slot],()=>suggestion),[null,null]);
 assert.deepEqual(unambiguousBatch([{...slot,kept:[suggestion]},slot],()=>suggestion),[null,null]);
 assert.deepEqual(unambiguousBatch([{...slot,replacement:suggestion},slot],()=>suggestion),[null,null]);
 assert.deepEqual(unambiguousBatch([slot],()=>suggestion),[suggestion]);
});
test('resume a paused machining limit at the first unknown value without retesting known values',async()=>{
 const calls=[];
 const probe=async v=>{calls.push(v);return v<=27?{v}:false;};
 const checkpoint=await searchInterval(80,v=>v===30?notMeasured:probe(v));
 assert.equal(checkpoint.unverified,30);assert.equal(checkpoint.best.value,20);assert.equal(checkpoint.upper,40);
 assert.deepEqual(calls,[40,20]);
 let next=await searchInterval(80,probe,current,checkpoint);
 if(next.paused)next=await searchInterval(80,probe,current,next);
 assert.equal(calls[2],30);assert.equal(calls.length,new Set(calls).size);
 assert.equal(next.checked,calls.length);assert.equal(next.paused,false);
 assert(next.best.value<=27&&next.best.value>26.98);
 assert.equal(await searchInterval(50,probe,()=>false),null);
 assert.equal(await testedLimit(10,()=>false),null);
});
test('timing out on the first trial keeps both ends of the searchable range',async()=>{
 const interrupted=await searchInterval(10,()=>notMeasured);
 assert.deepEqual(interrupted,{best:null,upper:10,checked:0,paused:true,unverified:5});
 const next=await searchInterval(10,v=>v===5?{ok:true}:notMeasured,current,interrupted);
 assert.equal(next.best.value,5);assert.equal(next.unverified,7.5);
});

test('preview follows a non-origin pivot, signed rotations and signed linear travel',()=>{
 const pose={motion:'rotate',angle:-180,origin:[4,2,3],axisVector:[0,0,10]};
 const point=new Vector3(4,4,3);
 assert(point.clone().applyMatrix4(poseMatrix(pose,.5)).distanceTo(new Vector3(6,2,3))<1e-7);
 assert(point.clone().applyMatrix4(poseMatrix(pose,1)).distanceTo(new Vector3(4,0,3))<1e-7);
 assert.deepEqual(point.applyMatrix4(poseMatrix({...pose,motion:'slide',travel:-9},1)).toArray(),[4,4,-6]);
 assert.equal(poseMatrix({...pose,axisVector:[0,0,0]},1),null);
 assert.equal(poseMatrix({...pose,angle:NaN},.5),null);
});
