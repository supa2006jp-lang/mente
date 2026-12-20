import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as R from 'replicad';
import * as THREE from 'three';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {coilMotionContact} from '../src/coil-collision.js';
import {closestSupports,coverCut,coverCommon,coverFuse,gapAfterCuts} from '../src/offset-hinge-cover-tools.js';
import {inspectHinge} from '../src/offset-hinge-sweep.js';

R.setOC(await init({wasmBinary:await readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
const objects=[],hold=o=>(objects.push(o),o);
const box=(a,b)=>hold(R.makeBox(a,b));
try{
 for(const [name,apply] of [['cut',coverCut],['intersect',coverCommon],['fuse',coverFuse]]){
  function build(operation){
   const part=box([0,0,0],[12,12,5]),tool=hold(R.makeCylinder(2,7,[9,9,-1]));
   return hold(operation(part,tool));
  }
  const ref=build((a,b)=>a[name](b)),actual=build(apply);
  assert.equal(R.measureVolume(actual),R.measureVolume(ref),name);
  assert.ok(actual.serialize()===ref.serialize(),name+' BREP');
  const mesh=s=>s.mesh({tolerance:.025,angularTolerance:.16});
  const a=mesh(actual),b=mesh(ref);
  assert.deepEqual(a.vertices,b.vertices);
  assert.deepEqual(a.triangles,b.triangles);
 }

 // Unique nearest vertices. The first cut is remote from the minimum,
 // the second removes it and must force a fresh native measurement.
 const base=box([0,0,0],[3,3,3]),lid=box([4,5,6],[9,9,9]);
 let supports;
 const {distance}=coilMotionContact(base,lid,q=>{supports=closestSupports(q,hold);});
 assert.equal(supports.length,2);
 const far=hold(coverCut(lid,box([8,4,5],[10,10,10])));
 const near=hold(coverCut(lid,box([3,4,5],[5,10,10])));
 assert.equal(gapAfterCuts([base,far],distance,supports),distance);
 assert.equal(R.measureDistanceBetween(base,far),distance);
 assert.ok(R.measureDistanceBetween(base,near)>distance);
 for(const pair of [supports,undefined])assert.equal(gapAfterCuts([base,near],distance,pair),R.measureDistanceBetween(base,near));
 let called=false;
 coilMotionContact(base,box([1,1,1],[2,2,2]),()=>{called=true;});
 assert.equal(called,false);
}finally{objects.reverse().forEach(o=>o.delete());}

// A rigid segment at zero degrees lies well beyond both cutter ranges.
// If either cutter can reach it, retain the original bevel search.
const shapes=[0,.5].map(offset=>{
 const g=new THREE.BoxGeometry(1,3,2).translate(2+offset,offset,offset);
 const data={vertices:g.attributes.position.array,triangles:Array.from(g.index.array)};
 g.dispose();
 return {mesh:()=>data};
});
function check(bevelRange,expected){
 let trials=0;
 const result={shapes,cover:{},bevelRange,bevel(){trials++;return null;}};
 const limits={height:0,axisX:0,bead:{peak:20,half:.1,keepTo:50}};
 const swing=inspectHinge(result,limits,{coverAutoFit:true});
 assert.equal(swing.samples,188);
 assert.equal(swing.rigid[0].from,0);
 assert.equal(trials>0,expected);
 return swing;
}
const original=check(undefined,true);
assert.deepEqual(check({fixedFrom:3.5,movingTo:1},false),original);
assert.deepEqual(check({fixedFrom:-5,movingTo:1},true),original);
assert.deepEqual(check({fixedFrom:3.5,movingTo:5},true),original);
console.log('Cover solids, preserved and removed nearest points, and bevel reach verified');
