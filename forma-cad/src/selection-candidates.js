import {cadPosition} from './cad-coordinates.js';
import {nearAttribute,nearbyPoints} from './screen-locality.js';
import {bodySelectionLocked} from './selection-locks.js';
import * as THREE from 'three';
import {basisFor,planarFace,worldPoint} from './frames.js';
import {cadFaceGroup,cadFaceKey} from './face-selection.js';
import {smoothEdgeChains} from './smooth-edge-chains.js';
import {faceSurfaceType} from './face-selection-feedback.js';
const rounded=v=>Math.round(v*1e4)/1e4;
export function edgeCandidateKey(hit){const curve=hit.arc||hit.circle,body=hit.mesh.userData.bodyId;if(hit.curve)return body+':curve:'+hit.curve.key;if(hit.arc)return body+':arc:'+hit.arc.key;if(hit.circle)return body+':circle:'+curve.center.map(rounded).join(',')+':'+rounded(curve.radius);return body+':edge:'+ [hit.a.toArray().map(rounded).join(','),hit.b.toArray().map(rounded).join(',')].sort().join('|');}
export function faceCandidateKey(hit,features=[]){const g=hit.object.geometry,body=hit.object.userData.bodyId,group=cadFaceGroup(g,hit.faceIndex);if(group)return cadFaceKey(body,group);const n=hit.face.normal;for(const f of [...features].reverse()){if(f.kind==='extrusion'&&f.id===body&&f.profile==='circle'){const axis=basisFor(f).n;if(Math.abs(n.dot(axis))<.05){const delta=hit.point.clone().sub(new THREE.Vector3(f.x,f.y,f.z)),radius=delta.addScaledVector(axis,-delta.dot(axis)).length(),r=f.diameter/2;for(const expected of f.mode==='thin'?[r+(f.side==='outside'?f.wall:f.side==='center'?f.wall/2:0),r-(f.side==='inside'?f.wall:f.side==='center'?f.wall/2:0)]:[r])if(Math.abs(radius-expected)<Math.max(.002,expected*.003))return body+':cylinder:'+rounded(expected);}}}return body+':plane:'+n.toArray().map(rounded).join(',')+':'+rounded(n.dot(hit.point));}
export function allMeshHits(raycaster,meshes){const sides=new Map(),first=raycaster.firstHitOnly;try{raycaster.firstHitOnly=false;for(const mesh of meshes)for(const material of [].concat(mesh.material)){if(!sides.has(material))sides.set(material,material.side);material.side=THREE.DoubleSide;}return raycaster.intersectObjects(meshes,false);}finally{for(const [material,side]of sides)material.side=side;raycaster.firstHitOnly=first;}}
// Camera, mesh and buffer revisions invalidate the screen index. Ordinary
// hover and clicks can share it while the view is still; strokes may supply
// their own shorter-lived cache.
const screenSegments=new WeakMap();
// Each exact hit still goes through the normal visibility and distance test.
function nearbySegments(cache,mesh,attr,camera,width,height,x,y,tolerance){
 const cell=48,cols=Math.floor(width/cell)+1,rows=Math.floor(height/cell)+1;
 let entry=cache.get(mesh);
 const matrix=(entry?.scratch||new THREE.Matrix4()).multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(mesh.matrixWorld);
 const version=attr.version??attr.data?.version;
 if(!entry||entry.attr!==attr||entry.version!==version||entry.array!==attr.array||entry.count!==attr.count||
    !matrix.equals(entry.matrix)||
    entry.width!==width||entry.height!==height||entry.pad<tolerance){
  const bins=new Map(),large=[],a=new THREE.Vector3(),b=new THREE.Vector3();
  const project=(v,i)=>{
   v.fromBufferAttribute(attr,i).applyMatrix4(mesh.matrixWorld).project(camera);
   v.x=(v.x+1)*width/2;v.y=(1-v.y)*height/2;
  };
  const pad=tolerance+.001;
  for(let i=0;i<attr.count;i+=2){
   project(a,i);project(b,i+1);
   if(a.z< -1||a.z>1||b.z< -1||b.z>1)continue;
   const left=Math.max(0,Math.floor((Math.min(a.x,b.x)-pad)/cell));
   const right=Math.min(cols-1,Math.floor((Math.max(a.x,b.x)+pad)/cell));
   const top=Math.max(0,Math.floor((Math.min(a.y,b.y)-pad)/cell));
   const bottom=Math.min(rows-1,Math.floor((Math.max(a.y,b.y)+pad)/cell));
   if(left>right||top>bottom)continue;
   if((right-left+1)*(bottom-top+1)>64){large.push(i);continue;}
   for(let r=top;r<=bottom;r++)for(let c=left;c<=right;c++){
    const k=r*cols+c;
    if(!bins.has(k))bins.set(k,[]);
    bins.get(k).push(i);
   }
  }
  entry={attr,version,array:attr.array,count:attr.count,matrix:matrix.clone(),scratch:matrix,width,height,pad,bins,large};cache.set(mesh,entry);
 }
 const ids=entry.bins.get(Math.floor(y/cell)*cols+Math.floor(x/cell))||[];
 return entry.large.length?[...ids,...entry.large].sort((a,b)=>a-b):ids;
}
export function screenEdgeCandidates(meshes,camera,width,height,x,y,tolerance=10,strokeCache){
 const candidates=[];camera.updateMatrixWorld(true);
 const inView=x>=0&&x<=width&&y>=0&&y<=height&&width>0&&height>0;
 const a=new THREE.Vector3(),b=new THREE.Vector3(),p=new THREE.Vector3(),q=new THREE.Vector3();
 const project=(world,out)=>{out.copy(world).project(camera);out.x=(out.x+1)*width/2;out.y=(1-out.y)*height/2;};
 for(const mesh of meshes){
  if(!mesh.visible)continue;
  mesh.updateMatrixWorld(true);
  const geometry=mesh.children[0]?.geometry,attr=cadPosition(geometry);
  if(!attr)continue;
  if(inView&&meshes.length>=16&&!nearAttribute(attr,mesh.matrixWorld,camera,width,height,x,y,tolerance))continue;
  const ids=inView&&(attr.count>128||meshes.length>=16)
   ?nearbySegments(strokeCache||screenSegments,mesh,attr,camera,width,height,x,y,tolerance):null;
  if(ids&&!ids.length)continue;
  const chains=smoothEdgeChains(geometry);
  for(let j=0;j<(ids?ids.length:attr.count/2);j++){
   const i=ids?ids[j]:j*2;
   a.fromBufferAttribute(attr,i).applyMatrix4(mesh.matrixWorld);b.fromBufferAttribute(attr,i+1).applyMatrix4(mesh.matrixWorld);
   project(a,p);project(b,q);
   if(p.z< -1||p.z>1||q.z< -1||q.z>1)continue;
   const dx=q.x-p.x,dy=q.y-p.y,len=dx*dx+dy*dy;
   if(len<.01)continue;
   const t=Math.max(0,Math.min(1,((x-p.x)*dx+(y-p.y)*dy)/len));
   const offsetX=x-p.x-dx*t,offsetY=y-p.y-dy*t,distance=Math.hypot(offsetX,offsetY);
   if(distance>tolerance)continue;
   const point=a.clone().lerp(b,t);
   candidates.push({mesh,a:a.clone(),b:b.clone(),point,distance,offsetX,offsetY,depth:point.clone().project(camera).z,
    circle:geometry.userData.circularEdges?.get(i),arc:chains.has(i)?undefined:geometry.userData.arcEdges?.get(i),curve:chains.get(i)});
  }
 }
 return candidates.sort((a,b)=>Math.abs(a.distance-b.distance)>.25?a.distance-b.distance:a.depth-b.depth);
}

// The full 10 CSS px search is useful for Tab, edge tools and empty background.
// On a surface default to the painted stroke. A lens scales the radius down
// to model viewport pixels, and explicit edge picking keeps a wider target.
export function directEdgeHit(candidates,faceHit,visible,radius=2){
 if(!faceHit)return candidates.find(visible)??null;
 if(faceHit.planePreferred)return null;
 const edge=candidates.find(c=>c.mesh===faceHit.object&&c.distance<=radius&&visible(c));
 if(!edge||edge.distance<.001)return edge??null;
 // On a narrow strip, reserve the middle half for the face. A second
 // segment on the same side (e.g. a tessellated circle) is not a strip.
 const between=candidates.some(c=>c!==edge&&c.mesh===edge.mesh&&c.distance>0&&
  c.distance<=3*edge.distance&&
  c.offsetX*edge.offsetX+c.offsetY*edge.offsetY<-.7*c.distance*edge.distance&&visible(c));
 return between?null:edge;
}
export function screenMidpointCandidates(meshes,camera,width,height,x,y,edges=[],tolerance=28){
 const nearEdges=new Map(),out=[];
 for(const edge of edges){
  if(edge.curve||edge.arc||edge.circle)continue;
  const id=edge.mesh.userData.bodyId;
  if(!nearEdges.has(id))nearEdges.set(id,new Set());
  nearEdges.get(id).add(edge.a.clone().add(edge.b).multiplyScalar(.5).toArray().map(rounded).join(','));
 }
 const world=new THREE.Vector3(),p=new THREE.Vector3();
 for(const mesh of meshes){
  if(!mesh.visible)continue;
  mesh.updateMatrixWorld(true);
  const id=mesh.userData.bodyId,near=nearEdges.get(id);
  const references=mesh.userData.references||[];
  // A long edge can nominate its midpoint far outside the search radius.
  for(const ref of near?references:nearbyPoints(references,camera,width,height,x,y,tolerance,mesh.matrixWorld)){
   if(ref.kind!=='midpoint')continue;
   world.fromArray(ref.point).applyMatrix4(mesh.matrixWorld);p.copy(world).project(camera);
   if(p.z<-1||p.z>1||Math.abs(p.x)>1||Math.abs(p.y)>1)continue;
   const distance=Math.hypot((p.x+1)*width/2-x,(1-p.y)*height/2-y);
   if(distance>tolerance&&(!near||!near.has(world.toArray().map(rounded).join(','))))continue;
   const normal=new THREE.Vector3(...ref.normal).applyNormalMatrix(new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld)).toArray();
   out.push({mesh,point:world.clone(),reference:{...ref,bodyId:id,point:world.toArray(),normal},distance,depth:p.z});
  }
 }
 return out.sort((a,b)=>a.distance-b.distance||a.depth-b.depth);
}
export function midpointCandidateKey(hit){return hit.mesh.userData.bodyId+':midpoint:'+hit.point.toArray().map(rounded).join(',');}
const faceCenters=new WeakMap();
// Use the whole planar face, including its holes, rather than the clicked triangle.
export function faceCenterCandidate(hit,features=[]){
 const mesh=hit.object,g=mesh.geometry,key=faceCandidateKey(hit,features),group=cadFaceGroup(g,hit.faceIndex),normal=hit.face.normal.clone();let centers=faceCenters.get(g);if(!centers){centers=new Map();faceCenters.set(g,centers);}let point=centers.get(key);
 if(point===undefined){point=null;
  if(group){if(!group.cylinder&&(!g.userData.planarFaces||g.userData.planarFaces.includes(group.faceId))){const p=cadPosition(g),ix=g.index,sum=new THREE.Vector3();let area=0,planar=true;for(const part of group.parts||[group])for(let i=part.start;i<part.start+part.count;i+=3){const [a,b,c]=[0,1,2].map(j=>new THREE.Vector3().fromBufferAttribute(p,ix?ix.getX(i+j):i+j)),cross=b.clone().sub(a).cross(c.clone().sub(a)),weight=cross.length()/2;if(!weight)continue;if(cross.normalize().dot(normal)<.99999){planar=false;break;}sum.add(a.add(b).add(c).multiplyScalar(weight/3));area+=weight;}if(planar&&area>1e-8)point=sum.divideScalar(area);}}
  else if((mesh.userData.references||[]).some(ref=>ref.kind==='center'&&Math.abs(normal.dot(new THREE.Vector3(...ref.normal)))>.99999&&Math.abs(normal.dot(new THREE.Vector3(...ref.point))-normal.dot(new THREE.Vector3().fromBufferAttribute(cadPosition(g),g.index?g.index.getX(hit.faceIndex*3):hit.faceIndex*3)))<1e-4)){
   try{const face=planarFace(g,hit.faceIndex),parts=[face.outer,...face.holes];let area=0,x=0,y=0;for(const [index,loop]of parts.entries()){let twice=0,cx=0,cy=0;for(let i=0;i<loop.length;i++){const a=loop[i],b=loop[(i+1)%loop.length],cross=a[0]*b[1]-b[0]*a[1];twice+=cross;cx+=(a[0]+b[0])*cross;cy+=(a[1]+b[1])*cross;}if(Math.abs(twice)<1e-8)continue;const weight=Math.abs(twice)/2*(index?-1:1);area+=weight;x+=cx/(3*twice)*weight;y+=cy/(3*twice)*weight;}if(area>1e-8)point=worldPoint(face,[x/area,y/area]);}catch{}}
  centers.set(key,point);
 }
 if(!point)return null;mesh.updateMatrixWorld(true);const world=point.clone().applyMatrix4(mesh.matrixWorld),n=normal.applyNormalMatrix(new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld)).toArray();return {mesh,point:world,reference:{bodyId:mesh.userData.bodyId,point:world.toArray(),normal:n,name:'ソリッド面',kind:'center'}};
}
function faceDirection(hit,features){
 const mesh=hit.object,group=cadFaceGroup(mesh.geometry,hit.faceIndex);
 const type=faceSurfaceType(mesh.geometry,hit.faceIndex,features,mesh.userData.bodyId);if(type==='fillet')return '曲面（フィレットを含む）';if(type==='curve')return '曲面';
 if(group?.cylinder||faceCandidateKey(hit,features).includes(':cylinder:'))return '曲面';
 mesh.updateMatrixWorld(true);
 const n=hit.face.normal.clone().applyNormalMatrix(new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld));
 if(n.z>.999)return '上面';if(n.z<-.999)return '底面';
 if(Math.abs(n.x)>.999)return '側面（X'+(n.x>0?'＋':'−')+'）';
 if(Math.abs(n.y)>.999)return '側面（Y'+(n.y>0?'＋':'−')+'）';
 return '斜面';
}
const dimension=value=>String(Number(value.toFixed(2)));
export function edgeCandidateDetail(hit){
 const curve=hit.curve||hit.arc||hit.circle;
 const length=curve?(Number.isFinite(curve.length)?curve.length:curve.points.slice(1).reduce((sum,p,i)=>sum+Math.hypot(...p.map((v,j)=>v-curve.points[i][j])),0)):hit.a.distanceTo(hit.b);
 const kind=hit.curve?'曲線':hit.circle?'円周':hit.arc?'円弧':'直線';
 const radius=Number.isFinite(curve?.radius)?hit.circle?'直径 '+dimension(curve.radius*2)+' mm':hit.arc?'R'+dimension(curve.radius)+' mm':'':'';
 return [kind,radius,'長さ '+dimension(length)+' mm'].filter(Boolean).join(' · ');
}
export function selectionCandidates(hits,edges,{mode='auto',name=id=>id,features=[],midpoints=[],vertices=[],pointMode=false}={}){
 hits=hits.filter(h=>!bodySelectionLocked(h.object.userData.bodyId));edges=edges.filter(h=>!bodySelectionLocked(h.mesh.userData.bodyId));midpoints=midpoints.filter(h=>!bodySelectionLocked(h.mesh.userData.bodyId));vertices=vertices.filter(h=>!bodySelectionLocked(h.mesh.userData.bodyId));
 const out=[],seen=new Set(),counts={edge:0,midpoint:0,vertex:0},front=hits[0]?.distance??Infinity;
 const add=(kind,key,hit,bodyId,behind,direction='')=>{
  if(seen.has(key))return;seen.add(key);
  const title=kind==='body'?'ボディ全体':kind==='face'?direction:kind==='faceCenter'?'面の中心 · '+direction:(kind==='vertex'?'頂点':kind==='midpoint'?'中点':hit.curve?'曲線':'辺')+' '+(++counts[kind]);
  const displayName=name(bodyId);
  out.push({kind,key,hit,bodyId,bodyName:displayName,label:title+' — '+displayName+(behind?'（奥）':''),detail:kind==='edge'?edgeCandidateDetail(hit):''});
 };
 if(pointMode||['auto','edge'].includes(mode))for(const v of vertices)add('vertex',v.mesh.userData.bodyId+':vertex:'+v.point.toArray().map(rounded).join(','),v,v.mesh.userData.bodyId,v.depth>(vertices[0]?.depth??v.depth)+1e-5);
 if(pointMode||['auto','edge'].includes(mode))for(const m of midpoints)add('midpoint',midpointCandidateKey(m),m,m.mesh.userData.bodyId,false);
 if(!pointMode&&['auto','edge'].includes(mode))for(const e of edges)add('edge',edgeCandidateKey(e),e,e.mesh.userData.bodyId,false);
 if(pointMode||['auto','face'].includes(mode))for(const h of hits){const key=faceCandidateKey(h,features);if(seen.has(key)||seen.has(key+':center'))continue;const direction=faceDirection(h,features);if(!pointMode)add('face',key,h,h.object.userData.bodyId,h.distance>front+.05,direction);const center=faceCenterCandidate(h,features);if(center){center.reference.faceName=direction;add('faceCenter',key+':center',center,h.object.userData.bodyId,h.distance>front+.05,direction);}}
 if(!pointMode&&['auto','body'].includes(mode))for(const h of hits)add('body',h.object.userData.bodyId+':body',h,h.object.userData.bodyId,h.distance>front+.05);
 // Ordinary solid clicks primarily select a face for modelling. Dense curved
 // edges and reference points must not bury that face or the whole-body option.
 if(mode==='auto'&&!pointMode){const rank={face:0,body:1,faceCenter:2,edge:3,vertex:4,midpoint:5};out.sort((a,b)=>rank[a.kind]-rank[b.kind]);}
 return out;
}
