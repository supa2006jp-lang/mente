import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {basisFor} from '../src/frames.js';
import {defaults} from '../src/geometry.js';
import {buildSnapReferences,createSnapReferenceCache} from '../src/sketch-snap-references.js';
import {createSketchBoundarySnap} from '../src/sketch-boundary-snap.js';
import {inferenceCandidates} from '../src/sketch-inference.js';
import {sizeSteps,normalizeSnapOptions,polygonFactor} from '../src/sketch-snap-options.js';
import {sizeTarget,radialSizeResult,arcRadiusSnap} from '../src/sketch-size-snap.js';
import {rectangleSizeSnap} from '../src/rectangle-size-snap.js';
import {tangentArc} from '../src/tangent-arc.js';

const v=(x,y,z=0)=>new THREE.Vector3(x,y,z);
const xy=basisFor({plane:'XY'});
const project=({x,y})=>({x:x*10,y:y*10});
const near=(v,e,eps=1e-8)=>assert.ok(Math.abs(v-e)<eps,String(v)+' ≠ '+String(e));
function point(actual,expected,eps=1e-8){
 assert.ok(actual,'point expected');
 near(actual[0],expected[0],eps);near(actual[1],expected[1],eps);
}
const sketch=(profile,x,y,more={})=>({...defaults,id:String([profile,x,y]),kind:'sketch',profile,plane:'XY',x,y,z:0,...more});
const circle=(x,y,r=4)=>sketch('circle',x,y,{diameter:r*2});
const line=(x,y,width=20,angle=0)=>sketch('line',x,y,{width,angle});
const build=features=>buildSnapReferences(features,[],xy,0);
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])*10;
const options=normalizeSnapOptions();
const infer=(refs,hit,extra={})=>inferenceCandidates({refs,hit,profile:'line',options,distance,...extra});
const off=(...keys)=>normalizeSnapOptions({targets:Object.fromEntries(keys.map(k=>[k,false]))});

test('six increments, fractional signs and held targets use physical and pixel thresholds',()=>{
 for(const step of sizeSteps){
  const target=sizeTarget(17.21*step,{step});near(target.value,17*step);
  near(sizeTarget(-17.15*step,{step}).value,-17*step);
  assert.equal(sizeTarget(.15*step,{step}),null);
  assert.equal(sizeTarget(17.31*step,{step}),null);
  near(sizeTarget(17.31*step,{step,previous:target}).value,17*step);
  assert.equal(sizeTarget(17.48*step,{step,previous:target}),null);
 }
 assert.equal(sizeTarget(8.2,{strength:'weak'}),null);
 assert.equal(sizeTarget(8.3),null);assert.equal(sizeTarget(8.3,{strength:'strong'}).value,8);
 const o={start:v(0,0),point:v(17.2,0),kind:'free',project:p=>({x:p.x*40,y:p.y*40})};
 assert.equal(radialSizeResult(o),null);
 near(radialSizeResult({...o,strength:'strong'}).point.x,17);
 assert.equal(radialSizeResult({...o,previous:sizeTarget(17.1)}).point.x,17);
 assert.equal(radialSizeResult({...o,increment:false}),null);
 assert.deepEqual(normalizeSnapOptions({step:0,strength:'__proto__',margin:-1,targets:{size:'false'}}),options);
});

test('same sizes are exact including odd diameters and the full size of centered rectangles',()=>{
 const {matches}=build([circle(-5,10,8.575),line(-40,10,12.75),sketch('rect',5,30,{width:34.125,height:17.33})]);
 const o={start:v(0,0),project,kind:'free'};
 const circleResult=radialSizeResult({...o,point:v(0,8.6),diameter:true,matches:matches.diameter});
 near(circleResult.point.y,8.575);assert.equal(circleResult.target.match.label,'同じ直径');
 const end=v(12.71,0).applyAxisAngle(xy.n,.33);
 near(radialSizeResult({...o,point:end,matches:matches.length}).point.length(),12.75);
 const rect={...o,basis:xy,point:v(-17.1,8.65),centered:true,matches:[matches.width,matches.height]};
 const r=rectangleSizeSnap(rect);point(r.point.toArray(),[-17.0625,8.665]);
 const keep=rectangleSizeSnap({...rect,locked:[true,false]});near(keep.point.x,-17.1);
 assert.equal(radialSizeResult({...o,point:end,matches:matches.length,locked:true}),null);
});

test('across flats is exact for even polygons, odd polygons use radius and arc sweep is unchanged',()=>{
 for(const n of [4,6,8,24,64]){
  const factor=polygonFactor('flats',n);
  const result=radialSizeResult({start:v(0,0),point:v(17.13/factor,0),kind:'free',factor,polygon:true,project});
  near(result.point.x*2*Math.cos(Math.PI/n),17);
 }
 for(const n of [3,5,7,29,0,2,NaN,122])assert.equal(polygonFactor('flats',n),1);
 const start=v(5,1);
 for(const sign of [-1,1]){
  const end=v(15.12,1+sign*10.12);
  const o={start,point:end,project,radius:10.12,kind:'free'};
  const r=arcRadiusSnap(o);
  const arc=tangentArc([5,1],r.point.toArray().slice(0,2),[1,0]);
  near(arc.radius,10);point(arc.endTangent,[0,sign]);point(arc.points.at(-1),[15,1+10*sign]);
  for(const flags of [{kind:'endpoint'},{kind:'grid'},{altKey:true},{enabled:false}])assert.equal(arcRadiusSnap({...o,...flags}),null);
 }
});

test('two-axis alignment and hysteresis use visible coplanar centres and endpoints only',()=>{
 const refs=build([circle(2,12),line(20,4),{...circle(9,21),groupHidden:true},{...circle(11,18),z:1}]);
 const hit=[2.22,4.13],answer=infer(refs,hit)[0];
 assert.equal(answer.kind,'align');point(answer.uv,[2,4]);assert.equal(answer.guides.length,2);
 assert.equal(refs.circles.length,1);
 assert.equal(infer(refs,hit,{options:off('align')}).length,0);
 assert.equal(infer(refs,hit,{options:off('endpoint','center')}).length,0);
 const a=infer(refs,[2.5,23])[0];
 assert.equal(infer(refs,[2.73,23]).length,0);
 assert.equal(infer(refs,[2.73,23],{previous:a.id})[0].id,a.id);
 assert.equal(infer(refs,[3.2,23],{previous:a.id}).length,0);
 point(infer(refs,hit,{locked:[true,false]})[0].uv,[2.22,4]);
});

test('parallel and normal directions also work on a remote oblique line, not its extension',()=>{
 const refs=build([line(-30,40,50,Math.atan2(3,4)*180/Math.PI)]);
 const start=[1,2],items=infer(refs,[17.09,13.88],{start});
 assert.equal(items[0].kind,'parallel');point(items[0].uv,[17,14]);
 const b=infer(refs,[-11.16,17.88],{start})[0];
 assert.equal(b.kind,'normal');point(b.uv,[-11,18]);
 assert.equal(infer(refs,[17.09,13.88],{start,angle:37}).length,0);
 assert.equal(infer(refs,[17.09,13.88],{start,options:off('direction')}).length,0);
});

test('four quadrants, both tangent branches and an outgoing tangent are analytic',()=>{
 const refs=build([circle(1,-2,3)]);
 for(const p of [[4,-2],[-2,-2],[1,1],[1,-5]]){
  const q=infer(refs,[p[0]+.15,p[1]-.1])[0];
  assert.equal(q.kind,'quadrant');point(q.uv,p);
 }
 for(const sign of [-1,1]){
  const start=[6,-2],hit=[2.82,-2+sign*2.35];
  const tangent=infer(refs,hit,{start})[0];
  assert.equal(tangent.kind,'tangent');point(tangent.uv,[2.8,-2+sign*2.4]);
  assert.ok(!infer(refs,hit,{start:[2,-2]}).some(x=>x.kind==='tangent'));
  assert.ok(!infer(refs,hit,{start,options:off('circle')}).some(x=>x.kind==='tangent'));
 }
 const outgoing=infer(refs,[4.15,13],{start:[4,-2]}).find(c=>c.kind==='tangentLine');
 point(outgoing.uv,[4,13]);
});

test('spacing extrapolates circles and reversed parallel strokes along the actual vector',()=>{
 const refs=build([circle(-10,15),circle(5,24),line(2,-20,26),line(2,-32,26,180)]);
 for(const target of [[20,33],[-25,6],[15,-44],[-11,-8],[2,-44]]){
  const p=infer(refs,[target[0]+.11,target[1]-.13])[0];
  assert.equal(p.kind,'spacing');point(p.uv,target);
 }
 assert.ok(!infer(refs,[20,33],{options:off('spacing')}).some(c=>c.kind==='spacing'));
});

test('unequal parallel strokes offer the perpendicular pitch along their shared span',()=>{
 const refs=build([line(-1,2,30),line(4,10.5,14,180)]);
 for(const y of [19,-6.5]){
  const a=infer(refs,[2.13,y+.15])[0];assert.equal(a.kind,'spacing');assert.ok(a.sliding);
  point(a.uv,[2.13,y]);point(a.guides[0][0],[2.13,y>0?2:10.5]);
  point(infer(refs,[3.8,y-.1],{previous:a.id})[0].uv,[3.8,y]);
 }
 assert.ok(!infer(refs,[9.13,19],{start:[2.13,19]}).some(c=>c.kind==='spacing'));
 assert.ok(!infer(refs,[-10,19.1]).some(c=>c.sliding));
 assert.ok(!infer(refs,[2,19],{options:off('spacing')}).some(c=>c.sliding));
 assert.ok(!infer(refs,[2,19],{profile:'circle'}).some(c=>c.sliding));
});

test('real section exterior offset hits both edges, handles a rotated part, and excludes voids',()=>{
 const geometry=new THREE.BoxGeometry(40,50,8),mesh=new THREE.Mesh(geometry),boundary=createSketchBoundarySnap();
 const cached=createSnapReferenceCache(),features=[];
 const refs=cached(features,[mesh],xy,0,boundary);
 assert.equal(refs,cached(features,[mesh],xy,0,boundary));
 const answer=infer(refs,[15.19,-19.84])[0];assert.equal(answer.kind,'margin');point(answer.uv,[15,-20]);
 assert.equal(answer.guides.length,2);
 assert.equal(infer(refs,[24.92,-20]).length,0);
 assert.equal(infer(refs,[15,-20],{options:off('margin')}).length,0);
 assert.equal(infer(refs,[15,-20],{profile:'circle',start:[6,-20]}).length,0);
 const t=.37,rot=([x,y])=>[x*Math.cos(t)-y*Math.sin(t),x*Math.sin(t)+y*Math.cos(t)];
 mesh.rotation.z=t;
 const other=cached(features,[mesh],xy,0,boundary);
 assert.notEqual(refs,other);
 point(infer(other,rot([15.17,14.94]))[0].uv,rot([15,15]),1e-5);
 const ring=ps=>ps.map((p,i)=>[v(...p),v(...ps[(i+1)%ps.length])]);
 const cut=buildSnapReferences([],[{mesh,segments:[...ring([[0,0],[40,0],[40,40],[0,40]]),...ring([[8,8],[8,30],[30,30],[30,8]])]}],xy,0);
 assert.equal(cut.solids[0].outline.length,4);
 assert.ok(!infer(cut,[15.2,15]).length);
 point(infer(cut,[3.1,3],{options:normalizeSnapOptions({margin:3})})[0].uv,[3,3]);
 mesh.visible=false;assert.equal(cached(features,[mesh],xy,0,boundary).solids.length,0);
 geometry.dispose();
});

test('custom, XZ and YZ frames give identical planar hints',()=>{
 for(const f of [{plane:'XZ'},{plane:'YZ'},{frame:{u:[.8,.6,0],v:[-.6,.8,0],n:[0,0,1]}}]){
  const basis=basisFor(f),at=(u,v)=>basis.u.clone().multiplyScalar(u).addScaledVector(basis.v,v).addScaledVector(basis.n,2);
  const sketches=[1,2].map(i=>{
   const {x,y,z}=at(i*12,7);return {...circle(x,y),z,...f};
  });
  const refs=buildSnapReferences(sketches,[],basis,2);
  point(infer(refs,[36.12,7.06])[0].uv,[36,7]);
  assert.equal(buildSnapReferences(sketches,[],basis,3).circles.length,0);
 }
});
