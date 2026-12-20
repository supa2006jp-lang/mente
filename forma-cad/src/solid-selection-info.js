import * as THREE from 'three';
import {planarFaceMeasurement} from './planar-face-measurement.js';
import {basisFor,planarFace} from './frames.js';
import {mm} from './hole-layout.js';
import {cadPosition} from './cad-coordinates.js';
import {cadFaceGroup} from './face-selection.js';
import {smoothEdgeChains} from './smooth-edge-chains.js';

const vector=p=>new THREE.Vector3(...p);
const length=edge=>(edge.curve||edge.arc||edge.circle)?.length??vector(edge.a).distanceTo(vector(edge.b));
const dimensions=values=>values.map(mm).join(' × ')+' mm';
export function holeDepth(f){
 return f.holeThrough||f.throughAll?'貫通':'深さ '+mm(Math.abs(f.depth))+' mm';
}
export function selectionInfo(ctx,mouth){
 if(mouth){
  const seat=mouth.counterbore?'　座ぐり Ø'+mm(mouth.counterboreDiameter)+' × '+mm(mouth.counterboreDepth)+' mm':
   mouth.countersink?'　皿径 Ø'+mm(mouth.countersinkDiameter)+' mm':'';
  return (mouth.holeSlot?'長穴　幅 ':'穴　Ø')+mm(mouth.diameter)+' mm　'+holeDepth(mouth)+seat;
 }
 if(ctx.kind==='point'&&ctx.point)return '点　('+ctx.point.map(mm).join(', ')+') mm';
 if(ctx.edges?.length){
  const [e]=ctx.edges,n=ctx.edges.length;
  const prefix=n>1?n+' 辺　合計 ':e.circle?'円周　Ø'+mm(e.circle.radius*2)+' mm　周長 ':
   e.arc?'円弧　R'+mm(e.arc.radius)+' mm　長さ ':e.curve?'曲線　長さ ':'辺　長さ ';
  return prefix+mm(ctx.edges.reduce((s,x)=>s+length(x),0))+' mm';
 }
 if(ctx.faceCount>1)return ctx.faceCount+' 面を選択　'+ctx.ids.length+' 部品';
 if(ctx.face?.outer){
  const m=planarFaceMeasurement(ctx.face);
  return m.diameter?'平面　'+(m.openings.length?'外径 ':'直径 ')+mm(m.diameter)+' mm'+
    (m.rimThickness?'　縁 '+mm(m.rimThickness)+' mm':''):
   '平面　'+(m.outline?'外形 ':'')+dimensions(m.sides);
 }
 if(ctx.surface?.radius)return (ctx.surface.internal?'内径 ':'円柱　直径 ')+mm(2*ctx.surface.radius)+' mm';
 if(ctx.kind==='surface')return '曲面を選択';
 if(ctx.ids.length!==1)return ctx.ids.length+' 部品を選択';
 const mesh=ctx.meshes.get(ctx.ids[0]);
 if(!mesh?.geometry)return '';
 const g=mesh.geometry;
 if(!g.boundingBox)g.computeBoundingBox();
 const box=g.boundingBox.clone().applyMatrix4(mesh.matrixWorld);
 return '部品　'+dimensions(box.getSize(new THREE.Vector3()).toArray());
}

// Use the same pickable segments as the viewport. Segments of tessellated
// circles, arcs and splines are never individual linear machining edges.
export function parallelEdges(mesh,edge){
 const g=mesh?.children[0]?.geometry;
 if(!g||!edge||edge.arc||edge.curve||edge.circle)return [];
 const p=cadPosition(g),curves=smoothEdgeChains(g),seen=new Set(),hits=[];
 const direction=vector(edge.b).sub(vector(edge.a)).normalize();
 mesh.updateMatrixWorld(true);
 for(let i=0;i<p.count;i+=2){
  if(curves.has(i)||g.userData.circularEdges?.has(i)||g.userData.arcEdges?.has(i))continue;
  const a=new THREE.Vector3().fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld);
  const b=new THREE.Vector3().fromBufferAttribute(p,i+1).applyMatrix4(mesh.matrixWorld);
  if(Math.abs(b.clone().sub(a).normalize().dot(direction))<1-1e-8)continue;
  const key=[a,b].map(v=>v.toArray().map(x=>Math.round(x*1e5)).join(',')).sort().join('|');
  if(seen.has(key))continue;
  seen.add(key);hits.push({mesh,a,b,point:a.clone().lerp(b,.5)});
 }
 return hits;
}

// For inclined work planes, "same height" means coplanar and facing the
// same way. Select each connected patch once, even in a triangulated solid.
export function coplanarFaces(ctx){
 const {face,meshes,available}=ctx;
 if(!face?.outer)return [];
 const n=basisFor(face).n,hits=[];
 for(const id of available){
  const object=meshes.get(id);
  if(!object?.visible)continue;
  const g=object.geometry,p=cadPosition(g),ix=g.index,seen=new Set();
  const tri=new THREE.Triangle(),normal=new THREE.Vector3(),planes=new Set(g.userData.planarFaces);
  const visit=i=>{
   if(seen.has(i))return;
   tri.setFromAttributeAndIndices(p,ix?ix.getX(i):i,ix?ix.getX(i+1):i+1,ix?ix.getX(i+2):i+2);
   tri.getNormal(normal);
   if(normal.dot(n)<1-1e-8||[tri.a,tri.b,tri.c].some(a=>Math.abs(n.dot(a)-face.offset)>.0001))return;
   const faceIndex=i/3,group=cadFaceGroup(g,faceIndex);
   if(group?.cylinder)return;
   if(group){
    if(seen.has(group))return;
    for(const part of group.parts||[group])seen.add(part.start);
    seen.add(group);
   }else{
    // An ungrouped mesh can have several islands on one plane.
    const patch=planarFace(g,faceIndex,{includeTriangles:true});
    for(const r of patch.triangleRanges)for(let j=r.start;j<r.start+r.count;j+=3)seen.add(j);
   }
   hits.push({object,faceIndex,point:tri.getMidpoint(new THREE.Vector3()),face:{normal:normal.clone()}});
  };
  if(g.userData.faceGroups?.length){
   for(const part of g.userData.faceGroups)if(!planes.size||planes.has(part.faceId))visit(part.start);
  }else for(let i=0;i<(ix?.count??p.count);i+=3)visit(i);
 }
 return hits;
}
