import {ellipseSteps} from './sketch-ellipse.js';
import * as THREE from 'three';
import {basisFor} from './frames.js';
import {touchesSketchPlane,sketchSectionBounds} from './sketch-section-bounds.js';
import {findRegions,regionFaceGeometry,sketchPlaneGroups} from './regions.js';
import {sketchSolidOverlapRegions} from './sketch-solid-overlap.js';
import {cadPosition} from './cad-coordinates.js';
export function needsBackgroundSketchAnalysis(features){let count=0;for(const f of features)if(f.kind==='sketch'&&!f.construction){count+=f.profile==='ellipse'?ellipseSteps(f.width/2):f.profile==='circle'?128:f.profile==='spline'?Math.max(64,(f.points?.length||0)*16):f.profile==='polyline'?f.points.length:f.profile==='rect'?4:1;}return count>128;}
export function sketchAnalysisEntries(meshes,features){
 const planes=features&&[...sketchPlaneGroups(features).values()].map(group=>({n:basisFor(group).n,offset:group.offset}));
 const entries=[];
 for(const entry of meshes){
  const mesh=entry[1];
  if(!mesh.visible||planes?.length===0)continue;
  if(planes){
   const box=sketchSectionBounds(mesh);
   if(!planes.some(({n,offset})=>touchesSketchPlane(box,n,offset)))continue;
  }else mesh.updateWorldMatrix(true,false);
  entries.push(entry);
 }
 return entries;
}
export function sketchAnalysisBodies(meshes,features){
 return sketchAnalysisEntries(meshes,features).map(([id,m])=>({
  id,positions:cadPosition(m.geometry).array.slice(),indices:m.geometry.index?.array.slice()||null,matrix:m.matrixWorld.toArray()
 }));
}
export function analyzeSketchRegions({features,bodies=[]}){
 const meshes=[];try{
  for(const b of bodies){const g=new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(b.positions instanceof Float64Array?b.positions:new Float64Array(b.positions),3));if(b.indices)g.setIndex(Array.isArray(b.indices)?b.indices:new THREE.BufferAttribute(b.indices,1));const m=new THREE.Mesh(g);m.userData.bodyId=b.id;m.matrixAutoUpdate=false;m.matrix.fromArray(b.matrix);m.updateMatrixWorld(true);meshes.push(m);}
  const regions=findRegions(features),overlap=sketchSolidOverlapRegions(regions,meshes,{includeOutside:true}),faces=[...regions,...overlap].map(region=>{const g=regionFaceGeometry(region);try{return {id:region.id,positions:g.attributes.position.array.slice(),indices:g.index?.array.slice()||null};}finally{g.dispose();}});
  return {regions,overlap,faces};
 }finally{for(const m of meshes){m.geometry.dispose();m.material.dispose();}}
}
