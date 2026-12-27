import {indexMeshVertices,validMeshIndex,zeroArea,MeshEdges} from './mesh-audit-buffers.js';
import {inspectStlMesh,closedIndexedMeshAtStlPrecision} from './stl-mesh-health.js';

// 3MF edges share vertex indices, unlike STL's independent triangles. Merge
// identical positions only, per part. Never bridge a gap with a distance tolerance.
export function inspectIndexed3mfMesh(mesh,{verifiedVolume,confirmed,removedFace}={}){
 const v=mesh?.vertices,t=mesh?.triangles;
 const positions=Array.isArray(v)||v instanceof Float64Array||v instanceof Float32Array;
 const indices=Array.isArray(t)||t instanceof Uint32Array||t instanceof Uint16Array||t instanceof Uint8Array;
 if(!positions||!indices||!v.length||v.length%3||!t.length||t.length%3)throw Error('3MFの形状データが不完全です');
 if(t.length/3>400000)throw Error('3MFの三角形数が検査の上限を超えています');
 const data=indexMeshVertices(v);
 if(!data)throw Error('3MFの頂点座標が不正です');
 const {points:vertices,map}=data,triangles=new Array(t.length),colors=mesh.colors?[]:null;
 let kept=0;
 for(let i=0;i<t.length;i+=3){
  const x=t[i],y=t[i+1],z=t[i+2];
  if(!validMeshIndex(x,map.length)||!validMeshIndex(y,map.length)||!validMeshIndex(z,map.length))throw Error('3MFの三角形の参照先が不正です');
  const a=map[x],b=map[y],c=map[z];
  if(zeroArea(vertices,a,b,c)){removedFace?.(i/3);continue;}
  triangles[kept++]=a;triangles[kept++]=b;triangles[kept++]=c;
  colors?.push(mesh.colors[i/3]);
 }
 triangles.length=kept;
 const indexed={vertices,triangles,...(colors?{colors}:{})};
 const unchanged=kept===t.length;
 if(closedIndexedMeshAtStlPrecision(vertices,triangles,unchanged?verifiedVolume:null,unchanged?confirmed:null))return {mesh:indexed};
 const edges=new MeshEdges(triangles.length);
 for(let i=0;i<triangles.length;i+=3){
  const a=triangles[i],b=triangles[i+1],c=triangles[i+2];
  edges.add(a,b);edges.add(b,c);edges.add(c,a);
 }
 let irregular=false,coincident=true;
 for(let i=0;i<edges.size;i++){
  if(edges.count[i]===2&&edges.sign[i]===0)continue;
  irregular=true;
  if(edges.count[i]<=2||edges.sign[i]!==0)coincident=false;
 }
 if(!triangles.length||irregular){
  const error=Error('3MFの面の接続に問題があるため出力を中止しました。形状を確認してください');
  if(irregular&&coincident)error.code='coincident-support-edges';
  return {mesh:indexed,error};
 }
 const audit=inspectStlMesh({vertices,triangles},{edgeBuffer:edges});
 if(!audit.ok||audit.removedDegenerate)return {mesh:indexed,audit,error:Error('3MFの形状をスライサーの精度で確認できません。形状を確認してください')};
 return {mesh:indexed};
}

export function indexedPrintSupportMesh(mesh){
 const result=inspectIndexed3mfMesh(mesh);
 if(result.error)throw result.error;
 return result.mesh;
}
