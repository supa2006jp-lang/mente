import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import * as R from 'replicad';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {runOperation} from '../src/kernel.js';
import {defaults,validateProject} from '../src/geometry.js';
import {createBossSectionModel} from '../src/boss-joint-section.js';
import {b4Settings} from '../src/boss-b4-profile.js';
import {measureFinish} from '../src/command-finish.js';

R.setOC(await init({wasmBinary:await fs.readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
const base={...defaults,id:'block',kind:'extrusion',name:'本体',profile:'rect',width:60,height:40,depth:30};
const spec={type:'bossJoint',id:'joint',pinStyle:'b4',target:'block',mode:'split',plane:'XY',
 offset:15,count:2,bossWall:1.6,bossHeight:8,spacing:0,offsetU:0,offsetV:0,pose:'print'};
const close=(a,b)=>assert.ok(Math.abs(a-b)<.0001,a+' != '+b);
function validateOutput(o,print=false,key=false){
 const s=R.deserializeShape(o.brep).asShape3D();
 const check=new (R.getOC().BRepCheck_Analyzer)(s.wrapped,true,false),solids=s.solids;
 const bbox=s.boundingBox;
 try{
  assert.ok(check.IsValid());assert.equal(solids.length,1);
  const [lo,hi]=bbox.bounds;
  if(print)close(lo[2],0);
  if(key){
   close(R.measureVolume(s),345.22517376);
   if(print)close(hi[2],4.48);
   const ext=hi.map((v,i)=>v-lo[i]).sort((a,b)=>a-b);
   [4.48,7.2,16.86].forEach((v,i)=>close(v,ext[i]));
  }
  return [lo,hi];
 }finally{bbox.delete();s.delete();check.delete();solids.forEach(b=>b.delete());}
}
function verify(p,history=[base]){
 const {outputs,analysis:a,...rest}=runOperation(history,p);
 assert.equal(outputs.length,p.count+2);
 const print=p.pose==='print';
 assert.equal(a.b4.widthAxis,p.keyAxis==='short'?1-a.layout.long:a.layout.long);
 let edge=-Infinity;
 outputs.forEach((o,i)=>{
  const [min,max]=validateOutput(o,print,i>=2);
  if(print){assert.ok(min[0]>edge);edge=max[0];}
  if(i>=2)assert.equal(o.id,p.id+'-b4-'+(i-1));
 });
 close(a.overlap,0);
 const result={outputs,analysis:a,...rest},section=createBossSectionModel(result);
 try{
  for(let i=0;i<p.count;i++){
   const view=section.slice(i);
   assert.equal(view.horizontal,a.b4.widthAxis);
   assert.ok(view.parts[2+i].segments.length>0);
   const z=view.parts[2+i].segments.filter((_,j)=>j%3===2);
   close(Math.min(...z),-8.43);close(Math.max(...z),8.43);
   assert.ok(a.offset-a.positions[i].root>=a.b4.sockets[0].depth+1.1999);
   assert.ok(a.positions[i].pinRoot-a.offset>=a.b4.sockets[1].depth+1.1999);
  }
 }finally{section.dispose();}
 const f={kind:'cadop',id:p.id,spec:p,name:'B4',...result};
 validateProject({format:'forma-cad',version:1,features:[...history,f]});
 console.log('PASS',p.mode,p.plane,p.pose,p.count,p.keyFit||'tail',p.keyAxis||'long');
 return f;
}
assert.deepEqual(b4Settings().sockets.map(s=>s.width),[6.74,6.74]);
assert.deepEqual(b4Settings({keyFit:'mask'}).sockets.map(s=>s.width),[6.57,6.88]);
for(const invalid of [{keyFit:'other'},{keyAxis:'Z'},{keyAdjustment:-.15},{keyAdjustment:NaN}]){
 assert.throws(()=>b4Settings(invalid));
}
const fitRows=measureFinish('boss-joint-dialog',{pinStyle:'b4',keyFit:'mask',keyAdjustment:'0'});
assert.equal(fitRows[0].value,6.57);
assert.throws(()=>runOperation([base],{...spec,offset:8.5}),/B4/);
assert.throws(()=>runOperation([base],{...spec,offset:21.2}),/B4/);
assert.throws(()=>runOperation([base],{...spec,jointPositions:[[0,0],[1,0]]}),/B4/);
const printed=verify(spec);
verify({...spec,plane:'YZ',offset:0,count:1,keyFit:'mask',keyAxis:'short',keyAdjustment:-.05});
verify({...spec,plane:'XZ',offset:0,count:4,keyAdjustment:.10,spacing:15});
verify({...spec,count:1,shellEnabled:true,shellThickness:2,pose:'assembled',reinforcement:'ribs',keyFit:'mask'});
const cutSpec={type:'split',target:base.id,id:'upper',plane:'XY',offset:15};
const cut={kind:'cadop',id:'upper',name:'split',spec:cutSpec,...runOperation([base],cutSpec)};
const pair=verify({...spec,mode:'pair',pinTarget:'upper',pose:'assembled',jointPositions:[[-10,1],[9,4]],keyFit:'mask'},[base,cut]);
assert.deepEqual(pair.outputs.slice(0,2).map(o=>o.id),[base.id,'upper']);
for(const [mode,count] of [['keyOnly',1],['keySample',3]]){
 const {outputs}=runOperation([],{id:'test',type:'bossFitTest',pinStyle:'b4',testMode:mode,keyFit:'mask'});
 assert.equal(outputs.length,count);
 outputs.forEach((o,i)=>validateOutput(o,true,i===count-1));
}
const replay=runOperation([base,printed],{type:'replay',start:1,before:[base,printed]});
assert.deepEqual(replay.features.at(-1).outputs.map(o=>o.id),printed.outputs.map(o=>o.id));
console.log('PASS B4 fit and spare, all print poses, geometry, section, project validation and replay');
