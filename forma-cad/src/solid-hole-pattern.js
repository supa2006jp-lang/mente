import {basisFor,worldPoint} from './frames.js';
import {faceGridBounds} from './face-grid.js';
import {spacing,edgeWall,mm} from './hole-layout.js';
import {regionContains} from './regions.js';
import {planHoles} from './hole-plan.js';
import {applyAllowances,insertDimensions} from './hole-fastener.js';

export const patternModes=[
 ['single','自由配置'],['mirrorU','左右対称'],['mirrorV','上下対称'],['corners','四隅'],
 ['line','直線'],['matrix','格子'],['circle','円周']
];
export function copyFootprint(options){
 const diameter=options.insert?insertDimensions(options.insert).diameter:options.diameter;
 return applyAllowances({diameter,...options.seat,...options.modifiers,holeChamfer:options.chamfer},options.shaft||0,options.rim||0);
}
export function planeCoords(face,point){
 const {u,v}=basisFor(face);return [point.dot(u),point.dot(v)];
}
export function patternDefaults(source,step){
 const {u,v}=faceGridBounds(source.face,'face');
 const [x,y]=source.uv,cu=mm((u[0]+u[1])/2),cv=mm((v[0]+v[1])/2);
 return {cu,cv,cols:2,rows:2,du:x<=cu?step:-step,dv:y<=cv?step:-step,
  count:3,pitch:step,angle:x<=cu?0:180,units:4};
}

const radians=a=>a*Math.PI/180;
const clean=d=>Math.round(d*1e9)/1e9||0;
// The source is already a cut. Counts include it; all returned cuts are new.
export function patternPoints([x,y],mode,params){
 const {cu,cv,cols,rows,du,dv,count,pitch,angle,units}=params;
 const number=(d,min=-1e6,max=1e6)=>{
  if(!Number.isFinite(d)||d<min||d>max)throw Error('位置と間隔を範囲内の数値で入力してください。');
 };
 const total=(v,min=2)=>{
  if(!Number.isInteger(v)||v<min||v>150)throw Error('個数は '+min+' ～ 150 の整数で指定してください。');
 };
 const result=[];
 const add=(a,b,transform={})=>result.push({uv:[clean(a),clean(b)],...transform});
 if(mode==='line'){
  total(count);number(pitch,.001);number(angle,-360,360);
  for(let i=1;i<count;i++)add(x+i*pitch*Math.cos(radians(angle)),y+i*pitch*Math.sin(radians(angle)));
 }else if(mode==='matrix'){
  total(cols,1);total(rows,1);total(cols*rows);
  if(cols>1)number(du);if(rows>1)number(dv);
  if(cols>1&&!du||rows>1&&!dv)throw Error('間隔を 0 以外にしてください。負の値で向きを反転できます。');
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)if(i||j)add(x+(i?i*du:0),y+(j?j*dv:0));
 }else if(mode==='circle'){
  total(units);number(cu);number(cv);
  if(Math.hypot(x-cu,y-cv)<1e-5)throw Error('円の中心を元穴から離してください。');
  for(let i=1;i<units;i++){
   const a=2*Math.PI*i/units,c=Math.cos(a),s=Math.sin(a);
   add(cu+(x-cu)*c-(y-cv)*s,cv+(x-cu)*s+(y-cv)*c,{rotation:a});
  }
 }else if(['mirrorU','mirrorV','corners'].includes(mode)){
  const alongU=mode!=='mirrorV',alongV=mode!=='mirrorU';
  if(alongU)number(cu);if(alongV)number(cv);
  if(alongU&&Math.abs(cu-x)<1e-5||alongV&&Math.abs(cv-y)<1e-5)
   throw Error('元穴が対称軸上にあります。軸の位置を変えてください。');
  if(alongU)add(2*cu-x,y,{flipU:true});
  if(alongV)add(x,2*cv-y,{flipV:true});
  if(mode==='corners')add(2*cu-x,2*cv-y,{flipU:true,flipV:true});
 }else throw Error('配置方法を選んでください。');
 return result;
}

// Preserve the real slot direction after a body move and mirror or rotate it
// in the picked plane. Print-specific teardrops always keep their build axis.
export function orientSlot(options,source,face,transform={}){
 const slot=options.modifiers?.holeSlot;
 if(!slot||!source)return options;
 const {u,v,n}=basisFor(source),b=basisFor(face);
 if(Math.abs(n.dot(b.n))<.99999)return options;
 const a=radians(slot.angle||0),dir=u.multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a));
 const theta=Math.atan2(dir.dot(b.v)*(transform.flipV?-1:1),dir.dot(b.u)*(transform.flipU?-1:1))+(transform.rotation||0);
 const angle=clean((theta*180/Math.PI+360)%180);
 return {...options,modifiers:{...options.modifiers,holeSlot:{...slot,angle}}};
}

export function patternPlan(source,options,mode,params,meshes,historyLength){
 const {face,bodyId,uv}=source;
 const points=patternPoints(uv,mode,params);
 const entries=points.map((p,i)=>{
  const local=typeof options==='function'?options(i,p):orientSlot(options,source.hole,face,p);
  const point=worldPoint(face,p.uv),placement={face,bodyId,point};
  const feature={...copyFootprint(local),plane:face.plane,frame:face.frame};
  const row={...placement,uv:p.uv,feature,error:''};
  if(!regionContains(face,p.uv)||edgeWall(face,feature,p.uv)<=.0001)
   row.error='面の端か既存の穴にかかります';
  else try{
   [row.plan]=planHoles([placement],local,meshes);
   row.feature=row.plan.feature;
   if(row.plan.report.wall<=.0001)row.error='穴の縁がほかの形状にかかります';
  }catch(error){row.error=error.message;}
  return row;
 });
 // Test both neighbours even when one is already invalid. No partially
 // manufactured pattern is ever added to the document.
 for(let i=0;i<entries.length;i++)for(let j=0;j<i;j++){
  if(spacing(entries[i],entries[j])<=.0001){
   entries[i].error||='配置する穴同士が重なります';
   entries[j].error||='配置する穴同士が重なります';
  }
 }
 const failed=entries.filter(e=>e.error);
 const error=failed.length?'赤 '+failed.length+' 件　'+failed[0].error+'。':
  entries.length+historyLength>150?'工程数の上限を超えます。追加できるのは '+Math.max(0,150-historyLength)+' 件です。':'';
 return {entries,error,plans:error?[]:entries.map(e=>e.plan)};
}
