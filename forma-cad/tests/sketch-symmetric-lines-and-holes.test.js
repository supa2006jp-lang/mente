import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {basisFor} from '../src/frames.js';
import {symmetricSketchLines} from '../src/sketch-line-symmetry.js';
import {sketchMoveComponents} from '../src/connected-sketch-move.js';
import {alignSketchHolePairs,alignedSketchMoveAngle,sketchMovePickSources} from '../src/sketch-move-picking.js';

const q=Math.SQRT1_2;
for(const plane of [{plane:'XY'},{plane:'XZ'},{plane:'YZ'},{plane:'CUSTOM',frame:{u:[q,0,q],v:[0,1,0],n:[-q,0,q]}}]){
 test('symmetric stroke with a displaced origin and a connected second segment on '+plane.plane,()=>{
  const basis=basisFor(plane),origin=new Vector3(-7,12,4);
  const point=(x,y)=>origin.clone().addScaledVector(basis.u,x).addScaledVector(basis.v,y);
  const line=(a,b)=>{const p=point((a[0]+b[0])/2,(a[1]+b[1])/2),dx=b[0]-a[0],dy=b[1]-a[1];return {...plane,profile:'line',construction:true,x:p.x,y:p.y,z:p.z,width:Math.hypot(dx,dy),angle:Math.atan2(dy,dx)*180/Math.PI};};
  const ends=f=>{const a=f.angle*Math.PI/180,d=basis.u.clone().multiplyScalar(Math.cos(a)).addScaledVector(basis.v,Math.sin(a)).multiplyScalar(f.width/2),c=new Vector3(f.x,f.y,f.z);return [c.clone().sub(d),c.clone().add(d)];};
  const same=(a,b)=>assert.ok(a.distanceTo(b)<1e-8);
  for(const [flipU,flipV] of [[false,false],[true,false],[false,true],[true,true]]){
   const signs=(flipU?[1,-1]:[1]).flatMap(x=>(flipV?[1,-1]:[1]).map(y=>[x,y]));
   const first=symmetricSketchLines(line([0,0],[4,3]),origin,basis,{flipU,flipV});
   const second=symmetricSketchLines(line([4,3],[11,1]),origin,basis,{flipU,flipV});
   assert.equal(first.length,signs.length);assert.equal(second.length,signs.length);
   signs.forEach(([x,y],i)=>{same(ends(first[i])[0],origin);same(ends(first[i])[1],point(4*x,3*y));same(ends(second[i])[0],ends(first[i])[1]);same(ends(second[i])[1],point(11*x,y));assert.equal(second[i].construction,true);});
  }
  for(const [a,b,count] of [[[0,0],[7,0],2],[[0,0],[0,7],2],[[-5,0],[5,0],1],[[-3,-2],[3,2],2]])assert.equal(symmetricSketchLines(line(a,b),origin,basis,{flipU:true,flipV:true}).length,count);
 });
}
test('additional components and mating holes share a plane while fixed geometry stays available',()=>{
 const base={kind:'sketch',plane:'XY',groupId:'plate',width:12,height:6,angle:0,x:0,y:0,z:3};
 const rect={...base,id:'outer',profile:'rect'},a={...base,id:'a',profile:'circle',diameter:2},b={...a,id:'b',x:3};
 const other={...b,id:'other',groupId:'base'},raised={...b,id:'raised',z:6},hidden={...a,id:'off',groupHidden:true},construction={...a,id:'aux',construction:true};
 const all=[a,other,rect,b,raised,hidden,construction];
 assert.deepEqual(sketchMoveComponents(all,{featureId:'outer'}).map(g=>g.map(f=>f.id)),[['outer'],['a'],['b'],['aux']]);
 const candidates=sketchMovePickSources({features:all,meshes:[],basis:basisFor(rect),offset:3,centersOnly:true});
 assert.equal(candidates.lines.length,0);assert.equal(candidates.points.length,3);assert(candidates.points.every(p=>p.name.includes('中心')));
});
test('two corresponding centers give a directed rotation and preserve the pitch difference',()=>{
 const n=new Vector3(0,0,1),first={source:new Vector3(2,5,0),target:new Vector3(62,15,0)};
 const source=first.source.clone().add(new Vector3(5,0,0)),target=first.target.clone().add(new Vector3(0,-8,0));
 assert.deepEqual(alignSketchHolePairs(first,{source,target},n),{angle:-90,gap:3});
 assert.throws(()=>alignSketchHolePairs(first,{source,target:first.target},n),/異なる穴/);
 for(const initial of [-327,-17,0,123,340])for(const relation of ['parallel','perpendicular']){
  const a=new Vector3(1,0,0),b=new Vector3(2,3,0);
  const near=alignedSketchMoveAngle(a,b,n,initial,relation),opposite=alignedSketchMoveAngle(a,b,n,initial,relation,true);
  assert.equal(Math.abs(near-opposite),180);assert(Math.abs(opposite)<=360);
 }
});
