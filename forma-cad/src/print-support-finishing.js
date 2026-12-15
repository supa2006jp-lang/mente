import {perforateWall} from './print-support-perforate.js';
import {ribPrism} from './print-support-wall-windows.js';
import * as R from 'replicad';
import {cadMesh} from './cad-mesh.js';
import {supportShapeBounds as bounds,supportBoxesTouch as touch} from './print-support-solid-groups.js';
import {supportOverlapVolume as overlap} from './print-support-boolean.js';
import {turnPoint,turnShape} from './print-support-rib-frame.js';
import {finishingDefaults} from './print-support-finishing-settings.js';

const volume=R.measureVolume;
function count(s){
 const pieces=s.solids;
 try{return pieces.length;}finally{pieces.forEach(piece=>piece.delete());}
}

// Work on each wall before union. Never thin the contact skins, plate or model.
// Subtracting shifted copies follows the actual upper/lower profiles, including
// sloping undersides. The remaining web is centred on the original wall.
export function* finishWalls(records,candidates,bodies,tools,skins,ties,settings,hold,onProgress){
 const p={...finishingDefaults,...settings},ears=[];
 const info={angle:p.ribAngle??null,notches:[],necks:[],ears:[],guards:(p.hingeZones||[]).map(g=>g.kind)};
 const snap=p.snapEnd!=='off';
 if(p.perforate)info.perforation={rows:[],holes:0};
 if(!snap&&!p.brimEars&&!p.nipperAccess&&!p.perforate)return {ears,info};
 const reserved=[...bodies.values(),...tools.map(t=>t.shape)];
 const obstacles=reserved.concat(ties,skins).map(shape=>({shape,box:bounds(shape)}));
 const clear=(probe,items)=>{
  const box=bounds(probe);
  return !items.some(row=>touch(box,row.box)&&overlap(probe,row.shape)>.0001);
 };
 const stations=[];
 for(const [i,record]of records.entries()){
  yield;
  onProgress?.({stage:'取り外し口・くびれ・接地部を確認しています（'+(i+1)+' / '+records.length+'）'});
  const {axis,id,angle=0}=record,other=1-axis;
  const candidate=candidates.find(r=>r.id===id);
  let wall=turnShape(record.shape,-angle,hold);
  const [a,b]=bounds(wall),mid=(a[axis]+b[axis])/2;
  const point=(x,y,z)=>axis?[y,x,z]:[x,y,z];
  const box=(l,r,x,y,z,h)=>hold(R.makeBox(point(l,x,z),point(r,y,h)));
  const global=s=>turnShape(s,angle,hold);
  const L=b[other]-a[other],H=b[2]-a[2],width=b[axis]-a[axis];
  const override=record.skinOverride;
  const roof=(override?.wallRoof??p.wallRoof)?(override?.roofLayers??p.roofLayers)*p.layerHeight:0;
  const sole=(override?.wallBottomSkin??p.wallBottomSkin)?p.bottomSkinLayers*p.layerHeight:p.connectFeet?p.footThickness:0;
  const samples=info.notches.length+info.necks.length;
  const depth=p.snapLayers*p.layerHeight;
  if(snap&&width>p.snapWidth+.001&&H>roof+sole+2*depth+p.layerHeight){
   const source=wall;
   for(const [side,sign,offset]of [['top',-1,roof],['bottom',1,sole]]){
    if(p.snapEnd!=='both'&&p.snapEnd!==side)continue;
    const at=d=>d?hold(source.clone().translate([0,0,d*sign])):source;
    const band=hold(hold(source.intersect(at(offset))).cut(at(offset+depth)));
    if(volume(band)<.001)continue;
    const web=box(mid-p.snapWidth/2,mid+p.snapWidth/2,a[other]-1,b[other]+1,a[2]-1,b[2]+1);
    const cut=hold(band.cut(web));
    if(volume(cut)<.001)continue;
    const next=hold(wall.cut(cut));
    if(count(next)!==count(wall)||volume(next)<.5*volume(wall))continue;
    wall=next;info.necks.push({id,side,width:p.snapWidth,depth});
   }
  }
  if(p.nipperAccess&&L>=p.nipperDepth+3&&H>=p.nipperHeight+roof+sole+2){
   const d=p.nipperDepth,h=p.nipperHeight;
   // At a skewed edge the outer corner is not the usable end of the wall.
   // Measure the depth on a narrow mid-plane section so 45° ribs stay reachable.
   const centerStrip=angle&&hold(wall.intersect(box(mid-.01,mid+.01,a[other]-1,b[other]+1,a[2]-1,b[2]+1)));
   const span=centerStrip&&volume(centerStrip)>.001?bounds(centerStrip):[a,b];
   const otherRibs=records.filter(r=>r!==record).map(r=>({shape:r.shape,box:bounds(r.shape)}));
   search:for(const fraction of [.5,.3,.7])for(const sign of [-1,1]){
    const end=span[sign<0?0:1][other],inside=end-sign*d;
    // A 45-degree ceiling avoids an unsupported ledge above the tool opening.
    const z=a[2]+H*fraction-(h+d)/2;
    if(z<a[2]+sole+1||z+h+d>b[2]-roof-1)continue;
    const gap=(from,to,w)=>box(mid-w,mid+w,Math.min(from,to),Math.max(from,to),z,z+h);
    const outside=(sign<0?a[other]:b[other])+sign*.1;
    const opening=hold(ribPrism([[inside,z],[outside,z],[outside,z+h+d+Math.abs(outside-end)],[inside,z+h]],axis,mid,width+.2));
    if(overlap(wall,opening)<.9*d*(h+d/2)*width)continue;
    const path=global(gap(end+sign*12,inside,Math.max(2,width/2+1.2)));
    if(!clear(path,obstacles)||!clear(path,otherRibs)||!clear(global(opening),obstacles.slice(reserved.length)))continue;
    const next=hold(wall.cut(opening));
    if(count(next)!==count(wall))continue;
    wall=next;info.notches.push({id,point:turnPoint(point(mid,end,z+h/2),angle),depth:d,height:h});break search;
   }
  }
  const before=wall;
  if(p.perforate&&!p.linkedPerforations)wall=perforateWall(wall,record,p,info.perforation,{hold,box,roof,sole,obstacles});
  if(wall!==before||info.notches.length+info.necks.length>samples){
   record.shape=global(wall);
   if(p.preview&&!p.contactLines)Object.assign(candidate,cadMesh(record.shape));
  }
  if(!p.brimEars||a[2]>p.bedZ+.001||H<p.earLayers*p.layerHeight+.3)continue;
  // A raised landing must never be bridged to the bed by an ear.
  const slab=box(a[axis]-1,b[axis]+1,a[other]-1,b[other]+1,p.bedZ-.01,p.bedZ+p.layerHeight);
  const foot=hold(wall.intersect(slab));
  for(const piece of foot.solids.map(hold)){
   if(volume(piece)<.001||bounds(piece)[0][2]>p.bedZ+.001)continue;
   const [lo,hi]=bounds(piece);
   for(const end of [lo[other],hi[other]])stations.push({id,wall:record.shape,at:turnPoint(point(mid,end,p.bedZ),angle)});
  }
 }
 if(stations.length){
  const radius=p.earDiameter/2,height=p.earLayers*p.layerHeight;
  const cx=stations.reduce((s,t)=>s+t.at[0],0)/stations.length,cy=stations.reduce((s,t)=>s+t.at[1],0)/stations.length;
  const far=t=>Math.hypot(t.at[0]-cx,t.at[1]-cy);
  for(const {at,id,wall}of stations.sort((a,b)=>far(b)-far(a))){
   if(ears.length===8)break;
   const [x,y]=at;
   if(info.ears.some(e=>Math.hypot(e.at[0]-x,e.at[1]-y)<p.earDiameter*1.5))continue;
   if(p.noSupport?.some(([l,b,r,t])=>Math.hypot(Math.max(0,l-x,x-r),Math.max(0,b-y,y-t))<=radius))continue;
   const pad=hold(R.makeCylinder(radius,height,at,[0,0,1]));
   const guard=hold(R.makeCylinder(radius+Math.max(.2,p.sideGap||0),height+.15,at,[0,0,1]));
   if(!clear(guard,obstacles.slice(0,reserved.length))||overlap(pad,wall)<.04)continue;
   if(skins.some(s=>touch(bounds(pad),bounds(s))&&overlap(pad,s)>.85*volume(pad)))continue;
   ears.push(pad);info.ears.push({id,at,diameter:p.earDiameter,height});
  }
 }
 return {ears,info};
}
