import {Matrix4,Vector3} from 'three';
import {planPrintPlates,printPlacementMatrix} from './print-layout.js';
import {indexedBodyName} from './body-names.js';

export const rounded=(value,digits=3)=>Number.isFinite(value)?String(Number(value.toFixed(digits))):'—';
export const cleanName=name=>String(name).replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').trim().slice(0,92)||'FORMA';
export const partName=(source,id,i)=>indexedBodyName(source,id,i+1);
export function assemblySource(features){
 // Recover the assembly only when every subsequent modelling operation is
 // a print placement. Skipping an earlier edit could discard a real cut.
 let n=features.length;
 while(n&&['printLayout','printLayoutPlan'].includes(features[n-1].spec?.type))n--;
 const plans=features.slice(n).map(f=>f.spec);
 const moved=plans.some(s=>s.type==='printLayout');
 const earlier=features.slice(0,n).some(f=>f.spec?.type==='printLayout');
 const kit=features.slice(0,n).reverse().find(f=>f.analysis?.plateSplit?.printSpec||f.analysis?.sprueFrame?.printSpec)?.analysis;
 const split=(kit?.plateSplit||kit?.sprueFrame)?.printSpec;
 return {source:moved?features.slice(0,n):features,plan:plans.at(-1)??split,moved,earlier};
}
export function partBounds({vertices:v,id,name}){
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 for(let i=0;i<v.length;i+=3)for(let k=0;k<3;k++){
  const x=v[i+k];if(x<min[k])min[k]=x;if(x>max[k])max[k]=x;
 }
 if(!min.every(Number.isFinite)||!max.every(Number.isFinite))throw Error('部品の座標を確認してください。');
 return {min,max,id,name};
}
export function printPlans(parts,bed,saved,overrides={}){
 const ids=new Set(parts.map(p=>p.id));
 const bounds=parts.map(partBounds);
 const orientations=Object.fromEntries(Object.entries({...saved?.orientations,...overrides}).filter(([id])=>ids.has(id)));
 const spec={bed,orientations,margin:saved?.margin??2,gap:saved?.gap??3,allowRotation:saved?.allowRotation!==false};
 const positions=(saved?.placementOverrides||[]).filter(p=>ids.has(p.id));
 const use=positions.length&&Object.keys(overrides).length===0&&(!saved.bed||bed.every((v,i)=>v===saved.bed[i]));
 const plates=opts=>planPrintPlates(bounds,opts).plates.filter(p=>p.placements.length);
 if(use)try{return {plates:plates({...spec,placementOverrides:positions}),fixed:true};}catch{}
 return {plates:plates(spec),repacked:!!positions.length};
}
export function transformPart(part,matrix){
 const v=new Vector3(),vertices=new Float64Array(part.vertices.length);
 for(let i=0;i<vertices.length;i+=3)v.fromArray(part.vertices,i).applyMatrix4(matrix).toArray(vertices,i);
 // A BREP still in assembly coordinates must never silently replace a
 // transformed mesh during a later repair.
 const {brep,...rest}=part;
 return {...rest,vertices};
}
export function placedParts(plate,parts,{positive=false}={}){
 const matrices=new Map(plate.placements.map(p=>[p.id,printPlacementMatrix(p,{plateCoordinates:positive})]));
 return parts.flatMap(p=>{
  const m=matrices.get(p.group?.id??p.id);
  return m?[transformPart(p,m)]:[];
 });
}
export function normalizeParts(parts){
 const mins=parts.map(p=>partBounds(p).min);
 return parts.map((p,i)=>transformPart(p,new Matrix4().makeTranslation(0,0,-mins[i][2])));
}

export function defaultExchange(rows){
 return rows.filter(r=>['changed','added','appearance'].includes(r.state)).map(r=>r.id);
}
export function exchangedRows(rows,priorStyles,currentStyles){
 return rows.map(r=>r.state==='same'&&priorStyles.get(r.id)!==currentStyles.get(r.id)?{...r,state:'appearance'}:r);
}
export function boxCenter(part){
 const {min,max}=partBounds(part);return min.map((n,k)=>(n+max[k])/2);
}
export function sampleRegion(parts,ids){
 const a=parts.filter(p=>ids.includes(p.id)).map(partBounds);
 if(!a.length)return {center:[0,0,0],size:[20,20,20]};
 const center=[],size=[];
 for(let k=0;k<3;k++){
  const lo=Math.max(...a.map(x=>x.min[k])),hi=Math.min(...a.map(x=>x.max[k]));
  center.push(Number(((lo+hi)/2).toFixed(3)));
  size.push(Number(Math.max(8,Math.min(24,hi-lo+4),lo-hi+6).toFixed(2)));
 }
 return {center,size};
}
