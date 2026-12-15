import * as R from 'replicad';
import {selectedConnectedPlanarFace} from './cad-planar-face.js';
import {surfaceNormal,undersidePatch,upTolerance} from './print-support-surfaces.js';
import {cadMesh} from './cad-mesh.js';
const tuple=v=>{try{return v.toTuple();}finally{v.delete();}};
export function validateSupportFaces(faces,target,{allowEmpty=false}={}){
 const vector=v=>Array.isArray(v)&&v.length===3&&v.every(n=>Number.isFinite(n)&&Math.abs(n)<=100000);
 if(!Array.isArray(faces)||faces.length>32||!allowEmpty&&!faces.length||faces.some(f=>!f||f.bodyId!==target||!vector(f.point)||f.normal!=null&&(!vector(f.normal)||Math.hypot(...f.normal)<1e-8)))throw Error('同じ対象ボディの下面を1〜32面選択してください');
 return faces.map(f=>({bodyId:f.bodyId,point:[...f.point],...(f.normal!=null?{normal:[...f.normal]}:{}),...(f.curved===true?{curved:true}:{})}));
}
// A display triangle's centroid can lie just inside the true surface.
function pickFollowingFace(model,ref){
 const faces=model.faces,point=R.makeVertex(ref.point);
 try{
  let chosen=null,best=Infinity;
  for(const face of faces){
   const curved=face.geomType!=='PLANE';
   if(ref.curved&&!curved)continue;
   const d=R.measureDistanceBetween(point,face);
   if(d>.2||d>best+1e-6)continue;
   const n=surfaceNormal(face,ref.point);
   const alignment=ref.normal?n.reduce((sum,v,k)=>sum+v*ref.normal[k],0)/Math.hypot(...ref.normal):1;
   if(alignment<(curved ? .93 : .999999))continue;
   const score=d+.1*(1-alignment);
   if(score<best){chosen=face;best=score;}
  }
  if(!chosen)throw Error('選んだ面が見つかりません。支えたい下面の中央寄りを選んでください。');
  return chosen.geomType==='PLANE'?selectedConnectedPlanarFace(model,ref):chosen.clone();
 }finally{faces.forEach(f=>f.delete());point.delete();}
}
// Resolve the same connected native planar patch used by generation. Points on
// a separate coplanar island remain separate; matching the plane alone is unsafe.
export function resolveSupportFaces(model,p,{allowEmpty=false,toggle=null}={}){
 const refs=validateSupportFaces(p.faces,p.target,{allowEmpty}),faces=[],selections=[];
 const follow=p.style==='walls'&&p.followSurfaces===true;
 function add(ref,toggling=false){
  const face=follow?pickFollowingFace(model,ref):selectedConnectedPlanarFace(model,ref);
  let keep=false;
  try{
   const curved=face.geomType!=='PLANE',normal=surfaceNormal(face,ref.point);
   if(follow&&normal[2]>=-upTolerance)throw Error('下を向いた側を選んでください。土台の斜面は「ベッドとモデルの上面」で自動検出します。');
   if(!follow&&normal[2]>-.5)throw Error('下向きの平面を選択してください');
   if(!follow&&p.style==='walls'&&normal[2]>-.999999)throw Error('薄壁型で斜面を使うには「斜面・曲面に追従」をオンにしてください');
   if(!curved&&p.style==='walls'&&normal[2]<=-.999999&&tuple(face.center)[2]<=p.bedZ+p.topGap+1)
    throw Error('選んだ下面はサポートを置く高さが足りません。面を外すかベッド高さを変更してください');
   const index=faces.findIndex((f,i)=>face.isSame(f)||!curved&&f.geomType==='PLANE'&&
    normal.reduce((sum,v,k)=>sum+v*selections[i].normal[k],0)>.999999&&supportFaceContainsPoint(f,ref.point));
   if(index>=0){
    if(toggling){faces[index].delete();faces.splice(index,1);selections.splice(index,1);}
    return;
   }
   if(faces.length>=32)throw Error('一度に選択できる下面は32面までです');
   faces.push(face);selections.push({...ref,normal,...(curved?{curved:true}:{})});keep=true;
  }finally{if(!keep)face.delete();}
 }
 try{
  for(const ref of refs)add(ref);
  if(toggle)add(validateSupportFaces([toggle],p.target)[0],true);
  return {faces,selections};
 }catch(error){faces.forEach(f=>f.delete());throw error;}
}
export function supportSelectedFaceMeshes(resolved){return resolved.faces.map((face,i)=>({selection:resolved.selections[i],area:R.measureArea(face),...(face.geomType==='PLANE'?cadMesh(face):undersidePatch(face))}));}

export function validateSupportFaceOverrides(overrides,target,wallThickness,defaults={}){
 if(!Array.isArray(overrides)||overrides.length>32)throw Error('下面の個別設定は32面までです');
 const faces=validateSupportFaces(overrides.map(row=>row?.selection),target,{allowEmpty:true});
 return overrides.map((row,i)=>{
  const {wallPitch,roofLayers,bottomSkinLayers,wallRoof,wallBottomSkin,noSupport,allowAutoSupport,edgeAssist,localRibs,ribWidths}=row;
  const specific={};
  for(const [key,min,max]of [['wallThickness',.4,2],['topGap',.05,1.5],['bottomGap',.05,1.5]]){
   const value=row[key];
   if(value==null)continue;
   if(!Number.isFinite(value)||value<min||value>max)throw Error('面ごとの厚みは0.4〜2 mm、すき間は0.05〜1.5 mmで指定してください');
   specific[key]=value;
  }
  if(specific.topGap&&defaults.layerHeight&&Math.abs(specific.topGap/defaults.layerHeight-Math.round(specific.topGap/defaults.layerHeight))>1e-5)
   throw Error('面ごとの上側のすき間は積層ピッチの整数倍にしてください');
  if(specific.wallThickness>=(wallPitch??defaults.wallPitch))throw Error('下面の薄壁の厚みは間隔より小さくしてください');
  if(wallPitch!=null&&(!Number.isFinite(wallPitch)||wallPitch<2||wallPitch>15||wallPitch<=(specific.wallThickness??wallThickness)))
   throw Error('下面の薄壁間隔は2〜15 mmで、薄壁の厚みより大きくしてください');
  for(const layers of [roofLayers,bottomSkinLayers])if(layers!=null&&(!Number.isInteger(layers)||layers<1||layers>6))
   throw Error('下面の薄皮は1〜6層で指定してください');
  for(const flag of [wallRoof,wallBottomSkin])if(flag!==undefined&&typeof flag!=='boolean')
   throw Error('下面ごとの薄皮の有無を選択してください');
  if(noSupport!==undefined&&(!Array.isArray(noSupport)||noSupport.length>8||noSupport.some(zone=>
   !Array.isArray(zone)||zone.length!==4||zone.some(value=>!Number.isFinite(value)||Math.abs(value)>100000)||
   zone[2]-zone[0]<.1-1e-9||zone[3]-zone[1]<.1-1e-9)))throw Error('除外範囲は縦横0.1 mm以上で、1面につき8箇所まで指定できます');
  if(edgeAssist!==undefined&&typeof edgeAssist!=='boolean')throw Error('端を支える配置の設定が不正です');
  if(allowAutoSupport!==undefined&&(!Array.isArray(allowAutoSupport)||allowAutoSupport.length>(noSupport?.length||0)||
   new Set(allowAutoSupport).size!==allowAutoSupport.length||
   allowAutoSupport.some(index=>!Number.isInteger(index)||index<0||index>=noSupport.length)))throw Error('除外範囲の自動サポート設定が不正です');
  if(localRibs!==undefined&&(!Array.isArray(localRibs)||localRibs.length>8||localRibs.some(rib=>
   !rib||!Array.isArray(rib.at)||rib.at.length!==2||rib.at.some(value=>!Number.isFinite(value)||Math.abs(value)>100000)||
   !Number.isFinite(rib.length)||rib.length<2||rib.length>40)))throw Error('短いリブは長さ2〜40 mmで、1面につき8本まで指定できます');
  if(ribWidths!==undefined&&(!Array.isArray(ribWidths)||ribWidths.length>96||
   new Set(ribWidths.map(rib=>rib?.id)).size!==ribWidths.length||ribWidths.some(rib=>
    !rib||typeof rib.id!=='string'||!rib.id.length||rib.id.length>500||
    !Number.isFinite(rib.width)||rib.width<.4||rib.width>2)))throw Error('リブごとの厚みは0.4〜2 mmで指定してください');
  if(!Object.keys(specific).length&&[wallPitch,roofLayers,bottomSkinLayers,wallRoof,wallBottomSkin].every(v=>v==null)&&!noSupport?.length&&!edgeAssist&&!localRibs?.length&&!ribWidths?.length)
   throw Error('下面の個別設定が空です');
  return {selection:faces[i],...specific,...(wallPitch!=null?{wallPitch}:{}),...(roofLayers!=null?{roofLayers}:{}),
   ...(bottomSkinLayers!=null?{bottomSkinLayers}:{}),...(wallRoof!==undefined?{wallRoof}:{}),...(wallBottomSkin!==undefined?{wallBottomSkin}:{}),
   ...(noSupport?.length?{noSupport:noSupport.map(zone=>[...zone])}:{}),
   ...(allowAutoSupport?.length?{allowAutoSupport:[...allowAutoSupport]}:{}),...(edgeAssist?{edgeAssist}: {}),
   ...(localRibs?.length?{localRibs:localRibs.map(({at,length})=>({at:[...at],length}))}:{}),
   ...(ribWidths?.length?{ribWidths:ribWidths.map(({id,width})=>({id,width}))}:{})};
 });
}

export function supportFaceContainsPoint(face,coords){
 const point=R.makeVertex(coords);
 try{return R.measureDistanceBetween(point,face)<1e-5;}finally{point.delete();}
}

export function matchSupportFaceOverride(face,overrides,height){
 const matches=overrides.filter(({selection})=>{
  if(height!=null&&Math.abs(selection.point[2]-height)>1e-5)return false;
  if(face.geomType==='PLANE')return !selection.curved&&supportFaceContainsPoint(face,selection.point);
  if(!selection.curved)return false;
  const point=R.makeVertex(selection.point);
  try{
   if(R.measureDistanceBetween(point,face)>.1)return false;
   const normal=surfaceNormal(face,selection.point);
   return !selection.normal||normal.reduce((sum,n,k)=>sum+n*selection.normal[k],0)>.99;
  }finally{point.delete();}
 });
 if(matches.length>1)throw Error('同じ下面に複数の個別設定があります');
 return matches[0];
}
