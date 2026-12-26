import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {basisFor} from '../src/frames.js';
import {createSketchBoundarySnap} from '../src/sketch-boundary-snap.js';
import {createSnapReferenceCache} from '../src/sketch-snap-references.js';
import {normalizeSnapOptions} from '../src/sketch-snap-options.js';
import {inferenceCandidates} from '../src/sketch-inference.js';
import {rectangleSizeSnap} from '../src/rectangle-size-snap.js';
import {rectangleGuides,rectangleSymmetry} from '../src/rectangle-symmetry.js';

const rect=(l,b,r,t)=>[[l,b],[r,b],[r,t],[l,t]];
const loop=points=>points.map((a,i)=>[a,points[(i+1)%points.length]]);
const near=(a,b,tol=1e-7)=>assert.ok(Math.abs(a-b)<tol,a+' != '+b);
const face={bodyId:'face',outer:rect(4,10,44,40),holes:[rect(10,18,16,24)]};
const solid={bodyId:'other',rings:[loop(rect(-50,-40,50,60))]};

test('the start edge and whole face give distinct targets even for a thin wall or inner lip',()=>{
 const outer=rect(0,0,50,40),inner=rect(2,2,48,38);
 for(const options of [{face:{outer,holes:[inner]}},{solids:[{rings:[loop(outer),loop(inner.toReversed())]}]}]){
  const {face,edges}=rectangleGuides([40,40],options);
  assert.deepEqual(face.uv,[10,0]);assert.equal(edges.length,1);
  assert.deepEqual(edges[0].center,[25,40]);assert.deepEqual(edges[0].uv,[10,40]);
  assert.deepEqual(edges[0].rim,{center:[25,39],uv:[10,38]});
  assert.deepEqual(rectangleGuides([10,38],options).edges[0].rim,{center:[25,39],uv:[40,40]});
  assert.equal(edges[0].margin,10);assert.deepEqual(edges[0].axes,[0]);
  const innerGuide=rectangleGuides([2,32.375],options).edges[0];
  assert.deepEqual(innerGuide.uv,[2,7.625]);assert.deepEqual(innerGuide.axes,[1]);
  assert.deepEqual(innerGuide.rim,{center:[1,20],uv:[0,7.625]});
  assert.deepEqual(rectangleGuides(innerGuide.uv,options).edges[0].uv,[2,32.375]);
  assert.equal(rectangleGuides([40,39],options).edges.length,0);
  assert.equal(rectangleGuides([25,40],options),null);
  assert.equal(rectangleGuides([25,20],options),null);
  assert.equal(rectangleGuides([51,40],options),null);
  assert.deepEqual(rectangleGuides([50,40],options).edges.map(e=>e.uv).sort(),[[0,40],[50,0]]);
 }
});

test('a rim guide is a fixed 180-degree rotation of the start, even with no pointer or grid contact',()=>{
 const refs={anchors:[],lines:[],patterns:[],solids:[],circles:[]};
 const start=[40.125,40],outer=rect(0,0,50,40),inner=rect(2.375,2.375,47.625,37.625);
 const {edges,face}=rectangleGuides(start,{face:{outer:outer.toReversed(),holes:[inner]}});
 const before=JSON.stringify(edges);
 assert.deepEqual(edges[0].rim,{center:[25,38.8125],uv:[9.875,37.625]});
 const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])*10;
 const infer=(hit,extra={})=>inferenceCandidates({refs,start,hit,distance,options:normalizeSnapOptions(),
  profile:'rect',edgeSymmetries:edges,symmetry:face,...extra});
 assert.equal(infer([12.375,33]).length,0);
 assert.equal(infer([9.87,33])[0].sliding,true);
 const corner=infer([10,37.77])[0];
 assert.ok(corner.rimCorner);assert.equal(corner.sliding,false);
 assert.deepEqual(corner.uv,[9.875,37.625]);assert.deepEqual(corner.axes,[0,1]);
 assert.deepEqual(corner.guides,[[start,[25,38.8125]],[[25,38.8125],corner.uv]]);
 const crossing=infer([10.375,38.125],{contact:{uv:corner.uv}});
 assert.equal(crossing.length,1);assert.ok(crossing[0].rimCorner);
 assert.equal(infer([9.88,0])[0].kind,'symmetry');
 assert.ok(!infer([10,37.77],{locked:[false,true]}).some(c=>c.rimCorner));
 assert.equal(infer([10,37.77],{options:normalizeSnapOptions({targets:{edgeSymmetry:false}})}).length,0);
 assert.equal(JSON.stringify(edges),before);
});

test('a distant outside edge, a small opening or a step cannot stand in for the other side of a rim',()=>{
 const outer=rect(0,0,50,40);
 for(const holes of [[],[rect(5,5,15,37)],[rect(4,4,46,30),rect(8,33,13,39)],
  [rect(2,2,48,38),rect(14,38.25,16,39.75)],
  [[[5,5],[45,5],[45,33],[5,36]]]]){
  const edge=rectangleGuides([40,40],{face:{outer,holes}}).edges[0];
  assert.equal(edge.rim,undefined);
  assert.deepEqual(edge.uv,[10,40]);
 }
 const small=rectangleGuides([23,22],{face:{outer,holes:[rect(22,18,28,22)]}});
 assert.equal(small.edges[0].rim,undefined);
});

test('fixed rim corners are invariant under view-independent rotation, section offset and winding',()=>{
 for(const angle of [.12,.785,-1.23,2.55]){
  const c=Math.cos(angle),s=Math.sin(angle),project=([x,y])=>[57+c*x-s*y,-65+s*x+c*y];
  const outer=rect(0,0,50,40).map(project),inner=rect(2,2,48,38).map(project);
  const start=project([40,40]),target=project([10,38]);
  for(const options of [{face:{outer,holes:[inner]}},{solids:[{rings:[loop(outer),loop(inner.toReversed())]}]}]){
   const {rim}=rectangleGuides(start,options).edges[0];
   for(let i=0;i<2;i++){near(rim.uv[i],target[i]);near(rim.center[i],(start[i]+target[i])/2);}
  }
 }
});

test('a seam or redundant vertex does not shorten a side, while a notch and arcs do',()=>{
 const outline=[[38,40],[20,40],[0,40],[0,0],[50,0],[50,40],[45,40],[40,40]];
 for(const outer of [outline,outline.toReversed(),[...outline,outline[0]]]){
  for(const x of [40,38,41.125]){
   const edges=rectangleGuides([x,40],{face:{outer}}).edges;
   assert.equal(edges.length,1);assert.deepEqual(edges[0].uv,[50-x,40]);
  }
 }
 const outer=[[0,0],[50,0],[50,40],[30,40],[30,33],[20,33],[20,40],[0,40]];
 const g=rectangleGuides([47,40],{face:{outer}});
 assert.deepEqual(g.edges[0].uv,[33,40]);assert.equal(g.edges[0].margin,3);
 const pocket=rectangleGuides([10,19],{face:{...face,holes:[...face.holes,rect(36,30,40,34)]}});
 assert.equal(pocket.face,null);assert.deepEqual(pocket.edges[0].uv,[10,23]);
 const rim=Array.from({length:64},(_,i)=>[10*Math.cos(i*Math.PI/32),10*Math.sin(i*Math.PI/32)]);
 assert.equal(rectangleGuides(rim[7],{face:{outer:rim}}).edges.length,0);
});

test('edge slide holds equal margins and intersects finite boundaries without forcing the short dimension to zero',()=>{
 const start=[40.125,40],{edges,face}=rectangleGuides(start,{face:{outer:rect(0,0,50,40)}});
 const refs={anchors:[],lines:[],patterns:[],solids:[],circles:[]};
 const distance=(a,b)=>10*Math.hypot(a[0]-b[0],a[1]-b[1]);
 const infer=(hit,extra={})=>inferenceCandidates({refs,profile:'rect',options:normalizeSnapOptions(),distance,start,
  hit,edgeSymmetries:edges,symmetry:face,...extra})[0];
 const first=infer([10.09,37.93]);
 assert.equal(first.kind,'edgeSymmetry');assert.deepEqual(first.axes,[0]);assert.deepEqual(first.uv,[9.875,37.93]);
 assert.equal(first.fixed,false);assert.match(first.label,/両端 9.875 mm/);
 const contact={uv:[10.09,37.875],edge:[[2,37.875],[48,37.875]]};
 const wall=infer([10.09,37.93],{contact});
 assert.deepEqual(wall.uv,[9.875,37.875]);assert.ok(wall.fixed);
 assert.deepEqual(infer([10.09,37.93],{contact:{...contact,edge:[[11,37.875],[48,37.875]]}}).uv,first.uv);
 assert.deepEqual(infer([10.09,39.66],{contact:{uv:[9.875,40]}}).uv,[9.875,39.66]);
 assert.equal(infer([10.09,.14],{previous:first.id}).kind,'symmetry');
 assert.equal(infer([10.62,38],{previous:first.id}).kind,'edgeSymmetry');
 assert.equal(infer([10.62,38]),undefined);assert.equal(infer([11,38],{previous:first.id}),undefined);
 assert.equal(infer([10.09,38],{locked:[false,true]}).kind,'edgeSymmetry');
 for(const extra of [{locked:[true,false]},{profile:'line'},{options:normalizeSnapOptions({targets:{edgeSymmetry:false}})}]){
  assert.equal(infer([10.09,38],extra),undefined);
 }
});

test('an inclined edge has an actual reflected point and a normal, independent of the face target',()=>{
 const start=[2,1],frame={outer:[[0,0],[10,5],[0,12]]};
 const {edges,face}=rectangleGuides(start,{face:frame});
 assert.equal(face,null);near(edges[0].uv[0],8);near(edges[0].uv[1],4);
 const refs={anchors:[],lines:[],patterns:[],solids:[],circles:[]};
 const infer=hit=>inferenceCandidates({refs,profile:'rect',options:normalizeSnapOptions(),start,hit,
  distance:(a,b)=>10*Math.hypot(a[0]-b[0],a[1]-b[1]),edgeSymmetries:edges})[0];
 assert.deepEqual(infer([8.1,4.08]).uv,[8,4]);
 const normal=infer([7.2,6.1]);near(normal.uv[0],7);near(normal.uv[1],6);
 assert.deepEqual(normal.axes,[0,1]);
});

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
