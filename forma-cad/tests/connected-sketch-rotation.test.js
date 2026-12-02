import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {defaults,validateProject} from '../src/geometry.js';
import {basisFor,worldPoint} from '../src/frames.js';
import {pipeWorldPoints} from '../src/pipe-path.js';
import {addSketchConstraint,assertSketchConstraints} from '../src/sketch-constraints.js';
import {sketchPlaneTransform} from '../src/sketch-plane-transform.js';
import {connectedMoveSources,sketchMoveCenter,transformConnectedSketch} from '../src/connected-sketch-move.js';

const near=(a,b)=>assert.ok(a.distanceTo(b)<1e-7,JSON.stringify([a,b]));
const zero=new Vector3();
const custom={u:[1,0,0],v:[0,Math.SQRT1_2,Math.SQRT1_2],n:[0,-Math.SQRT1_2,Math.SQRT1_2]};
for(const plane of ['XY','XZ','YZ','CUSTOM']){
  test('combined sketch move on '+plane,()=>{
    const placement={plane,...(plane==='CUSTOM'?{frame:custom}:{})};
    const {u,v,n}=basisFor(placement),origin=n.clone().multiplyScalar(3);
    const base={...defaults,...placement,x:origin.x,y:origin.y,z:origin.z,name:'曲線',kind:'sketch',groupId:'path'};
    const arc={...base,id:'arc',profile:'polyline',points:[[2,3],[3,4],[4,5]],closed:false,arc:{endTangent:[0,1]}};
    const spline={...base,id:'spline',profile:'spline',points:[[4,5],[6,3],[10,7]],closed:false,tangents:{start:22,end:null}};
    const other={...spline,id:'separate',groupId:'other'};
    const features=[arc,spline,other],before=structuredClone(features);
    const sources=connectedMoveSources(features,{featureId:'arc'});
    const anchor=worldPoint({...placement,offset:3},[2,3]),delta=u.clone().multiplyScalar(4).addScaledVector(v,-7);
    const angle=-42.5,motion=sketchPlaneTransform(delta,anchor,n,angle);
    const next=transformConnectedSketch(features,sources,motion);
    for(const [i,f] of sources.entries()){
      const after=pipeWorldPoints(next[i]);
      for(const [j,xyz] of pipeWorldPoints(f).entries()){
        const expected=new Vector3(...xyz).sub(anchor).applyAxisAngle(n,angle*Math.PI/180).add(anchor).add(delta);
        near(new Vector3(...after[j]),expected);
      }
    }
    assert.deepEqual(next[1].tangents,{start:-20.5,end:null});
    const [tx,ty]=next[0].arc.endTangent;
    near(u.clone().multiplyScalar(tx).addScaledVector(v,ty),v.clone().applyAxisAngle(n,angle*Math.PI/180));
    near(new Vector3(...pipeWorldPoints(next[0])[0]),anchor.clone().add(delta));
    assert.equal(next[2],other);assert.deepEqual(features,before);
    validateProject(JSON.parse(JSON.stringify({format:'forma-cad',version:1,features:next})));
  });
}

test('a fixed pivot permits rotation while an incompatible direction constraint rejects it',()=>{
  const line={...defaults,id:'line',name:'線',kind:'sketch',profile:'line',mode:'thin',width:10,angle:0,x:5,y:0,z:0,plane:'XY'};
  const ref={featureId:line.id,index:0},n=basisFor(line).n;
  const fixed=addSketchConstraint([line],'fixed',ref);
  const quarterTurn=sketchPlaneTransform(zero,zero,n,90);
  const turned=transformConnectedSketch(fixed,fixed,quarterTurn);
  assertSketchConstraints(turned);
  near(new Vector3(...pipeWorldPoints(turned[0])[0]),zero);
  near(new Vector3(...pipeWorldPoints(turned[0])[1]),new Vector3(0,10,0));
  assert.throws(()=>transformConnectedSketch(fixed,fixed,sketchPlaneTransform(new Vector3(1,0,0),zero,n,90)),/位置固定/);
  const horizontal=addSketchConstraint([line],'horizontal',ref);
  assert.throws(()=>transformConnectedSketch(horizontal,horizontal,quarterTurn),/水平/);
  for(const invalid of [NaN,Infinity,-361,361])assert.throws(()=>sketchPlaneTransform(zero,zero,n,invalid),/角度/);
});

test('selection center and opposite face normals preserve the world rotation',()=>{
  const front={...defaults,id:'rect',name:'矩形',kind:'sketch',profile:'rect',plane:'XY',width:8,height:4,angle:0,x:7,y:8,z:3};
  const back={...front,id:'back',plane:'CUSTOM',frame:{u:[1,0,0],v:[0,-1,0],n:[0,0,-1]}};
  const b=basisFor(front),center=sketchMoveCenter([front,back],b,3);
  near(center,new Vector3(7,8,3));
  const rotated=transformConnectedSketch([front,back],[front,back],sketchPlaneTransform(zero,center,b.n,90));
  for(const [i,f] of [front,back].entries()){
    assert.equal(rotated[i].angle,i===0?90:-90);
    for(const [j,p] of pipeWorldPoints(f).entries()){
      near(new Vector3(...pipeWorldPoints(rotated[i])[j]),new Vector3(...p).sub(center).applyAxisAngle(b.n,Math.PI/2).add(center));
    }
  }
  assert.deepEqual(transformConnectedSketch([front],[front],sketchPlaneTransform(zero,center,b.n,360)),[front]);
});
