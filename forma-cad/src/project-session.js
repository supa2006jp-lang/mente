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
export function restoreProjectSession(data={}){profile=readPrintProfile(data.printProfile||data.chatWorkspace?.printSettings);metadata={...(data.chatHistory?{chatHistory:structuredClone(data.chatHistory)}:{}),...(data.chatWorkspace?{chatWorkspace:structuredClone(data.chatWorkspace)}:{})};revision++;announce(true);}
export function projectSessionFields(draft,{chat=false}={}){
 const result={printProfile:getPrintProfile()};if(chat)return result;
 result.sculptDraft=draft||null;if(metadata.chatHistory)result.chatHistory=metadata.chatHistory;
 if(metadata.chatWorkspace){if(!cached||cached.revision!==revision||cached.draft!==draft)cached={revision,draft,workspace:{...metadata.chatWorkspace,sculptDraft:result.sculptDraft,printSettings:{...metadata.chatWorkspace.printSettings,...profile,notes:metadata.chatWorkspace.printSettings?.notes||''}}};result.chatWorkspace=cached.workspace;}
 return result;
}
export const projectSessionRevision=()=>revision;

export async function portableProjectSessionFields(draft,before,after,options){const fields=projectSessionFields(draft,options);if(fields.chatWorkspace)fields.chatWorkspace=await portableWorkshopCheckpoint(fields.chatWorkspace,before,after);return fields;}
