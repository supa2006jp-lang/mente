import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {basisFor} from '../src/frames.js';
import {createSketchBoundarySnap} from '../src/sketch-boundary-snap.js';
import {createSnapReferenceCache} from '../src/sketch-snap-references.js';
import {normalizeSnapOptions} from '../src/sketch-snap-options.js';
import {inferenceCandidates} from '../src/sketch-inference.js';
import {rectangleSizeSnap} from '../src/rectangle-size-snap.js';
import {rectangleSymmetry} from '../src/rectangle-symmetry.js';

const rect=(l,b,r,t)=>[[l,b],[r,b],[r,t],[l,t]];
const loop=points=>points.map((a,i)=>[a,points[(i+1)%points.length]]);
const near=(a,b,tol=1e-7)=>assert.ok(Math.abs(a-b)<tol,a+' != '+b);
const face={bodyId:'face',outer:rect(4,10,44,40),holes:[rect(10,18,16,24)]};
const solid={bodyId:'other',rings:[loop(rect(-50,-40,50,60))]};

test('a selected face wins over the world origin, neighbouring bodies and asymmetric holes',()=>{
 const start=[9.125,16.875],s=rectangleSymmetry(start,{face,solids:[solid]});
 assert.deepEqual(s.center,[24,25]);assert.deepEqual(s.uv,[38.875,33.125]);
 assert.equal(s.bodyId,'face');
 assert.deepEqual(rectangleSymmetry(s.uv,{face}).uv,start);
 assert.deepEqual(rectangleSymmetry([44,10],{face}).uv,[4,40]);
 assert.deepEqual(rectangleSymmetry([4,17],{face}).uv,[44,33]);
 for(const p of [[24,19],[12,25],[24.04,29],[11,20],[37,30],[2,14]]){
  assert.equal(rectangleSymmetry(p,{face,solids:[solid]}),null);
 }
 assert.equal(rectangleSymmetry([9,12]),null);
});

test('only the material under the first corner contributes an outline, including separate islands on one solid',()=>{
 const shape={bodyId:'local',rings:[loop(face.outer),loop(face.holes[0].toReversed()),loop(rect(62,-10,80,10))]};
 const solids=[solid,shape];
 const s=rectangleSymmetry([9,15],{solids});
 assert.equal(s.bodyId,'local');assert.deepEqual(s.uv,[39,35]);
 assert.deepEqual(rectangleSymmetry([65,-4],{solids}).uv,[77,4]);
 assert.equal(rectangleSymmetry([11,20],{solids:[shape]}),null);
 assert.equal(rectangleSymmetry([37,30],{solids:[shape]}),null);
 assert.deepEqual(rectangleSymmetry([10,19],{solids:[shape]}).uv,[38,31]);
 assert.equal(rectangleSymmetry([70,32],{solids}),null);
 const nested={rings:[loop(rect(-25,-15,25,15)),loop(rect(-11,-11,11,11).reverse()),loop(rect(3,1,7,5))]};
 assert.deepEqual(rectangleSymmetry([3.5,2],{solids:[nested]}).uv,[6.5,4]);
 assert.equal(rectangleSymmetry([17,3],{face:{outer:[[0,0],[20,0],[20,20]]}}),null);
});

test('face and section symmetry also work on rotated, vertical and inclined planes at a nonzero offset',()=>{
 const frame={u:[1,0,0],v:[0,.8,.6],n:[0,-.6,.8]};
 for(const f of [{plane:'XY'},{plane:'XZ'},{plane:'YZ'},{frame}]){
  const basis=basisFor(f),matrix=new THREE.Matrix4().makeBasis(basis.u,basis.v,basis.n);
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(40,30,8));
  mesh.userData.bodyId='test';
  mesh.position.copy(basis.u).multiplyScalar(17).addScaledVector(basis.v,-3).addScaledVector(basis.n,8);
  mesh.quaternion.setFromRotationMatrix(matrix);mesh.rotateZ(.312);
  const refs=createSnapReferenceCache(),boundaries=createSketchBoundarySnap();
  const start=[15.123,-7.745],data=refs([], [mesh],basis,12,boundaries);
  const s=rectangleSymmetry(start,data);
  near(s.uv[0],18.877,2e-5);near(s.uv[1],1.745,2e-5);
  assert.equal(s.bodyId,'test');
  mesh.visible=false;assert.equal(rectangleSymmetry(start,refs([], [mesh],basis,12,boundaries)),null);
  mesh.geometry.dispose();
 }
});

test('symmetry attraction is local, sticky, optional and independent of dimension rounding',()=>{
 const start=[9.125,16.875],symmetry=rectangleSymmetry(start,{face});
 const refs={anchors:[{kind:'center',p:[38.9,12]}],lines:[],patterns:[],solids:[],circles:[]};
 const distance=(a,b)=>10*Math.hypot(a[0]-b[0],a[1]-b[1]);
 const infer=(dx,extra={})=>inferenceCandidates({refs,profile:'rect',start,options:normalizeSnapOptions(),symmetry,
  hit:[symmetry.uv[0]+dx,symmetry.uv[1]],distance,...extra});
 const selected=infer(.12)[0];assert.equal(selected.kind,'symmetry');assert.deepEqual(selected.uv,symmetry.uv);
 assert.deepEqual(selected.guides,[[start,symmetry.center],[symmetry.center,symmetry.uv]]);
 assert.equal(infer(.77,{previous:selected.id})[0].id,selected.id);
 for(const [delta,extra] of [[.77,{}],[1,{previous:selected.id}],[.2,{locked:[true,false]}],[.15,{profile:'circle'}],
  [.15,{options:normalizeSnapOptions({targets:{symmetry:false}})}],[.15,{symmetry:null}]]){
  assert.ok(!infer(delta,extra).some(c=>c.kind==='symmetry'));
 }
 const point=new THREE.Vector3(...selected.uv,0);
 const result=rectangleSizeSnap({start:new THREE.Vector3(...start,0),point,kind:selected.kind,basis:basisFor({plane:'XY'}),project:p=>p});
 assert.equal(result.point,point);assert.deepEqual(result.axes,[]);
});
