import assert from 'node:assert/strict';
import * as THREE from 'three';
import {hingeProbe,hingeRotation,scanHinge} from '../src/offset-hinge-sweep.js';

// Compare every rigid segment in the worker scan with an independent,
// unfiltered MeshBVH cast (the live slider). Include the inverse rotation
// because that is the frame used to machine the moving part.
const angles=[0,.25,.5,.75,1,1.5,2,2.5,3,3.5,4,4.5,...Array.from({length:176},(_,i)=>i+5)];
const segment=(line,inverse)=>[...inverse.elements,...line.start.toArray(),...line.end.toArray()].join(',');
function compare(geometries,poses){
 const shapes=geometries.map(g=>{
  g.clearGroups();
  return {mesh(options){
   assert.deepEqual(options,{tolerance:.025,angularTolerance:.16});
   return {vertices:g.attributes.position.array,triangles:Array.from(g.index.array)};
  }};
 });
 const originals=new Map();
 try{
  for(const limits of poses){
   const probe=hingeProbe(geometries,limits),expected=[],actual=[];
   const reference=angles.map(a=>probe(a,(line,flex,inverse)=>{
    if(!flex)expected.push(segment(line,inverse));
    assert.deepEqual(inverse.elements,hingeRotation(limits,-a).elements);
   }));
   const scan=scanHinge(shapes,limits,(line,inverse)=>actual.push(segment(line,inverse)),originals);
   assert.equal(scan.samples,188);
   assert.deepEqual(actual.sort(),expected.sort());
   for(const key of ['rigid','flex']){
    const counts=reference.map(row=>row[key]);
    const covered=angles.map(a=>scan[key].some(row=>row.from<=a&&a<=row.to));
    assert.deepEqual(covered,counts.map(Boolean));
    for(const {from,to,score,focus} of scan[key]){
     const peak=Math.max(...counts.slice(angles.indexOf(from),angles.indexOf(to)+1));
     assert.equal(score,peak);
     assert.equal(focus,angles[counts.indexOf(peak,angles.indexOf(from))]);
    }
   }
   const trial=scanHinge(shapes,limits,null,originals,true);
   const first=reference.findIndex(row=>row.rigid);
   assert.equal(trial.samples,first<0?angles.length:first+1);
   assert.equal(!!trial.rigid.length,first>=0);
   console.log('Compared',actual.length,'rigid segments and',reference.reduce((n,row)=>n+row.flex,0),'flexible segments');
  }
 }finally{
  originals.forEach(tree=>tree.geometry.dispose());
  geometries.forEach(g=>g.dispose());
 }
}

// The projected faces span the axis, including long edges whose nearest
// points to the axis are far closer than either endpoint.
compare([new THREE.BoxGeometry(30,5,6),new THREE.BoxGeometry(1,3,9).translate(1,1,0)],[
 {axisX:0,height:0},
 {axisX:2.75,height:-1.5,cam:{sign:1,start:-4,length:8,radius:2.5}},
 {axisX:-3.1,height:9.7}
]);
compare([new THREE.CylinderGeometry(5,5,9,19).rotateX(Math.PI/2),
 new THREE.BoxGeometry(1.2,8,1.6).translate(5.59,0,1)],[{axisX:0,height:0}]);
compare([new THREE.BoxGeometry(2,3,1),new THREE.BoxGeometry(2,3,1).translate(0,0,1.001)],
 [{axisX:-2,height:4}]);
