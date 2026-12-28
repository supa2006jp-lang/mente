import * as THREE from 'three';

// A weak side table keeps render-only indices out of picking, geometry clones,
// measurements, drawings, thumbnails and export. No changes to source groups.
const levels=new WeakMap();
function matchesLevel(g,l){
 return g.attributes.position===l.p&&l.p.version===l.pv&&g.attributes.normal===l.n&&l.n.version===l.nv&&
  g.index===l.i&&g.index?.version===l.iv&&g.attributes.color===l.color&&
  l.color?.array===l.colorArray&&l.color?.version===l.colorVersion;
}
export function installDisplayIndex(g,level){
 if(!level||g.groups.length||g.morphAttributes.position)return;
 const color=g.attributes.color,old=levels.get(g);
 if(color?.itemSize!==level.colorSize||color&&(color.isInterleavedBufferAttribute||color.normalized||
    ![3,4].includes(color.itemSize)||color.count!==g.attributes.position.count))return;
 if(old&&matchesLevel(g,old))return;
 const {index,error,span}=level,p=g.attributes.position,n=g.attributes.normal,i=g.index;
 const length=i?.count??p.count;
 if(!n||!(index instanceof Uint32Array||index instanceof Uint16Array)||!index.length||
    index.length>=length||index.length%3||!Number.isFinite(error)||error<0||
    !Number.isFinite(span)||span<=0||index.some(j=>j>=p.count))return;
 old?.destroy();
 const low=new THREE.BufferGeometry();
 if(color)low.setAttribute('color',color);
 low.setAttribute('position',p);low.setAttribute('normal',n);
 low.setIndex(new THREE.BufferAttribute(index,1));
 low.boundingBox=g.boundingBox;low.boundingSphere=g.boundingSphere;
 const destroy=()=>{
  levels.delete(g);g.removeEventListener('dispose',destroy);low.dispose();
 };
 levels.set(g,{low,p,n,i,pv:p.version,nv:n.version,iv:i?.version,error,span,length,destroy,
  color,colorArray:color?.array,colorVersion:color?.version});
 g.addEventListener('dispose',destroy);
}
export function adaptiveDisplay(){
 const candidates=new Set();
 let reduced=0,saved=0;
 function prepare(meshes){
  candidates.clear();
  for(const mesh of meshes)if(levels.has(mesh.geometry))candidates.add(mesh);
 }
 function render(camera,height,selected,draw){
  reduced=0;saved=0;
  if(!candidates.size||!camera.isOrthographicCamera||!(height>0))return draw();
  const pixels=Math.abs(camera.projectionMatrix.elements[5])*height/2;
  const restore=[];
  try{
   for(const mesh of candidates){
    if(!mesh.visible||!mesh.layers.test(camera.layers)||selected.has(mesh.userData.bodyId)||
       !mesh.material?.isMeshStandardMaterial||mesh.material.wireframe||mesh.material.transparent||
       !mesh.material.visible||mesh.material.clippingPlanes?.length||mesh.userData.qrColors||
       mesh.children.some(o=>o.userData.volumeColor))continue;
    const g=mesh.geometry,l=levels.get(g);
    if(!l||!matchesLevel(g,l)||l.color&&!mesh.material.vertexColors||
       g.groups.length||g.drawRange.start||g.drawRange.count<l.length)continue;
    mesh.updateWorldMatrix(true,false);
    const scale=pixels*mesh.matrixWorld.getMaxScaleOnAxis();
    if(!(l.span*scale<480&&l.error*scale<=.35))continue;
    restore.push([mesh,g]);
    mesh.geometry=l.low;reduced++;saved+=(l.length-l.low.index.count)/3;
   }
   return draw();
  }finally{
   for(const [mesh,g] of restore)mesh.geometry=g;
  }
 }
 function install(mesh,level){
  installDisplayIndex(mesh.geometry,level);
  if(levels.has(mesh.geometry))candidates.add(mesh);
 }
 return {prepare,render,install,get reduced(){return reduced;},get saved(){return saved;}};
}
