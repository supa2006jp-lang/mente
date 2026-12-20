import {fitSwing} from './offset-hinge-cover-fit.js';
import {rotationTree,rotationCast} from './offset-hinge-bounds.js';
import * as THREE from 'three';
import {MeshBVH,SAH} from 'three-mesh-bvh';

// All tests are in the closed hinge frame. The print orientation and
// saved opening angle have no effect on either contact or machining.
export function hingeLimits(s,pos,side,boxes,axisX,latch,cover){
 const front=Math.min(...boxes.map(b=>b[0][1]));
 const limits={axisX,height:pos.height};
 if(latch)limits.hook={front,points:latch.points,half:(latch.keeperWidth??latch.width)/2+1};
 if(side?.detent)limits.cam={sign:side.reverse?-1:1,start:side.start,
  length:side.detent.band+side.stations[0].catchWidth+.05,radius:side.detent.radius+.05};
 // Retain the front section of the snap bead. Only its actual width
 // counts as a snap contact, not the straight wall of the collar.
 if(cover)limits.bead={peak:s.gap/2+cover.insertion/2+((cover.ridgeFit?.top??0)-(cover.ridgeFit?.bottom??0))/2,half:cover.ridgeFit?cover.ridgeFit.width/2:cover.ridge+.15,
  keepTo:front*.75};
 return limits;
}

function flexible(p,limits,inverse){
 const {axisX,height,cam,hook,bead}=limits;
 if(cam){
  const t=p.z*cam.sign-cam.start;
  if(t>=-.001&&t<=cam.length&&Math.hypot(p.x-axisX,p.y-height)<=cam.radius)return true;
 }
 if(hook&&p.y<=hook.front+.01&&hook.points.some(a=>Math.abs(p.z-a[2])<=hook.half))return true;
 return !!(bead&&Math.abs(p.x-bead.peak)<=bead.half&&p.applyMatrix4(inverse).y<=bead.keepTo+.001);
}

export function hingeRotation({axisX,height},angle){
 const m=new THREE.Matrix4().makeRotationZ(angle*Math.PI/180);
 const c=new THREE.Vector3(axisX,height,0);
 return m.setPosition(c.clone().sub(c.applyMatrix4(m)));
}

// Use intersecting triangle segments instead of colouring entire bodies.
// Both the worker and the live slider use the same classification.
const makeTree=g=>new MeshBVH(g,{strategy:SAH,targetLeafSize:4,indirect:true});
export function hingeProbe(geometries,limits){
 return treeProbe(geometries.map(makeTree),limits);
}
function treeProbe([fixed,moving],limits,cast=(matrix,intersectsTriangles)=>fixed.bvhcast(moving,matrix,{intersectsTriangles})){
 const one=new THREE.Box3(),two=new THREE.Box3(),line=new THREE.Line3(),mid=new THREE.Vector3();
 return (angle,onSegment,rejectOnRigid=false)=>{
  const matrix=hingeRotation(limits,angle),inverse=hingeRotation(limits,-angle);
  let rigid=0,flex=0;
  cast(matrix,(a,b)=>{
   if(!one.setFromPoints(a.points).intersectsBox(two.setFromPoints(b.points))||
    !a.intersectsTriangle(b,line,true)||line.distanceSq()<1e-12)return false;
   const yielding=flexible(line.getCenter(mid),limits,inverse);
   if(yielding)flex++;else rigid++;
   onSegment?.(line,yielding,inverse);
   return rejectOnRigid&&!yielding;
  });
  return {rigid,flex};
 };
}

// Extra samples close to the mouth catch brief contacts on long lids.
const angles=[0,.25,.5,.75,1,1.5,2,2.5,3,3.5,4,4.5,...Array.from({length:176},(_,i)=>i+5)];
function addRange(list,angle,score,previous){
 if(!score)return;
 let row=list.at(-1);
 if(!row||row.to!==previous){
  row={from:angle,to:angle,focus:angle,score};list.push(row);
 }
 row.to=angle;
 if(score>row.score){row.focus=angle;row.score=score;}
}

// Only build the extra bounds for repeated rotations of worker meshes.
// Keep the original BVH traversal for very large parts to bound memory.
function scanProbe(trees,limits){
 if(trees.some(t=>!t.geometry.index||t.geometry.groups.length)||
    trees.reduce((n,t)=>n+t.geometry.index.count/3,0)>60000)return treeProbe(trees,limits);
 const bounds=trees.map(tree=>{
  const saved=tree.rotationBounds;
  if(saved&&saved.axisX===limits.axisX&&saved.height===limits.height)return saved.mesh;
  const mesh=rotationTree(tree,limits);
  tree.rotationBounds={axisX:limits.axisX,height:limits.height,mesh};
  return mesh;
 });
 return treeProbe(trees,limits,rotationCast(...bounds));
}

export function scanHinge(shapes,limits,onContact,originals=null,trial=false){
 const geometry=[];
 try{
  const trees=shapes.map(shape=>{
   const saved=originals?.get(shape);
   if(saved)return saved;
   const {vertices,triangles}=shape.mesh({tolerance:.025,angularTolerance:.16});
   const g=new THREE.BufferGeometry();geometry.push(g);
   g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setIndex(triangles);
   const tree=makeTree(g);
   if(originals&&!trial){originals.set(shape,tree);geometry.pop();}
   return tree;
  });
  const probe=scanProbe(trees,limits),rigid=[],flex=[];
  let previous,samples=0;
  for(const angle of angles){
   samples++;
   const row=probe(angle,onContact?(line,yielding,inverse)=>{
    if(!yielding)onContact(line,inverse);
   }:null,trial);
   addRange(rigid,angle,row.rigid,previous);
   addRange(flex,angle,row.flex,previous);
   // Only unsuccessful trial cuts can stop early. The initial report and
   // every accepted shape retain the full range and contact counts.
   if(trial&&rigid.length)break;
   previous=angle;
  }
  return {step:1,samples,rigid,flex,limits};
 }finally{geometry.forEach(g=>g.dispose());}
}

// Search whole models, not just the diameter of the bearing. A candidate
// has to survive the same hollowing, retaining seats and pose checks as a
// manual build, as well as the motion scan. Never reuse a failed solid.
export function optimiseHinge(build,onProgress){
 let rejected=null;
 for(let percent=100;percent>=0;percent-=5){
  onProgress?.({stage:'埋め込み '+percent+'％ で壁厚と開閉範囲を確認しています'});
  let result;
  try{
   result=build(percent);
   const h=result.info;
   if(h.swing.rigid.length)throw Error(h.swing.rigid[0].from+'° で干渉します。');
   h.optimisation={percent,step:5,rejected};
   return result;
  }catch(e){
   result?.items.forEach(o=>o.shape.delete());
   if(e instanceof WebAssembly.RuntimeError)throw e;
   if(!percent)throw Error('自動で埋め込める位置がありません。'+(e.message||'取付位置を変更してください。'));
   rejected={percent,reason:e.message||'形状を作成できません。'};
  }
 }
}

// Keep the inverse track in the moving part's coordinates: a contact
// on the fixed collar sweeps through different places on the lid.
export function inspectHinge(result,limits,s,onProgress,cutBacks){
 // A lid-only cut leaves the original body exactly unchanged (and vice
 // versa). Reuse those two BVHs only for the duration of this fit search.
 const originals=new Map();
 try{return inspectWithTrees(result,limits,s,onProgress,cutBacks,originals);}
 finally{for(const tree of originals.values())tree.geometry.dispose();}
}

function inspectWithTrees(result,limits,s,onProgress,cutBacks,originals){
 const {shapes,relieve,cover,bevelRange}=result;
 const tracks=[new THREE.Box3(),new THREE.Box3()],point=new THREE.Vector3();
 let tryBevel=true;
 const record=(line,inverse)=>{
  let movingMin=Infinity;
  for(const p of [line.start,line.end]){
   tracks[0].expandByPoint(p);
   tracks[1].expandByPoint(point.copy(p).applyMatrix4(inverse));
   movingMin=Math.min(movingMin,point.x);
  }
  // One whole rigid segment beyond BOTH cutters survives every bevel,
  // even a combined cut. Keep recording the full tracks for lid relief.
  if(bevelRange&&Math.max(line.start.x,line.end.x)<bevelRange.fixedFrom&&
     movingMin>bevelRange.movingTo)tryBevel=false;
 };
 onProgress?.({stage:'0～180° の開閉中の干渉を調べています'});
 const improve=!!(s.coverAutoFit&&cover&&result.bevel);
 const initial=scanHinge(shapes,limits,s.autoRelief||improve?record:null,originals);
 if(!initial.rigid.length||!s.autoRelief&&!improve)return initial;
 const test=pair=>scanHinge(pair,limits,null,originals,true);
 if(improve){
  const match=fitSwing(result,tracks,limits,test,onProgress,tryBevel);
  if(!match)return initial;
  const {trial,after}=match,{removed,depth,surface,bevel}=trial;
  result.shapes=trial.shapes;
  after.relief={before:initial.rigid,removed,depth,surface,...(bevel?{bevel}:{})};
  return after;
 }
 onProgress?.({stage:'回転軌跡に合わせて逃げを作り、開閉を再検査しています'});
 const maxDepth=cover?.ridgeFit?.grooveDepth??cover?.ridge;
 const attempts=cover?[...new Set([Math.min(maxDepth,cover.retention+.08),maxDepth])]:[null];
 for(const pass of attempts){
  try{
   const trial=cover?relieve(tracks[1],pass,limits.bead.keepTo):cutBacks(tracks);
   if(!trial)break;
   const after=test(trial.shapes);
   if(after.rigid.length)continue;
   result.shapes=trial.shapes;
   if(trial.capacity!=null)result.capacity=trial.capacity;
   const {removed,depth,surface}=trial;
   after.relief={before:initial.rigid,removed,depth,surface};
   return after;
  }catch(e){
   if(e instanceof WebAssembly.RuntimeError)throw e;
   // Never keep a partial cut. Retry only up to the original groove.
  }
 }
 return initial;
}
