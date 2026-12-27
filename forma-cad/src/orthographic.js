import {progressOutline,progressView} from './drawing-progress-projection.js';
import {projectThreadDetail} from './drawing-thread-projection.js';
import {sectionProjection} from './drawing-section.js';
import {defaultDrawingViewOrder,defaultDrawingViews,drawingIsometricProjection,drawingProjections,projectDrawingIsometric} from './drawing-view-preferences.js';
import * as R from 'replicad';
import {Quaternion} from 'three';
import {validateFrame,frameMatrix} from './frames.js';
import {drawingSilhouette} from './drawing-silhouette.js';
import {drawingHoleRims,projectDrawingHoles} from './drawing-hole-geometry.js';
import {verifiedDrawingThreads,projectDrawingThreadShafts,projectDrawingThreads} from './drawing-thread-geometry.js';
import {pathEndpoints} from './drawing-dimensions.js';

function visibleDimensionVertices(shape,visible){
 const tolerance=1e-4,cells=new Map();
 const cell=value=>Math.floor(value/tolerance);
 for(const point of pathEndpoints(visible)){
  const key=cell(point[0])+','+cell(point[1]);
  if(!cells.has(key))cells.set(key,[]);
  cells.get(key).push(point);
 }
 if(!cells.size)return [];
 const {normal}=drawingIsometricProjection;
 const oc=R.getOC(),kind=oc.TopAbs_ShapeEnum;
 const explorer=new oc.TopExp_Explorer(shape.wrapped,kind.TopAbs_VERTEX,kind.TopAbs_SHAPE),matches=new Map();
 try{
  // Traverse the B-rep vertices in linear time, including repeated occurrences.
  while(explorer.More()){
   const vertex=R.cast(explorer.Current());
   let model;
   try{model=vertex.asTuple();}finally{vertex.delete();}
   explorer.Next();
   const [x,y]=projectDrawingIsometric(model),ix=cell(x),iy=cell(y);
   let endpoint,distance=tolerance;
   for(let i=ix-1;i<=ix+1;i++)for(let j=iy-1;j<=iy+1;j++){
    for(const point of cells.get(i+','+j)??[]){
     const delta=Math.hypot(point[0]-x,point[1]-y);
     if(delta<distance){endpoint=point;distance=delta;}
    }
   }
   if(!endpoint)continue;
   const depth=model[0]*normal[0]+model[1]*normal[1]+model[2]*normal[2],previous=matches.get(endpoint);
   if(!previous||depth>previous.depth)matches.set(endpoint,{point:endpoint,model,depth});
  }
 }finally{explorer.delete();}
 return Array.from(matches.values(),({point,model})=>({point,model}));
}

function drawingCompound(bodies,ids,frontFrame){
 let shape=R.makeCompound(ids.map(id=>bodies.get(id).clone()));
 try{
  if(frontFrame){
   validateFrame(frontFrame);
   const {x,y,z,w}=new Quaternion().setFromRotationMatrix(frameMatrix({frame:frontFrame}).transpose());
   const length=Math.hypot(x,y,z);
   if(length>1e-12)shape=shape.rotate(360/Math.PI*Math.atan2(length,w),[0,0,0],[x/length,y/length,z/length]);
  }
  return shape;
 }catch(error){shape.delete();throw error;}
}
function projectPaths(shape,normal,horizontal){
 const camera=new R.ProjectionCamera([0,0,0],normal,horizontal);
 try{
  const p=R.drawProjection(shape,camera);
  return {visible:p.visible.toSVGPaths().flat(Infinity),hidden:p.hidden.toSVGPaths().flat(Infinity),
   viewBox:p.visible.toSVGViewBox(0).trim().split(/\s+/).map(Number)};
 }finally{camera.delete();}
}
function projectionParts(bodies,ids,cache){
 if(!cache||!ids.length)return;
 return ids.map(id=>{
  const body=bodies.get(id),box=body.boundingBox;
  try{return {id,bounds:box.bounds,key:cache.identity(body)};}
  finally{box.delete();}
 });
}
// Within a group project the whole compound so bodies hide one another.
export function orthographicProjection(bodies,ids,sections=[],requested=[...defaultDrawingViews,'iso'],frontFrame,silhouettes=false,getThreads=()=>({}),onProgress,threadPlan,progressive=false,cache){
 if(!ids?.length)throw Error('図面にするボディがありません');
 if(ids.some(id=>!bodies.has(id)))throw Error('対象ボディが見つかりません');
 const compound=drawingCompound(bodies,ids,frontFrame);
 try{
 let parts;
 try{parts=projectionParts(bodies,ids,cache);}catch{/* Identical to a cold projection. */}
 onProgress?.({stage:'図面の外形寸法を調べています'});
 const box=compound.boundingBox;let bounds;try{bounds=box.bounds;}finally{box.delete();}
 const mesh=(silhouettes||threadPlan?.threads.length)&&requested.length?compound.mesh({tolerance:.01,angularTolerance:.08}):null;
 const names=[...defaultDrawingViewOrder,'iso'].filter(name=>requested.includes(name));
 const interim=progressive&&onProgress&&names.length;
 if(interim){
  onProgress({stage:'外形を先に表示しています'});
  try{
   const rough=mesh??compound.mesh({tolerance:.15,angularTolerance:.28});
   for(const name of names){
    const preview=progressOutline(rough,name);
    if(preview)onProgress({preview});
   }
  }catch{ /* A failed draft should never prevent the exact drawing. */ }
 }
 const views={};for(const [index,name] of names.entries()){
 onProgress?.({stage:(name==='iso'?'斜め図':drawingProjections[name].title+'図')+'の輪郭と隠れ線を計算しています（'+(index+1)+' / '+names.length+'）'});
 const {normal,horizontal}=name==='iso'?drawingIsometricProjection:drawingProjections[name];
 if(parts){
  try{
   const result=cache.memo.project(parts,name,frontFrame,group=>{
    if(group.length===ids.length)return projectPaths(compound,normal,horizontal);
    const local=drawingCompound(bodies,group.map(p=>p.id),frontFrame);
    try{return projectPaths(local,normal,horizontal);}finally{local.delete();}
   },cache.force,cache.session);
   views[name]=result.view;
   if(ids.length>1||cache.session)onProgress?.({projectionReuse:{name,reused:result.reused,rebuilt:result.rebuilt,groups:result.groups,...(result.stored?{stored:result.stored}:{})}});
  }catch{ /* Retry the full view on an invalid group or a kernel failure. */ }
 }
 views[name]??=projectPaths(compound,normal,horizontal);
 if(interim){
  const preview=progressView(views[name],name,false);
  if(preview)onProgress({preview});
 }
 if(name==='iso')views[name].dimensionVertices=visibleDimensionVertices(compound,views[name].visible);
 if(mesh&&silhouettes){
  onProgress?.({stage:(name==='iso'?'斜め図':drawingProjections[name].title+'図')+'の背景を計算しています'});
  views[name].silhouette=drawingSilhouette(mesh,normal,horizontal);
 }
 }
 if(interim&&progressive!=='visible')for(const name of names){
  const preview=progressView(views[name],name,true);
  if(preview?.paths.length)onProgress({preview});
 }
 if(names.length)onProgress?.({stage:'図面の穴径とねじ注記を確認しています'});
 const flatViews=Object.keys(views).filter(name=>drawingProjections[name]);
 const roundViews=flatViews.filter(name=>views[name].visible.some(path=>path.includes('A')));
 const verify=threadPlan?.parts.some(p=>p.incomplete);
 const {holes:threads=[],shafts=[]}=flatViews.length||verify?getThreads(verify||roundViews.length>0):{};
 // A G bore can have a spiral rim without any circular arc in the view.
 const holeViews=threads.some(t=>t.thread.pipeSize)?flatViews:roundViews;
 if(holeViews.length){
  const rims=drawingHoleRims(compound);
  for(const name of holeViews){
   const view=views[name],projection=drawingProjections[name],bores=projectDrawingHoles(rims,projection);
   const threaded=projectDrawingThreads(threads,view,projection,compound,bounds,frontFrame);
   view.holeMachining=[...threaded,...bores.filter(bore=>!threaded.some(t=>
    Math.hypot(t.center[0]-bore.center[0],t.center[1]-bore.center[1])<1e-4&&Math.abs(t.radius-bore.radius)<1e-4))];
  }
 }
 if(shafts.length)for(const name of flatViews){
  const projected=projectDrawingThreadShafts(shafts,drawingProjections[name],compound,bounds,frontFrame);
  if(projected.length)views[name].threadShafts=projected;
 }
 for(const name of names)projectThreadDetail(views[name],threadPlan,name==='iso'?drawingIsometricProjection:drawingProjections[name],frontFrame,mesh);
 const sectionErrors={};for(const section of sections){if(section.review)continue;try{onProgress?.({stage:'断面図を計算しています'});views[section.id]=sectionProjection(compound,bounds,section,silhouettes,threadPlan,frontFrame);}catch(e){sectionErrors[section.id]=typeof e==='number'?'断面の計算に失敗しました':e.message;}}
 const threadData=threadPlan?.parts.length?{threads:verifiedDrawingThreads(threadPlan,threads),threadParts:threadPlan.parts}:{};
 return {bounds,views,bodyCount:ids.length,sectionErrors,...threadData};
 }finally{compound.delete();}
}
