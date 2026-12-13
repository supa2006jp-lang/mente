import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {makeOffsetHinge} from '../src/offset-hinge.js';
import {hingeSizes} from '../src/offset-hinge-section.js';

R.setOC(await init({wasmBinary:await readFile(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url))}));
const settings={target:'case',other:'lid',reinforce:true,roundEdges:true,polygonMount:'edge',
 extensionMode:'symmetric',printPose:false,...hingeSizes.standard};
const outline=[[-34,0],[-17,-30],[17,-30],[34,0],[17,30],[-17,30]];
function hex(z,h,bore){
 let path=R.draw(outline[0]);
 for(const p of outline.slice(1))path=path.lineTo(p);
 const body=path.close().sketchOnPlane('XY',z).extrude(h);
 if(!bore)return body;
 const tool=R.makeBox([-8,-12,z-1],[8,12,z+h+1]);
 try{return body.cut(tool);}finally{body.delete();tool.delete();}
}
function volume(shape,low,high){
 const tool=R.makeBox(low,high),common=shape.intersect(tool);
 try{return R.measureVolume(common);}finally{common.delete();tool.delete();}
}

for(const bore of [false,true])for(const embedPercent of [0,50,100]){
 const body=hex(0,42,bore),lid=hex(42,14,bore);
 let joint;
 try{
  const spec={...settings,bodyMode:bore?'keep':'container',embedPercent};
  joint=makeOffsetHinge(new Map([['case',body],['lid',lid]]),spec);
  const [a,b]=joint.items.map(item=>item.shape),h=joint.info;
  assert.equal(h.pinDiameter,3.9);assert.ok(Math.abs(h.outerDiameter-9.6)<1e-6);
  assert.ok(Math.abs(h.totalLength-68)<1e-5);
  assert.equal(h.clearance,.35);assert.equal(h.axialClearance,.30);
  for(const [part,off] of [[a,-6.4],[b,4.2]]){
   const solids=part.solids;assert.equal(solids.length,1);solids.forEach(o=>o.delete());
   // Check both ends against the actual tangent line. Moving 1 mm
   // toward the centre lowers the exposed Y edge by exactly 1 mm.
   const z=h.pivot[2]+off;
   for(const sign of [-1,1])for(const inset of [2,4,6]){
    const x=sign*(34-inset),y=h.pivot[1]-h.outerDiameter/2-inset;
    const sample=dy=>volume(part,[x-.025,y+dy,z],[x+.025,y+dy+.05,z+.05]);
    assert.ok(sample(.1)>.000124,'missing 45 degree web '+[bore,embedPercent,off,x,y]);
    assert.ok(Math.abs(sample(-.18))<1e-8,'straight overhang at '+[bore,embedPercent,off,x,y]);
   }
   // A web reaching through the existing shell must not reappear in
   // its hollow centre, even with the barrel completely recessed.
   if(bore)assert.ok(Math.abs(volume(part,[-7.9,-11.9,-1],[7.9,11.9,60]))<1e-7,'rail inside the bore');
  }
  for(const angle of [0,15,45,75,90,120,165,180]){
   const moved=b.clone().rotate(angle,h.pivot,h.axis);
   try{assert.ok(R.measureDistanceBetween(a,moved)>.2,'clearance '+angle);}
   finally{moved.delete();}
  }
  console.log('45 degree webs',bore?'existing hollow':'container',embedPercent);
 }finally{body.delete();lid.delete();joint?.items.forEach(i=>i.shape.delete());}
}

const sample=new Map([['case',hex(0,42)],['lid',hex(42,14)]]);
try{
 // The two sloped sides of this hexagon meet each 45° web at
 // y=30*(34-|x|)/17. Probe inside the original V on both parts.
 const compareRoots=(bodies,spec)=>{
  const sharp=makeOffsetHinge(bodies,spec);
  let rounded;
  try{
   rounded=makeOffsetHinge(bodies,{...spec,rootFillet:2});
   const h=rounded.info;
   assert.equal(sharp.info.rootFillets,undefined);
   assert.deepEqual(h.rootFillets,[2,2,2,2]);
   for(const key of ['pivot','axis','pinDiameter','outerDiameter','clearance','axialClearance'])
    assert.deepEqual(h[key],sharp.info[key]);
   assert.ok(Math.abs(h.capacity-sharp.info.capacity)<1e-4,'preserve the storage cavity');
   for(const [i,{shape}] of rounded.items.entries()){
    const original=sharp.items[i].shape;
    assert.ok(R.measureVolume(shape)>R.measureVolume(original)+1,'web should gain material on each part');
    if(spec.polygonMount==='edge'){
     const roof=h.pivot[1]-h.outerDiameter/2,drop=roof*17/47;
     const y=roof-drop,z=h.pivot[2]+(i?4.2:-6.4);
     for(const sign of [-1,1]){
      const x=sign*(34-drop+.15);
      const probe=p=>volume(p,[x-.02,y-.02,z],[x+.02,y+.02,z+.04]);
      assert.ok(Math.abs(probe(original))<1e-8);
      assert.ok(probe(shape)>.000063);
     }
    }
   }
   const [a,b]=rounded.items.map(o=>o.shape);
   for(const angle of [0,15,45,75,90,120,165,180]){
    const moved=b.clone().rotate(angle,h.pivot,h.axis);
    try{assert.ok(R.measureDistanceBetween(a,moved)>.2,'fillet clearance '+angle);}
    finally{moved.delete();}
   }
  }finally{for(const pair of [sharp,rounded])pair?.items.forEach(o=>o.shape.delete());}
 };
 compareRoots(sample,settings);
 compareRoots(sample,{...settings,embedPercent:100,bedEnd:'positive'});
 const roundCase=new Map([['case',R.makeCylinder(34,42)],['lid',R.makeCylinder(34,14,[0,0,42])]]);
 try{compareRoots(roundCase,{...settings,polygonMount:'auto'});}
 finally{for(const s of roundCase.values())s.delete();}
 for(const rootFillet of [-.1,5.1,NaN])
  assert.throws(()=>makeOffsetHinge(sample,{...settings,rootFillet}),/根元R/);
 console.log('Root fillets on both parts, clearance and capacity passed');
 const center={...settings,extensionMode:'center',printPose:true,rootFillet:2};
 for(const spec of [{},{length:22,bedEnd:'positive'},{embedPercent:100},{hingeDetent:true},{cover:true},{polygonMount:'corner'}]){
  const {items,info:h}=makeOffsetHinge(sample,{...center,...spec});
  const [a,b]=items.map(o=>o.shape);
  try{
   assert.equal(h.extensionMode,'center');assert.equal(h.hingeCount,1);
   assert.equal(h.totalLength,h.length);assert.equal(h.extension,0);
   if(spec.embedPercent===100)assert.deepEqual(h.rootFillets,[]);
   else if(spec.polygonMount!=='corner'){
    assert.equal(h.rootFillets.length,4);
    assert.ok(h.rootFillets.every(r=>r>0&&r<.25),'limit R to the short exposed ramp');
   }
   if(spec.length)assert.equal(h.length,spec.length);
   else if(!spec.hingeDetent)assert.equal(h.length,18);
   assert.ok(h.onBed&&h.supportHeight>0);
   const [x,y,z]=h.pivot;
   assert.ok(Math.abs(z-h.length/2-h.supportHeight)<1e-5);
   if(spec.polygonMount!=='corner'){
    assert.ok(Math.abs(z-34)<1e-5);
    if(!spec.embedPercent){
     // Stock and lid are on the bed, but neither pin nor sleeve is
     // extended there. Probe the whole outboard strip above and below.
     for(const shape of [a,b]){
      assert.ok(Math.abs(volume(shape,[x-15,y-3,0],[x+15,y+2,h.supportHeight-.01]))<1e-7);
      assert.ok(Math.abs(volume(shape,[x-15,y-3,z+h.length/2+.01],[x+15,y+2,68]))<1e-7);
      assert.ok(volume(shape,[x-5,y-3,h.supportHeight],[x+5,y+2,z+h.length/2])>1);
     }
    }
   }
   for(const angle of [0,90,180]){
    const turned=b.clone().rotate(angle,h.pivot,h.axis);
    try{assert.ok(R.measureDistanceBetween(a,turned)>.1);}finally{turned.delete();}
   }
  }finally{a.delete();b.delete();}
 }
 for(const bad of [{hingeCount:2},{position:1},{mount:'flat'},{length:6}])
  assert.throws(()=>makeOffsetHinge(sample,{...center,...bad}),/中央のみ|長さ/);
}finally{for(const p of sample.values())p.delete();}
console.log('Supported centre hinge, case height, end clearance and rotation passed');
