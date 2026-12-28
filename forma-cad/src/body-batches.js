import * as THREE from 'three';
import {cadPosition} from './cad-coordinates.js';
import {afterPaint} from './after-paint.js';

const identity=new THREE.Matrix4();
const getPoint=(p,i)=>new THREE.Vector3().fromBufferAttribute(p,i);
const count=g=>g.index?.count??g.attributes.position.count;
const value=(g,i)=>g.index?g.index.getX(i):i;
function supported(mesh){
 const g=mesh.geometry;
 return mesh.isMesh&&!mesh.isInstancedMesh&&!g.attributes.color&&g.attributes.normal&&
  g.drawRange.start===0&&g.drawRange.count>=count(g)&&!g.morphAttributes.position&&
  !mesh.userData.qrColors&&!mesh.children.some(c=>c.userData.volumeColor)&&
  mesh.material?.isMeshStandardMaterial&&count(g)>=3;
}
// Use a rigid frame, not bounding-box dimensions. Rotated copies of a pattern
// are eligible too. Verify every vertex, index and normal before using a batch.
function describe(mesh){
 if(!supported(mesh))return;
 const g=mesh.geometry,p=cadPosition(g),start=getPoint(p,value(g,0));
 const x=getPoint(p,value(g,1)).sub(start),y=getPoint(p,value(g,2)).sub(start);
 const normal=new THREE.Vector3().crossVectors(x,y);
 if(normal.lengthSq()<1e-15)return;
 const key=[p.count,count(g),!!g.index,Math.round(x.length()*1e3),Math.round(y.length()*1e3)];
 for(const i of [.19,.44,.64,.93]){
  const v=getPoint(p,Math.floor(i*p.count));key.push(Math.round(v.distanceTo(start)*1e3));
 }
 normal.normalize();x.normalize();y.crossVectors(normal,x);
 const frame=new THREE.Matrix4().makeBasis(x,y,normal).setPosition(start);
 return {key:key.join(','),frame,mesh,g,p,display:g.attributes.position,ix:g.index,n:g.attributes.normal,
  pv:p.version,gv:g.attributes.position.version,iv:g.index?.version,nv:g.attributes.normal.version};
}
function unchanged(s){
 const {mesh,g,p,ix,n}=s;
 return mesh.geometry===g&&s.display===g.attributes.position&&g.index===ix&&ix?.version===s.iv&&p===cadPosition(g)&&
  p.version===s.pv&&g.attributes.position.version===s.gv&&g.attributes.normal===n&&n.version===s.nv&&supported(mesh);
}
function placement(first,other){
 const m=other.frame.clone().multiply(first.frame.clone().invert());
 if(first.ix)for(let j=0;j<first.ix.count;j++)if(first.ix.getX(j)!==other.ix.getX(j))return;
 const a=new THREE.Vector3(),b=new THREE.Vector3();
 for(let j=0;j<first.p.count;j++){
  a.fromBufferAttribute(first.p,j).applyMatrix4(m);b.fromBufferAttribute(other.p,j);
  if(!(a.distanceToSquared(b)<1e-10))return;
  a.fromBufferAttribute(first.n,j).transformDirection(m);b.fromBufferAttribute(other.n,j).normalize();
  if(!(a.distanceToSquared(b)<1e-8))return;
 }
 return m;
}
function candidate(groups,mesh){
 const desc=describe(mesh);
 if(!desc)return;
 let choices=groups.get(desc.key);
 if(!choices){choices=[];groups.set(desc.key,choices);}
 for(const batch of choices){
  const matrix=placement(batch[0],desc);
  if(matrix){batch.push({...desc,matrix});return;}
 }
 if(choices.length<4)choices.push([{...desc,matrix:identity}]);
}
function materialKey(mesh){
 const m=mesh.material;
 if(!mesh.visible||!m.visible||m.vertexColors||m.transparent||m.opacity!==1||
    m.clippingPlanes?.length||m.map||m.normalMap||m.envMap||m.wireframe||m.polygonOffset||
    !m.colorWrite||!m.depthTest||!m.depthWrite||m.stencilWrite||!mesh.layers.mask)return;
 return [mesh.layers.mask,mesh.renderOrder,m.side,m.depthFunc,m.color.r,m.color.g,m.color.b,
  m.emissive.r,m.emissive.g,m.emissive.b,m.emissiveIntensity,m.roughness,m.metalness,
  m.flatShading,m.blending,m.toneMapped,m.fog].join('/');
}
function edgesFor(batch){
 let size=0;
 const lines=[];
 for(const {mesh} of batch){
  const line=mesh.children[0],g=line?.geometry,p=g?.attributes.position;
  if(!line?.isLineSegments||!p||g.index||p.itemSize!==3||p.isInterleavedBufferAttribute||
    g.drawRange.start!==0||g.drawRange.count<p.count||!line.material?.isLineBasicMaterial)return;
  size+=p.count*3;
  if(size>900000)return;
  lines.push({mesh,line,g,p,version:p.version});
 }
 if(!size)return;
 const values=new Float32Array(size);
 let at=0;
 for(const {p} of lines){values.set(p.array,at);at+=p.count*3;}
 const g=new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(values,3));
 const object=new THREE.LineSegments(g,lines[0].line.material);
 object.frustumCulled=false;
 return {object,lines};
}
function alignedEdges(edges){
 const {lines}=edges,{line:first}=lines[0],m=first.material;
 for(const {mesh,line,g,p,version} of lines){
  const other=line.material;
  if(line.matrixAutoUpdate)line.updateMatrix();
  if(!line.visible||line.parent!==mesh||line.geometry!==g||p!==g.attributes.position||p.version!==version||
   g.drawRange.start!==0||g.drawRange.count<p.count||
   !line.parent.matrix.equals(identity)||!line.matrix.equals(identity)||line.renderOrder!==first.renderOrder||
   line.layers.mask!==first.layers.mask||!other.visible||!other.isLineBasicMaterial||!other.color.equals(m.color)||
   other.opacity!==m.opacity||other.depthTest!==m.depthTest||other.depthWrite!==m.depthWrite||
   other.transparent!==m.transparent||other.linewidth!==m.linewidth||other.clippingPlanes?.length||other.vertexColors)return false;
 }
 return true;
}
function createBatch(batch){
 const first=batch[0],instance=new THREE.InstancedMesh(first.g,first.mesh.material,batch.length);
 instance.frustumCulled=false;
 instance.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
 const edges=edgesFor(batch),active=[],slots=[];
 function enter(parent,hidden,temporary){
  if(!unchanged(first))return 0;
  let key,drawn=0;
  for(const member of batch){
   const {mesh,matrix}=member;
   if(mesh.parent!==parent||!unchanged(member))continue;
   const style=materialKey(mesh);
   if(!style||key&&key!==style)continue;
   if(mesh.matrixAutoUpdate)mesh.updateMatrix();
   // The camera and the common parent do not change local placements.
   // Each new transform gets its own identity: a hidden member may return
   // to a different slot after another member was selected or moved.
   if(!member.sourceMatrix?.equals(mesh.matrix)){
    (member.sourceMatrix??=new THREE.Matrix4()).copy(mesh.matrix);
    const local=new THREE.Matrix4().multiplyMatrices(mesh.matrix,matrix);
    member.placement=local.determinant()>0?local:null;
   }
   if(!member.placement)continue;
   if(!key){
    key=style;instance.material=mesh.material;
    instance.renderOrder=mesh.renderOrder;instance.layers.mask=mesh.layers.mask;
   }
   active[drawn++]=member;
  }
  if(drawn<2)return 0;
  let dirty=false;
  for(let i=0;i<drawn;i++){
   const {mesh,placement}=active[i];
   if(slots[i]!==placement){slots[i]=placement;instance.setMatrixAt(i,placement);dirty=true;}
   hidden.push([mesh,mesh.layers.mask]);
  }
  instance.count=drawn;
  if(dirty)instance.instanceMatrix.needsUpdate=true;
  temporary.push(instance);
  if(edges&&drawn===batch.length&&alignedEdges(edges)){
   const {object,lines}=edges,{line}=lines[0];
   object.material=line.material;object.renderOrder=line.renderOrder;object.layers.mask=line.layers.mask;
   for(const {line} of lines)hidden.push([line,line.layers.mask]);
   temporary.push(object);
  }
  return drawn;
 }
 function valid(live){
  if(!batch.every(member=>live.has(member.mesh)&&unchanged(member)))return false;
  return !edges||edges.lines.every(({mesh,line,g,p,version})=>mesh.children[0]===line&&line.geometry===g&&
   p===g.attributes.position&&p.version===version);
 }
 return {enter,valid,members:batch,dispose(){instance.dispose();edges?.object.geometry.dispose();}};
}

export function createBodyBatches(parent,{request=()=>{},schedule=afterPaint}={}){
 let batches=[],cancel,drawn=0,revision=0,preserved=0;
 function stop(){
  revision++;
  cancel?.();cancel=null;
  drawn=0;
 }
 function reset(){
  stop();
  for(const b of batches)b.dispose();
  batches=[];preserved=0;
 }
 // A replacement can arrive while other groups are still being drawn.
 // Drop only its group before disposing the old buffers. An interrupted
 // scan will resume from the preserved groups at the next prepare().
 function invalidate(mesh){
  if(cancel)stop();
  const i=batches.findIndex(b=>b.members.some(member=>member.mesh===mesh));
  if(i<0)return;
  const [removed]=batches.splice(i,1);
  removed.dispose();
  drawn=0;preserved=batches.length;
 }
 // Keep complete groups live while other parts are rebuilt. Invalidate a
 // group before any mesh or line it references is removed or disposed.
 function retain(live){
  stop();
  batches=batches.filter(b=>{
   if(b.valid(live))return true;
   b.dispose();return false;
  });
  preserved=batches.length;
 }
 function prepare(meshes){
  const live=new Set(meshes);
  retain(live);
  if(live.size<2)return;
  const groups=new Map(),owners=new Map(),token=revision;
  for(const b of batches){
   const group=b.members.slice(),key=group[0].key;
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push(group);
   owners.set(group,b);
   for(const member of group)live.delete(member.mesh);
  }
  if(!live.size)return;
  const pending=Array.from(live);
  let i=0;
  function consume(){
   if(token!==revision)return;
   const start=performance.now();
   do{candidate(groups,pending[i++]);}while(i<pending.length&&performance.now()-start<5);
   if(i<pending.length){cancel=schedule(consume);return;}
   cancel=null;
   const next=[];
   for(const choices of groups.values())for(const group of choices){
    if(group.length<2)continue;
    const previous=owners.get(group);
    if(previous&&previous.members.length===group.length){next.push(previous);continue;}
    if(previous){previous.dispose();preserved--;}
    next.push(createBatch(group));
   }
   batches=next;
   if(batches.length)request();
  }
  cancel=schedule(consume);
 }
 function render(draw){
  if(!batches.length)return draw();
  const hidden=[],temporary=[];
  drawn=0;
  try{
   for(const b of batches)drawn+=b.enter(parent,hidden,temporary);
   // Layers instead of visibility: a mesh can still own a selected edge or
   // another overlay. The scene graph is restored before any hit testing.
   for(const [mesh] of hidden)mesh.layers.mask=0;
   if(temporary.length)parent.add(...temporary);
   return draw();
  }finally{
   if(temporary.length)parent.remove(...temporary);
   for(const [mesh,mask] of hidden)mesh.layers.mask=mask;
  }
 }
 return {prepare,retain,invalidate,reset,render,get preserved(){return preserved;},get count(){return drawn;},get groups(){return batches.length;}};
}
