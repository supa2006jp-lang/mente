import {before,test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {makeOrganic} from '../src/organic-tooling.js';
import {organicPreset} from '../src/organic-profile.js';
import {preserveMachining} from '../src/organic-preserve.js';

before(async()=>R.setOC(await init({wasmBinary:await readFile(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url))})));
const normal=[0,0,1];
function check(shape){
 const audit=new (R.getOC().BRepCheck_Analyzer)(shape.wrapped,true,false);
 const solids=shape.solids;
 try{assert(audit.IsValid());assert.equal(solids.length,1);}
 finally{audit.delete();solids.forEach(s=>s.delete());}
}
function volumeIn(shape,probe){
 const common=shape.intersect(probe);
 try{return R.measureVolume(common);}finally{common.delete();}
}
function near(x,y,tolerance=.001){assert(Math.abs(x-y)<tolerance,x+' vs '+y);}

test('protected hole remains cylindrical to full depth after surface edits on a machined body',()=>{
 const box=R.makeBox([-24,-14,0],[24,14,10]),cutter=R.makeCylinder(4,20,[0,0,-1]);
 const source=box.cut(cutter),bodies=new Map([['plate',source]]);
 const cylinder=R.makeCylinder(5.5,12,[0,0,-1]);
 const spec={...organicPreset('ear'),id:'out',blobs:[],targets:['plate'],detail:'draft',
  guards:[{kind:'bore',normal,center:[0,0,10],radius:6}],
  surface:[{brush:'inflate',radius:9,strength:.85,detail:true,path:[[13,0,10,0,0,1]]}]};
 try{
  const preview=makeOrganic(bodies,spec,null,null,true);assert(preview.direct);assert(preview.finish.refined>0);
  let emits=0;
  const info=makeOrganic(bodies,spec,(id,result)=>{
   assert.equal(id,'out');check(result);emits++;
   assert(R.measureVolume(result)>R.measureVolume(source)+10);
   near(volumeIn(result,cylinder),Math.PI*(5.5**2-4**2)*10);
   const faces=result.faces;
   try{assert(faces.some(f=>f.geomType==='CYLINDRE'||f.geomType==='CYLINDER'));}
   finally{faces.forEach(f=>f.delete());}
  });
  assert.equal(emits,1);assert.equal(info.protected,1);check(source);
  near(R.measureVolume(source),48*28*10-160*Math.PI);
 }finally{for(const q of [cylinder,source,cutter,box])q.delete();}
});

test('ball and planar guards restore original CAD volumes locally without discarding changes elsewhere',()=>{
 const stock=R.makeBox([-12,-10,-5],[12,10,5]),ball=R.makeSphere(5).translate([0,0,7]),source=stock.fuse(ball);
 const changed=R.makeBox([-12,-10,-7],[12,10,5]),ear=R.makeBox([10,-4,-3],[18,4,2]),extended=changed.fuse(ear);
 const probe=R.makeBox([-9,-9,5],[9,9,13]);
 let restored;
 try{
  restored=preserveMachining(source,extended,[
   {kind:'ball',center:[0,0,7],radius:6,normal},
   {kind:'flat',center:[0,0,-5],radius:2.5,normal}
  ]);
  check(restored);
  near(volumeIn(restored,probe),volumeIn(source,probe));
  // The protected slab ends at -2.5. It removes the lower 0.5 mm of the
  // new tab but leaves its full width and the remaining 4.5 mm height.
  near(R.measureVolume(restored),R.measureVolume(source)+6*8*4.5);
 }finally{for(const q of [restored,probe,extended,ear,changed,source,ball,stock])q?.delete();}
});
