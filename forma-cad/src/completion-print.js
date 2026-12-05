import {checkCompletionCriteria} from './completion-criteria.js';
import {readCompletionRequirements} from './workflow-state.js';
import {rebuild} from './geometry.js';
import {cadPosition} from './cad-coordinates.js';
import {analyzeCoilPrint} from './coil-print-check.js';
import {inspectStlMesh} from './stl-mesh-health.js';

export async function checkCompletionWithPrint(before,after,value,{run,isCurrent=()=>true,onProgress=()=>{}}={}){
 const current=()=>{if(!isCurrent())throw Object.assign(Error('検査を中止しました。'),{code:'cancelled'});};
 current();const report=checkCompletionCriteria(before,after,value),rules=readCompletionRequirements(value).print,rows=report.rows;
 const add=(key,label,expected,actual,status,bodyIds=[])=>rows.push({key,label,expected,actual,status,ok:status==='pass',bodyIds});
 if(rules.plateSize){const fits=report.bodyCount>0&&report.size.every((s,i)=>s<=rules.plateSize[i]+1e-5);add('plate','プレートへの収まり（現在の向き・配置）',rules.plateSize.join(' × ')+' mm以下',report.size.map(n=>n.toFixed(2)).join(' × ')+' mm',fits?'pass':'fail');}
 if(rules.minWall!==null){
  onProgress('完成条件：最小肉厚を検査しています…');const bodies=rebuild(after);
  try{
   const outputs=[...bodies].map(([id,b])=>{const p=cadPosition(b.geometry);return {id,vertices:Array.from(p.array),triangles:b.geometry.index?Array.from(b.geometry.index.array):Array.from({length:p.count},(_,i)=>i)};});
   const total=outputs.reduce((n,o)=>n+o.triangles.length/3,0),invalid=[];
   if(total<=400000)for(const o of outputs){current();const health=inspectStlMesh(o,{maxSegments:0});if(!health.ok||!health.complete)invalid.push(o.id);}
   if(!outputs.length||total>400000||invalid.length)add('minWall','最小肉厚（面中心のサンプル検査）',rules.minWall+' mm以上',total>400000?'未確認：検査上限40万面を超えています':invalid.length?'未確認：閉じた正常なメッシュではない部品があります':'未確認：ソリッドがありません','unknown',invalid);
   else{const result=await analyzeCoilPrint(outputs,{minThickness:rules.minWall,checkOverhang:false,shouldCancel:()=>!isCurrent()});current();const thin=result.outputs.filter(o=>o.stats.thinTriangles>0);add('minWall','最小肉厚（面中心のサンプル検査）',rules.minWall+' mm以上',thin.length?thin.length+' 部品に薄い箇所あり':'サンプル範囲内で薄い箇所なし',thin.length?'fail':'pass',thin.map(o=>o.id));}
  }catch(e){current();add('minWall','最小肉厚',rules.minWall+' mm以上','未確認：'+e.message,'unknown');}
  finally{for(const b of bodies.values()){b.geometry.dispose();b.material?.dispose();}}
 }
 if(rules.clearance!==null){
  onProgress('完成条件：部品間の隙間を検査しています…');const bodies=rebuild(after),ids=[...bodies.keys()];for(const b of bodies.values()){b.geometry.dispose();b.material?.dispose();}
  try{
   if(!ids.length)throw Error('ソリッドがありません。');
   if(ids.length===1)add('clearance','部品間の隙間',rules.clearance+' mm以上','部品が1個のため組合せなし','pass');
   else{
    if(!run)throw Error('CAD距離検査を利用できません。');
    const audit=await run(after,{type:'assemblyAudit',targets:ids,gapLimit:rules.clearance});current();
    const failed=audit.rows.filter(r=>r.status==='interference'||r.status==='contact'&&rules.clearance>0||r.status==='gap'&&r.distance+1e-5<rules.clearance),unknown=!audit.complete||audit.rows.some(r=>r.status==='unknown');
    add('clearance','部品間の隙間（全ソリッドの組合せ）',rules.clearance+' mm以上',failed.length?failed.length+' 組に干渉・隙間不足'+(unknown?'／未確認の組合せあり':''):unknown?'未確認の組合せがあります':'干渉・隙間不足なし',failed.length?'fail':unknown?'unknown':'pass',[...new Set(failed.flatMap(r=>[r.source,r.target]))]);
   }
  }catch(e){current();add('clearance','部品間の隙間',rules.clearance+' mm以上','未確認：'+e.message,'unknown');}
 }
 current();report.ok=rows.every(r=>r.ok);return report;
}
