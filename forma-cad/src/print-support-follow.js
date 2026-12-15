import {turnPoint,turnShape} from './print-support-rib-frame.js';
import * as R from 'replicad';
import {splitFollowingSkin} from './print-support-surface-seams.js';
import {ceilingVolume,surfaceNormal,upTolerance} from './print-support-surfaces.js';
import {supportShapeBounds as bounds,supportBoxesTouch} from './print-support-solid-groups.js';
import {supportOverlapVolume as overlap} from './print-support-boolean.js';
import {createSupportSideGap} from './print-support-side-gap.js';
import {supportRibPlacement} from './print-support-rib-placement.js';
import {ribReference} from './print-support-print-settings.js';
import {supportAdjustmentError} from './print-support-adjustments.js';
import {cadMesh} from './cad-mesh.js';

// A flat ceiling can still have a tilted platform below it. Keep the old
// horizontal construction (and its history) when both contact sides are flat.
export function raisedLandings(bodies){
 const boxes=[];
 for(const body of bodies.values()){
  const faces=body.faces;
  try{
   for(const face of faces){
    if(face.geomType==='PLANE'){
     const z=surfaceNormal(face)[2];
     if(z<=upTolerance||z>=.999999)continue;
    }else{
     const mesh=face.mesh({tolerance:.1,angularTolerance:.2});
     if(!mesh.normals.some((n,i)=>i%3===2&&n>upTolerance))continue;
    }
    boxes.push(bounds(face));
   }
  }finally{faces.forEach(s=>s.delete());}
 }
 return (b,z)=>boxes.some(box=>box[0][2]<z-1e-5&&[0,1].every(k=>
  Math.min(b[1][k],box[1][k])-Math.max(b[0][k],box[0][k])>.05));
}

const volume=s=>Math.abs(R.measureVolume(s));
function solidSubset(shape,hold,accept){
 const pieces=shape.solids.map(hold).filter(s=>volume(s)>.0001&&accept(s));
 if(!pieces.length)return null;
 return pieces.length===1?pieces[0]:hold(R.makeCompound(pieces.map(s=>s.clone())).asShape3D());
}

// Cut the actual swept space into vertical strips. Each strip has its own
// varying top AND root. Offsets and skin thickness are in the build direction.
export function* followingCeiling(face,p,{patch,bodies,bodyBounds,protectionTools,supportFace,hold,inset,part,item,limits,onProgress}){
 const {ceilingId}=supportFace;
 const shift=(shape,z)=>hold(shape.clone().translate([0,0,z]));
 const cut=(s,tool)=>hold(s.cut(tool)),common=(s,tool)=>hold(s.intersect(tool));
 const band=(s,d)=>cut(s,shift(s,d));
 const envelope=ceilingVolume(face,patch,p,inset,hold);
 if(!envelope)return;
 const box=bounds(envelope);
 let [low,high]=box;
 const angle=p.ribAngle||0;
 const tool=(a,b)=>hold(R.makeBox(a,b));
 const column=(axis,left,right,span)=>{
  const a=low.map(x=>x-1),b=high.map(x=>x+1);
  a[axis]=left;b[axis]=right;
  if(span)[a[1-axis],b[1-axis]]=span;
  return turnShape(tool(a,b),angle,hold);
 };
 let available=envelope;
 for(const [x,y,u,v]of p.noSupport||[])available=cut(available,tool([x,y,low[2]-1],[u,v,high[2]+1]));
 for(const zone of protectionTools)if(supportBoxesTouch(box,zone.bounds))available=cut(available,zone.shape);
 if(p.sideGap){
  // A side clearance must not push the ceiling away from its prescribed gap.
  const sides=createSupportSideGap(bodies,box,p.sideGap,true);
  try{available=sides.trim(available,hold);}finally{sides.dispose();}
 }
 if(volume(available)<.001)return;
 const bases=[];
 let free=available;
 for(const [id,model]of bodies){
  if(!supportBoxesTouch(box,bodyBounds.get(id))||overlap(free,model)<.00001)continue;
  yield;
  free=cut(free,model);
  if(p.baseMode==='bedOrModel'){
   if(p.normalGap){
    // When a single solid supplies both contact faces, avoid expanding
    // the opposing roof by the larger of two independently specified gaps.
    for(const solid of model.solids.map(hold)){
     if(!supportBoxesTouch(box,bounds(solid)))continue;
     const outer=hold(R.makeOffset(solid,p.bottomGap));
     const landing=id===p.target&&p.bottomGap>p.topGap?band(outer,-Math.max(2,12*p.bottomGap)):outer;
     free=cut(free,landing);
    }
   }else free=cut(free,shift(model,p.bottomGap));
   bases.push(id);
  }
 }
 if(volume(free)<.001)return;
 const cap=band(available,-Math.min(p.layerHeight,.15));
 const reachesTop=s=>overlap(s,cap)>.00001;
 const landed=s=>p.baseMode==='bedOrModel'||bounds(s)[0][2]<=p.bedZ+.0001;
 // Discard buried fragments beneath a platform, even when the frame is a
 // single solid containing a roof, a floor and an intervening cavity.
 free=solidSubset(free,hold,s=>landed(s)&&reachesTop(s));
 if(!free)return;
 const local=turnShape(free,-angle,hold),[a,b]=bounds(local);
 low=a;high=b;
 const axis=angle?1:p.wallDirection==='x'?1:p.wallDirection==='y'?0:b[0]-a[0]>=b[1]-a[1]?0:1;
 const other=1-axis;
 const layout=supportRibPlacement(a[axis],b[axis],{...p,
  loadProfile:p.adaptivePitch?cadMesh(local):null,keepThickness:true,ribAxis:axis,edgeRibs:p.edgeRibs||p.edgeAssist});
 const slots=layout.centers.map((center,i)=>({center,cell:layout.cells[i]}));
 for(const rib of p.localRibs||[]){
  const at=turnPoint(rib.at,-angle),center=at[axis],span=[at[other]-rib.length/2,at[other]+rib.length/2];
  if(slots.some(s=>Math.abs(s.center-center)<p.wallThickness))continue;
  slots.push({center,span,cell:[center-p.wallThickness/2,center+p.wallThickness/2]});
 }
 slots.sort((x,y)=>x.center-y.center);
 if(slots.length>limits.ribs)throw supportAdjustmentError('薄壁の本数が多すぎます。間隔を広げるか面を絞ってください。',{kind:'rib-limit',total:96-limits.ribs+slots.length});
 part.minRibs=slots.length;
 const records=part.wallRecords,removed=[];
 for(const {center,cell,span}of slots){
  yield;
  onProgress({stage:'面に合わせてリブの高さを調整しています（'+(records.length+1)+'枚目）'});
  const id=ribReference(axis,center,supportFace.height,[a,b])+'~surface'+(span?JSON.stringify(span):'');
  const thickness=p.ribWidths?.find(w=>w.id===id)?.width??p.wallThickness;
  const strip=column(axis,center-thickness/2,center+thickness/2,span);
  const wall=solidSubset(common(free,strip),hold,s=>landed(s)&&reachesTop(s));
  if(!wall)continue;
  const bound=bounds(turnShape(wall,-angle,hold));
  if(bound[1][other]-bound[0][other]<p.lineWidth)continue;
  const excluded=p.excludedRibs.includes(id),autoBlocked=p.excludedRibBlockers.includes(id);
  const candidate={id,ribId:id,exclusionId:id,ceilingId,axis,center,thickness,ceiling:supportFace.height,
   excluded,autoBlocked,bounds:bound,...(angle?{angle,worldBounds:bounds(wall)}:{}),band:cell,local:!!span,following:true};
  if(p.preview&&(!p.contactLines||excluded))Object.assign(candidate,cadMesh(wall));
  part.candidateRibs.push(candidate);
  if(!excluded)records.push({id,shape:wall,axis,center,angle,local:!!span,span,supportFace});
  else removed.push({tool:column(axis,...cell,span),autoBlocked});
 }
 if(!records.length)return;
 part.baseBodyIds=bases;
 const heightRanges=records.map(row=>bounds(row.shape).map(v=>v[2]));
 part.following={kind:patch?'curved':face.geomType==='PLANE'&&surfaceNormal(face)[2]<-.999999?'platform':'sloped',
  normalGap:!!p.normalGap,angle:patch?null:Math.acos(Math.min(1,Math.abs(surfaceNormal(face)[2])))*180/Math.PI,
  ribs:records.length,base:bases.length>0,topGap:p.topGap,bottomGap:bases.length?p.bottomGap:0,
  minHeight:Math.min(...heightRanges.map(([z,h])=>h-z)),maxHeight:Math.max(...heightRanges.map(([z,h])=>h-z))};
 let contact=free,blocked=free;
 for(const r of removed){
  contact=cut(contact,r.tool);
  if(!r.autoBlocked)blocked=cut(blocked,r.tool);
 }
 // Extend the blocker through the very first model layer at the ceiling.
 // Keep the volume below the landing and outside this footprint unblocked.
 if(volume(blocked)>.001){
  const verticalGap=p.normalGap&&!patch?p.topGap/Math.abs(surfaceNormal(face)[2]):p.topGap;
  part.blocker=shift(blocked,verticalGap+p.layerHeight);
 }
 part.tiePrism=contact;
 const anchored=s=>records.some(r=>supportBoxesTouch(bounds(r.shape),bounds(s))&&overlap(r.shape,s)>.00001);
 const skin=(side,n)=>{
  const upper=side==='upper';
  const mask=upper?common(contact,band(available,-p.layerHeight*n)):band(contact,p.layerHeight*n);
  const surface=solidSubset(mask,hold,anchored);
  if(!surface)return null;
  const split=upper?p.roofSeams||p.surfaceTabs:p.wallBottomSkin&&p.bottomSeams;
  const finished=split?splitFollowingSkin(surface,upper,axis,p,{hold,anchored,part,limits,bodies,protectionTools}):surface;
  const seams=(upper?part.roofInfo?.seams:part.bottomSeams)?.ranges;
  if(p.contactLines){
   // Cut the continuous one-layer envelope against the finished skin, so
   // contact grooves do not terminate at coincident seam edges.
   const layer=n===1?surface:band(surface,(upper?-1:1)*p.layerHeight);
   part.contactRegions.push({shape:layer,role:side,axis,supportFace,contained:!split,following:true,seams});
  }
  return finished;
 };
 if(p.wallRoof)part.roof=skin('upper',p.roofLayers);
 if(p.wallBottomSkin||p.connectFeet){
  const base=skin('lower',p.wallBottomSkin?p.bottomSkinLayers:Math.max(1,Math.round(p.footThickness/p.layerHeight)));
  if(base)part.bottomSkins.push(base);
 }
 if(item){
  item.following=part.following;
  item.skin.upper.present=!!part.roof;
  item.skin.lower.present=!!part.bottomSkins.length;
 }
}
