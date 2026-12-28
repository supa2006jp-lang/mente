import {cadPosition} from './cad-coordinates.js';
import {canReuseBodyRender} from './body-render-reuse.js';
import {sameValue} from './document-values.js';

// A mesh can stay on screen before constructing new Brushes only when its
// current buffers are still the original ones, AND the next recipe agrees.
// Store small primitive recipes, never another copy of a BREP or mesh.
const primitive=new WeakMap(),links=new WeakMap();
function simpleKey(f){
 const {name,historyGroup,bodyNames,bodyColors,automaticBodyColors,...rest}=f;
 return JSON.stringify(rest);
}
export function markRebuildSource(geometry,{primitive:feature,link}){
 if(link)links.set(geometry,JSON.stringify(link));
 else links.delete(geometry);
 if(feature)primitive.set(geometry,simpleKey(feature));
 else primitive.delete(geometry);
}
function matchesArray(source,target,cast=false){
 if(!source||!target||source.length!==target.length)return false;
 for(let i=0;i<source.length;i++)if(!Object.is(cast?Math.fround(source[i]):source[i],target[i]))return false;
 return true;
}
function matchesOutput(g,o,compare){
 if(g.userData.cadCoordinatePrecision!==(o.cadCoordinatePrecision===true)||
    !sameValue(o.faceGroups,g.userData.faceGroups)||!sameValue(o.planarFaces,g.userData.planarFaces))return false;
 if(compare?!compare(g):(!matchesArray(o.vertices,cadPosition(g).array)||!matchesArray(o.triangles,g.index?.array)))return false;
 if(!Array.isArray(o.normals))return g.userData.derivedCadNormals===true;
 return o.normals.length===o.vertices.length&&matchesArray(o.normals,g.attributes.normal?.array,true);
}
export function preparedBodies(meshes,contextFor,required){
 function reusable(id,test){
  const mesh=meshes.get(id),g=mesh?.geometry;
  if(id===required||!g||!mesh.userData.renderDetailReady||!mesh.userData.renderSource)return;
  const ctx=contextFor(id);
  if(ctx.faceColors?.length||ctx.qr||ctx.volumes||!test(g))return;
  if(canReuseBodyRender(mesh.userData.renderSource,g,ctx))return g;
 }
 return {
  retain:(id,feature,output,compare)=>reusable(id,g=>output?matchesOutput(g,output,compare):primitive.get(g)===simpleKey(feature)),
  // Called only after the source (and every ancestor) was retained.
  retainLink:(id,spec)=>reusable(id,g=>links.get(g)===JSON.stringify(spec))
 };
}
