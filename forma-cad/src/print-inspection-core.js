import {PrintInspectionCache} from './print-inspection-cache.js';
import {analyzeCoilPrint} from './coil-print-check.js';
import {analyzePrintPreflight} from './print-preflight.js';
import {analyzePrintQuality} from './print-quality.js';
export async function inspectPrintOutputs(outputs,{bodyId,nozzle=.6,minWall=nozzle*2,full=true,capacity=[180,180,180],shouldCancel,onProgress,onPart,cache:providedCache,reuse=true}={}){
 const cache=providedCache||new PrintInspectionCache();
 const scope=bodyId?outputs.filter(o=>o.id===bodyId):outputs,result={floating:[],topology:[],thin:[],overhang:[],checked:[],total:scope.length,incomplete:false,reused:0};
 try{const {prepared,keys}=await cache.prepare(outputs,onProgress,shouldCancel);
 for(const output of scope){
  if(shouldCancel?.()){result.incomplete=true;break;}
  const p={completed:result.checked.length,total:scope.length,bodyId:output.id};
  const signature=cache.signature(output.id,keys,[nozzle,minWall,full,capacity]);let part=reuse?cache.reports.get(signature):null;
  if(part){result.reused++;onProgress?.({...p,stage:'変更のない検査結果を再利用'});}else{
  onProgress?.({...p,stage:'接地・面の接続を検査'});
  const preflight=await analyzePrintPreflight(outputs,{capacity,floatingOnly:!full,focusBody:output.id,shouldCancel,prepared});
  onProgress?.({...p,stage:'張り出しを検査'});
  const overhang=await analyzeCoilPrint(outputs,{checkThickness:false,overhangAngle:45,focusBody:output.id,shouldCancel,prepared});
  onProgress?.({...p,stage:'薄壁を検査'});
  const quality=full?await analyzePrintQuality([output],{nozzle,minWall,shouldCancel,prepared}):null;
  part={floating:preflight.issues.filter(i=>i.type==='floating'),topology:preflight.issues.filter(i=>i.type==='topology'),thin:quality?.outputs.filter(o=>o.red.length||o.yellow.length)||[],overhang:overhang.outputs.filter(o=>o.unsupported.length)};
  cache.reports.set(signature,part);}
  for(const k of ['floating','topology','thin','overhang'])result[k].push(...part[k]);result.checked.push(output.id);onPart?.(output.id,part);onProgress?.({...p,completed:result.checked.length,stage:'部品の検査完了'});
 }
 return result;
 }finally{if(providedCache)cache.trim();else cache.clear();}
}
