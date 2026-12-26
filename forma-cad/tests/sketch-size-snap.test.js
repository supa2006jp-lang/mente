import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {radialSizeSnap,wholeMillimetres} from '../src/sketch-size-snap.js';

const v=(...xyz)=>new Vector3(...xyz);
const start=v(2.357,-3.572,5),project=p=>({x:20*p.x,y:20*p.y});
const dir=v(-3,4,0).normalize();
const at=n=>start.clone().addScaledVector(dir,n);
const snap=(n,opts={})=>radialSizeSnap({start,point:at(n),project,kind:'free',...opts});
const near=(a,b)=>assert.ok(a.distanceTo(b)<1e-9,a.toArray()+' vs '+b.toArray());

test('circle attraction uses the displayed diameter, including odd millimetres and either side of the target',()=>{
 near(snap(8.58,{diameter:true}),at(8.5));
 near(snap(8.39,{diameter:true}),at(8.5));
 assert.equal(snap(8.16,{diameter:true}),null);
 near(snap(.41,{diameter:true}),at(.5));
 assert.equal(snap(.05,{diameter:true}),null);
 assert.equal(snap(5000.45,{diameter:true}),null);
});

test('a line snaps by vector length and preserves a free, snapped or locked direction on any plane',()=>{
 for(const opts of [{},{kind:'angle'},{angleLocked:true}]){
  near(snap(17.16,opts),at(17));near(snap(16.76,opts),at(17));
 }
 const diagonal=v(2,-3,6).normalize(),point=start.clone().addScaledVector(diagonal,21.17),old=point.clone();
 const snapped=snap(0,{point});
 near(snapped,start.clone().addScaledVector(diagonal,21));
 near(point,old);
 assert.deepEqual(start.toArray(),[2.357,-3.572,5]);
});

test('both screen and model thresholds apply without jumping to zero or above the dimension limit',()=>{
 assert.equal(wholeMillimetres(-2.25),-2);assert.equal(wholeMillimetres(0),null);
 assert.equal(wholeMillimetres(10000.15),10000);assert.equal(wholeMillimetres(NaN),null);
 assert.equal(snap(0),null);assert.equal(snap(.19),null);assert.equal(snap(17.251),null);
 near(snap(17.25),at(17));near(snap(16.75),at(17));
 assert.equal(snap(17.16,{project:p=>({x:50*p.x,y:50*p.y})}),null);
 near(snap(8.58,{diameter:true,project:p=>({x:50*p.x,y:50*p.y})}),at(8.5));
});

test('Alt, disabled snapping, manual dimensions and exact location snaps have priority',()=>{
 for(const diameter of [true,false])for(const opts of [
  {locked:true},{altKey:true},{enabled:false},{start:null},
  ...['endpoint','midpoint','intersection','point','center','circumference','grid','gridLine','gridBoundary',
   'gridSketch','axis','perpendicularBoundary','perpendicularSketch','edgeExtension'].map(kind=>({kind})),
 ])assert.equal(snap(7.09,{diameter,...opts}),null);
});

test('on a finite straight edge, use the nearest of the two radius intersections and keep the edge coordinate exact',()=>{
 const edge=[v(3,-10,0),v(3,10,0)];
 const opts={edge,start:v(0,0,0),point:v(3,-4.1,0),kind:'boundary'};
 near(snap(0,opts),v(3,-4,0));
 near(snap(0,{...opts,kind:'referenceBoundary',edge:[...edge].reverse(),diameter:true}),v(3,-4,0));
 assert.equal(snap(0,{...opts,angleLocked:true}),null);
 assert.equal(snap(0,{...opts,edge:[v(3,-6,0),v(3,-4.06,0)]}),null);
 assert.equal(snap(0,{...opts,edge:[opts.point,edge[1]]}),null);
 assert.equal(snap(0,{...opts,edge:null}),null);
 assert.equal(snap(0,{...opts,start:v(-.08,0,0),point:v(3,0,0)}),null);
});
