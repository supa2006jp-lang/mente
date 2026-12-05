import {readNoteAttachment} from './note-attachment.js';
import {readNamedDimensions} from './named-dimensions.js';
const text=(v,n,label)=>{if(typeof v!=='string'||!v.trim()||v.length>n)throw Error(label+'を確認してください。');return v.trim();};
const vector=v=>Array.isArray(v)&&v.length===3&&v.every(n=>Number.isFinite(n)&&n>=0&&n<=1);
export function readUsabilityState(value={}){
 value??={};if(typeof value!=='object'||Array.isArray(value))throw Error('寸法セット・メモの保存データが不正です。');
 const sets=value.dimensionSets||[],notes=value.notes||[];if(!Array.isArray(sets)||sets.length>40||!Array.isArray(notes)||notes.length>100)throw Error('寸法セットは40件、修正メモは100件までです。');
 const result={version:1,dimensionSets:sets.map(s=>({id:text(s.id,100,'識別子'),name:text(s.name,60,'セット名'),values:readNamedDimensions(s.values)})),notes:notes.map(n=>{if(!vector(n.anchor))throw Error('メモの位置が不正です。');return {id:text(n.id,100,'識別子'),bodyId:text(n.bodyId,160,'部品'),text:text(n.text,500,'メモ'),anchor:[...n.anchor],...(n.attachment?{attachment:readNoteAttachment(n.attachment)}:{}),done:n.done===true,includeAI:n.includeAI!==false};})};
 for(const rows of [result.dimensionSets,result.notes])if(new Set(rows.map(r=>r.id)).size!==rows.length)throw Error('識別子が重複しています。');return result;
}
let data=readUsabilityState(),revision=0,epoch=0,past=[];
export const usabilityState=()=>structuredClone(data);
export const usabilityRevision=()=>revision;
export const usabilityEpoch=()=>epoch;
const announce=restoring=>globalThis.dispatchEvent?.(new CustomEvent('forma-usability-settings',{detail:{restoring}}));
export function restoreUsabilityState(value){data=readUsabilityState(value);past=[];revision++;epoch++;announce(true);}
export function changeUsabilityState(fn){const next=readUsabilityState(fn(usabilityState()));if(JSON.stringify(next)===JSON.stringify(data))return;past.push({data,keys:['dimensionSets','notes'].filter(k=>JSON.stringify(data[k])!==JSON.stringify(next[k]))});if(past.length>30)past.shift();data=next;revision++;announce(false);}
export function undoUsabilityState(section){const index=past.findLastIndex(row=>!section||row.keys.includes(section));if(index<0)return false;const previous=past[index];if(section){data={...data,[section]:previous.data[section]};previous.keys=previous.keys.filter(k=>k!==section);if(!previous.keys.length)past.splice(index,1);}else{data=previous.data;past.splice(index,1);}revision++;announce(false);return true;}
export function notesForAI(bodyIds,resolve){const live=new Set(bodyIds);return data.notes.filter(n=>!n.done&&n.includeAI&&live.has(n.bodyId)).flatMap(n=>{const point=n.attachment&&resolve?resolve(n):null;if(n.attachment&&resolve&&!point)return [];return [{id:n.id,bodyId:n.bodyId,instruction:n.text,...(point?{position:point}:{relativePosition:n.anchor})}];});}
