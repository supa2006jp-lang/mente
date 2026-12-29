import {restoreProduction,productionRevision,productionFields} from './production-records.js';
import {restoreTimes} from './trial-times.js';
import {savedLimits,limitRevision,updateLimits} from './trial-limits.js';
import {ribViewState,restoreRibViewState,ribViewRevision} from './rib-view-state.js';
import {savedProjectSearches,restoreProjectSearches,projectSearchRevision,flushProjectSearches,portableProjectSearches} from './rib-search-project.js';
import {savedRibTrials,restoreRibTrials,ribTrialRevision} from './reinforcement-rib-trials.js';
import {savedRibPresets,restoreRibPresets,ribPresetRevision} from './reinforcement-rib-presets.js';
import {savedRibCalibrations,restoreRibCalibrations,ribCalibrationRevision} from './reinforcement-rib-calibration.js';
import {engineeringState,restoreEngineeringState,engineeringRevision} from './engineering-state.js';
import {usabilityState,restoreUsabilityState,usabilityRevision} from './usability-state.js';
import {exportRepairHistory,restoreExportRepairHistory,repairHistoryRevision} from './export-repair-state.js';
import {workflowState,restoreWorkflowState,workflowRevision} from './workflow-state.js';
import {restoreSelectionGroups,savedSelectionGroups,selectionGroupRevision} from './selection-group-store.js';
import {savedCalibrations,restoreCalibrations} from './fit-calibration.js';
import {portableWorkshopCheckpoint} from '../chat/workshop-checkpoint.mjs';
import {readSculptDraft} from '../chat/sculpt-draft.mjs';
export const defaultPrintProfile=()=>({version:1,printer:'A1 mini',material:'PETG',nozzleDiameter:.6,layerHeight:.24,minWall:1.2,clearance:.3,bed:[180,180,180]});
export function readPrintProfile(value){
 const p={...defaultPrintProfile(),...value};
 for(const [k,min,max]of [['nozzleDiameter',.1,3],['layerHeight',.02,2],['minWall',.1,20],['clearance',0,5]]){if(p[k]==null)p[k]=k==='layerHeight'?Math.min(.24,p.nozzleDiameter):defaultPrintProfile()[k];if(!Number.isFinite(p[k])||p[k]<min||p[k]>max)throw Error('印刷条件の数値が範囲外です：'+k);}
 if(p.layerHeight>p.nozzleDiameter||!Array.isArray(p.bed)||p.bed.length!==3||p.bed.some(n=>!Number.isFinite(n)||n<20||n>2000)||typeof p.printer!=='string'||p.printer.length>80||typeof p.material!=='string'||!p.material.trim()||p.material.length>40)throw Error('印刷条件を確認してください。');
 return {version:1,printer:p.printer,material:p.material,nozzleDiameter:p.nozzleDiameter,layerHeight:p.layerHeight,minWall:p.minWall,clearance:p.clearance,bed:[...p.bed]};
}
let profile=defaultPrintProfile(),metadata={},revision=0,cached=null;
const announce=(restoring=false)=>{if(typeof window!=='undefined')window.dispatchEvent(new CustomEvent('forma-project-settings',{detail:{profile:getPrintProfile(),restoring}}));};
export const getPrintProfile=()=>structuredClone(profile);
export function setPrintProfile(value,{silent=false}={}){profile=readPrintProfile(value);revision++;if(!silent)announce();return getPrintProfile();}
let restoringRibs=false;
export function restoreProjectSession(data={}){
 restoreProduction(data.production);
 restoreTimes(data.featureTimes);
 updateLimits(data.designLimits,true);
 restoreSelectionGroups(data.selectionGroups);
 restoreRibViewState(data.ribViewState);restoreProjectSearches(data.ribSearches);restoreEngineeringState(data.engineeringState);restoreUsabilityState(data.usabilityState);restoreWorkflowState(data.workflowState);restoreExportRepairHistory(data.exportRepairHistory);restoreCalibrations(data.fitCalibrations);
 // These setters also notify their own panels. Report the restore once, after
 // all settings are ready, without scheduling a draft for an unedited file.
 restoringRibs=true;
 try{
  restoreRibCalibrations(data.ribCalibrations);
  restoreRibPresets(data.ribPresets);
  restoreRibTrials(data.ribTrials);
 }finally{restoringRibs=false;}
 profile=readPrintProfile(data.printProfile||data.chatWorkspace?.printSettings);metadata={...(data.chatHistory?{chatHistory:structuredClone(data.chatHistory)}:{}),...(data.chatWorkspace?{chatWorkspace:structuredClone(data.chatWorkspace)}:{})};revision++;announce(true);
}
export function projectSessionFields(draft,{chat=false}={}){
 const result={...productionFields(),ribViewState:ribViewState(),ribSearches:savedProjectSearches(),engineeringState:engineeringState(),usabilityState:usabilityState(),printProfile:getPrintProfile(),fitCalibrations:savedCalibrations(),ribCalibrations:savedRibCalibrations(),ribPresets:savedRibPresets(),ribTrials:savedRibTrials(),exportRepairHistory:exportRepairHistory(),workflowState:workflowState()};
 const limits=savedLimits();if(limits.length)result.designLimits=limits;
 const groups=savedSelectionGroups();if(groups.length)result.selectionGroups=groups;
 if(chat)return result;
 result.sculptDraft=draft||null;if(metadata.chatHistory)result.chatHistory=metadata.chatHistory;
 if(metadata.chatWorkspace){if(!cached||cached.revision!==revision||cached.draft!==draft)cached={revision,draft,workspace:{...metadata.chatWorkspace,sculptDraft:result.sculptDraft,printSettings:{...metadata.chatWorkspace.printSettings,...profile,notes:metadata.chatWorkspace.printSettings?.notes||''}}};result.chatWorkspace=cached.workspace;}
 return result;
}
export const projectSessionRevision=()=>revision+productionRevision()+limitRevision()+ribViewRevision()+projectSearchRevision()+ribTrialRevision()+ribPresetRevision()+ribCalibrationRevision()+repairHistoryRevision()+workflowRevision()+usabilityRevision()+engineeringRevision()+selectionGroupRevision();

export async function portableProjectSessionFields(draft,before,after,options){await flushProjectSearches();const fields=projectSessionFields(draft,options);fields.ribSearches=await portableProjectSearches(before,after);if(fields.chatWorkspace)fields.chatWorkspace=await portableWorkshopCheckpoint(fields.chatWorkspace,before,after);return fields;}

for(const event of ['forma-rib-calibration','forma-rib-presets','forma-rib-trials']){
 globalThis.addEventListener?.(event,()=>{if(!restoringRibs)announce(false);});
}
globalThis.addEventListener?.('forma-rib-search-changed',()=>announce(false));

globalThis.addEventListener?.('forma-rib-view-changed',()=>announce(false));
