import {validateSearchSnapshot,searchContext} from './rib-search-store.js';
import {candidateGeometryKey} from './rib-candidate-gcode.js';
const LIMIT=8*1024*1024;let jobs=[],revision=0,epoch=0,warnings=[];const pending=new Set();
export const projectSearchEpoch=()=>epoch;
export const projectSearchRevision=()=>revision;
export const projectSearchWarnings=()=>warnings.join(' ');
export function lightweightSearch(job){validateSearchSnapshot(job);const clean=structuredClone({...job,rows:job.rows.map(({result,...r})=>({...r,needsRecheck:!!r.ok})),repairs:(job.repairs||[]).map(({result,...r})=>({...r,needsRecheck:!!r.ok}))});clean.bytes=JSON.stringify(clean).length*2;if(clean.bytes>LIMIT)throw Error('モデルに同梱する探索は8 MBまでです。探索ファイルにも保存してください。');return clean;}
export function recordProjectSearch(job,expectedEpoch=epoch){if(expectedEpoch!==epoch)return false;const clean=lightweightSearch(job),next=[clean,...jobs.filter(j=>j.key!==clean.key)].slice(0,3);let size=0;jobs=next.filter(j=>(size+=j.bytes)<=LIMIT);revision++;globalThis.dispatchEvent?.(new CustomEvent('forma-rib-search-changed'));return true;}
export function savedProjectSearches(){return {version:1,jobs:structuredClone(jobs)};}
export function restoreProjectSearches(value){epoch++;revision++;jobs=[];warnings=[];if(value==null)return;if(value.version!==1||!Array.isArray(value.jobs)){warnings.push('モデル内の探索記録を読み込めませんでした。');return;}let bytes=0;for(const j of value.jobs.slice(0,3))try{const clean=lightweightSearch(j);if((bytes+=clean.bytes)<=LIMIT&&!jobs.some(v=>v.key===clean.key))jobs.push(clean);}catch(e){warnings.push(e.message);}}
export const findProjectSearch=key=>structuredClone(jobs.find(j=>j.key===key)||null);
export function trackProjectSearch(promise){pending.add(promise);promise.finally(()=>pending.delete(promise)).catch(()=>{});return promise;}
export async function flushProjectSearches(){while(pending.size)await Promise.allSettled([...pending]);}
export async function portableProjectSearches(before,after){
 const data=savedProjectSearches();for(const job of data.jobs){const ids=job.context.featureIds;if(!ids?.length)continue;const select=features=>features.filter(f=>ids.includes(f.id)),a=select(before.features),b=select(after.features);if(a.length!==ids.length||b.length!==ids.length)continue;const old=await searchContext(a,job.input);if(old.source!==job.context.source)continue;const next=await searchContext(b,job.input);for(const row of [...job.rows,...(job.repairs||[])]){const oldKey=await candidateGeometryKey(old.source,row),nextKey=await candidateGeometryKey(next.source,row);if(row.gcode){if(row.gcode.key===oldKey)row.gcode.key=nextKey;else delete row.gcode;}if(row.routeDraft){if(row.routeDraft.key===oldKey)row.routeDraft.key=nextKey;else delete row.routeDraft;}if(row.exportIdentity){if(row.exportIdentity.key===oldKey)row.exportIdentity.key=nextKey;else delete row.exportIdentity;}}job.context=next;job.key=next.scope;job.bytes=JSON.stringify(job).length*2;}
 return data;
}
