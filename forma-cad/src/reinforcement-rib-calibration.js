const key='forma-rib-calibration-v1';let revision=0;
export const ribCalibrationRevision=()=>revision;
export function readRibCalibrations(value=[]){
 if(!Array.isArray(value)||value.length>200)throw Error('補強リブの試し刷り記録は200件までです。');
 const rows=value.map(r=>{if(!r||typeof r.id!=='string'||!r.id||r.id.length>160||typeof r.printer!=='string'||r.printer.length>80||typeof r.material!=='string'||!r.material||r.material.length>40||!['unrated','weak','hard','good'].includes(r.result)||!['snap','cut','plain'].includes(r.removal))throw Error('補強リブの試し刷り記録が不正です。');
 for(const [k,min,max]of [['nozzleDiameter',.1,3],['lineWidth',.1,4],['layerHeight',.02,2],['lines',1,6],['layers',1,12],['number',1,6]])if(!Number.isFinite(r[k])||r[k]<min||r[k]>max)throw Error('試し刷り記録の寸法が不正です。');
 if(!Number.isInteger(r.lines)||!Number.isInteger(r.layers)||!Number.isInteger(r.number)||r.layerHeight>r.nozzleDiameter)throw Error('試し刷り記録の層数が不正です。');
 return {id:r.id,printer:r.printer,material:r.material,nozzleDiameter:r.nozzleDiameter,lineWidth:r.lineWidth,layerHeight:r.layerHeight,lines:r.lines,layers:r.layers,number:r.number,removal:r.removal,result:r.result,notes:String(r.notes||'').slice(0,300),date:String(r.date||'').slice(0,40),...(typeof r.updatedAt==='string'&&Number.isFinite(Date.parse(r.updatedAt))?{updatedAt:r.updatedAt.slice(0,40)}:{})};});
 if(new Set(rows.map(r=>r.id)).size!==rows.length)throw Error('試し刷り記録の識別子が重複しています。');return rows;
}
export function savedRibCalibrations(){try{return readRibCalibrations(JSON.parse(localStorage.getItem(key)||'[]'));}catch{return [];}}
function write(rows){localStorage.setItem(key,JSON.stringify(readRibCalibrations(rows)));revision++;globalThis.dispatchEvent?.(new CustomEvent('forma-rib-calibration'));}
export function restoreRibCalibrations(value){if(value===undefined)return;const rows=savedRibCalibrations(),incoming=readRibCalibrations(value);for(const r of incoming){const i=rows.findIndex(v=>v.id===r.id);if(i>=0){const previous=rows[i];if(previous.result!=='unrated'&&r.result==='unrated'&&!r.updatedAt)continue;const oldTime=Date.parse(previous.updatedAt||previous.date)||0,newTime=Date.parse(r.updatedAt||r.date)||0;if(newTime>oldTime||newTime===oldTime&&(r.result!=='unrated'||previous.result==='unrated'))rows[i]=r;}else rows.push(r);}write(rows.slice(-200));}
export function recordRibCalibration(entry){const updated=readRibCalibrations([{...entry,updatedAt:new Date().toISOString()}])[0];write([...savedRibCalibrations().filter(r=>r.id!==updated.id),updated].slice(-200));}
export function removeRibCalibration(id){write(savedRibCalibrations().filter(r=>r.id!==id));}
export function matchingRibCalibrations(profile){return savedRibCalibrations().filter(r=>r.printer===profile.printer&&r.material.trim().toUpperCase()===profile.material.trim().toUpperCase()&&r.nozzleDiameter===profile.nozzleDiameter);}
