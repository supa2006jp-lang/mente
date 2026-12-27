import {MeshBVH,acceleratedRaycast,CENTER} from 'three-mesh-bvh';

// Separating the BVH primitive order from the face index is essential. CAD
// selections and edge references always use the original triangle number.
const options={indirect:true,strategy:CENTER,targetLeafSize:10};
const triangles=g=>(g.index?.count??g.attributes.position.count)/3;
export function canPreparePicking(g){
 const p=g.attributes.position;
 return !p.isInterleavedBufferAttribute&&p.itemSize===3&&!p.normalized&&
  !g.groups.length&&g.drawRange.start===0&&g.drawRange.count===Infinity&&
  triangles(g)>=2048&&triangles(g)<=1_000_000;
}

// Worker-only. The serialized index would duplicate the full source mesh.
// Use typed views for the roots so the viewport checksum covers their bytes.
export function buildPickingIndex(g){
 if(!canPreparePicking(g))return;
 try{
  const bvh=new MeshBVH(g,options);
  const {version,roots,indirectBuffer}=MeshBVH.serialize(bvh,{cloneBuffers:false});
  return {version,roots:roots.map(buffer=>new Uint8Array(buffer)),indirectBuffer};
 }catch{return;}
}

function fromPrepared(g,prepared){
 if(!prepared||!canPreparePicking(g))return;
 const {version,roots,indirectBuffer}=prepared;
 if(version!==1||!Array.isArray(roots)||roots.length!==1||
    !(indirectBuffer instanceof Uint16Array||indirectBuffer instanceof Uint32Array)||
    indirectBuffer.length!==triangles(g)||!roots.every(r=>
     r instanceof Uint8Array&&r.byteLength>0&&r.byteLength%32===0&&
     r.byteLength===r.buffer.byteLength))return;
 try{
  return MeshBVH.deserialize({version,roots:roots.map(r=>r.buffer),indirectBuffer,index:null},g,{setIndex:false});
 }catch{return;}
}

export function accelerateMeshPicking(mesh,prepared){
 const geometry=mesh.geometry;if(!geometry?.attributes.position)return mesh;
 if(!geometry.boundsTree){
  geometry.boundsTree=fromPrepared(geometry,prepared)??new MeshBVH(geometry,options);
  geometry.addEventListener('dispose',()=>{geometry.boundsTree=null;});
 }
 mesh.raycast=mesh.userData.displayRaycast||acceleratedRaycast;
 return mesh;
}
