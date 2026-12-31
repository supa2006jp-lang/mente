import {meshBase} from './organic-mesh-base.js';
import {seedMesh} from './organic-start-shapes.js';
import {distanceSource,sampleOrganic} from './organic-volume.js';
import {organicProfile} from './organic-profile.js';
import {finishOrganic} from './organic-finish.js';
import {indexedSculptMesh} from './sculpt-mesh.js';
import {inspectSculptSurface} from './sculpt-safety.js';

import {smoothUnion} from './organic-lattice.js';
export {smoothUnion};
// Only procedural shapes without external dependencies share a sampled base.
// Keep one verified mesh and copy its arrays before returning to callers, so
// an edit to a CAD source or a transferred preview cannot reuse stale geometry.
let sampled;
function baseKey(s){
 return JSON.stringify([s.pillow,s.points,s.equations,s.blobs,s.blobShapes,s.branches,s.section,s.pointSections,s.roundness,
  s.blend,s.autoBlend,s.detail,s.plane,s.symmetric,s.floorZ,s.tailStand,s.flatFeet,s.outlines,s.cuts,s.guards,s.motifs,s.ears,s.quad?.name,s.autoPose,s.fur,s.kitCore,s.outfit,s.own,s.kit?.parts,s.kit?.moving,s.kit?.stance,s.grasp,s.animal,s.figureGuide,s.limbRatios,s.proportions]);
}
export function organicSurface(spec,bodyMesh,progress){
 const info=organicProfile(spec),sources=[];
 const single=!spec.meshSource&&seedMesh(info);
 if(single)return finishOrganic(single,spec,info.guards,progress,info);
 const key=!spec.meshSource&&!info.targets.length?baseKey(spec):null;
 if(spec.limbRatios?.legs&&info.floor!=null)spec={...spec,floorZ:info.floor};
 if(key&&sampled?.key===key&&spec.surface?.length){
  const {vertices,triangles,pitch}=sampled;
  return finishOrganic({vertices:[...vertices],triangles:[...triangles],pitch},spec,info.guards,progress,info);
 }
 try{
  if(spec.meshSource){
   const mesh=meshBase(spec.meshSource);
   if(!info.targets.length&&!info.path.length&&!info.ellipsoids.length&&!info.tracks.length&&!info.outlines&&
     !info.motifs.length&&!info.cuts.length&&info.floor==null){
    return finishOrganic(mesh,spec,info.guards,progress,info);
   }
   sources.push(distanceSource(mesh));
  }
  const direct=!spec.meshSource&&info.targets.length===1&&!info.path.length&&!info.ellipsoids.length&&!info.tracks.length&&
   !info.outlines&&!info.motifs.length&&!info.cuts.length&&info.floor==null;
  for(const id of info.targets){
   const mesh=bodyMesh(id);
   if(direct&&mesh.triangles.length<=30000){
    // Do not resample a stand-alone machined body through the voxel grid.
    const indexed=indexedSculptMesh({vertices:Array.from(mesh.vertices),triangles:Array.from(mesh.triangles)});
    const test=inspectSculptSurface(indexed);
    if(test.ok&&test.checked.shells.length===1){
     const ready=finishOrganic({...indexed,pitch:0},spec,info.guards,progress,info);
     return {...ready,direct:true};
    }
   }
   sources.push(distanceSource(mesh));
  }
  for(const acc of info.accessories||[])sources.push(distanceSource(acc));
  const mesh=sampleOrganic(info,sources,spec,progress);
  if(key)sampled={key,vertices:[...mesh.vertices],triangles:[...mesh.triangles],pitch:mesh.pitch};
  return finishOrganic(mesh,spec,info.guards,progress,info);
 }finally{for(const source of sources)source.dispose();}
}
