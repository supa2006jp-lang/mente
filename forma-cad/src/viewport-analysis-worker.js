import {receiveDisplayMesh,verifiedViewportInput} from './display-routing.js';
import {calculationVersion} from './calculation-version.js';
import {buildPickingIndex} from './mesh-picking.js';
import {displayIndex} from './viewport-simplify.js';
import * as THREE from 'three';
import {analyzeRelated} from './related-analysis.js';
import {cachedViewport,cachedViewportBatch} from './viewport-persistence.js';
import {cadPosition,adoptCadCoordinates} from './cad-coordinates.js';
import {bodyEdges} from './body-edges.js';
import {solidReferencePoints} from './reference-points.js';
import {planarFace,preparedPatches} from './frames.js';
import {cylindricalRimWalls} from './cylindrical-rim-walls.js';

// At most the two most highly triangulated planes. Do not attempt a polygon
// union on arbitrary dense imported artwork or on a curved mesh facet.
function warmPlanes(g){
 const p=cadPosition(g),ix=g.index,planes=new Map(),tri=new THREE.Triangle(),n=new THREE.Vector3();
 const length=ix?.count??p.count;
 if(length>120000)return [];
 for(let i=0;i<length;i+=3){
  tri.setFromAttributeAndIndices(p,ix?ix.getX(i):i,ix?ix.getX(i+1):i+1,ix?ix.getX(i+2):i+2);
  tri.getNormal(n);
  if(n.lengthSq()<.9)continue;
  const key=n.x+','+n.y+','+n.z+','+n.dot(tri.a);
  let entry=planes.get(key);
  if(!entry){
   if(planes.size>=8192)continue;
   entry={count:0,seed:i/3,size:0};planes.set(key,entry);
  }
  const area=tri.getArea();
  entry.count++;
  if(area>entry.size){entry.seed=i/3;entry.size=area;}
 }
 for(const record of [...planes.values()].filter(group=>group.count>=48).sort((a,b)=>b.count-a.count).slice(0,2)){
  try{planarFace(g,record.seed,{includeTriangles:true});}catch{/* Use exact picking on demand. */}
 }
 return preparedPatches(g);
}

export function analyzeViewport(payload){
 const {positions,indices,native,normals,faceGroups,planarFaces,faceted,warmOnly}=payload;
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.BufferAttribute(positions,3));
 if(indices)g.setIndex(new THREE.BufferAttribute(indices,1));
 if(normals)g.setAttribute('normal',new THREE.BufferAttribute(normals,3));
 if(native)adoptCadCoordinates(g,native);
 g.userData={faceGroups,planarFaces};
 let outline;
 try{
  if(warmOnly){
   const patches=warmPlanes(g);
   const rims=cylindricalRimWalls(g).map(w=>({...w,axis:w.axis.toArray(),origin:w.origin.toArray()}));
   return {patches,rims};
  }
  const picking=payload.picking?buildPickingIndex(g):undefined;
  if(payload.drawOnly)return {picking};
  outline=faceted?new THREE.EdgesGeometry(g,28):bodyEdges(g,28);
  const points=outline.attributes.position,precise=cadPosition(outline);
  return {picking,positions:points.array,native:precise===points?null:precise.array,
   circles:outline.userData.circularEdges,arcs:outline.userData.arcEdges,
   refs:faceted?[]:solidReferencePoints(g,outline)};
 }finally{outline?.dispose();g.dispose();}
}
if(typeof self!=='undefined'&&typeof document==='undefined')self.onmessage=async({data:{id,payload}})=>{
 try{
  const compute=request=>cachedViewport(request,calculationVersion,async data=>{
   const detail=analyzeViewport(data);
   if(!data.warmOnly)detail.level=await displayIndex(data);
   return detail;
  });
  const buffers=new Set();
  let result;
  if(payload.displayPort){
   const mesh=await receiveDisplayMesh(payload.displayPort);
   let detail;
   try{detail=await compute(verifiedViewportInput(mesh));}
   catch{/* The editor can always prepare the outline locally. */}
   result={mesh,detail};
   for(const a of [mesh.vertices,mesh.triangles,mesh.normals])buffers.add(a.buffer);
  }else if(payload.smallOutlines){
   // Short-lived provisional outlines have no persistent cache entry.
   // Isolate a bad row so the editor only has to rebuild that outline.
   result={smallOutlines:payload.smallOutlines.map(row=>{
    try{return analyzeViewport(row);}catch{return null;}
   })};
  }else result=payload.viewportQueries?{viewportResults:await cachedViewportBatch(payload.viewportQueries,calculationVersion)}:
   payload.related?analyzeRelated(payload.related):await compute(payload);
  for(const row of result.smallOutlines||result.viewportResults||[result.detail||result]){
   if(!row)continue;
   for(const a of [row.positions,row.native,row.level?.index,row.picking?.indirectBuffer,...(row.picking?.roots??[])])if(a)buffers.add(a.buffer);
  }
  self.postMessage({id,result},[...buffers]);
 }catch(e){self.postMessage({id,error:e.message||String(e)});}
};
