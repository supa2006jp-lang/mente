import * as THREE from 'three';
import {coilDraft} from './coil-draft.js';
// Follow the moving seam while the exact enclosure is being rebuilt.
// Non-rectangular shells use outline bounds only, as their shape can vary.
function splitEnclosureBounds(group,box,spec){
 const axis={XY:'z',XZ:'y',YZ:'x'}[spec.enclosureSplit];
 if(!axis||!Number.isFinite(spec.splitOffset))return false;
 const bounds=box.clone().expandByScalar((spec.thickness||0)+(spec.clearance||0));
 if(spec.splitOffset<=bounds.min[axis]||spec.splitOffset>=bounds.max[axis])return false;
 for(const [end,color] of [['max',0x64aec5],['min',0xe4a34d]]){
  const half=bounds.clone();half[end][axis]=spec.splitOffset;
  group.add(new THREE.Box3Helper(half,color));
  if(spec.boxMode){
   const size=half.getSize(new THREE.Vector3());
   const face=new THREE.Mesh(new THREE.BoxGeometry(size.x,size.y,size.z),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.32,depthWrite:false}));
   half.getCenter(face.position);group.add(face);
  }
 }
 return true;
}

export function createOperationDraftPreview({scene,meshes,host}){
 let group=null;
 const hidden=new Map();
 function clear(){
  for(const [object,visible] of hidden)object.visible=visible;
  hidden.clear();
  if(group){group.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});group.removeFromParent();group=null;}
  delete host.dataset.machiningPreviewPhase;delete host.dataset.coilDraft;
 }
 function showCoil(q,spec,previous){
  clear();
  try{
   group=coilDraft(q,spec);
   for(const mesh of [meshes.get(spec.target),spec.id&&meshes.get(spec.id+'-lid'),previous]){
    if(!mesh||hidden.has(mesh))continue;
    hidden.set(mesh,mesh.visible);mesh.visible=false;
   }
   scene.add(group);host.dataset.coilDraft='true';host.dataset.machiningPreviewPhase='calculating';
  }catch{clear();show(spec);}
 }
 function show(spec){
  clear();
  const ids=[...new Set([spec.target,...(spec.targets||[]),spec.other,...(spec.others||[])].filter(Boolean))];
  group=new THREE.Group();
  for(const id of ids){
   const mesh=meshes.get(id);if(!mesh)continue;
   const box=new THREE.Box3().setFromObject(mesh);if(box.isEmpty())continue;
   if(spec.type==='enclose'&&splitEnclosureBounds(group,box,spec))continue;
   group.add(new THREE.Box3Helper(box,0x18a9ca));
  }
  scene.add(group);host.dataset.machiningPreviewPhase='draft';
 }
 return {show,showCoil,clear};
}
