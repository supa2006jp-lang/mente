import {selectionLocked} from './workflow-state.js';
import {featureEnabled} from './feature-switches.js';
// This one-part scope belongs to the current picking session. It never
// reads or writes the user's permanent lock list when it is switched.
let scope=null;
export const selectionScope=()=>scope;
export const setSelectionScope=id=>{scope=id||null;};
export const bodySelectionLocked=id=>!!id&&(!!scope&&id!==scope||featureEnabled('selectionLocks')&&selectionLocked('body:'+id));
export const sketchSelectionLocked=feature=>!!feature&&featureEnabled('selectionLocks')&&selectionLocked('sketch:'+(feature.groupId||feature.id));
// Read the lock preference once per scan, even for assemblies with many parts.
export function selectableSolidIds(meshes,limit=Infinity){
 const ids=[],locks=featureEnabled('selectionLocks');
 for(const [id,mesh] of meshes){
  if(!mesh.visible||scope&&id!==scope||locks&&selectionLocked('body:'+id))continue;
  ids.push(id);
  if(ids.length===limit)break;
 }
 return ids;
}
export function selectionHitLocked(hit,features){
 let object=hit?.object;while(object){const data=object.userData||{};if(bodySelectionLocked(data.bodyId||data.displayBodyId))return true;if(data.featureId&&sketchSelectionLocked(features.find(f=>f.id===data.featureId)))return true;
  if(data.region?.sourceIds?.some(id=>sketchSelectionLocked(features.find(f=>f.id===id))))return true;object=object.parent;
 }return false;
}
