import {dimensionLabel,dimensionValue} from './drawing-dimensions.js';
import {drawingDimensionVisible,drawingPointOmitted} from './drawing-break.js';
import {drawingProjections} from './drawing-view-preferences.js';
import {viewGeometry} from './drawing-production-cuts.js';
import {drawingStraightEdges} from './drawing-production-details.js';

const close=(a,b)=>Math.abs(a-b)<.0001;
const round=n=>+n.toFixed(4);
const shown=(d,sheet)=>!d.review&&!d.unplaced&&!d.hidden&&(!sheet||!!sheet.layout[d.view]&&drawingDimensionVisible(d,sheet.layout[d.view]));
const axial=d=>['horizontal','vertical'].includes(d.kind)&&!d.repeat&&!d.diameterSymbol;
const ends=(d,i)=>[d.a[i],d.b[i]].sort((a,b)=>a-b);
const sameRange=(a,b,i)=>ends(a,i).every((n,j)=>close(n,ends(b,i)[j]));

export function datumSuggestions(view,shape,frame,edge,dimensions=[]){
 const axis=close(edge.a[0],edge.b[0])?0:close(edge.a[1],edge.b[1])?1:-1;
 if(axis<0)throw Error('水平か垂直な面の輪郭線をクリックしてください。');
 const cross=1-axis,kind=axis?'vertical':'horizontal',base=edge.a[axis];
 const {lines}=viewGeometry(shape);
 const far=shape.viewBox[cross]+shape.viewBox[cross+2]/2;
 const side=(edge.a[cross]+edge.b[cross])/2>=far?1:-1;
 const compare=(p,q)=>side*(p[cross]-q[cross]);
 const endpoint=line=>compare(line.a,line.b)>0?line.a:line.b;
 const a=endpoint(edge),stations=new Map();
 // Parallel faces define the stations. Collinear fragments and both sides
 // of a turned part share one dimension. Never dimension tessellation points.
 for(const line of drawingStraightEdges(lines)){
  if(!close(line.a[axis],line.b[axis])||close(line.a[axis],base))continue;
  const p=endpoint(line);
  if(drawingPointOmitted(frame,p))continue;
  const id=round(p[axis]),prev=stations.get(id);
  if(!prev||compare(p,prev)>0)stations.set(id,p);
 }
 if(!stations.size)throw Error('平行な段差が見つかりません。別の面を選んでください。');
 // A small fillet often creates a second station right beside a datum
 // or a measured shoulder. Keep its true coordinate available on demand.
 const existing=dimensions.filter(x=>x.view===view&&x.kind===kind&&axial(x)&&shown(x));
 const anchors=[base,shape.viewBox[axis],shape.viewBox[axis]+shape.viewBox[axis+2],...existing.flatMap(d=>ends(d,axis))];
 const threshold=Math.min(shape.viewBox[axis+2]*.04,1.6/frame.scale);
 const rows=[];
 let primary=0;
 for(const b of [...stations.values()].sort((p,q)=>Math.abs(p[axis]-base)-Math.abs(q[axis]-base))){
  const d={view,kind,a,b,feature:'datum'};
  if(existing.some(x=>sameRange(d,x,axis)))continue;
  const secondary=!anchors.some(n=>close(b[axis],n))&&anchors.some(n=>Math.abs(b[axis]-n)<threshold);
  d.at=a.map((n,i)=>(n+b[i])/2);
  d.at[cross]=far+side*(shape.viewBox[2+cross]/2+(9+primary*7)/frame.scale);
  if(!drawingDimensionVisible(d,frame))continue;
  if(!secondary)primary++;
  rows.push({dimension:d,view,secondary,label:(axis?(b[axis]>base?'下':'上'):(b[axis]>base?'右':'左'))+'へ '+dimensionLabel(d)+' mm'});
 }
 return rows;
}

// Compare the measured stations, not label strings or just sums of lengths.
// A section and an elevation can share a physical station even with reversed
// axes. In an assembly, do not infer that two views measure the same part.
export function redundantDimensions(dimensions,data,sheet){
 const groups=new Map(),warnings=[];
 dimensions.forEach((d,index)=>{
  if(!shown(d,sheet)||d.referenceOnly||!axial(d)||d.displayValue!==undefined)return;
  const i=+(d.kind==='vertical'),plane=drawingProjections[d.view]??data?.views?.[d.view]?.plane;
  const axis=plane?.[d.kind]?.findIndex(x=>Math.abs(x)>.999999);
  const global=axis>=0&&data?.bodyCount===1;
  const key=global?'axis'+axis:d.view+'-'+i;
  const range=[d.a[i],d.b[i]].map(n=>round(n*(global?plane[d.kind][axis]:1))).sort((a,b)=>a-b);
  if(range[1]-range[0]<.0001)return;
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push({index,lo:range[0],hi:range[1]});
 });
 for(const entries of groups.values()){
  const seen=new Map();
  const unique=entries.filter(row=>{
   const key=row.lo+'/'+row.hi;
   if(seen.has(key)){warnings.push({index:row.index,parts:[seen.get(key)],duplicate:true});return false;}
   seen.set(key,row.index);return true;
  }).sort((a,b)=>a.lo-b.lo||a.hi-b.hi);
  for(const full of unique){
   const paths=new Map([[full.lo,[]]]);
   for(const piece of unique){
    if(piece===full||piece.lo<full.lo||piece.hi>full.hi||!paths.has(piece.lo))continue;
    const next=paths.get(piece.lo);
    if(!paths.has(piece.hi)||paths.get(piece.hi).length>next.length+1)paths.set(piece.hi,[...next,piece.index]);
   }
   if(paths.has(full.hi))warnings.push({index:full.index,parts:paths.get(full.hi)});
  }
 }
 return warnings.sort((a,b)=>a.index-b.index);
}

export const toleranceTypes={length:'長さ・段差',hole:'穴径',outer:'外径',diameter:'その他の直径',radius:'半径',angle:'角度',thread:'ねじ寸法'};
export function dimensionClass(d,data){
 if(d.kind==='thread'||d.threadRef||['ねじ加工深さ','おねじ長さ'].includes(d.measurement))return 'thread';
 if(['angle','radius'].includes(d.kind))return d.kind;
 if(d.measurement==='穴径')return 'hole';
 if(d.kind!=='diameter')return d.diameterSymbol?'diameter':'length';
 const shape=data?.views?.[d.view];
 if(!shape)return 'diameter';
 const matches=h=>h.center?.every((n,i)=>close(n,d.center[i]))&&close(h.radius,d.radius);
 if(shape.threadShafts?.some(matches)||shape.holeMachining?.some(h=>h.thread&&matches(h)))return 'thread';
 if(shape.holeMachining?.some(matches))return 'hole';
 const b=shape.viewBox;
 if(b&&[0,1].every(i=>close(b[i],d.center[i]-d.radius)&&close(b[2+i],2*d.radius)))return 'outer';
 return 'diameter';
}
export function setGroupTolerance(dimensions,{group,upper,lower,overwrite=false,clear=false},data,sheet){
 if(!Object.hasOwn(toleranceTypes,group))throw Error('寸法の種類を選んでください。');
 if(!clear&&(![upper,lower].every(v=>Number.isFinite(v)&&Math.abs(v)<=1e6)||lower>upper))throw Error('上の許容差と下の許容差を確認してください。');
 let count=0,kept=0;
 const next=dimensions.map(d=>{
  if(!shown(d,sheet)||d.referenceOnly||dimensionClass(d,data)!==group)return d;
  if(!clear&&!overwrite&&(d.deviations||d.tolerance!==undefined)){kept++;return d;}
  const result={...d};delete result.deviations;delete result.tolerance;
  if(!clear){
   if(upper===-lower)result.tolerance=upper;
   else result.deviations={upper,lower};
  }
  if(d.tolerance===result.tolerance&&d.deviations?.upper===result.deviations?.upper&&d.deviations?.lower===result.deviations?.lower)return d;
  count++;return result;
 });
 return {dimensions:next,count,kept};
}

export function inspectionRows(dimensions,data,sheet){
 const rows=[];
 dimensions.forEach((d,index)=>{
  if(!shown(d,sheet)||d.referenceOnly)return;
  // Honor explicit display values, displayed precision and pitch, as printed.
  const value=d.displayValue??dimensionValue(d);
  if(!Number.isFinite(value))return;
  const nominal=d.repeat?+d.repeat.pitch.toFixed(d.precision??3):d.precision==null&&d.displayValue!=null?value:+value.toFixed(d.precision??3);
  const tol=d.deviations??(d.tolerance==null?null:{upper:d.tolerance,lower:-d.tolerance});
  const limit=n=>tol&&!d.pipeSize?String(+(nominal+n).toFixed(9)):'';
  rows.push({no:rows.length+1,index,view:d.view,kind:dimensionClass(d,data),label:dimensionLabel({...d,inspectionNo:undefined}),
   quantity:d.count??d.repeat?.count??1,nominal:d.pipeSize?'G '+d.pipeSize:nominal,unit:d.kind==='angle'?'°':d.pipeSize?'':'mm',
   min:limit(tol?.lower),max:limit(tol?.upper),manual:d.displayValue!==undefined,repeat:!!d.repeat});
 });
 return rows;
}
