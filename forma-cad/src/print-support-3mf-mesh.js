import {indexMeshVertices,validMeshIndex,zeroArea,MeshEdges} from './mesh-audit-buffers.js';
import {inspectStlMesh} from './stl-mesh-health.js';

// 3MF edges share vertex indices, unlike STL's independent triangles. Merge
// identical positions only, per part. Never bridge a gap with a distance tolerance.
export function inspectIndexed3mfMesh(mesh){
 const v=mesh?.vertices,t=mesh?.triangles;
 if(!Array.isArray(v)||!Array.isArray(t)||!v.length||v.length%3||!t.length||t.length%3)throw Error('3MFの形状データが不完全です');
 if(t.length/3>400000)throw Error('3MFの三角形数が検査の上限を超えています');
 const data=indexMeshVertices(v);
 if(!data)throw Error('3MFの頂点座標が不正です');
 const {points:vertices,map}=data,triangles=[],colors=mesh.colors?[]:null,edges=new MeshEdges(t.length);
 for(let i=0;i<t.length;i+=3){
  const x=t[i],y=t[i+1],z=t[i+2];
  if(!validMeshIndex(x,map.length)||!validMeshIndex(y,map.length)||!validMeshIndex(z,map.length))throw Error('3MFの三角形の参照先が不正です');
  const a=map[x],b=map[y],c=map[z];
  if(zeroArea(vertices,a,b,c))continue;
  triangles.push(a,b,c);
  colors?.push(mesh.colors[i/3]);
  edges.add(a,b);edges.add(b,c);edges.add(c,a);
 }
 const indexed={vertices,triangles,...(colors?{colors}:{})};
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
 const audit=inspectStlMesh({vertices,triangles});
 if(!audit.ok||audit.removedDegenerate)return {mesh:indexed,audit,error:Error('3MFの形状をスライサーの精度で確認できません。形状を確認してください')};
 return {mesh:indexed};
}

export function indexedPrintSupportMesh(mesh){
 const result=inspectIndexed3mfMesh(mesh);
 if(result.error)throw result.error;
 return result.mesh;
}
