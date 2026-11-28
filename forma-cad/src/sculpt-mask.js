import {BufferGeometry,Float32BufferAttribute,Vector3,Triangle} from 'three';
import {MeshBVH} from 'three-mesh-bvh';
export const isSculptMask=brush=>brush.startsWith('region_')||['mask','unmask','mask_clear','mask_invert','mask_region','unmask_region','mask_smooth','mask_grow','mask_shrink'].includes(brush);
export function readSculptMask(mesh){const mask=mesh.mask;if(mask===undefined)return Array(mesh.vertices.length/3).fill(0);if(!Array.isArray(mask)||mask.length!==mesh.vertices.length/3||mask.some(v=>!Number.isFinite(v)||v<0||v>1))throw Error('保護マスクのデータが不正です。');return [...mask];}
export function transferSculptMask(source,target,pairs){
 let mask=readSculptMask(source);
 if(source.vertices!==target.vertices){
  if(!mask.some(Boolean))mask=Array(target.vertices.length/3).fill(0);
  else{
   const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(source.vertices,3));g.setIndex(source.triangles);const bvh=new MeshBVH(g),p=new Vector3(),q={},triangle=new Triangle(),weights=new Vector3(),old=mask;mask=[];
   try{for(let i=0;i<target.vertices.length;i+=3){p.fromArray(target.vertices,i);const found=bvh.closestPointToPoint(p,q);if(!found)throw Error('保護範囲を対称面に引き継げませんでした。');const ids=[0,1,2].map(k=>g.index.getX(found.faceIndex*3+k));triangle.a.fromBufferAttribute(g.attributes.position,ids[0]);triangle.b.fromBufferAttribute(g.attributes.position,ids[1]);triangle.c.fromBufferAttribute(g.attributes.position,ids[2]);triangle.getBarycoord(found.point,weights);mask.push(Math.max(0,Math.min(1,ids.reduce((n,id,k)=>n+old[id]*weights.getComponent(k),0))));}}finally{g.dispose();}
  }
 }
 if(pairs)for(let i=0;i<pairs.length;i++){const j=pairs[i],m=Math.max(mask[i],mask[j]);mask[i]=mask[j]=m;}
 return mask;
}
