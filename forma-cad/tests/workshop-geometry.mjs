import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {runOperation} from '../src/kernel.js';
import {serializeCadShape} from '../src/cad-serialization.js';
R.setOC(await init({wasmBinary:await fs.readFile(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url))}));
const box=(x,w)=>R.makeBox([x,-10,0],[x+w,10,10]);
function hole(x){
 const a=box(-10,20),b=R.makeCylinder(2,20,[x,0,-4]);
 try{return a.cut(b);}finally{a.delete();b.delete();}
}
const history=entries=>Object.entries(entries).map(([id,s])=>{
 try{return {id,kind:'cadop',name:id,spec:{type:'import',id},remove:[],outputs:[{id,brep:serializeCadShape(s)}]};}
 finally{s.delete();}
});
const base=history({a:hole(0),b:box(10.2,4)});
const prev=history({a:hole(3),b:box(10.3,3)});

const region={id:'protect',target:'a',label:'穴',shape:'box',size:[17,16,12],center:[0,0,5],mode:'both'};
const inspect=(after,r=region)=>runOperation(base,{type:'protectedVolumes',guards:[r],after}).warnings;
assert.deepEqual(inspect(base),[]);
assert.deepEqual(inspect(prev,{...region,center:[-8,0,5],size:[1,3,6]}),[]);
const moved=inspect(prev)[0];
assert(moved.loss>103&&Math.abs(moved.gain-moved.loss)<.00001);
assert(inspect(prev,{...region,shape:'Z',size:[6,6,10]})[0].gain>103);
assert(inspect([{...base[1]}])[0].missing);
console.log('PASS protected holes, removal, equal-volume edits');
const swap=runOperation(base,{type:'restoreShape',id:'swap',oldId:'a',target:'a',previous:prev,revision:'r01'});
assert.equal(swap.outputs.length,1);assert.equal(swap.outputs[0].id,'a');assert.equal(swap.remove.length,0);
const updated=runOperation([...base,{kind:'cadop',id:'swap',...swap}],{type:'trialReview',previous:prev}).rows;
assert.equal(updated[0].state,'same');assert.equal(updated[1].state,'changed');
console.log('PASS restore one independent solid, retained neighbour');

import {balanceReport} from '../src/balance.js';
const mass=runOperation(history({block:box(-10,20)}),{type:'trialParts',mass:true}).parts;
const balance=balanceReport(mass,{density:1});
assert(Math.abs(balance.total-4)<1e-6);
assert.equal(balance.stable,true);assert(Math.abs(balance.margin-10)<1e-6);
assert(Math.abs(balance.angle-63.43494882)<1e-4);
const lean=balanceReport(mass,{density:1,load:4,at:[30,0,25]});
assert(!lean.stable&&lean.direction==='+X'&&Math.abs(lean.margin+5)<1e-6);
console.log('PASS exact mass, footprint and off-axis load');

const mechanism=history({latch:R.makeBox([0,-1,0],[3,1,4]),door:R.makeBox([-10,-1,0],[-2,1,4]),floor:R.makeBox([-12,-30,-5],[12,30,-.5])});
const up={label:'外す',motion:'slide',targets:['latch'],axisVector:[0,15,0],travel:12};
const across={label:'開く',motion:'slide',targets:['door'],axisVector:[1,0,0],travel:14};
const rotate={label:'戻す',motion:'rotate',targets:['latch'],axisVector:[0,0,1],origin:[0,0,0],angle:-90};
const inspectSteps=steps=>runOperation(mechanism,{type:'motionSequence',steps}).reports;
assert(inspectSteps([across])[0].first>1.99);
assert(inspectSteps([up,across]).every(r=>r.first===null));
assert(inspectSteps([up,across,rotate])[2].first<0);
console.log('PASS moving latch, slider clearance and rotated previous pose');

const dial=history({dial:R.makeCylinder(130,9)}),splitOpts={id:'kit',type:'plateSplit',target:'dial',bed:[180,180,180],margin:3,clearance:.2,diameter:3,width:9,depth:4,orient:true};
for(const joint of ['none','pin','dovetail']){
 const split=runOperation(dial,{...splitOpts,joint});
 const plan=split.analysis.plateSplit;
 assert.equal(plan.cells.length,4);assert.equal(plan.seams.length,4);
 assert.deepEqual(plan.grid.counts,[2,2,1]);
 assert(plan.seams.every(s=>s.kind===joint));
 assert.equal(plan.groups,joint==='none'?4:1);
 assert(plan.plates.flatMap(p=>p.placements).length===4);
 assert(split.outputs.every(o=>!!o.brep&&o.shapeMetrics.solids===1));
 console.log('PASS split Ø260',joint,plan.grid.orientation,plan.plates.length,plan.seams.map(s=>s.places?.length||s.direction));
}

const thin=history({dial:R.makeBox([-105,-20,0],[105,20,1.4])});
assert.throws(()=>runOperation(thin,{...splitOpts,joint:'pin'}),/壁|分割/);
const plain=runOperation(thin,{...splitOpts,joint:'pin',allowPlain:true});
const plainPlan=plain.analysis.plateSplit;
assert.equal(plainPlan.groups,2);assert(plainPlan.seams[0].reason);
assert(Math.abs(plain.outputs.reduce((sum,p)=>sum+p.shapeMetrics.volume,0)-210*40*1.4)<.0001);
console.log('PASS thin wall pin failure is atomic and optional plain seams report disconnected pieces');
const comp=(mode,up='z+')=>runOperation(base,{type:'bedCompensation',id:'foot',targets:['a'],distance:.25,mode,orientations:{a:up}});
const outer=comp('outside'),inner=comp('inside'),all=comp('both');
const report=r=>r.analysis.bedCompensation[0];
assert.equal(report(inner).edges,1);assert.equal(report(outer).edges,4);
assert(Math.abs(report(all).removed-report(outer).removed-report(inner).removed)<.00001);
assert.equal(report(comp('both','x-')).edges,4);
assert.throws(()=>comp('inside','y+'),/内周/);
console.log('PASS bed-side compensation, outside and inner bore',report(all).removed);

const small=history({button:R.makeCylinder(6,4),block:box(10,8),ring:hole(0),ball:R.makeSphere(4)});
const sprue={type:'sprueFrame',targets:small.map(f=>f.id),id:'kit',bed:[180,180,180],margin:3,space:3,width:.85,height:.6};
const tree=runOperation(small,sprue);
assert.equal(tree.outputs.length,1);assert.equal(tree.outputs[0].shapeMetrics.solids,1);
assert.deepEqual(tree.remove,sprue.targets);
assert.equal(tree.analysis.sprueFrame.groups[0].members.length,4);
console.log('PASS connected numbered sprue',tree.outputs[0].shapeMetrics.bounds);
