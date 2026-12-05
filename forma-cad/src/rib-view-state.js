// Small, model-owned display preferences; no geometry or calculation result is stored.
const modes=['layout','individual'];
const defaults=()=>({side:'right',heights:false,target:null});
let state={version:1,layout:defaults(),individual:defaults()},revision=0;
export function readRibViewState(value){
 const result={version:1};for(const mode of modes){const v=value?.[mode];result[mode]={side:v?.side==='left'?'left':'right',heights:v?.heights===true,target:typeof v?.target==='string'&&v.target.length<=200?v.target:null};}return result;
}
export const ribViewState=()=>structuredClone(state);
export const ribViewRevision=()=>revision;
export const ribViewFor=mode=>structuredClone(state[modes.includes(mode)?mode:'individual']);
export function restoreRibViewState(value){state=readRibViewState(value);revision++;}
export function setRibView(mode,patch){if(!modes.includes(mode))return;const next=readRibViewState({...state,[mode]:{...state[mode],...patch}});if(JSON.stringify(next)===JSON.stringify(state))return;state=next;revision++;globalThis.dispatchEvent?.(new CustomEvent('forma-rib-view-changed'));}
