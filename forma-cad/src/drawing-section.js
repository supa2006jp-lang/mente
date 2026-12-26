import {combineCutWindow,validCutWindow} from './drawing-window.js';
import {clearSectionSeams} from './drawing-section-material.js';
import {projectThreadDetail} from './drawing-thread-projection.js';
import * as R from 'replicad';
import {drawingSectionPlane,drawingProjections} from './drawing-view-preferences.js';
import {cutAxes,cutOffset,cutTrace,dot2,validCutPath} from './drawing-cut-path.js';
import {drawingSilhouette} from './drawing-silhouette.js';
export function sectionPlane(s){
 const {axis,coordinate,keep,direction,horizontal:x}=drawingSectionPlane(s);
 return {axis,coordinate,keep,direction,x};
}
// Read only the planar caps from an already tessellated native cut.
export function sectionFaceTriangles(shape,axis,coordinate,project,belongs){
 const triangles=[],faces=shape.faces;
 try{
  for(const face of faces){
   if(face.geomType!=='PLANE')continue;
   if(!belongs){
    const box=face.boundingBox;let bounds;
    try{bounds=box.bounds;}finally{box.delete();}
    if(bounds.some(point=>Math.abs(point[axis]-coordinate)>1e-5))continue;
   }
   const mesh=face.triangulation();if(!mesh)continue;
   if(belongs&&!belongs(mesh.vertices))continue;
   for(let i=0;i<mesh.trianglesIndexes.length;i+=3){
    triangles.push(mesh.trianglesIndexes.slice(i,i+3).map(j=>project(mesh.vertices.slice(j*3,j*3+3))));
   }
  }
  return triangles;
 }finally{faces.forEach(face=>face.delete());}
}
const dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0);

// Sweep the part of the parent view in front of the cutting line in one
// operation. The step connectors are parallel to the viewing direction, so
// they occupy no area in the hatch and cannot close a bore in the section.
function profileTool(s,bounds,plane){
 const {normal:n,horizontal:h,vertical:v}=drawingProjections[s.view],{across,along}=cutAxes(s);
 const project=p=>[dot(p,h),dot(p,v)];
 const low=project(bounds[0]),high=project(bounds[1]);
 const span=Math.hypot(...bounds[1].map((x,i)=>x-bounds[0][i]))+2;
 const lo=Math.min(dot(bounds[0],n),dot(bounds[1],n))-1;
 const box=[Math.min(low[0],high[0])-span,Math.min(low[1],high[1])-span,Math.abs(high[0]-low[0])+2*span,Math.abs(high[1]-low[1])+2*span];
 const path=cutTrace(s,box,span);
 if(!path.length||s.steps?.some(t=>t.at<=dot2(path[0],along)||t.at>=dot2(path.at(-1),along)))
  throw Error('切断線をソリッドの内側に置いてください');
 const side=s.reverse?1:-1;
 const outside=Math.max(...path.map(p=>dot2(p,across)*side))+span*6;
 const back=p=>p.map((a,i)=>a+across[i]*(outside*side-dot2(p,across)));
 path.push(back(path.at(-1)),back(path[0]));
 const points=path.map(([u,w])=>[u,-w]);
 let drawing=R.draw(points[0]);
 for(const pt of points.slice(1))drawing=drawing.lineTo(pt);
 const surface=new R.Plane(n.map(k=>k*lo),h,n);
 const cutter=drawing.close().sketchOnPlane(surface).extrude(span);
 const sourceU=project(plane.horizontal),sourceV=project(plane.vertical);
 const station=[dot2(sourceU,along),dot2(sourceV,along)];
 const at=coord=>(s.reverse?1:-1)*(s.coordinate+cutOffset(s,coord));
 const limit=p=>at(dot2(p,station));
 const depths=[at(-Infinity),...(s.steps??[]).map(step=>at(step.at))];
 // Test all vertices against one of the parallel cutting planes. Points
 // exactly on a bend may belong to either adjoining plane.
 const belongs=vertices=>{
  // Every vertex must lie on the SAME cut plane. A side face can otherwise
  // accidentally span two different bend depths and be hatched as material.
  const z=i=>vertices[i]*plane.direction[0]+vertices[i+1]*plane.direction[1]+vertices[i+2]*plane.direction[2];
  const depth=z(0);
  if(!depths.some(t=>Math.abs(depth-t)<1e-5))return false;
  for(let i=3;i<vertices.length;i+=3)if(Math.abs(z(i)-depth)>=1e-5)return false;
  return true;
 };
 return {cutter,belongs,limit,depths,station};
}

export function sectionProjection(compound,bounds,s,silhouettes=false,threadPlan,frontFrame){
 if(!validCutPath(s)||!validCutWindow(s.window))throw Error('切断線の角度または段の位置を確認してください。');
 const plane=drawingSectionPlane(s),{axis,coordinate,keep,direction,horizontal:x,vertical:y}=plane;
 const special=s.orientation==='angled'||s.steps?.length;
 if(!special&&(coordinate<=bounds[0][axis]+1e-6||coordinate>=bounds[1][axis]-1e-6))throw Error('切断線をソリッドの内側に置いてください');
 const pad=Math.max(1,...bounds[1].map((v,i)=>v-bounds[0][i]))*2,low=bounds[0].map(v=>v-pad),high=bounds[1].map(v=>v+pad);
 if(!special){if(keep>0)high[axis]=coordinate;else low[axis]=coordinate;}
 const profile=special?profileTool(s,bounds,plane):null;
 const cutter=profile?.cutter??R.makeBox(low,high),camera=new R.ProjectionCamera([0,0,0],direction,x);let cut;
 try{cut=compound.asShape3D().cut(cutter);if(R.measureVolume(cut)<1e-9)throw Error('この位置には断面がありません');
 const p=R.drawProjection(cut,camera),view={visible:p.visible.toSVGPaths().flat(Infinity),hidden:p.hidden.toSVGPaths().flat(Infinity),viewBox:p.visible.toSVGViewBox(0).trim().split(/\s+/).map(Number),triangles:[]};
 // Project only new planar cap faces. Triangulation respects inner wires (holes).
 const mesh=cut.mesh({tolerance:.015,angularTolerance:.1});
 if(silhouettes)view.silhouette=drawingSilhouette(mesh,direction,x);
 const limit=profile?.limit??(()=>-keep*coordinate);
 view.triangles=sectionFaceTriangles(cut,axis,coordinate,point=>[dot(point,x),dot(point,y)],profile?.belongs);
 if(s.steps?.length)clearSectionSeams(view,s.steps,profile.station);
 projectThreadDetail(view,threadPlan,{normal:direction,horizontal:x},frontFrame,mesh,{keep,coordinate,limit,max:profile?Math.max(...profile.depths):-keep*coordinate});
 view.plane={horizontal:x,vertical:y,direction};
 if(!view.triangles.length)throw Error('切断線が材質に交差していません。位置を変更してください');
 if(s.window){
  const source=R.drawProjection(compound,camera);
  const exterior={visible:source.visible.toSVGPaths().flat(Infinity),hidden:source.hidden.toSVGPaths().flat(Infinity),
   viewBox:source.visible.toSVGViewBox(0).trim().split(/\s+/).map(Number)};
  const wholeMesh=(silhouettes||threadPlan?.threads?.length)?compound.mesh({tolerance:.015,angularTolerance:.1}):null;
  if(silhouettes)exterior.silhouette=drawingSilhouette(wholeMesh,direction,x);
  projectThreadDetail(exterior,threadPlan,{normal:direction,horizontal:x},frontFrame,wholeMesh);
  return combineCutWindow(view,exterior,s.window);
 }
 return view;
 }finally{cut?.delete();camera.delete();cutter.delete();}
}
