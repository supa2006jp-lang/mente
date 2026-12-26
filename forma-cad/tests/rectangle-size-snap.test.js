import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {rectangleSizeSnap} from '../src/rectangle-size-snap.js';

const v=(x,y,z=0)=>new Vector3(x,y,z);
const project=p=>({x:p.x*20,y:p.y*20});
const start=v(8.4,-15.25),end=v(10.4,1.91);
const contact={start,point:end,kind:'boundary',edge:[v(10.4,-25),v(10.4,10)],
 basis:{u:v(1,0),v:v(0,1)},project};
const snap=opts=>rectangleSizeSnap({...contact,...opts});
const near=(n,m)=>assert.ok(Math.abs(n-m)<1e-9,n+' vs '+m);

test('an edge keeps the 2 mm width while the height snaps from 17.16 to 17 relative to the first corner',()=>{
 const {point,axes}=snap({});
 near(point.x-start.x,2);near(point.y-start.y,17);assert.deepEqual(axes,[0,1]);
 assert.deepEqual(end.toArray(),[10.4,1.91,0]);
 const off=snap({start:v(8.31,-15.25)});
 near(off.point.x,10.4);near(off.point.y,1.75);
 assert.deepEqual(off.axes,[1]);
 const horizontal=snap({kind:'referenceBoundary',point:v(10.52,1.91),edge:[v(-9,1.91),v(12,1.91)]});
 near(horizontal.point.x,10.4);near(horizontal.point.y,1.91);assert.deepEqual(horizontal.axes,[0]);
});

test('a fixed value, Alt, snap off and stronger point or grid constraints take priority',()=>{
 for(const options of [{enabled:false},{altKey:true},{locked:[true,true]},{edge:null},
  ...['endpoint','midpoint','grid','gridBoundary','gridSketch','edgeExtension','center','point','circumference'].map(kind=>({kind}))]){
  const result=snap(options);assert.deepEqual(result.axes,[]);assert.equal(result.point,end);
 }
 const typed=snap({kind:'free',locked:[true,false],point:v(10.525,1.91)});
 near(typed.point.x-start.x,2.125);near(typed.point.y-start.y,17);assert.deepEqual(typed.axes,[1]);
});

test('a projected 6 px limit and 0.25 mm limit prevent large jumps or zero size',()=>{
 const check=(point,project)=>snap({kind:'free',point,project,locked:[true,false]});
 assert.deepEqual(check(end,()=>({x:0,y:0})).axes,[1]);
 assert.deepEqual(check(end,p=>({x:0,y:p.y*40})).axes,[]);
 assert.deepEqual(check(v(10.4,2.01),project).axes,[]);
 assert.deepEqual(check(v(10.4,-15.12),project).axes,[]);
 assert.deepEqual(check(v(10.4,2),project).axes,[1]);
});

test('snapping stays on a finite segment, does not shift its ends or an inclined edge',()=>{
 for(const edge of [[v(10.4,1.84),v(10.4,5)],[end,v(10.4,5)],[v(10.3,1.81),v(10.5,2.01)]]){
  assert.deepEqual(snap({edge,locked:[true,false]}).axes,[]);
 }
});

test('center rectangles use full dimensions in either direction on arbitrary sketch planes',()=>{
 const basis={u:v(1,0,1).normalize(),v:v(0,1,0)};
 const origin=v(5,3,-9),point=origin.clone().addScaledVector(basis.u,-1.06).addScaledVector(basis.v,8.58);
 const result=snap({start:origin,point,basis,kind:'free',centered:true});
 const delta=result.point.clone().sub(origin);
 near(delta.dot(basis.u)*2,-2);near(delta.dot(basis.v)*2,17);
 near(delta.dot(basis.u.clone().cross(basis.v)),0);
});
