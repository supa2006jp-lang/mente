import * as THREE from 'three';

// Reflect existing display meshes immediately; boolean work starts only on apply.
export function createSolidMirrorPreview({scene,meshes,host}){
 let group=null,snapped=false;
 const reflection=new THREE.Matrix4();
 function release(object){
  object.removeFromParent();
  // Geometry is borrowed from the source. Only materials belong to the preview.
  object.traverse(o=>o.material?.dispose());
 }
 function clear(){
  if(group){release(group);group=null;snapped=false;}
  delete host.dataset.solidMirrorPreview;delete host.dataset.solidMirrorPlane;
 }
 function setSnapped(value){
  if(!group||snapped===!!value)return;
  snapped=!!value;
  group.traverse(o=>{if(o.material?.color)o.material.color.setHex(snapped?(o.isMesh?0x28bd83:0x08754c):(o.isMesh?0x18a9ca:0x087f9c));});
 }
 function show(ids,spec){
  const n=new THREE.Vector3(...spec.mirrorNormal).normalize(),origin=new THREE.Vector3(...spec.mirrorOrigin).addScaledVector(n,spec.offset??0),d=origin.dot(n);
  const {x,y,z}=n;
  reflection.set(1-2*x*x,-2*x*y,-2*x*z,2*d*x,-2*y*x,1-2*y*y,-2*y*z,2*d*y,-2*z*x,-2*z*y,1-2*z*z,2*d*z,0,0,0,1);
  if(!n.lengthSq()||!reflection.elements.every(Number.isFinite)){clear();throw Error('ミラーの基準面を選択してください');}
  if(!group){group=new THREE.Group();scene.add(group);}
  setSnapped(false);
  // Reuse slots as the distance/plane changes, including multi-body previews.
  // Refresh geometry references in case the body or its edge display changed.
  let count=0;
  for(const id of ids){
   const source=meshes.get(id);if(!source)continue;
   source.updateWorldMatrix(true,false);
   let preview=group.children[count++];
   if(!preview){
    preview=new THREE.Mesh(source.geometry,new THREE.MeshBasicMaterial({color:0x18a9ca,transparent:true,opacity:.3,depthTest:false,depthWrite:false,side:THREE.DoubleSide}));
    preview.matrixAutoUpdate=false;preview.renderOrder=30;group.add(preview);
   }
   preview.geometry=source.geometry;
   preview.matrix.multiplyMatrices(reflection,source.matrixWorld);preview.matrixWorldNeedsUpdate=true;
   const edges=source.children.find(child=>child.isLineSegments);
   let outline=preview.children[0];
   if(!edges){if(outline)release(outline);continue;}
   if(!outline){
    outline=new THREE.LineSegments(edges.geometry,new THREE.LineBasicMaterial({color:0x087f9c,transparent:true,opacity:.9,depthTest:false,depthWrite:false}));
    outline.renderOrder=31;outline.matrixAutoUpdate=false;preview.add(outline);
   }
   if(edges.matrixAutoUpdate)edges.updateMatrix();
   outline.geometry=edges.geometry;outline.matrix.copy(edges.matrix);outline.matrixWorldNeedsUpdate=true;
  }
  while(group.children.length>count)release(group.children.at(-1));
  if(host.dataset.solidMirrorPreview!==String(count))host.dataset.solidMirrorPreview=String(count);
  host.dataset.solidMirrorPlane=JSON.stringify({normal:n.toArray(),origin:origin.toArray(),bodyIds:[...ids]});
 }
 return {show,clear,setSnapped,get group(){return group;}};
}
