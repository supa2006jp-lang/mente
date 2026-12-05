import {runPrintInspection} from './print-inspection-client.js';
const transformed=new WeakMap();
import {featureEnabled} from './feature-switches.js';
import {inspectPrintOutputs} from './print-inspection-core.js';
import {Vector3} from 'three';
import {cadPosition} from './cad-coordinates.js';
import {analyzeCoilPrint} from './coil-print-check.js';
import {analyzePrintPreflight} from './print-preflight.js';
import {analyzePrintQuality} from './print-quality.js';
import {printPlacementMatrix} from './print-layout.js';

const pause=()=>new Promise(resolve=>setTimeout(resolve,0));
const triangleLimit=300000;
export async function inspectPrintLayoutPlate(plate,geometries,{shouldCancel,bodyId,nozzle=.6,minWall=nozzle*2,full=true,onProgress,signal}={}){
 const sources=plate.placements.map(placement=>({placement,geometry:geometries.get(placement.id)}));
 if(sources.some(({geometry})=>!geometry))throw Error('印刷チェック用の形状を取得できません');
 const triangleCount=sources.reduce((count,{geometry})=>count+(geometry.index?.count??cadPosition(geometry).count)/3,0);
 if(triangleCount>triangleLimit&&!featureEnabled('highDetailPrint'))return {incomplete:true,checked:[],total:sources.length,floating:[],topology:[],thin:[],overhang:[]};
 const outputs=[],point=new Vector3();
 for(const {placement,geometry} of sources){
  const position=cadPosition(geometry),matrix=printPlacementMatrix(placement),cacheKey=JSON.stringify([placement.id,geometry.uuid,position.version,geometry.index?.version,matrix.elements]);const old=transformed.get(geometry);if(old?.cacheKey===cacheKey){outputs.push(old);continue;}
  const vertices=[],triangles=[],count=geometry.index?.count??position.count;
  for(let i=0;i<position.count;i++){
   if(i%20000===0){await pause();if(shouldCancel?.())return null;}
   point.fromBufferAttribute(position,i).applyMatrix4(matrix);
   vertices.push(point.x,point.y,point.z);
  }
  for(let i=0;i<count;i++)triangles.push(geometry.index?.getX(i)??i);
  const output={id:placement.id,vertices,triangles,cacheKey};transformed.set(geometry,output);outputs.push(output);
 }
 const options={bodyId,nozzle,minWall,full,reuse:featureEnabled('inspectionReuse'),capacity:plate.bed||[180,180,180]};
 if(typeof Worker==='undefined')return inspectPrintOutputs(outputs,{...options,shouldCancel,onProgress});
 return runPrintInspection(outputs,options,{shouldCancel,onProgress,signal});
}

export function printWarningSummary(report){
 if(report.incomplete)return '検査済み '+(report.checked?.length||0)+' / '+(report.total||0)+' 部品。残りは未検査です。';
 if(report.error)return '確認できませんでした';
 return '浮き '+report.floating.length+' 箇所 ／ オーバーハングの候補 '+report.overhang.length+' ボディ ／ 薄壁 '+report.thin.length+' ボディ ／ 辺の不整合 '+report.topology.length+' ボディ';
}

export async function comparePrintOrientations(candidates,geometry,current,{shouldCancel,onProgress}={}){
 const rows=[],a=new Vector3(),b=new Vector3(),c=new Vector3();
 for(const [i,candidate] of candidates.entries()){
  if(shouldCancel?.())return null;
  onProgress?.(i+1,candidates.length);
  if(!candidate.placement){rows.push(candidate);continue;}
  const {placement}=candidate;
  const report=await inspectPrintLayoutPlate({placements:[placement]},new Map([[placement.id,geometry]]),{shouldCancel,full:false});
  if(!report||shouldCancel?.())return null;
  let area=0;
  for(const {unsupported} of report.overhang??[])for(let j=0;j<unsupported.length;j+=9){
   a.fromArray(unsupported,j);b.fromArray(unsupported,j+3).sub(a);c.fromArray(unsupported,j+6).sub(a);
   area+=b.cross(c).length()/2;
  }
  rows.push({...candidate,incomplete:report.incomplete,floating:report.floating?.length,area});
 }
 const ranked=rows.filter(row=>row.placement&&!row.incomplete).sort((a,b)=>
  a.floating-b.floating||(Math.abs(a.area-b.area)>.01?a.area-b.area:Number(b.orientation===current)-Number(a.orientation===current)));
 return {rows,recommended:ranked[0]?.orientation};
}
