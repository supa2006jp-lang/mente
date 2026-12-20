import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {makeOffsetHinge} from '../src/offset-hinge.js';
import {hingeDimensions,hingeSizes,legacyHingeSize} from '../src/offset-hinge-section.js';
import {measureHingePrint} from '../src/offset-hinge-print.js';
import {defaults} from '../src/geometry.js';
import {runOperation} from '../src/kernel.js';

R.setOC(await init({wasmBinary:await readFile(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url))}));
const options={target:'base',other:'lid',reinforce:true,roundEdges:true,...hingeSizes.large};
const box=new Map([['base',R.makeBox([-70,-30,0],[70,30,36])],['lid',R.makeBox([-70,-30,36],[70,30,48])]]);
function exercise(spec){
 const {items,info:h}=makeOffsetHinge(box,{...options,...spec});
 const [a,b]=items.map(o=>o.shape);
 try{
  assert.equal(h.hingeCount,spec.hingeCount);
  assert.ok(Math.abs(h.capacity-136*56*44)<.01);
  assert.ok(h.aligned&&h.onBed);
  for(const part of [a,b]){
   const solids=part.solids;assert.equal(solids.length,1);solids.forEach(s=>s.delete());
  }
  const centres=h.hingeCentres;
  assert.equal(centres.length,h.hingeCount);
  assert.equal(centres[0]+centres.at(-1),0);
  for(let i=1;i<centres.length;i++){
   assert.equal(centres[i]-centres[i-1],h.hingePitch);
   assert.ok(h.hingePitch>=h.length+2-1e-6);
  }
  const rotated=deg=>b.clone().rotate(deg-h.printAngle,h.pivot,h.axis);
  for(const angle of h.detent?.angles??[0,30,90,125,180]){
   const part=rotated(angle);
   assert.ok(R.measureDistanceBetween(a,part)>.19,'running clearance at '+angle);
   part.delete();
  }
  if(h.detent){
   // At the crest only the flexible follower may touch the cam band.
   // The same pressure should be present on either side of a stop.
   const volumes=[];
   for(const sign of [-1,1]){
    const part=rotated(h.detent.step*(1+sign*.5)),contact=part.intersect(a);
    const vol=R.measureVolume(contact);volumes.push(vol);assert.ok(vol>.01);
    const bounds=contact.boundingBox;
    for(const point of bounds.bounds)assert.ok(Math.abs(point[2]-h.detent.centre[2])<1.5);
    bounds.delete();
    contact.delete();part.delete();
   }
   assert.ok(Math.abs(volumes[0]-volumes[1])<.001);
  }
  return h;
 }finally{a.delete();b.delete();}
}
try{
 const indexed=exercise({hingeCount:3,hingePitch:43,hingeDetent:true,detentStep:45});
 assert.deepEqual(indexed.hingeCentres,[-43,0,43]);
 assert.deepEqual(indexed.detent.angles,[0,45,90,135,180]);
 exercise({hingeCount:2,extensionMode:'symmetric',hingeDetent:true,detentStep:60,openAngle:60,bedEnd:'positive',detentStrength:'firm'});
 exercise({hingeCount:1,hingeDetent:true,detentStep:90,detentStrength:'light',profile:'polygon',...legacyHingeSize});
 exercise({hingeCount:3,mount:'flat'});
 exercise({hingeCount:2});
 assert.throws(()=>makeOffsetHinge(box,{...options,hingeCount:3,hingePitch:10}),/中心間隔/);
 assert.throws(()=>makeOffsetHinge(box,{...options,hingeCount:3,hingePitch:98}),/中心間隔/);
 assert.throws(()=>makeOffsetHinge(box,{...options,hingeCount:3,position:61}),/取付幅/);
}finally{for(const o of box.values())o.delete();}
for(const invalid of [{hingeCount:4},{hingeCount:1.5},{hingePitch:-1},{hingeDetent:true,detentStep:40},
 {hingeDetent:true,detentStep:45,openAngle:50},{hingeDetent:true,mount:'flat'}])assert.throws(()=>hingeDimensions(invalid));

// Keep markers out of the serialized analysis. Use separate samples for
// a detached block, the roof of an arch and a single-sided overhang.
{
 const base=R.makeBox([0,0,0],[3,10,5]),end=R.makeBox([15,0,0],[18,10,5]);
 const roof=R.makeBox([0,0,5],[24,10,7]),raised=R.makeBox([26,0,2],[34,8,5]);
 const posts=base.fuse(end),arch=posts.fuse(roof);
 const cells=new Set(),models=[arch.mesh(),raised.mesh()];
 const report=measureHingePrint(models,(kind,x,y,z)=>{
  assert.ok([x,y,z].every(Number.isFinite)&&z>0);
  cells.add(kind);
 });
 assert.deepEqual(cells,new Set(['floating','overhang','bridge']));
 assert.deepEqual(report,measureHingePrint(models));
 for(const part of [base,end,roof,raised,posts,arch])part.delete();
}
{
 const base={...defaults,kind:'extrusion',id:'base',width:102,height:40,depth:32,x:0,y:0,z:0};
 const top={...base,id:'lid',depth:12,z:32};
 const spec={...options,id:'joint',type:'offsetHinge',hingeCount:2,hingePitch:50,hingeDetent:true,openAngle:90};
 const project=[base,top,{id:'joint',kind:'cadop',name:'ヒンジ接合',spec,...runOperation([base,top],spec)}];
 const saved=runOperation(project,{type:'replay',before:project,start:2,forceFull:true}).features.at(-1);
 assert.deepEqual(saved.analysis.offsetHinge,project.at(-1).analysis.offsetHinge);
}
console.log('Hinge station, click, support and replay checks passed');
