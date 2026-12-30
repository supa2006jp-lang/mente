import assert from 'node:assert/strict';
import test,{before} from 'node:test';
import {readFile} from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {cadMesh} from '../src/cad-mesh.js';
import {validCadShape} from '../src/cad-shape-check.js';
import {organicPreset} from '../src/organic-profile.js';
import {walk} from '../src/organic-quadruped.js';
import {kitPlan,validateKit} from '../src/organic-kit-plan.js';
import {bentParts,bendHits} from '../src/organic-kit-bend.js';
import {assemblyParts,inspectMotion} from '../src/organic-kit-motion.js';
import {makeOrganic} from '../src/organic-tooling.js';
import {kitRecord,differences,parseRecord,recalledFits,readPrintRecord,shapeStamp} from '../src/organic-kit-record.js';
import {deltaKit} from '../src/organic-kit-reprint.js';

before(async()=>{
 const file='../node_modules/replicad-opencascadejs/dist/replicad_single.wasm';
 R.setOC(await init({wasmBinary:await readFile(new URL(file,import.meta.url))}));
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
test('detachable parts keep shared offsets across styles, select valid hosts and prevent duplicate facial inserts',()=>{
 const s=pet(),rows=kitPlan(s);
 assert.equal(rows.find(f=>f.id==='prop').owner,'shoulderR');assert.equal(rows.filter(f=>f.joint).length,4);
 const {origin,loop,fit}=rows.find(p=>p.id==='hat');assert.equal(fit.gap,.25);
 s.outfit.hat='silk';s.outfit.hand='left';s.kit.mood='sleep';s.kit.adjust=-.05;
 const next=kitPlan(s);
 assert.equal(next.find(f=>f.id==='prop').owner,'shoulderL');
 const hat=next.find(f=>f.id==='hat');assert.deepEqual(hat.origin,origin);assert.deepEqual(hat.loop,loop);
 assert.equal(next.find(p=>p.id==='face').decor.style,'sleep');
 assert.equal(next.find(p=>p.joint).joint.diameter,rows.find(p=>p.joint).joint.diameter);
 assert.ok(next.find(p=>p.joint).joint.mouth<rows.find(p=>p.joint).joint.mouth);
 s.kit.inlays=[1];assert.throws(()=>validateKit(s),/顔/);s.kit.inlays=[];
 s.kit.adjust=.5;assert.throws(()=>validateKit(s),/球受け/);delete s.kit.adjust;
 s.articulations=[{kind:'neck',center:[0,-1,40],span:[49,43],axis:'z+'}];
 assert.throws(()=>validateKit(s),/手動/);delete s.kit.moving;
 assert.equal(kitPlan(s).find(f=>f.id==='hat').owner,'ball1');
});
test('quadruped vest mounts at the two sides, carrier on top, all limbs independent',()=>{
 const s=pet();delete s.kit;delete s.outfit.prop;walk(s,'stand');
 s.kit={...pet().kit,parts:['face','shirt','hat','pack']};
 const plan=kitPlan(s);
 assert.equal(plan.filter(p=>p.joint).length,4);
 assert.deepEqual(plan.filter(p=>p.id.startsWith('flank')).map(p=>p.normal[0]),[1,-1]);
 assert.ok(plan.find(p=>p.id==='pack').normal[2]>.9);
 s.quad.name='lie';assert.throws(()=>validateKit(s),/四足/);
});
test('CAD kit keeps the hand prop attached as the arm turns and saves a matching, reusable print record',async()=>{
 const s=pet(),data=generate(s),parts=assemblyParts(data),scene=await inspectMotion(parts);
 assert.equal(parts.length,10);assert.equal(scene.alerts.length,0);
 const matrices=bentParts(parts,{shoulderR:[38,0,0]});
 const at=key=>matrices[parts.findIndex(p=>p.key===key)];
 assert.deepEqual(at('shoulderR'),at('prop'));assert.notDeepEqual(at('prop'),at('main'));
 assert.deepEqual(at('hat'),at('main'));assert.deepEqual(bendHits(parts,matrices),[]);
 const record=await kitRecord(s,data,'印刷済み');
 assert.deepEqual(parseRecord(JSON.parse(JSON.stringify(record))),record);
 assert.equal(recalledFits(record).fits.hat.gap,.25);assert.equal(record.parts.filter(p=>p.ball).length,4);
 const copy=await readPrintRecord({format:'forma-cad',features:[data]});
 assert.equal(differences(record,copy).changed.length,0);
 await assert.rejects(()=>deltaKit({reference:record,record:copy,current:()=>true,signal:new AbortController().signal}),/ありません/);
 const damaged=structuredClone(record);damaged.parts[1].fit.gap=0;
 assert.throws(()=>parseRecord(damaged));damaged.parts[1].fit.gap=.26;damaged.parts[1].owner='hat';
 assert.throws(()=>parseRecord(damaged));
 const newer=structuredClone(record),hat=newer.parts.find(p=>p.key==='hat');
 hat.color='#44665a';newer.parts=newer.parts.filter(p=>p.key!=='face');
 const d=differences(record,newer);
 assert.deepEqual(d.changed.map(p=>p.why),[['色']]);assert.deepEqual(d.removed.map(p=>p.key),['face']);
 assert.equal(d.mounts.length,0);hat.seat='a'.repeat(64);
 assert.equal(differences(record,newer).mounts.length,1);
});
test('three replacement masks share the keyed seat but have different real engraving',()=>{
 const s=pet();s.kit.faceSet=true;
 const {outputs,analysis:{organic:info}}=generate(s);
 assert.equal(outputs.length,3);assert.equal(new Set(outputs.map(p=>p.volume.toFixed(2))).size,3);
 assert.equal(info.packing.plates.length,1);assert.ok(outputs.every(o=>Math.abs(o.bounds[0][2])<.001));
 assert.deepEqual(info.partNames.map(p=>p.section),['kit-face-smile','kit-face-angry','kit-face-sleep']);
});
test('only selected B-reps enter the replacement plates, with no editing of source shapes',()=>{
 const bodies=new Map([['a',R.makeBox([50,0,-4],[60,5,4])],['b',R.makeBox([20,25,13],[30,28,22])]]);
 try{
  const a={source:'a',normal:[0,-1,0],name:'服',color:'#ffa641'};
  const s={type:'organic',id:'reprint',mode:'kitPrint',pieces:[a]};
  const output=generate(s,bodies);assert.equal(output.outputs.length,1);
  const [lo,hi]=output.outputs[0].bounds;
  assert.ok(Math.abs(lo[2])<.001&&Math.abs(hi[2]-5)<.001);assert.equal(output.analysis.organic.packing.plates.length,1);
  assert.equal(output.analysis.organic.partNames[0].source,'a');
  assert.ok(Math.abs(R.measureVolume(bodies.get('a'))-400)<.001);
  s.pieces.push({...a});assert.throws(()=>generate(s,bodies),/選び直して/);
  s.pieces[1]={...a,source:'b',color:'#397abc'};assert.equal(generate(s,bodies).analysis.organic.packing.plates.length,2);
 }finally{for(const b of bodies.values())b.delete();}
});
test('print comparison ignores the diagonal of a quad, still catches edge geometry, holes and invalid records',async()=>{
 const vertices=[-5,-3,0,5,-3,0,5,3,0,-5,3,0],a={vertices,triangles:[0,1,2,0,2,3]},b={vertices,triangles:[3,2,1,3,1,0]};
 const before=await shapeStamp(a);
 assert.equal(before,await shapeStamp(b));
 assert.notEqual(before,await shapeStamp({...b,triangles:[0,1,2]}));
 vertices[1]+=.01;assert.notEqual(before,await shapeStamp(b));
 await assert.rejects(()=>shapeStamp({...b,triangles:[0,1,9]}));
 assert.throws(()=>parseRecord({format:'forma-organic-fit',parts:[]}));
});
