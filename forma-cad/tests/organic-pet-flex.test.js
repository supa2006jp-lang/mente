import assert from 'node:assert/strict';
import test,{before} from 'node:test';
import {readFile} from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {kernelTimeout} from '../src/kernel-client.js';
import {cadMesh} from '../src/cad-mesh.js';
import {validCadShape} from '../src/cad-shape-check.js';
import {organicPreset} from '../src/organic-profile.js';
import {walk} from '../src/organic-quadruped.js';
import {kitPlan,validateKit} from '../src/organic-kit-plan.js';
import {bentParts} from '../src/organic-kit-bend.js';
import {assemblyParts,inspectMotion} from '../src/organic-kit-motion.js';
import {makeOrganic} from '../src/organic-tooling.js';
import {kitRecord,parseRecord} from '../src/organic-kit-record.js';
import {checkFrozen,swapSpec} from '../src/organic-kit-lock.js';
import {progressRecord,restoreProgress} from '../src/organic-kit-progress.js';
import {printSelection} from '../src/organic-kit-reprint.js';
import {kitBalance,saferFooting} from '../src/organic-kit-balance.js';
import {widenFeet} from '../src/organic-kit-stance.js';
import {kitContacts,wearContacts,trimRequests,checkBendPath} from '../src/organic-kit-contact.js';
import {reliefPlan} from '../src/organic-kit-trim.js';

before(async()=>{
 const file='../node_modules/replicad-opencascadejs/dist/replicad_single.wasm';
 R.setOC(await init({wasmBinary:await readFile(new URL(file,import.meta.url))}));
});
test('production kits have time for solid checks without extending interactive previews',()=>{
 const spec={type:'organic',kit:{moving:'full'}};
 assert.equal(kernelTimeout([],spec),600000);
 assert.equal(kernelTimeout([],{type:'organic',kit:{moving:'all'}}),300000);
 assert.equal(kernelTimeout([],{type:'organic',articulations:[{}]}),300000);
 assert.equal(kernelTimeout([],{type:'organicPreview',kit:spec.kit}),90000);
 assert.equal(kernelTimeout([{spec},{spec:{type:'reinforcementRibLayout'}}],{type:'replay'}),600000);
 assert.equal(kernelTimeout([{spec}],{type:'replay',start:1}),90000);
});
function pet(){
 const outfit={shirt:'vest',pack:'bag',fabric:'folds',hat:'cap',prop:'flower'};
 const kit={parts:['hat','face','shirt','pack','prop'],inlays:[],layout:'color',pin:3,depth:3,gap:.2,
  version:2,mood:'smile',moving:'all',fits:{hat:{gap:.25}}};
 return {...organicPreset('cat'),type:'organic',id:'pet',detail:'draft',outfit,kit};
}
function generate(s,bodies=new Map()){
 const outputs=[];
 const organic=makeOrganic(bodies,s,(id,shape,_,color)=>{
  const b=shape.boundingBox;
  try{
   assert.ok(validCadShape(shape),id);
   const volume=R.measureVolume(shape);assert.ok(volume>0);
   outputs.push({id,volume,bounds:b.bounds,...cadMesh(shape),materialColor:{color}});
  }finally{b.delete();}
 });
 return {outputs,analysis:{organic},spec:s};
}
test('14-joint rig assigns neck, tail and nested limb parents with printable motion and keyed accessories',async()=>{
 const s=pet();delete s.outfit.prop;delete s.outfit.hat;delete s.kit;
 walk(s,'stand');
 s.kit={...pet().kit,parts:['face','pack','shirt'],moving:'full'};delete s.kit.fits;
 const plan=kitPlan(s),joints=plan.filter(f=>f.joint);
 assert.equal(joints.length,14);
 const parent=k=>joints.find(v=>v.id===k).joint.parent;
 assert.equal(parent('frontAnkleL'),'elbowL');assert.equal(parent('rearAnkleR'),'kneeR');
 assert.equal(parent('elbowR'),'shoulderR');assert.equal(parent('kneeL'),'hipL');
 assert.equal(plan.find(p=>p.id==='face').owner,'neck');
 assert.throws(()=>validateKit({...s,kit:{...s.kit,parts:['tail']}}),/しっぽ/);
 const data=generate(s),parts=assemblyParts(data);
 assert.equal(parts.length,19);
 assert.equal((await inspectMotion(parts)).alerts.length,0);
 const m=bentParts(parts,{shoulderL:[12,0,0],neck:[0,17,0]});
 const at=k=>m[parts.findIndex(p=>p.key===k)];
 assert.ok(at('shoulderL').equals(at('frontAnkleL'))&&at('face').equals(at('neck')));
 assert.ok(!at('tailJoint').equals(at('neck')));
 assert.ok(parts.find(p=>p.key==='rearAnkleL').distance>parts.find(p=>p.key==='kneeL').distance);
 const record=await kitRecord(s,data);
 assert.equal(parseRecord(record).moving,'full');
 assert.equal(record.parts.filter(p=>p.ball).length,14);
 const balance=kitBalance(data);
 assert.equal(balance.contacts.length,4);
 assert.equal(balance.count,19);assert.ok(balance.margin>0);
 const stance=widenFeet(s,balance);assert.ok(stance.size>0);
});
test('relief in garment coordinates protects the host and clears the actual pose',async()=>{
 const s=pet();delete s.kit.fits;
 const before=generate(s),parts=assemblyParts(before),a={shoulderR:[0,60,0]},b={hipL:[-75,0,0]};
 const hits=[a,b].flatMap(p=>trimRequests(parts,p));
 const contact=kitContacts(parts,bentParts(parts,a));
 assert.ok(contact.wear.some(v=>v.mover==='prop'));
 assert.deepEqual(contact.wear,wearContacts(parts,bentParts(parts,a)));
 assert.deepEqual(kitContacts(parts,bentParts(parts,{})),{wear:[],other:[]});
 assert.equal(await checkBendPath(parts,a,()=>false),null);
 assert.deepEqual(await checkBendPath(parts,{shoulderR:[0,10,0]}),{steps:10});
 const check=await checkBendPath(parts,a);
 assert.ok(check.step>10&&check.step<60&&check.hits.length>0);
 assert.equal(check.pose.shoulderR[1],check.step);
 assert.ok(hits.some(p=>p.panel==='shirt'&&p.mover==='prop')&&hits.some(p=>p.mover==='hipL'));
 assert.throws(()=>reliefPlan(parts,[{...hits[0],panel:'main'}]),/部品/);
 assert.throws(()=>reliefPlan(parts,[{...hits[0],pose:{hipL:[-175,0,0]}}]),/角度/);
 assert.throws(()=>reliefPlan(parts,Array(13).fill(hits[0])),/12/);
 s.kit.reliefs=hits;
 const after=generate(s),out=assemblyParts(after);
 for(const pose of [a,b])assert.equal(wearContacts(out,bentParts(out,pose)).length,0);
 const diff=checkFrozen(await kitRecord(s,before),await kitRecord(s,after));
 assert.deepEqual(diff.changed.map(p=>p.key),['shirt']);
 assert.ok(after.outputs.find(o=>o.id==='pet-kit-shirt').volume<before.outputs.find(o=>o.id==='pet-kit-shirt').volume);
 const prior=kitBalance(after);
 s.kit.stance=widenFeet(s,prior);
 const adjusted=generate(s),report=kitBalance(adjusted);
 assert.ok(saferFooting(prior,report));
 assert.ok(!saferFooting(report,prior));
 assert.equal(report.contacts.length,2);
 const r1=await kitRecord(s,after),r2=await kitRecord(s,adjusted);
 assert.throws(()=>checkFrozen(r1,r2),/本体/);
});
function stamp(){
 const fit={pin:3,gap:.2,depth:3};
 return parseRecord({format:'forma-organic-fit',version:1,units:'mm',date:1,label:'sample',common:fit,parts:[
  {key:'main',name:'本体',color:'#aabb00',geometry:'a'.repeat(64)},
  {key:'face',owner:'main',name:'顔',color:'#aafcee',geometry:'b'.repeat(64),seat:'c'.repeat(64),fit},
  {key:'hat',owner:'main',name:'帽子',color:'#ff9911',geometry:'d'.repeat(64),seat:'e'.repeat(64),fit}
 ]});
}
test('the locked editor refuses changed hosts, ports and dimensions while letting an accessory change',()=>{
 const s=pet(),kept=structuredClone(s);
 const changed=swapSpec(s,{hat:'silk',prop:'heart',face:'angry',shirt:'pouch'});
 assert.deepEqual(s,kept);assert.equal(changed.kit.mood,'angry');assert.equal(changed.outfit.hat,'silk');
 assert.throws(()=>swapSpec(s,{pin:4}));assert.throws(()=>swapSpec(s,{hat:'none'}));
 const a=stamp(),b=stamp();
 b.parts[2].geometry='7'.repeat(64);
 assert.equal(checkFrozen(a,b).changed.length,1);
 for(const f of [b=>b.parts[0].geometry='f'.repeat(64),b=>b.parts[1].seat='9'.repeat(64),b=>b.common.gap=.16,
  b=>b.parts[1].fit.pin=4,b=>b.parts[2].owner='face',b=>b.parts.pop()]){
  const v=stamp();f(v);assert.throws(()=>checkFrozen(a,v),/本体/);
 }
});
test('selective print distinguishes saved, printed, failed and modified parts and rejects unrelated progress',()=>{
 const a=stamp(),b=stamp(),v=progressRecord(a,new Map([['main','printed'],['hat','failed']]));
 const known=restoreProgress(a,v);
 assert.deepEqual([...known],[['main','printed'],['face','todo'],['hat','failed']]);
 const failed=v.parts.filter(p=>p.status==='failed');
 assert.deepEqual(printSelection(a,failed).changed.map(p=>p.key),['hat']);
 assert.throws(()=>printSelection(a,[...failed,...failed]));assert.throws(()=>printSelection(a,[]));
 b.parts[2].color='#feddee';b.parts[1].seat='1'.repeat(64);
 assert.deepEqual([...restoreProgress(b,v)],[['main','printed']]);
 b.parts[0].geometry='3'.repeat(64);assert.throws(()=>restoreProgress(b,v));
 assert.throws(()=>restoreProgress(a,{...v,parts:[...v.parts,v.parts[0]]}));
 assert.throws(()=>restoreProgress(a,{...v,parts:[{...v.parts[0],status:'other'}]}));
});
