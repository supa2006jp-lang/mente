import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {runOperation} from '../src/kernel.js';
import {printSupportDefaults,validatePrintSupport} from '../src/print-support.js';
import {printSupportNewDefaults} from '../src/print-support-new-defaults.js';
import {validatePrintSupportPreset} from '../src/print-support-presets.js';
R.setOC(await init({wasmBinary:await fs.readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
const near=(a,b)=>assert(Math.abs(a-b)<1e-5,`${a} != ${b}`),bounds=s=>{const b=s.boundingBox;try{return b.bounds;}finally{b.delete();}},record=(id,s)=>{try{return {kind:'cadop',id,outputs:[{id,brep:s.serialize(),...s.mesh()}],remove:[]};}finally{s.delete();}};
const wedge=(z,w,base=false)=>R.draw([0,base?0:z]).lineTo([40,base?0:w]).lineTo([40,base?w:34]).lineTo([0,base?z:34]).close().sketchOnPlane('XZ').extrude(-20);
const base=()=>record('platform',wedge(4,10,true));
const opts={...printSupportDefaults,...printSupportNewDefaults,type:'printSupport',target:'top',id:'support',
 contactLines:false,wallTies:false,wallRoof:false,wallBottomSkin:false,connectFeet:false,preview:true};
const manual={mode:'face',faces:[{bodyId:'top',point:[20,10,23],normal:[.35,0,-1]}]};
function check(source,settings,inspect,skippedFaces=0){
 const spec={...opts,...settings},result=runOperation(source,spec),a=result.analysis.printSupport;
 assert.ok(a.complete);assert.ok(result.supportPreview.exportStatus.ok,JSON.stringify(result.supportPreview.exportStatus.issues));
 assert.ok(result.supportPackage.blockers.length);
 assert.equal(a.nonHorizontalFaces??0,skippedFaces);
 const shape=R.deserializeShape(result.outputs[0].brep).asShape3D();
 const test=(x,y,z,dir)=>{
  const end=R.makeVertex([x,y,z]),gap=R.makeVertex([x,y,z+dir*.05]);
  try{near(R.measureDistanceBetween(end,shape),0);assert.ok(R.measureDistanceBetween(gap,shape)>.005,'no clearance at '+[x,y,z]);}
  finally{end.delete();gap.delete();}
 };
 try{inspect(a,test,result);}finally{shape.delete();}
 return result;
}
assert.throws(()=>validatePrintSupport({...opts,followSurfaces:1}),/追従/);
assert.equal(validatePrintSupportPreset(printSupportNewDefaults).followSurfaces,true);
const tilted=record('top',wedge(16,30));
const sloped=[tilted,base()];
const one=check(sloped,manual,(a,test)=>{
 assert.equal(a.following[0].kind,'sloped');assert.deepEqual(a.baseBodyIds,['platform']);
 for(const x of [1,9,20,34,39]){
  test(x,10,16+.35*x-.3,1);
  test(x,10,4+.15*x+.2,-1);
 }
});
check(sloped,{...manual,wallDirection:'y',topGap:.6,bottomGap:.4},(a,test,result)=>{
 const heights=new Set();
 for(const {center,bounds}of result.supportPreview.ribs){
  heights.add(bounds[1][2].toFixed(3));
  test(center,10,16+.35*center-.6,1);test(center,10,4+.15*center+.4,-1);
 }
 assert.ok(heights.size>2);
});
assert.throws(()=>runOperation(sloped,{...opts,...manual,baseMode:'bed'}),/置けません/);
assert.throws(()=>runOperation(sloped,{...opts,...manual,followSurfaces:false}),/水平|追従/);
assert.throws(()=>runOperation(sloped,{...opts,...manual,faces:[{bodyId:'top',point:[20,10,34],normal:[0,0,1]}]}),/下を向/);
check([record('top',R.makeBox([0,0,25],[40,20,30])),base()],{},(a,test)=>{
 assert.equal(a.following[0].kind,'platform');
 for(const x of [1,12,39]){test(x,10,24.7,1);test(x,10,4+x*.15+.2,-1);}
});
const channel=R.draw([0,0]).lineTo([35,0]).lineTo([35,12]).lineTo([3,5]).lineTo([3,16])
 .lineTo([35,26]).lineTo([35,29]).lineTo([0,29]).close().sketchOnPlane('XZ').extrude(-20);
check([record('top',channel)],{},(a,test)=>{
 assert.deepEqual(a.baseBodyIds,['top']);
 for(const x of [6,18,32]){test(x,10,16+10*(x-3)/32-.3,1);test(x,10,5+7*(x-3)/32+.2,-1);}
});
const narrow=R.draw([44,21]).lineTo([44.08,21.08]).lineTo([44.08,29]).lineTo([44,29])
 .close().sketchOnPlane('XZ').extrude(-20);
check([record('top',R.makeCompound([wedge(16,30),narrow]))],{},a=>assert.equal(a.following.length,1),1);
console.log('Sloping upper face, sloping landing, variable heights, two vertical gaps and bed-only rejection OK');

const round=[record('top',R.makeCylinder(10,20,[0,-10,24],[0,1,0]))];
const toggle={bodyId:'top',point:[0,0,14.01],normal:[0,0,-1]};
const toggleSpec={...opts,type:'printSupportFaces',faces:[],toggle};
const pick=runOperation(round,toggleSpec);
assert.equal(pick.faces.length,1);assert.equal(pick.faces[0].curved,true);
assert.ok(pick.selectedFaces[0].vertices.every((v,i)=>i%3!==2||v<24.4));
assert.equal(runOperation(round,{...toggleSpec,faces:pick.faces,toggle:{...toggle,point:[6,3,16],normal:[.6,0,-.8]}}).faces.length,0);
for(const [i,source]of [round,[record('top',R.makeSphere(10).translate([0,0,24]))]].entries()){
 const more=i?{}:{mode:'face',faces:pick.faces};
 check(source,more,(a,test,result)=>{
  assert.equal(a.following[0].kind,'curved');
  for(const x of [-8,-4,0,3,7])test(x,0,24-Math.sqrt(100-x*x)-.3,1);
  near(Math.min(...result.supportPreview.ribs.map(r=>r.bounds[0][2])),0);
 });
}
const pipe=R.makeCylinder(12,20,[-10,0,12],[1,0,0]).cut(R.makeCylinder(10,22,[-11,0,12],[1,0,0]));
check([record('top',pipe)],{...printSupportNewDefaults},a=>assert.equal(a.following.length,2));
const excluded=one.supportPreview.ribs[0].id;
check(sloped,{...manual,excludedRibs:[excluded]},a=>assert.equal(a.ribs.excluded,1));
console.log('Curvature along a rib on cylinder and sphere, picking, toggle, exclusions and preflight OK');
check(sloped,{...manual,...printSupportNewDefaults},(a,test,result)=>{
 assert.ok(a.roof.count);assert.ok(a.bottomSkin.count);assert.ok(a.contactInterface.upper>0);assert.ok(a.contactInterface.lower>0);
 assert.equal(a.components,1);
 assert.ok(result.supportPreview.ribs.every(r=>r.triangles.length));
});
console.log('Joined skins and line contact on both sides OK');
