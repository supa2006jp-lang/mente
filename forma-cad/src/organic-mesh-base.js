import {validInk} from './organic-original.js';
import {indexedSculptMesh,subdivideSculptMesh} from './sculpt-mesh.js';
import {inspectSculptSurface} from './sculpt-safety.js';

export function checkMeshSource(source){
 const {vertices:v,triangles:t,kind,name}=source;
 if(source.colors&&(!Array.isArray(source.colors)||source.colors.length!==t?.length/3||source.colors.some(c=>!validInk(c))))throw Error('面と色の対応が不正です。');
 if(!['STL','3MF','mesh'].includes(kind)||typeof name!=='string'||name.length>100||
  !Array.isArray(v)||!v.length||v.length>72000||v.length%3||v.some(n=>!Number.isFinite(n)||Math.abs(n)>50000)||
  !Array.isArray(t)||!t.length||t.length%3||t.length>24000||t.some(k=>!Number.isInteger(k)||k<0||k>=v.length/3))
  throw Error('読み込んだ形の座標・三角面が不正です。元のファイルを選び直してください。');
}
let last;
export function meshBase(source){
 checkMeshSource(source);
 const key=JSON.stringify([source.vertices,source.triangles]);
 if(last?.key!==key){
  let mesh=indexedSculptMesh(source);
  const test=inspectSculptSurface(mesh);
  if(!test.ok||test.checked.shells.length!==1)throw Error('読み込んだ部品が1個の閉じた立体になっていません。');
  // Flat facets such as a twelve-triangle STL box still need brush samples.
  while(mesh.triangles.length/3<1152)mesh=subdivideSculptMesh(mesh,6000);
  last={key,mesh};
 }
 return {vertices:[...last.mesh.vertices],triangles:[...last.mesh.triangles],pitch:0};
}
