import assert from 'node:assert/strict';
import test from 'node:test';
import {sectionModel,readSection,scanSections,layerZ} from '../src/organic-slices.js';
import {organicPreset} from '../src/organic-profile.js';
import {organicSurface} from '../src/organic-field.js';

function box(id,x,y,z,w,d,h){
 const vertices=Array.from({length:8},(_,k)=>[x+(k&1?w:0),y+(k&2?d:0),z+(k&4?h:0)]).flat();
 const triangles=[0,3,1,0,2,3,4,5,7,4,7,6,0,1,5,0,5,4,1,3,7,1,7,5,3,2,6,3,6,7,2,0,4,2,4,6];
 return {id,vertices,triangles};
}
test('XY scan fills exactly once through diagonal seams and masks an eye only to its requested depth',async()=>{
 const ref=box('base',-5,-5,-1,10,10,4);
 const s={regions:[{id:1,ink:1,name:'目',center:[0,-5,1],normal:[0,-1,0],right:[1,0,0],depth:1,width:2,height:2,kind:'oval'}]};
 const m=sectionModel(s,ref);
 assert.equal(m.count,20);assert.equal(layerZ(m,1),-.9);
 const ids=readSection(m,10);
 assert.equal(ids.filter(Boolean).length,10000);
 assert.ok(Math.abs(ids.filter(x=>x===2).length-200)<11);
 assert.deepEqual((await scanSections(m)).problems,[]);
 assert.throws(()=>readSection(m,0));assert.throws(()=>sectionModel(s,ref,{layerHeight:0}));
});
test('coloured BRep pieces preserve spans, report missing and floating eyes, and isolated tiny inlays',async()=>{
 const proof={outputs:[box('main',0,0,0,10,10,4),box('o-region-1',12,1,2,2,3,1),box('o-region-2',4,2,4,.2,1,1),box('o-region-3',4,4,4.8,1,1,.04)]};
 const m=sectionModel({},null,{proof});
 const {problems}=await scanSections(m);
 const warns=(code,kind)=>problems.some(p=>p.code===code&&p.kind===kind);
 assert.ok(warns(2,'loose'));assert.ok(warns(3,'thin'));assert.ok(!warns(3,'loose')&&!warns(3,'start'));assert.ok(warns(4,'absent'));
 assert.equal(await scanSections(m,{active:()=>false}),null);
});
test('disconnected mirrored colour and supported onset are distinguished; plates can be checked separately',async()=>{
 const outputs=[box('body',-1,0,0,5,5,1),box('a-region-1',-1,0,1,2,2,1),box('stem',190,0,0,2,2,5)];
 outputs[1].shapeMetrics={solids:2};
 const packing={plates:[{placements:[{members:['body','a-region-1']}]},{placements:[{members:['stem']}]}]};
 const proof={outputs,analysis:{organic:{packing}}};
 const m=sectionModel({},null,{proof});
 assert.equal(m.size[0],5);assert.equal(m.plates,2);
 const {problems}=await scanSections(m);
 assert.deepEqual(problems.map(p=>p.kind),['missing']);
 const n=sectionModel({},null,{proof,plate:1});assert.equal(n.count,25);assert.equal(n.items.length,2);
});
test('all coloured regions of the cub are visible in the all-layer pass',async()=>{
 const s=organicPreset('cub'),m=sectionModel(s,organicSurface(s),{layerHeight:.2,nozzle:.4});
 const result=await scanSections(m);
 assert.equal(result.marks.length,m.items.length-2);
 assert.ok(!result.problems.some(p=>p.kind==='loose'));
});
