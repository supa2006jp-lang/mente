import {captureSelectionView,restoreSelectionView} from './selection-candidate-view.js';
export function ribEditView({camera,controls,meshes,getFeatures,captureSelection=()=>null,restoreSelection=()=>{},changed=()=>{}}){
 let saved=null;
 return {begin(){this.cancel();saved={features:getFeatures(),view:captureSelectionView(camera,controls.target),selection:captureSelection(),visibility:[...meshes].map(([id,mesh])=>({id,mesh,visible:mesh.visible}))};},commit(){saved=null;},cancel(){const s=saved;saved=null;if(!s||getFeatures()!==s.features)return false;for(const r of s.visibility)if(meshes.get(r.id)===r.mesh)r.mesh.visible=r.visible;restoreSelection(s.selection);const target=restoreSelectionView(camera,s.view);if(target){if(controls.reset)controls.reset(target);else{controls.target.copy(target);controls.update();}camera.updateMatrixWorld(true);}changed();return true;},get active(){return !!saved;}};
}
