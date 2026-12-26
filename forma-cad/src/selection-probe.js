import {Matrix3,Vector2,Vector3,Raycaster} from 'three';
import {nearbyPoints,nearAttribute} from './screen-locality.js';
import {probeRect} from './hover-layout.js';
import {allMeshHits,directEdgeHit,edgeCandidateKey,faceCandidateKey,faceCenterCandidate,screenEdgeCandidates} from './selection-candidates.js';
import {screenVertexCandidates} from './vertex-points.js';
import {bodySelectionLocked} from './selection-locks.js';
import {preferNearbyPlanarFace} from './face-selection-feedback.js';

export const selectionRadii={
 precise:{auto:1,edge:6,point:6},
 standard:{auto:2,edge:10,point:9},
 wide:{auto:4,edge:14,point:13},
};
export function pickRadii(name,zoom=1){
 const p=Object.hasOwn(selectionRadii,name)?selectionRadii[name]:selectionRadii.standard;
 return {auto:p.auto/zoom,edge:p.edge/zoom,point:p.point/zoom};
}
// Retain the current side of the face/edge boundary during tiny motions.
// The common hit test still protects the centre of thin strips.
export function steadyRadii(base,previous,event){
 if(!previous||!event||Math.hypot(previous.x-event.clientX,previous.y-event.clientY)>1.6)return base;
 const direction=previous.kind==='edge'?1:previous.kind==='face'?-1:0;
 return {...base,auto:base.auto+direction*Math.min(.6,.32*base.auto)};
}
const rayAt=(camera,x,y)=>{
 const ray=new Raycaster();ray.firstHitOnly=true;
 ray.setFromCamera(new Vector2(x,y),camera);
 return ray;
};
export function seenAt(camera,meshes,point){
 const p=point.clone().project(camera),ray=rayAt(camera,p.x,p.y);
 const length=ray.ray.origin.distanceTo(point),front=ray.intersectObjects(meshes,false)[0];
 return !front||front.distance>=length-Math.max(.02,length*.0003);
}
export function directScreenEdge({bodies,camera,rect,event,radii,getFace}){
 const visible=[...bodies.values()].filter(m=>m.visible&&!bodySelectionLocked(m.userData.bodyId));
 const candidates=screenEdgeCandidates(visible,camera,rect.width,rect.height,event.clientX-rect.left,event.clientY-rect.top,radii.edge);
 if(!candidates.length)return null;
 return directEdgeHit(candidates,getFace?.(),e=>seenAt(camera,visible,e.point),radii.auto);
}

const faceChoice=h=>({kind:'face',hit:h,bodyId:h.object.userData.bodyId});
const edgeChoice=h=>({kind:'edge',hit:h,bodyId:h.mesh.userData.bodyId});
const pointChoice=v=>({kind:'point',hit:v,bodyId:v.mesh.userData.bodyId});
export function isCurvedPick(hit){
 const data=hit?.object.geometry.userData,i=hit?.faceIndex*3;
 const face=data?.faceGroups?.find(f=>i>=f.start&&i<f.start+f.count);
 return !!face&&!data.planarFaces?.includes(face.faceId);
}
function pointHits({meshes,camera,width,height,x,y,radius,front,features,verticesOnly}){
 const hits=screenVertexCandidates(meshes,camera,width,height,x,y,radius);
 if(verticesOnly)return hits;
 function add(mesh,point,reference){
  const p=point.clone().project(camera);
  if(p.z<-1||p.z>1)return;
  const distance=Math.hypot((p.x+1)*width/2-x,(1-p.y)*height/2-y);
  if(distance<=radius)hits.push({mesh,point,distance,depth:p.z,reference});
 }
 const local=new Vector3(),p=new Vector3(),normalMatrix=new Matrix3();
 for(const mesh of meshes){
  let ready=false;
  for(const ref of nearbyPoints(mesh.userData.references,camera,width,height,x,y,radius,mesh.matrixWorld)){
   if(!['midpoint','center'].includes(ref.kind))continue;
   local.fromArray(ref.point).applyMatrix4(mesh.matrixWorld);
   p.copy(local).project(camera);
   if(p.z< -1||p.z>1)continue;
   const distance=Math.hypot((p.x+1)*width/2-x,(1-p.y)*height/2-y);
   if(distance>radius)continue;
   if(!ready){normalMatrix.getNormalMatrix(mesh.matrixWorld);ready=true;}
   const normal=new Vector3(...ref.normal).applyNormalMatrix(normalMatrix).toArray();
   hits.push({mesh,point:local.clone(),distance,depth:p.z,reference:{...ref,bodyId:mesh.userData.bodyId,point:local.toArray(),normal}});
  }
 }
 if(front){
  const centre=faceCenterCandidate(front,features);
  if(centre)add(centre.mesh,centre.point,centre.reference);
 }
 return hits.sort((a,b)=>a.distance-b.distance||a.depth-b.depth);
}

// An exact silhouette can fall just outside the triangles in a second raycast.
// Detect coincident projections (for example the top and bottom of a box)
// independently, including when the cursor is slightly outside the model.
function hiddenAtDepth(candidates,camera,shown){
 const nearest=new Map(),positions=new Map();
 for(const hit of candidates){
  const p=hit.point.clone().project(camera);
  const key=Math.round(p.x*1e7)+','+Math.round(p.y*1e7);
  positions.set(hit.point,{key,z:p.z});
  nearest.set(key,Math.min(p.z,nearest.get(key)??Infinity));
 }
 return point=>{
  const p=positions.get(point);
  return p.z>nearest.get(p.key)+1e-10||!shown(point);
 };
}

// Pick the next solid before the far wall of the front one. Keep all depths
// for Tab, including a cavity and the back face of a single solid.
export function depthChoices(hits,edges,mode,features,radius,hidden){
 const first=hits[0],behind=[],back=[],lines=[],seen=new Set();
 for(const hit of hits){
  if(hit.distance<=first.distance+1e-5)continue;
  const id=hit.object.userData.bodyId;
  if(mode==='body'&&id===first.object.userData.bodyId)continue;
  const key=mode==='body'?id:faceCandidateKey(hit,features);
  if(seen.has(key))continue;
  seen.add(key);
  const list=hit.object===first.object?back:behind;
  list.push({...faceChoice(hit),kind:mode==='body'?'body':'face',key});
 }
 if(mode==='auto'||mode==='edge'){
  for(const hit of edges){
   if(mode==='auto'&&hit.distance>radius||!hidden(hit.point))continue;
   const key=edgeCandidateKey(hit);
   if(!seen.has(key)){seen.add(key);lines.push({...edgeChoice(hit),key});}
  }
 }
 return mode==='edge'?lines:[...lines,...behind,...back];
}

export function createSelectionProbe({canvas,camera,meshes,getFeatures,project,preferPlane}){
 function probe(event,{mode='auto',radii,through=false,add=false,bodyId,strokeCache}){
  const rect=probeRect(canvas,event),{width,height}=rect;
  const x=event.clientX-rect.left,y=event.clientY-rect.top;
  if(!width||!height||x<0||x>width||y<0||y>height)return [];
  const visible=[...meshes.values()].filter(m=>m.visible);
  const targets=visible.filter(m=>!bodySelectionLocked(m.userData.bodyId)&&(!bodyId||bodyId===m.userData.bodyId));
  if(!targets.length)return [];
  camera.updateMatrixWorld(true);
  const ray=rayAt(camera,x/width*2-1,1-y/height*2);
  const underPointer=visible.length<16?visible:visible.filter(mesh=>{
   if(mesh.userData.displayRaycast&&mesh.userData.displayMoved?.()!==false||mesh.isInstancedMesh||mesh.isSkinnedMesh)return true;
   mesh.updateMatrixWorld(true);
   return nearAttribute(mesh.geometry?.attributes.position,mesh.matrixWorld,camera,width,height,x,y,.5);
  });
  const features=getFeatures(),shown=p=>seenAt(camera,visible,p);
  const edges=()=>screenEdgeCandidates(targets,camera,width,height,x,y,radii.edge,strokeCache);
  if(through){
   const hits=allMeshHits(ray,underPointer);
   if(mode==='point'){
    const pts=pointHits({meshes:targets,camera,width,height,x,y,radius:radii.point,features});
    const hidden=hiddenAtDepth(pts,camera,shown);
    return pts.filter(p=>hidden(p.point)).map(pointChoice);
   }
   const lines=['auto','edge'].includes(mode)?edges():[];
   return depthChoices(hits,lines,mode,features,radii.auto,hiddenAtDepth(lines,camera,shown))
    .filter(c=>!bodySelectionLocked(c.bodyId));
  }
  let front=ray.intersectObjects(underPointer,false)[0];
  if(front&&!targets.includes(front.object)&&mode!=='edge')return [];
  if(mode==='body')return front?[{...faceChoice(front),kind:'body'}]:[];
  if(mode==='point'){
   const pts=pointHits({meshes:targets,camera,width,height,x,y,radius:radii.point,front,features});
   const point=pts.find(p=>shown(p.point));
   return point?[pointChoice(point)]:[];
  }
  if(front&&mode!=='edge'&&preferPlane())front=preferNearbyPlanarFace(front,{project,
   cameraDirection:camera.getWorldDirection(new Vector3()),isVisible:h=>shown(h.point)});
  if(mode!=='face'&&(mode==='edge'||add||!isCurvedPick(front))){
   const edge=directEdgeHit(edges(),mode==='edge'?null:front,h=>shown(h.point),radii.auto);
   if(edge){
    if(mode==='auto'&&!add&&edge.distance<=radii.auto&&!edge.circle){
     const pts=pointHits({meshes:[edge.mesh],camera,width,height,x,y,radius:Math.min(2,radii.auto),verticesOnly:true});
     const vertex=pts.find(p=>shown(p.point));
     if(vertex)return [pointChoice(vertex)];
    }
    return [edgeChoice(edge)];
   }
  }
  return mode!=='edge'&&front?[faceChoice(front)]:[];
 }
 return probe;
}
