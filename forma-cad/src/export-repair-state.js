import {featureEnabled} from './feature-switches.js';
let records=[],revision=0;
export function repairPolicy(){if(!featureEnabled('repairPolicy'))return 'preserve';try{return localStorage.getItem('forma.export-repair-policy')==='print'?'print':'preserve';}catch{return 'preserve';}}
export function setRepairPolicy(value){if(!['preserve','print'].includes(value))throw Error('修復方針が不正です');globalThis.localStorage?.setItem('forma.export-repair-policy',value);}
export const repairHistoryRevision=()=>revision;
export const exportRepairHistory=()=>structuredClone(records);
export function restoreExportRepairHistory(value){
 records=[];
 if(Array.isArray(value))for(const row of value.slice(-30)){
  if(!row||!['stl','3mf'].includes(row.format)||!Array.isArray(row.rows)||row.rows.length>150)continue;
  // Records are diagnostics, never executable modeling instructions or cached meshes.
  if(JSON.stringify(row).length>150000)continue;
  records.push({version:1,at:String(row.at||'').slice(0,40),format:row.format,policy:row.policy==='print'?'print':'preserve',ok:row.ok===true,
   rows:row.rows.filter(r=>r&&typeof r==='object').map(r=>({id:String(r.id||'').slice(0,160),name:String(r.name||r.id||'').slice(0,160),ok:r.ok===true,repaired:r.repaired===true,
    issues:Array.isArray(r.issues)?r.issues.slice(0,12).map(i=>({code:String(i.code||'').slice(0,40),count:Number(i.count)||0})):[],reason:String(r.reason||'').slice(0,1000),metrics:readMetrics(r.metrics)}))});
 }
 revision++;
}
function readMetrics(m){if(!m||typeof m!=='object')return null;const out={};for(const k of ['beforeVolume','afterVolume','volumePercent','removedFaces','addedFaces','beforeTriangles','afterTriangles'])if(Number.isFinite(m[k]))out[k]=m[k];for(const k of ['beforeSize','afterSize','sizeDelta'])if(Array.isArray(m[k])&&m[k].length===3&&m[k].every(Number.isFinite))out[k]=m[k].slice();return out;}
export function rememberExportRepair(inspection,{format='stl',policy='preserve',name=id=>id}={}){
 if(!featureEnabled('repairRecords')||!inspection?.rows?.length)return;
 const entry={version:1,at:new Date().toISOString(),format,policy,ok:inspection.ok===true,rows:inspection.rows.map(r=>({id:r.id,name:name(r.id),ok:r.ok,repaired:!!r.repaired,issues:r.originalIssues||r.issues||[],reason:r.autoRepairFailure||[r.autoRepair?.unioned?'重なりを結合':null,r.autoRepair?.oriented?'面の向きを補正':null,r.autoRepair?.holes?'欠落面を補完':null,r.overlapRepair?'重複面を除去':null].filter(Boolean).join('・'),metrics:readMetrics(r.repairMetrics)}))};
 restoreExportRepairHistory([...records,entry]);
 globalThis.dispatchEvent?.(new CustomEvent('forma-export-repair-change'));
}
