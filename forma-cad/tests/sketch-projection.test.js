import {sketchEndpoints} from '../src/sketch-endpoint.js';
import {contactCurves} from '../src/sketch-contact-curves.js';
import {defaults,validateFeature} from '../src/geometry.js';
import {wholeEllipse} from '../src/sketch-ellipse.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {cadPosition,retainCadCoordinates} from '../src/cad-coordinates.js';
import {projectionEdge,projectionFace,projectSketch,projectionSketchEntity,projectionSketchRegion} from '../src/sketch-projection.js';
import {findRegions,sketchPoints,planeCoordinates,validateRegion} from '../src/regions.js';
import {worldPoint} from '../src/frames.js';

const xy={plane:'XY',offset:0};
const eq=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' != '+b);
const edge=(a,b)=>projectionEdge({a,b,bodyId:'box'});
function circle(z,r=5){
 const points=Array.from({length:65},(_,i)=>[r*Math.cos(i*Math.PI/32),r*Math.sin(i*Math.PI/32),z]);
 return {center:[0,0,z],radius:r,points};
}
function meshOf(vertices){
 const g=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
 retainCadCoordinates(g,vertices);
 g.userData.faceGroups=[{start:0,count:vertices.length/3,faceId:7}];
 const mesh=new THREE.Mesh(g);
 mesh.userData.bodyId='part';
 return mesh;
}
function strip(a,b){
 const triangles=[];
 for(let i=0;i<a.length;i++){
  const k=(i+1)%a.length;
  triangles.push(...a[i],...a[k],...b[k],...b[k],...b[i],...a[i]);
 }
 return meshOf(triangles);
}

test('a projected edge retains double precision, is independent, and may collapse to a point',()=>{
 const from=[3.123456789,1,9],to=[3.123456789,4,-2];
 const source=edge(from,to),target={plane:'XZ',offset:15};
 const [line]=projectSketch([source,edge(to,from)],target,{groupNumber:6,groupId:'work'});
 assert.equal(line.profile,'line');eq(line.width,11);eq(line.x,from[0]);eq(line.y,15);
 assert.equal(line.groupNumber,6);assert.equal(line.groupId,'work');
 to[2]=11;source.paths[0].points[0][2]=5;
 eq(line.width,11);assert.equal(JSON.stringify(line).includes('box'),false);
 const [point]=projectSketch([edge([1,2,0],[1,2,5])],xy);
 assert.equal(point.profile,'point');assert.deepEqual(sketchPoints(point),[[1,2]]);
 const [tiny]=projectSketch([edge([2,2,0],[2.005,2,1])],xy);
 assert.equal(tiny.profile,'polyline');eq(tiny.points[1][0]-tiny.points[0][0],.005);
});

test('projection to a tilted sketch uses its orthonormal frame and normal offset',()=>{
 const d=Math.SQRT1_2;
 const target={plane:'CUSTOM',frame:{u:[d,0,-d],v:[0,1,0],n:[d,0,d]},offset:-7};
 const [line]=projectSketch([edge([2,0,3],[2,8,3])],target);
 eq(planeCoordinates(line).offset,-7);eq(line.width,8);
 const [start,end]=sketchPoints(line).map(p=>worldPoint(target,p));
 eq(start.y,0);eq(end.y,8);eq(start.x+start.z,-7/d);
 target.frame.n[0]=0;eq(line.frame.n[0],d);
});

test('a triangulated planar face copies only its outer profile and hole, with no internal diagonals',()=>{
 const square=r=>[[-r,-r,3],[r,-r,3],[r,r,3],[-r,r,3]];
 const mesh=strip(square(10),square(4)),source=projectionFace(mesh,1);
 assert.equal(source.paths.length,2);
 const sketches=projectSketch([source],xy);
 assert.equal(sketches.length,2);assert.equal(sketches[0].groupId,sketches[1].groupId);
 for(const f of sketches){assert.equal(f.closed,true);assert.equal(f.points.length,4);}
 assert.ok(findRegions(sketches).some(r=>r.holes.length===1));
 const plane=projectionFace(mesh,2,true);eq(plane.offset,3);
 cadPosition(mesh.geometry).setX(0,-900);
 assert.ok(sketches.flatMap(f=>f.points).every(p=>Math.abs(p[0])<=10));
 const edgeOn=projectSketch([source],{plane:'YZ',offset:2});
 assert.ok(edgeOn.every(f=>f.profile==='line'));eq(edgeOn[0].width,20);
});

test('parallel circular boundaries keep analytic diameters, tilted circles and side views remain usable',()=>{
 const rim=circle(4),source=projectionEdge({bodyId:'b',circle:rim});
 const [f]=projectSketch([source],xy);
 assert.equal(f.profile,'circle');eq(f.diameter,10);eq(f.z,0);
 const [side]=projectSketch([source],{plane:'YZ',offset:0});
 assert.equal(side.profile,'line');eq(side.width,10);
 const d=Math.SQRT1_2;
 const [tilted]=projectSketch([source],{plane:'CUSTOM',frame:{u:[d,0,-d],v:[0,1,0],n:[d,0,d]},offset:0});
 assert.equal(tilted.profile,'ellipse');assert.equal(tilted.points,undefined);
 eq(tilted.width,10);eq(tilted.height,10*d);
 const xs=sketchPoints(tilted).map(p=>p[0]);eq(Math.max(...xs)-Math.min(...xs),10*d);
});

test('a cylinder wall yields both rims, merges coincident projections, and cannot be a target plane',()=>{
 const a=circle(0),b=circle(5);
 const mesh=strip(a.points.slice(0,-1),b.points.slice(0,-1));
 const outline=new THREE.BufferGeometry();
 outline.userData.circularEdges=new Map([[0,a],[128,b]]);
 mesh.add(new THREE.LineSegments(outline));
 const face=projectionFace(mesh,0);
 assert.equal(face.paths.length,2);
 const sketches=projectSketch([face],xy);
 assert.equal(sketches.length,1);assert.equal(sketches[0].profile,'circle');
 assert.throws(()=>projectionFace(mesh,0,true));
});

test('arcs use the complete path and never turn into a chord',()=>{
 const arc=projectionEdge({bodyId:'b',arc:{points:[[2,0,3],[1,1,3],[0,0,3]]}});
 const [f]=projectSketch([arc],xy);
 assert.deepEqual(f.points,[[2,0],[1,1],[0,0]]);assert.equal(f.closed,false);
});

test('rotated ellipse stores dimensions and remains independent after JSON round-trip',()=>{
 const d=Math.sqrt(.5),c=.5,s=Math.sqrt(1-c*c);
 const plane={plane:'CUSTOM',offset:13,frame:{u:[d*c,d,-d*s],v:[-d*c,d,d*s],n:[s,0,c]}};
 const rim=circle(4,7.25);
 const source=projectionEdge({bodyId:'b',circle:rim});
 const reverse=projectionEdge({bodyId:'c',circle:{...rim,points:[...rim.points].reverse()}});
 const all=projectSketch([source,reverse],plane);assert.equal(all.length,1);
 const [f]=JSON.parse(JSON.stringify(all));rim.radius=3;plane.frame.u[0]=0;
 assert.equal(f.profile,'ellipse');assert.equal(f.points,undefined);
 eq(f.width,14.5);eq(f.height,7.25);eq(planeCoordinates(f).offset,13);
 eq(Math.abs(Math.cos(f.angle*Math.PI/180)),d);
 assert.deepEqual(sketchEndpoints(f),[]);
 const curves=contactCurves(f);
 assert.equal(curves.length,1);
 const center=new THREE.Vector3(f.x,f.y,f.z);
 eq(curves[0].point(0).distanceTo(center),7.25);
 eq(curves[0].point(.25).distanceTo(center),7.25*c);
 const [r]=findRegions([f]);eq(r.area,Math.PI*7.25**2*c);
 assert.equal(r.ellipses.length,1);
 const reversed=[...r.outer].reverse();
 assert.equal(wholeEllipse(r.ellipses,reversed).sign,-1);
 reversed[2]=[reversed[2][0]+.001,reversed[2][1]];
 assert.equal(wholeEllipse(r.ellipses,reversed),null);
});

test('splitting an ellipse leaves two clipped regions, not two full ellipses',()=>{
 const a=Math.SQRT1_2,plane={plane:'CUSTOM',frame:{u:[a,0,-a],v:[0,1,0],n:[a,0,a]},offset:0};
 const [ellipse]=projectSketch([projectionEdge({bodyId:'b',circle:circle(0)})],plane);
 const [line]=projectSketch([edge([0,-10,0],[0,10,0])],plane);
 const regions=findRegions([ellipse,line]);
 assert.equal(regions.length,2);assert.ok(regions.every(r=>!r.ellipses));
 assert.throws(()=>validateFeature({...ellipse,height:0}));
 assert.throws(()=>validateFeature({...ellipse,height:11}));
 const [region]=findRegions([ellipse]);
 assert.throws(()=>validateRegion({...region,ellipses:[{...region.ellipses[0],angle:NaN}]}));
});

const sourceSketch=(id,properties)=>({...defaults,kind:'sketch',id,name:id,groupId:'original',groupNumber:1,...properties});
const sourceMap=features=>new Map(features.map(f=>[f.id,f]));

test('projecting a selected rectangular sketch to a parallel face keeps its dimensions and original geometry',()=>{
 const source=sourceSketch('rect',{x:30,y:-24,z:14,width:19,height:12,angle:18,plane:'XZ'});
 const [region]=findRegions([source]);
 const byArea=projectionSketchRegion(region,sourceMap([source])),byOutline=projectionSketchEntity(source);
 assert.equal(byArea.key,byOutline.key);
 const target={plane:'CUSTOM',frame:{u:[1,0,0],v:[0,0,1],n:[0,-1,0]},offset:-3};
 const result=projectSketch([byArea,byOutline],target,{groupNumber:2});
 assert.equal(result.length,1);
 const [f]=result;assert.equal(f.profile,'rect');eq(f.y,3);eq(f.width,19);eq(f.height,12);eq(f.angle,-18);
 eq(source.y,-24);assert.notEqual(f.id,source.id);assert.notEqual(f.groupId,source.groupId);
 assert.equal(projectionSketchRegion(region,new Map()),null);
});

test('a closed profile built from separate lines projects with an accurate circular hole',()=>{
 const vertices=[[-20,-10],[20,-10],[20,10],[-20,10]];
 const features=vertices.map(([x,y],i)=>{
  const [u,v]=vertices[(i+1)%4];
  return sourceSketch('s'+i,{profile:'line',mode:'thin',width:Math.hypot(u-x,v-y),angle:Math.atan2(v-y,u-x)*180/Math.PI,x:(x+u)/2,y:(y+v)/2,z:8});
 });
 features.push(sourceSketch('hole',{profile:'circle',diameter:12,z:8}));
 const ring=findRegions(features).find(r=>r.holes.length);
 const source=projectionSketchRegion(ring,sourceMap(features));
 assert.equal(source.paths.length,2);
 const result=projectSketch([source],xy);
 assert.equal(result.length,2);
 const hole=result.find(f=>f.profile==='circle');eq(hole.diameter,12);eq(hole.z,0);
 assert.equal(findRegions(result).filter(r=>r.holes.length).length,1);
 assert.equal(projectionSketchRegion(ring,sourceMap(features.slice(1))),null);
});

test('sketch ellipses and circles project as conics including under a rotated tilt',()=>{
 const c=.6,s=.8;
 const target={plane:'CUSTOM',frame:{u:[c,0,-s],v:[0,1,0],n:[s,0,c]},offset:2};
 for(const profile of ['circle','ellipse']){
  const source=sourceSketch('conic',{profile,diameter:20,width:20,height:6,angle:37,x:12,y:-4,z:2});
  const [region]=findRegions([source]);
  const item=projectionSketchRegion(region,sourceMap([source]));
  const [f]=projectSketch([item],target);
  assert.equal(f.profile,'ellipse');assert.equal(f.points,undefined);
  eq(f.width*f.height,c*20*(profile==='circle'?20:6));
  eq(planeCoordinates(f).offset,2);
  const angle=f.angle*Math.PI/180,center=planeCoordinates(f);
  for(const [x,y,z] of item.paths[0].points){
   const u=c*x-s*z-center.u,v=y-center.v;
   eq(Math.hypot((u*Math.cos(angle)+v*Math.sin(angle))*2/f.width,(-u*Math.sin(angle)+v*Math.cos(angle))*2/f.height),1);
  }
  const [side]=projectSketch([item],{plane:'XZ',offset:7});
  assert.equal(side.profile,'line');eq(side.y,7);
 }
});

test('open sketches, points and oblique rectangles keep the correct projected shapes',()=>{
 const plane={plane:'CUSTOM',frame:{u:[.6,0,-.8],v:[0,1,0],n:[.8,0,.6]},offset:4};
 const rect=sourceSketch('r',{angle:30,width:20,height:12});
 const [oblique]=projectSketch([projectionSketchEntity(rect)],plane);
 assert.equal(oblique.profile,'polyline');assert.equal(oblique.closed,true);eq(findRegions([oblique])[0].area,144);
 const f=sourceSketch('s',{profile:'spline',points:[[0,0],[1,2],[3,4]],closed:false,z:9});
 const p=sourceSketch('p',{profile:'point',x:11,y:5,z:7});
 const [curve,point]=projectSketch([f,p].map(projectionSketchEntity),xy);
 assert.equal(curve.profile,'spline');assert.deepEqual(curve.points,f.points);
 assert.equal(point.profile,'point');eq(point.x,11);eq(point.y,5);eq(point.z,0);
});
