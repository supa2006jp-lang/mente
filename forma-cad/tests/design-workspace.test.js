import test from 'node:test';
import assert from 'node:assert/strict';
import {unzipSync} from 'three/addons/libs/fflate.module.js';
import {commandContext,recommendedCommands} from '../src/design-toolbar.js';
import {readDesignRevision,revisionName,revisionLabel} from '../src/design-revisions.js';
import {jobFeature} from '../src/design-jobs.js';
import {DesignCompute,inputGuard,capacity} from '../src/design-compute.js';
import {testedLimit,simpleCorrections} from '../src/design-rescue.js';
import {suggestion,fitSamples} from '../src/design-learning.js';
import {motionStatus,assemblyOrder,routePlan,retentionWarnings,measuredRetention} from '../src/design-assembly.js';
import {partStats,packageZip} from '../src/design-package.js';
import {practiceStep} from '../src/design-practice.js';
import {localKernelHistory} from '../src/kernel-scope.js';

const block=(id,width=10)=>({kind:'extrusion',profile:'rect',id,width,operation:'new'});
const cut=(id,target)=>({id,target,kind:'extrusion',operation:'cut',depth:3});
const fillet={type:'fillet',id:'trial',target:'a',radius:2};

test('toolbar preserves the complete catalog and prioritizes relevant actions',()=>{
 assert.equal(commandContext({count:1,face:true}),'face');
 assert.equal(commandContext({count:2,face:true}),'assembly');
 assert.equal(commandContext({count:1,edge:true,sketch:true}),'sketch');
 assert.equal(commandContext({count:1}),'body');
 const result=recommendedCommands('face',{'move-tool':30,'solid-tool':50,'new-circle':70});
 assert.deepEqual(result.slice(0,4),['advanced-tools','solid-tool','cut-tool','move-tool']);
 assert.equal(new Set(result).size,result.length);
 assert.ok(!result.includes('new-circle'));
 assert.ok(recommendedCommands('assembly').includes('join-tool'));
});
test('versions retain identity without accumulating duplicate suffixes',()=>{
 const ref={project:'a12345678',id:'b12345678',version:1};
 assert.deepEqual(readDesignRevision({...ref,other:44}),ref);
 assert.equal(readDesignRevision({...ref,id:'../input'}),null);
 assert.equal(revisionName('取付板.02_R09',10),'取付板.02_R10');
 assert.equal(revisionLabel(102),'R102');
});
test('commit guard includes upstream input, removal, operation and dependent bodies',()=>{
 const a=block('a'),b=block('b'),c=cut('c','a'),features=[a,b,c];
 const valid=inputGuard(features,fillet);
 assert.equal(valid([a,b,c,block('d')]),true);
 assert.equal(valid([a,block('b',42),c]),true);
 assert.equal(valid([block('a',11),b,c]),false);
 assert.equal(valid([a,b]),false);
 assert.equal(valid([...features,cut('e','a')]),false);
 assert.equal(valid([...features,{id:'f',kind:'cadop',spec:{type:'deleteBodies'},outputs:[],remove:['a']}]),false);
 assert.equal(valid([...features,{...block('f'),spec:{type:'linkedCopy',target:'b'}}]),false);
 assert.equal(valid([...features,{...cut('e','__all_bodies__'),cutAllBodies:true}]),false);
 const native={kind:'cadop',id:'op',outputs:[{id:'a',brep:'before'}],remove:[],spec:{type:'sphere'}};
 const proof=inputGuard([native],fillet);
 assert.equal(proof([{...native,outputs:[{id:'a',brep:'after'}]}]),false);
 assert.equal(proof([{...native,outputs:[{id:'a',brep:'before'}]}]),true);
});
test('background queue cannot apply a partial fillet or silently join disconnected bodies',()=>{
 const job={spec:{...fillet,partialMode:'offer'},name:'test'};
 const result={outputs:[{id:'a'}],remove:[]};
 assert.throws(()=>jobFeature(job,{...result,analysis:{partialFillet:{}}}),/フィレット/);
 assert.throws(()=>jobFeature(job,{...result,analysis:{connectionCheck:{bodies:[{count:2}]}}}),/離れた/);
 assert.equal(jobFeature(job,result).spec.partialMode,undefined);
 assert.equal(job.spec.partialMode,'offer');
});
test('local computation reduces exact input, and global or malformed operations retain the source',()=>{
 const a=block('a'),b=block('b'),c=block('c'),history=[a,b,c];
 for(const type of ['enclose','coilJoint','split']){
  assert.deepEqual(localKernelHistory(history,{type,target:'a',plane:'XY'}),[a]);
 }
 assert.deepEqual(localKernelHistory(history,{type:'join',target:'a',others:['c']}),[a,c]);
 assert.equal(localKernelHistory(history,{type:'join',target:'a'}),history);
 assert.equal(localKernelHistory(history,{type:'split',target:'b',plane:'SELECTED'}),history);
 assert.deepEqual(localKernelHistory(history,{type:'machiningValueTrial',operation:fillet}),[a]);
});
test('running jobs yield their slot and invalidate superseded work before dispatch',async()=>{
 assert.equal(capacity({cores:12,memory:8}),3);
 assert.equal(capacity({cores:12,memory:8,hidden:true}),1);
 assert.equal(capacity({cores:8,memory:3}),1);
 const scheduler=new DesignCompute({hardwareConcurrency:2,deviceMemory:8});
 let release,keep=true;const calls=[];
 const active=scheduler.run(()=>new Promise(resolve=>release=resolve));
 await Promise.resolve();
 const old=scheduler.run(()=>calls.push('old'),{latest:()=>keep}).catch(e=>e.code);
 const bg=scheduler.run(()=>calls.push('background'));
 const high=scheduler.run(()=>calls.push('latest'),{priority:2});
 keep=false;release();await Promise.all([active,bg,high]);
 assert.equal(await old,'cancelled');assert.deepEqual(calls,['latest','background']);
});
test('preview memo is bounded and isolates the live result from cached geometry',async()=>{
 const scheduler=new DesignCompute(),a=block('a');
 let count=0;
 const calculate=async()=>({outputs:[{id:'a',vertices:[++count,1,2]}]});
 const load=(features,spec=fillet)=>scheduler.preview(features,spec,calculate,()=>true);
 const first=await load([a]);first.outputs[0].vertices[0]=-1;
 assert.equal((await load([a,block('unused')])).outputs[0].vertices[0],1);
 assert.equal((await load([block('a',22)])).outputs[0].vertices[0],2);
 for(let radius=3;radius<10;radius++)await load([a],{...fillet,radius});
 assert.equal(scheduler.history.length,4);
 scheduler.clear();assert.equal(scheduler.history.length,0);
 scheduler.budget=8192;
 await load([{kind:'cadop',id:'big',outputs:[{id:'a',brep:'abc'.repeat(5000)}],remove:[]}]);
 assert.equal(scheduler.history.length,0);
});
test('correction result is from a tested candidate, including interrupted and impossible cases',async()=>{
 const checked=[];
 const found=await testedLimit(80,async n=>{if(n<25){checked.push(n);return {known:n};}});
 assert.equal(found.value,Math.max(...checked));assert.equal(found.result.known,found.value);
 assert.ok(found.value>24.8&&found.value<25);
 assert.equal(await testedLimit(10,async()=>false),null);
 assert.equal(await testedLimit(10,async()=>true,()=>false),null);
 const fields={'hole-diameter':6,'hole-depth':4,'hole-counterbore':true,'hole-counterbore-diameter':4,'hole-counterbore-depth':6};
 assert.deepEqual(simpleCorrections('hole',id=>fields[id]).map(c=>c.value),[8,2]);
});
test('learning separates material, printer, nozzle and command, bracketing opposite ratings',()=>{
 const p={printer:'A1 mini',material:'PETG',nozzleDiameter:.6};
 const item={kind:'ballJoint',key:JSON.stringify(['A1 mini','PETG',.6]),rating:'tight',value:.2};
 assert.equal(fitSamples([item],p,'ballJoint').length,1);
 for(const value of [{printer:'A1'},{material:'PLA'},{nozzleDiameter:.4}]){
  assert.equal(fitSamples([item],{...p,...value},'ballJoint').length,0);
 }
 assert.equal(fitSamples([item],p,'snapLid').length,0);
 assert.equal(suggestion([item],'ballJoint').value,.25);
 assert.equal(suggestion([item,{rating:'loose',value:.26}],'ballJoint').value,.23);
 assert.equal(suggestion([{rating:'tight',value:.8}],'ballJoint').value,null);
 assert.equal(suggestion([{rating:'ok',value:.22}],'thread').value,.22);
});
test('assembly route checks direction, incomplete checks, retention and engagement',()=>{
 const low={id:'low',low:[0,0,0],high:[10,10,10]},top={id:'top',low:[0,0,20],high:[10,10,30]},both=[low,top];
 assert.deepEqual(routePlan(low,both,'+Z').blockers,['top']);
 assert.deepEqual(routePlan(low,both,'-Z').blockers,[]);
 assert.equal(assemblyOrder(both).steps.length,2);
 assert.equal(assemblyOrder([low,{...low,id:'overlap'}]).unresolved.length,2);
 assert.equal(motionStatus({rows:[{complete:false}]},' mm').warning,true);
 const h={foundation:'side',overlap:.18,retention:'standard',axialClearance:.4,latch:{overlap:.5}};
 assert.equal(retentionWarnings([{name:'蓋',outputs:[{id:'top'}],analysis:{offsetHinge:h}}],new Set(['top']),{nozzleDiameter:.6}).length,2);
});
test('assembly retention comes from the generated connection, not preset names',()=>{
 const boss={spec:{type:'bossJoint',pinStyle:'snap',snapEngagement:'standard'},analysis:{holeDiameter:5.4,snap:{headDiameter:5.6}}};
 assert(Math.abs(measuredRetention(boss).value-.1)<1e-6);
 const b4={spec:{type:'bossJoint'},analysis:{b4:{head:7.2,sockets:[{width:6.57},{width:6.88}]}}};
 assert(Math.abs(measuredRetention(b4).value-.16)<1e-6);
 const lid={outputs:[{id:'a'}],spec:{type:'snapLid',ridge:.6,clearance:.55},analysis:{retention:-.01}};
 assert.equal(measuredRetention(lid).value,-.01);
 assert.match(retentionWarnings([lid],new Set(['a']),{nozzleDiameter:.6})[0],/掛かりがありません/);
});
test('ZIP retains Unicode filenames and original binary bytes, and supports cancellation',async()=>{
 const bytes=new Uint8Array([0,1,2,255]);
 const zip=await packageZip([['部品_R01.3mf',bytes],['部品_R01.csv','部品']]);
 const content=unzipSync(new Uint8Array(await zip.arrayBuffer()));
 assert.deepEqual(content['部品_R01.3mf'],bytes);
 assert.equal(new TextDecoder().decode(content['部品_R01.csv']),'部品');
 await assert.rejects(packageZip([['取消',bytes]],()=>{throw Error('cancel');}),/cancel/);
 const tetra=partStats({vertices:[0,0,0,1,0,0,0,1,0,0,0,1],triangles:[1,2,3,0,2,1,0,1,3,0,3,2]});
 assert.deepEqual(tetra.size,[1,1,1]);assert.equal(tetra.volume,1/6);
});
test('practice steps follow the live command and require actual undo and redo',()=>{
 assert.equal(practiceStep('hole',{})[2],'#cut-tool');
 assert.equal(practiceStep('hole',{hole:true})[2],'point');
 assert.equal(practiceStep('hole',{hole:true,placed:true,diameter:8})[2],'#hole-apply');
 assert.equal(practiceStep('fillet',{made:true})[2],'#undo');
 assert.equal(practiceStep('extrusion',{undone:true})[2],'#redo');
 assert.equal(practiceStep('extrusion',{complete:true})[0],'完了');
});
