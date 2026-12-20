import {selectionLocked} from './workflow-state.js';
import {featureEnabled} from './feature-switches.js';
export const bodySelectionLocked=id=>!!id&&featureEnabled('selectionLocks')&&selectionLocked('body:'+id);
export const sketchSelectionLocked=feature=>!!feature&&featureEnabled('selectionLocks')&&selectionLocked('sketch:'+(feature.groupId||feature.id));
// Read the lock preference once per scan, even for assemblies with many parts.
export function selectableSolidIds(meshes,limit=Infinity){
 const ids=[],locks=featureEnabled('selectionLocks');
 for(const [id,mesh] of meshes){
  if(!mesh.visible||locks&&selectionLocked('body:'+id))continue;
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
