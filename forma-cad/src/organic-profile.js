import {checkMeshSource} from './organic-mesh-base.js';
import {formField} from './organic-clay-forms.js';
import {addSoles} from './organic-kit-stance.js';
import {mobileLimbs} from './organic-kit-joints.js';
import {growFur} from './organic-pelt.js';
import {poseFrame,neckLink,correctPosture} from './organic-posture.js';
import {supportTail} from './organic-tail-stand.js';
import {shapeOutfit,accents} from './organic-wardrobe.js';
import {applySideLengths} from './organic-side-edit.js';
import {expressions} from './organic-expressions.js';
import {checkMasks} from './organic-mask.js';
import {motifFields} from './organic-motif.js';
import {followed,mirroredCut} from './organic-follow.js';
import {branchFrames,planeOf,profileFrames,localSections,mirrorSweep,mirroredBlobFrames,onAxis} from './organic-shapes.js';
import {readGuards,readGestures} from './organic-brush.js';
import {outlineField,readCuts} from './organic-outlines.js';
import {CatmullRomCurve3,Vector3} from 'three';
import {evaluateDimensionExpression,normalizeDimensionExpression} from './dimension-expression.js';

// Point rows use world XYZ and full diameters, never radii. All distances in mm.
import {poseDoll} from './organic-doll.js';
import {animal,animalNames} from './organic-animals.js';
import {cub} from './organic-cub.js';
import {seedShape,readBlobShapes} from './organic-start-shapes.js';
export function organicPreset(name){
 if(name==='sphere'||name==='box'||name==='cylinder')return seedShape(name);
 const common={type:'organic',mode:'shape',targets:[],blend:4,detail:'normal',points:[],blobs:[],keep:false};
 if(Object.hasOwn(animalNames,name))return {...common,...animal(name)};
 switch(name){
  case 'tail':return {...common,points:[[-28,0,8,14],[-12,-4,8,16],[6,-5,8,12],[21,1,8,9],[23,14,8,7],[14,19,8,4]]};
  case 'ear':return {...common,blend:4,blobs:[[0,0,6,26,12,13],[1,0,12,20,10,13],[2,0,18,14,8,12],[3,0,23,8,6,9]]};
  case 'limb':return {...common,blend:5,points:[[0,0,31,16],[0,0,19,13],[0,-1,9,11],[0,-5,6,11]],blobs:[[0,-8,5,17,18,10]]};
  case 'torso':return {...common,blend:7,blobs:[[0,-13,14,28,29,28],[0,1,13,26,35,25],[0,17,15,33,32,30]]};
  case 'grip':return {...common,points:[[-53,0,9,16],[-40,1,9,22],[-19,3,10,19],[0,4,10,24],[19,3,10,19],[40,1,9,22],[53,0,9,16]]};
  case 'body':return {...common,blend:7,blobs:[[-7,0,12,41,25,24],[13,0,18,24,24,23],[21,0,16,14,17,12]]};
  case 'u':return {...common,points:[[-30,-21,8,16],[-30,8,8,14],[-22,22,8,13],[0,24,8,10],[22,22,8,13],[30,8,8,14],[30,-21,8,16]]};
  case 'doll':return {...common,...poseDoll()};
  case 'cub':return {...common,...cub()};
  case 'coral':return {...common,blend:4,floorZ:0,autoBlend:true,
   points:[[0,0,4,18],[-2,1,16,14],[1,2,26,12],[0,0,38,10],[4,-3,49,8],[2,-3,60,6]],
   blobs:[[0,0,1,28,24,11]],
   branches:[
    {anchor:{kind:'points',i:1},points:[[-2,1,16,11],[-14,3,23,10],[-20,5,33,9],[-17,6,42,7],[-19,6,49,5.8]]},
    {anchor:{kind:'branch0',i:2},points:[[-20,5,33,7.6],[-29,2,35,7],[-34,-2,41,6],[-33,-3,47,5.6]]},
    {anchor:{kind:'points',i:2},points:[[1,2,26,10],[12,2,30,9],[21,0,35,8],[23,-4,44,7],[21,-6,51,5.8]]},
    {anchor:{kind:'branch2',i:1},points:[[12,2,30,8],[21,9,25,7],[32,12,28,6.5],[34,11,35,5.6]]},
    {anchor:{kind:'points',i:3},points:[[0,0,38,8],[-8,-6,45,7],[-10,-8,54,6],[-8,-7,58,5.4]]}
   ]};
  case 'formula':return {...common,equations:['50*(t-0.5)','10*sin(2*pi*t)','8+5*t','6+8*sin(pi*t)']};
  case 'merge':return {...common,mode:'merge'};
  case 'sizes':return {type:'organic',mode:'sizes',sizes:[80,100,120],gap:6};
  case 'fit':return {type:'organic',mode:'fit',diameter:5,depth:6,clearances:[.1,.2,.3],square:false,origin:[0,0,0]};
  case 'probe':return {type:'organicProbe',axis:'X',offset:0,center:0,length:220,diameters:[6,7,8,9],tipDiameter:0,square:false};
  default:throw Error('造形の種類を選んでください。');
 }
}
export function numberIn(n,min,max,label){
 if(!Number.isFinite(n)||n<min||n>max)throw Error(label+' は '+min+'〜'+max+' の数値で入力してください。');
 return n;
}
export function series(items,min,max,limit,label){
 if(!Array.isArray(items)||!items.length||items.length>limit||new Set(items).size!==items.length)
  throw Error(label+' は重複せず1〜'+limit+'個で指定してください。');
 return items.map(x=>numberIn(x,min,max,label));
}
const fns={sin:Math.sin,cos:Math.cos,tan:Math.tan,abs:Math.abs,sqrt:Math.sqrt,exp:Math.exp};
export function profileValue(expr,t){
 if(typeof expr!=='string'||expr.length>180)throw Error('数式は各180文字以内で入力してください。');
 const vars={t,pi:Math.PI};
 let s=normalizeDimensionExpression(expr).toLowerCase(),id=0;
 if(/[_]/.test(s))throw Error('式には t・pi・算術記号・関数を使ってください。');
 // Reduce whitelisted unary functions inside-out. The arithmetic evaluator never runs JS.
 for(;;){
  const match=/\b([a-z]+)\s*\(/.exec(s);
  if(!match)break;
  const key=match[1];
  if(!Object.hasOwn(fns,key)||++id>20)throw Error('使える関数は sin、cos、tan、abs、sqrt、exp です。');
  let start=match.index+match[0].length,end=start,depth=1;
  while(end<s.length&&depth){if(s[end]==='(')depth++;if(s[end]===')')depth--;end++;}
  if(depth)throw Error('数式の括弧を閉じてください。');
  const value=fns[key](profileValue(s.slice(start,end-1),t));
  if(!Number.isFinite(value))throw Error('計算できない関数の値があります。');
  vars['_'+id]=value;
  s=s.slice(0,match.index)+' _'+id+' '+s.slice(end);
 }
 return evaluateDimensionExpression(s,vars,null,{unit:'scalar'});
}
function control(row,n){
 if(!Array.isArray(row)||row.length!==n)throw Error('座標と直径をすべて指定してください。');
 return row.map((x,i)=>i<3?numberIn(x,-10000,10000,'座標'):numberIn(x,.2,2000,'直径'));
}
export function pathSamples(spec){
 const points=spec.points??[];
 if(!Array.isArray(points)||points.length>32||points.length===1)throw Error('中心線は2〜32点で指定してください。');
 if(spec.equations){
  if(points.length||!Array.isArray(spec.equations)||spec.equations.length!==4)throw Error('数式は X、Y、Z、直径の4本で指定してください。');
  return Array.from({length:97},(_,i)=>{
   try{return control(spec.equations.map(q=>profileValue(q,i/96)),4);}
   catch(e){throw Error('t = '+(i/96).toFixed(3)+'　'+e.message);}
  });
 }
 if(!points.length)return [];
 const pts=points.map(q=>control(q,4)),xyz=pts.map(p=>new Vector3(...p.slice(0,3)));
 if(xyz.some((v,i)=>i&&v.distanceTo(xyz[i-1])<.01))throw Error('隣り合う制御点は0.01 mm以上離してください。');
 const roundness=numberIn(spec.roundness??1,0,1,'曲がりの丸み');
 const path=new CatmullRomCurve3(xyz,false,'centripetal');
 const d=pts.map(p=>p[3]),tangent=d.map((v,i)=>{
  if(i===0)return d[1]-v;
  if(i===d.length-1)return v-d[i-1];
  const a=v-d[i-1],b=d[i+1]-v;
  return a*b>0?2*a*b/(a+b):0;
 });
 const count=Math.min(12,Math.ceil(144/(pts.length-1))),rows=[];
 for(let i=0;i<pts.length-1;i++)for(let j=0;j<count;j++){
  const t=j/count,u=1-t;
  const diameter=d[i]*u*u*(1+2*t)+d[i+1]*t*t*(1+2*u)+t*u*(u*tangent[i]-t*tangent[i+1]);
  const v=path.getPoint((i+t)/(pts.length-1));
  if(roundness!==1)v.lerp(xyz[i].clone().lerp(xyz[i+1],t),1-roundness);
  rows.push([...v.toArray(),diameter]);
 }
 return [...rows,pts.at(-1)];
}
import {graspPlan} from './organic-grasp.js';
export function organicProfile(spec){
 if(spec.meshSource!=null)checkMeshSource(spec.meshSource);
 if(spec.expressions!=null)expressions(spec);
 const blend=numberIn(spec.blend??4,0,200,'なじませ幅');
 const quality=spec.detail??'normal';
 if(!['draft','normal','fine'].includes(quality))throw Error('細かさを選んでください。');
 const blobs=spec.blobs??[];
 if(!Array.isArray(blobs)||blobs.length>20)throw Error('楕円体は20個以内にしてください。');
 const targets=spec.targets??[];
 if(!Array.isArray(targets)||targets.length>10||new Set(targets).size!==targets.length||targets.some(x=>typeof x!=='string'||!x))throw Error('異なる部品を10個以内で選んでください。');
 if(spec.mode==='merge'&&targets.length<2)throw Error('滑らかにつなぐ部品を2個以上選んでください。');
 const outlines=outlineField(spec.outlines),rawCuts=readCuts(spec.cuts),guards=readGuards(spec.guards);
 readGestures(spec.surface);checkMasks(spec);
 if(spec.pointSections!=null){
  if(typeof spec.pointSections!=='object'||Array.isArray(spec.pointSections))throw Error('個別断面の設定を確認してください。');
  for(const key of Object.keys(spec.pointSections)){
   const m=/^(points|branch[0-7])\.(0|[1-9]\d?)$/.exec(key);
   const rows=m&&(m[1]==='points'?spec.points:spec.branches?.[+m[1].slice(6)]?.points);
   if(!rows?.[m?.[2]])throw Error('個別断面を指定する点がありません。');
  }
 }
 const path=pathSamples(spec),ellipsoids=blobs.map(row=>control(row,6));
 const blobShapes=readBlobShapes(spec.blobShapes,blobs.length);
 if(!path.length&&!blobs.length&&!spec.outlines&&!spec.pillow&&!spec.meshSource&&!targets.length)throw Error('中心線か楕円体を追加してください。');
 planeOf(spec);
 const profile=profileFrames(path,spec.section,spec,localSections(spec,'points',spec.points));
 const list=spec.branches??[],tracks=[];
 if(!Array.isArray(list)||list.length>8)throw Error('枝は8本までです。');
 const resolved=[];
 for(const [index,branch] of list.entries()){
  if(!Array.isArray(branch?.points)||branch.points.length<2)throw Error('枝には2点以上必要です。');
  const pts=branch.points.slice();
  for(const key of ['anchor','endAnchor'])if(branch[key]){
   // Only older branches may serve as parents, so there are no cycles.
   const {kind,i}=branch[key];
   const parent=typeof kind==='string'&&/^branch[0-7]$/.test(kind)?resolved[Number(kind.slice(6))]:null;
   const root=kind==='points'?spec.points?.[i]:kind==='blobs'?blobs[i]:parent?.[i];
   if(!root||!Number.isInteger(i))throw Error(key==='anchor'?'枝の根元を選び直してください。':'枝の先端の接続先を選び直してください。');
   const at=key==='anchor'?0:pts.length-1;
   const offset=branch[key].offset??[0,0,0];
   if(!Array.isArray(offset)||offset.length!==3||!offset.every(Number.isFinite))throw Error('枝の接続位置を確認してください。');
   pts[at]=[...root.slice(0,3).map((x,j)=>x+offset[j]),pts[at][3]];
  }
  resolved.push(pts);
  const rows=pathSamples({points:pts,roundness:spec.roundness});
  const k=spec.autoBlend!==false?Math.min(rows[0][3]*.45,12):blend;
  const track={key:'arm'+index,path:rows,profile:branchFrames(rows,branch.basis,spec.section,localSections(spec,'branch'+index,pts)),k};
  tracks.push(track);
  if((branch.mirror??spec.symmetric)&&pts.some(p=>!onAxis(spec,p)))tracks.push({...mirrorSweep(spec,track),key:track.key+'m'});
 }
 const lower=applySideLengths(spec,tracks,ellipsoids);
 const floor=spec.floorZ==null?null:numberIn(spec.floorZ,-10000,10000,'底面の高さ')+lower;
 const sourceBlend=spec.autoBlend&&path.length?Math.min(12,path[0][3]*.45):blend;
 const info={path,ellipsoids,blobShapes,blend,quality,targets,profile,tracks,floor,flatFeet:spec.flatFeet===true,sourceBlend,outlines,cuts:[],guards,blobFrames:mirroredBlobFrames(spec,ellipsoids)};
 poseFrame(spec,info);
 shapeOutfit(spec,info);
 correctPosture(spec,info);
 mobileLimbs(spec,info);
 supportTail(spec,info);
 info.motifs=motifFields(spec,info);
 if(spec.pillow){
  if(spec.pillow.form!=='pillow'||spec.pillow.mirror)throw Error('最初の輪郭を確認してください。');
  info.motifs.unshift(formField(spec.pillow));
 }
 addSoles(spec,info);
 neckLink(spec,info);
 accents(spec,info);
 growFur(spec,info);
 graspPlan(spec,info);
 for(const [i,item] of (spec.cuts||[]).entries()){
  const c=followed(info,item);
  if(c.hidden||c.detached)continue;
  const cut=c===item?rawCuts[i]:readCuts([c])[0];
  info.cuts.push(cut);
  if(c.mirror){const other=mirroredCut(spec,cut,c.center);if(other){
    // Subtract the two impressions together so a seam is never cut twice.
    info.cuts[info.cuts.length-1]={blend:cut.blend,
     bounds:cut.bounds.map((v,i)=>v.map((x,j)=>(i?Math.max:Math.min)(x,other.bounds[i][j]))),
     distance:(x,y,z)=>Math.min(cut.distance(x,y,z),other.distance(x,y,z))};
   }}
 }
 return info;
}
