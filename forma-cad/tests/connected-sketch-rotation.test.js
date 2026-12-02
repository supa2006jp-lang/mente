import test from 'node:test';
import assert from 'node:assert/strict';
import {BoxGeometry,CylinderGeometry,LineSegments,Mesh,Vector3} from 'three';
import {bodyEdges} from '../src/body-edges.js';
import {solidReferencePoints} from '../src/reference-points.js';
import {defaults,validateProject} from '../src/geometry.js';
import {basisFor,worldPoint} from '../src/frames.js';
import {pipeWorldPoints} from '../src/pipe-path.js';
import {addSketchConstraint,assertSketchConstraints} from '../src/sketch-constraints.js';
import {sketchPlaneTransform} from '../src/sketch-plane-transform.js';
import {connectedMoveSources,sketchMoveCenter,transformConnectedSketch} from '../src/connected-sketch-move.js';
import {alignedSketchMoveAngle,rebaseSketchMovePivot,sketchMovePickSources} from '../src/sketch-move-picking.js';

const near=(a,b)=>assert.ok(a.distanceTo(b)<1e-7,JSON.stringify([a,b]));
const zero=new Vector3();
const custom={u:[1,0,0],v:[0,Math.SQRT1_2,Math.SQRT1_2],n:[0,-Math.SQRT1_2,Math.SQRT1_2]};
test('changing pivot on a rotated and translated preview preserves every world point',()=>{
  const {u,v,n}=basisFor({frame:custom}),old=sketchPlaneTransform(v.clone().multiplyScalar(8),u,n,36);
  const chosen=u.clone().multiplyScalar(-5).addScaledVector(v,7).addScaledVector(n,3);
  const {pivot,delta}=rebaseSketchMovePivot(old.matrix,chosen);
  near(pivot.clone().add(delta),chosen);
  const updated=sketchPlaneTransform(delta,pivot,n,36);
  for(const point of [zero,u,v,chosen])near(point.clone().applyMatrix4(old.matrix),point.clone().applyMatrix4(updated.matrix));
});
test('edge alignment uses the sketch normal and nearest unoriented solution including across a full turn',()=>{
  const {u,n}=basisFor({frame:custom}),target=u.clone().applyAxisAngle(n,30*Math.PI/180);
  for(const targetSign of [1,-1]){
    const edge=target.clone().multiplyScalar(targetSign);
    assert(Math.abs(alignedSketchMoveAngle(u,edge,n,32,'parallel')-30)<1e-9);
    assert(Math.abs(alignedSketchMoveAngle(u,edge,n,32,'perpendicular')-120)<1e-9);
    assert(Math.abs(alignedSketchMoveAngle(u,edge,n,359,'parallel')-30)<1e-9);
    assert(Math.abs(alignedSketchMoveAngle(u,edge,n.clone().negate(),-359,'parallel')+30)<1e-9);
  }
  assert.throws(()=>alignedSketchMoveAngle(n,u,n,0,'parallel'),/直線/);
});
test('pivot and edge candidates include true midpoints and centers only on the active plane',()=>{
  const base={...defaults,kind:'sketch',plane:'XY',x:0,y:0,z:2,name:'線',profile:'line',width:10,angle:0};
  const features=[base,{...base,name:'取付穴',profile:'circle',x:20,diameter:6},{...base,profile:'polyline',points:[[0,4],[1,5],[2,4]],arc:{endTangent:[1,0]}},{...base,name:'裏',z:3},{...base,name:'非表示',groupHidden:true}];
  const options={features,meshes:[],basis:basisFor(base),offset:2,matrix:sketchPlaneTransform(new Vector3(3,4,0)).matrix};
  const {points}=sketchMovePickSources({...options,pointsOnly:true});
  assert(points.some(p=>p.name==='線の中点'&&p.point.join()=== '3,4,2'));
  assert(points.some(p=>p.name==='取付穴の中心'&&p.point.join()=== '23,4,2'));
  assert(!points.some(p=>/裏|非表示/.test(p.name)));
  const {lines}=sketchMovePickSources({...options,pointsOnly:false});
  assert.deepEqual(lines,[{a:[-2,4,2],b:[8,4,2],name:'線'}]);
});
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

test('solid references give circular centers and full straight edges on the same plane',()=>{
  function body(geometry,x){
    const mesh=new Mesh(geometry),edges=bodyEdges(geometry);
    mesh.add(new LineSegments(edges));mesh.userData.references=solidReferencePoints(geometry,edges);
    mesh.position.x=x;return mesh;
  }
  const plate=body(new BoxGeometry(20,10,4),20),rim=body(new CylinderGeometry(4,4,4,64).rotateX(Math.PI/2),50);
  const options={features:[],meshes:[plate,rim],basis:basisFor({plane:'XY'}),offset:2};
  const {points}=sketchMovePickSources({...options,pointsOnly:true});
  assert(points.some(({point})=>new Vector3(...point).distanceTo(new Vector3(50,0,2))<1e-6));
  const {lines}=sketchMovePickSources({...options,pointsOnly:false});
  assert.equal(lines.length,4);
  for(const {a,b} of lines){assert.equal(a[2],2);assert.equal(b[2],2);assert([10,20].includes(new Vector3(...a).distanceTo(new Vector3(...b))));}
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
