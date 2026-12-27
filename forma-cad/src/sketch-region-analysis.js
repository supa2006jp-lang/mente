import {createSketchReuse} from './sketch-reuse.js';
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
function analysisMesh(b){
 const g=new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(
  b.positions instanceof Float64Array?b.positions:new Float64Array(b.positions),3));
 if(b.indices)g.setIndex(Array.isArray(b.indices)?b.indices:new THREE.BufferAttribute(b.indices,1));
 const m=new THREE.Mesh(g);
 m.userData.bodyId=b.id;m.matrixAutoUpdate=false;m.matrix.fromArray(b.matrix);m.updateMatrixWorld(true);
 return m;
}
function dispose(m){m.geometry.dispose();m.material.dispose();}
function analyze(features,meshes,reuse){
 const regions=findRegions(features,reuse);
 const overlap=sketchSolidOverlapRegions(regions,meshes,{includeOutside:true,reuse});
 const faces=[...regions,...overlap].map(region=>{
  const build=()=>{
   const g=regionFaceGeometry(region);
   try{return {id:region.id,positions:g.attributes.position.array.slice(),indices:g.index?.array.slice()||null};}
   finally{g.dispose();}
  };
  return reuse?reuse.memo('face',JSON.stringify([region.id,region.plane,region.frame,region.offset,region.outer,region.holes]),
   build,f=>f.positions.byteLength+(f.indices?.byteLength||0),true):build();
 });
 return {regions,overlap,faces};
}
export function analyzeSketchRegions({features,bodies=[]}){
 const meshes=bodies.map(analysisMesh);
 try{return analyze(features,meshes);}finally{for(const mesh of meshes)dispose(mesh);}
}

// The editor supplies complete snapshots for misses. References are only
// meaningful for this worker. A restarted worker asks for the full input.
export function createSketchAnalysisEngine({capacity=48*1024*1024}={}){
 const reuse=createSketchReuse({isolated:true});
 let held=new Map();
 return function run({features,bodies=[]}){
  if(bodies.some(b=>b.reference&&!held.has(b.key)))return {needBodies:true};
  const meshes=[],next=new Map(),created=[];
  let bytes=0;
  try{
   for(const b of bodies){
    const mesh=b.reference?held.get(b.key):analysisMesh(b);
    if(!b.reference)created.push(mesh);
    meshes.push(mesh);
    const g=mesh.geometry,n=g.attributes.position.array.byteLength+(g.index?.array.byteLength||0);
    if(b.key&&n+bytes<=capacity){next.set(b.key,mesh);bytes+=n;}
   }
   const result=analyze(features,meshes,reuse);
   return {...result,storedBodies:[...next.keys()],reuse:reuse.stats()};
  }finally{
   const retained=new Set(next.values());
   for(const m of [...held.values(),...created])if(!retained.has(m))dispose(m);
   held=next;
  }
 };
}
