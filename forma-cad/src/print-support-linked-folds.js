import * as R from 'replicad';
import {cadMesh} from './cad-mesh.js';
import {supportShapeBounds as bounds,supportBoxesTouch as touch} from './print-support-solid-groups.js';
import {supportOverlapVolume as overlap} from './print-support-boolean.js';
import {turnShape} from './print-support-rib-frame.js';
import {foldGrid} from './print-support-fold-grid.js';
import {finishingDefaults} from './print-support-finishing-settings.js';

function count(s){
 const pieces=s.solids;
 try{return pieces.length;}finally{pieces.forEach(piece=>piece.delete());}
}

// Cut through both skins. Retain webs only inside the standing wall, at
// whole layer boundaries. A short, clipped wall can veto the entire station.
function slotWall(row,cut,p,hold,box,remaining){
 const {wall,record,limits:[a,b]}=row,{l,r,at}=cut,along=1-record.axis;
 if(b[along]<=l+.0001||a[along]>=r-.0001)return;
 const margin=Math.max(.7,p.lineWidth);
 if(l<a[along]+margin||r>b[along]-margin)return false;
 const low=a[2]-1,high=b[2]+1;
 const slab=hold(box(l,r,low,high));
 const slices=hold(wall.intersect(slab)).solids.map(hold);
 if(!slices.length)return;
 const layer=p.layerHeight,bridge=p.perforationLayers*layer;
 const length=layer*Math.ceil(p.perforationLength/layer-.000001);
 const neck=p.snapEnd==='off'?0:p.snapLayers*layer;
 const top=(p.wallRoof?p.roofLayers*layer:0)+neck+layer;
 const foot=(p.wallBottomSkin?p.bottomSkinLayers*layer:p.connectFeet?p.footThickness:0)+neck+layer;
 const webs=[];
 for(const part of slices){
  const [min,max]=bounds(part);
  if(min[along]>l+.001||max[along]<r-.001)return false;
  const lo=min[2],hi=max[2],h=hi-lo;
  const n=Math.max(1,Math.round((h-length)/(length+bridge)));
  if(webs.length+n+1>remaining)return null;
  const offset=(h-((n-1)*(length+bridge)+bridge))/2;
  const start=p.bedZ+Math.round((lo+offset-p.bedZ)/layer)*layer;
  if(start-lo<Math.max(foot,margin)||hi-(start+(n-1)*(length+bridge)+bridge)<Math.max(top,margin))return false;
  for(let j=0;j<n;j++){
   const z=start+j*(length+bridge);
   const check=hold(box(l,r,z,z+bridge));
   if(overlap(check,part)<p.lineWidth*(r-l)*bridge*.90)return false;
   webs.push(z);
  }
 }
 webs.sort((a,b)=>a-b);
 const levels=[low,...webs.map(z=>z+bridge)];
 const ends=[...webs,high];
 if(levels.some((z,i)=>ends[i]-z<.01))return false;
 const tool=hold(R.makeCompound(levels.map((z,i)=>box(l,r,z,ends[i]))).asShape3D());
 const result=hold(wall.cut(tool));
 if(count(result)!==count(wall)||R.measureVolume(result)<.5*R.measureVolume(wall))return false;
 return {row,result,details:{id:record.id,axis:record.axis,angle:record.angle||0,at,
  width:r-l,length,bridge,webs,levels:levels.map(z=>Math.max(z,a[2]))}};
}

function supported(shape,walls){
 const pieces=shape.solids;
 try{
  return pieces.length>0&&pieces.every(piece=>{
   const box=bounds(piece);
   return walls.some(w=>touch(w.limits,box)&&overlap(w.wall,piece)>.0001);
  });
 }finally{pieces.forEach(piece=>piece.delete());}
}

// Handle a single ceiling in isolation. Plan all the cuts before changing
// any records so a failed row never leaves an unpaired slit in a skin.
export function* splitRibGroup(part,settings,info,hold,onProgress){
 const p={...finishingDefaults,...settings};
 const {axis,angle=0}=part.wallRecords[0],along=1-axis;
 const local=s=>turnShape(s,-angle,hold),global=s=>turnShape(s,angle,hold);
 const rows=part.wallRecords.map(record=>{
  const wall=local(record.shape);
  return {record,wall,limits:bounds(wall)};
 });
 const cuts=foldGrid(rows.map(row=>row.limits),along,p);
 const changed=new Map();
 if(!cuts.length)return changed;
 const skins=[...(part.roof?[part.roof]:[]),...part.bottomSkins].map(original=>({original,shape:local(original)}));
 const extents=rows.map(row=>row.limits).concat(skins.map(s=>bounds(s.shape)));
 const from=Math.min(...extents.map(b=>b[0][axis]))-1,to=Math.max(...extents.map(b=>b[1][axis]))+1;
 const z0=Math.min(...extents.map(b=>b[0][2]))-1,z1=Math.max(...extents.map(b=>b[1][2]))+1;
 const point=(x,y,z)=>axis?[y,x,z]:[x,y,z];
 const box=(l,r,a,b)=>R.makeBox(point(from,l,a),point(to,r,b));
 const accepted=[];
 for(const cut of cuts){
  yield;
  onProgress?.({stage:'薄皮と横つなぎの分割位置を確認しています（'+(info.cuts.length+1)+'列目）'});
  let holes=0,ok=true;
  const results=new Map();
  for(const row of rows){
   const change=slotWall(row,cut,p,hold,box,768-info.holes-holes);
   if(change===null){info.limited=true;ok=false;break;}
   if(change===false){ok=false;break;}
   if(change){holes+=change.details.levels.length;results.set(row,change);}
  }
  if(!ok||!holes){info.skipped++;continue;}
  const tool=hold(box(cut.l,cut.r,z0,z1));
  const walls=rows.map(row=>({...row,wall:results.get(row)?.result??row.wall}));
  const updates=[];
  for(const skin of skins){
   if(!touch(bounds(tool),bounds(skin.shape))||overlap(tool,skin.shape)<.0001)continue;
   const shape=hold(skin.shape.cut(tool));
   if(!supported(shape,walls)){ok=false;break;}
   updates.push({skin,shape});
  }
  if(!ok){info.skipped++;continue;}
  for(const {row,result,details} of results.values()){
   row.wall=result;row.edited=true;info.rows.push(details);
  }
  for(const {skin,shape}of updates){skin.shape=shape;skin.edited=true;}
  accepted.push([cut.l,cut.r]);
  info.holes+=holes;
  info.cuts.push({at:cut.at,axis,angle,ribs:results.size,upper:updates.some(u=>u.skin.original===part.roof),
   lower:updates.some(u=>u.skin.original!==part.roof)});
 }
 if(!accepted.length)return changed;
 for(const row of rows)if(row.edited){
  const {record}=row;
  record.shape=global(row.wall);
  if(p.preview&&!p.contactLines){
   const candidate=part.candidateRibs.find(c=>c.id===record.id);
   if(candidate)Object.assign(candidate,cadMesh(record.shape));
  }
 }
 for(const skin of skins)if(skin.edited)changed.set(skin.original,global(skin.shape));
 for(const region of part.contactRegions){
  region.contained=false;
  if(!angle)region.seams=[...(region.seams||[]),...accepted];
 }
 return changed;
}
