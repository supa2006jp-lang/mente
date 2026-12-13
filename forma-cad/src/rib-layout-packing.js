import {movementAllowed,movementAnchors} from './rib-movement-limits.js';
import {individualLockRow} from './rib-optimization-locks.js';
import {groupWallSetting} from './rib-wall-editing.js';
import {plateKeepouts,areaOverlap,keepoutReservations} from './rib-layout-keepouts.js';
import {subtractFree} from './print-layout.js';
import {ribGroupKey,ribRotate} from './rib-layout-controls.js';
const EPS=1e-6;export const ribLayoutLess=(a,b)=>a.some((v,i)=>v<b[i]-EPS&&a.slice(0,i).every((x,j)=>Math.abs(x-b[j])<=EPS));
const size=i=>i.max.map((v,j)=>v-i.min[j]);
export function layoutUnits(items,p,limit){
 const chosen=new Set(p.supportTargets??items.filter(i=>size(i)[2]>=20&&size(i)[2]/Math.max(...size(i).slice(0,2))>=p.slenderRatio).map(i=>i.id));if(chosen.size>24)throw Error('補強対象を24部品以内にしてください。');
 const risk=i=>size(i)[2]/Math.max(size(i)[0],size(i)[1]),byId=new Map(items.map(i=>[i.id,i])),units=[],used=new Set(),assigned=p.groupAssignments,groups=new Map();
 for(const item of items.filter(i=>chosen.has(i.id))){const name=assigned[item.id];if(name&&name!=='solo'){if(!groups.has(name))groups.set(name,[]);groups.get(name).push(item);}}
 const reach=p.rib.gap+p.rib.wallThickness+p.rib.rootExtra+p.rib.footWidth+1;
 function group(members,facing,spacing=p.spacing,both){
  // Reserve room for end pads and opposite feet, including oblique bed edges.
  const radius=item=>{
   const settings={...p.rib,...p.partSettings[item.id]};
   if(!settings.firstLayerLink)return 0;
   const pads=settings.mouseEars?(settings.earDiameter??10)/2:0;
   const feet=!settings.oppositeFeet?0:settings.oppositeFootEdits?Math.max(0,...settings.oppositeFootEdits.map(v=>v.length)):settings.oppositeFootLength??10;
   return Math.max(pads,feet);
  };
  const maxRadius=Math.max(...members.map(radius));
  const u=rawGroup(members,facing,maxRadius&&members.length>1?Math.max(spacing,2*maxRadius+1):spacing,both);
  if(maxRadius)for(const {item,center} of u.local){
   const s=size(item);
   for(let i=0;i<2;i++){
    const half=s[u.facing%180?1-i:i]/2+radius(item);
    u.min[i]=Math.min(u.min[i],center[i]-half);
    u.max[i]=Math.max(u.max[i],center[i]+half);
   }
  }
  return u;
 }
 function rawGroup(members,facing=p.groupFacings?.[p.groupAssignments[members[0].id]]??(p.supportFacing==='auto'?0:p.supportFacing),spacing=p.spacing,both){const wall=groupWallSetting(p,members.map(i=>i.id));both??=wall.placement==='bothSides';members=[...members].sort((a,b)=>(p.partPlacement[a.id]?.order??items.indexOf(a))-(p.partPlacement[b.id]?.order??items.indexOf(b))||items.indexOf(a)-items.indexOf(b));if(members.length>(p.connectedLayout?24:6))throw Error('同じ壁の組は6部品までです。');const sizes=members.map(i=>{const s=size(i);return facing%180?[s[1],s[0],s[2]]:s;}),length=sizes.reduce((n,s)=>n+s[1],0)+spacing*(members.length-1),width=Math.max(...sizes.map(s=>s[0]));let y=-length/2;if(both&&members.length>1){const rows=[[],[]];members.forEach((item,i)=>{const d=p.partSettings[item.id]?.sourceDirection,hasLevels=Object.keys(p.partSettings[item.id]?.sideLevels||{}).length,side=p.partPlacement[item.id]?.side!=='auto'&&p.partPlacement[item.id]?.side!==undefined?p.partPlacement[item.id].side:hasLevels&&d===facing?0:hasLevels&&d===(facing+180)%360?1:i%2;rows[side].push({item,s:sizes[i],wallSide:side});});if(rows.some(r=>!r.length)){if(members.some(i=>[0,1].includes(p.partPlacement[i.id]?.side)))throw Error('両側配置では、壁の左右に少なくとも1部品ずつ指定してください。');return group(members,rows[0].length?facing:(facing+180)%360,spacing,false);}const lengths=rows.map(row=>row.reduce((n,v)=>n+v.s[1],0)+spacing*(row.length-1)),local=rows.flatMap((row,side)=>{let y=-lengths[side]/2;return row.map(v=>{const c={item:v.item,wallSide:side,center:[side?p.rib.wallThickness+p.rib.gap+v.s[0]/2:-p.rib.gap-v.s[0]/2,y+v.s[1]/2,v.s[2]/2]};y+=v.s[1]+spacing;return c;});}).sort((a,b)=>members.indexOf(a.item)-members.indexOf(b.item)),half=Math.max(...lengths)/2,foot=p.rib.footWidth+p.rib.rootExtra+1;return {supported:true,bothSides:true,sharedWallStyle:wall.style,facing,spacing,key:ribGroupKey(members.map(i=>i.id)),local,risk:Math.max(...members.map(risk)),min:[Math.min(...local.map(v=>v.center[0]-size(v.item)[facing%180?1:0]/2))-2.5,-half-2.5],max:[Math.max(...local.map(v=>v.center[0]+size(v.item)[facing%180?1:0]/2))+Math.max(2.5,foot-p.rib.gap),half+2.5]};}
  const local=members.map((item,i)=>{const s=sizes[i],row={item,center:[-s[0]/2,y+s[1]/2,s[2]/2]};y+=s[1]+spacing;return row;});return {supported:true,sharedWallStyle:wall.style,facing,spacing,key:ribGroupKey(members.map(i=>i.id)),local,risk:Math.max(...members.map(risk)),min:members.length===1?[-Math.max(width,width/2+7.2),-Math.max(length/2,7.2)]:[-width-2.5,-length/2-2.5],max:[reach,length/2+(members.length===1?reach:2.5)]};
 }
 const plain=item=>{const s=size(item);return {key:ribGroupKey([item.id]),facing:0,supported:false,risk:0,local:[{item,center:[0,0,s[2]/2]}],min:[-s[0]/2,-s[1]/2],max:[s[0]/2,s[1]/2]};};
 for(const lock of p.locks){const members=lock.targets.map(id=>byId.get(id)),supported=members.filter(i=>chosen.has(i.id));if(supported.length&&supported.length!==members.length||!supported.length&&members.length!==1)throw Error('補強対象が固定した組と変わりました。位置固定を解除してください。');
  for(const item of members){const name=assigned[item.id];if(name==='solo'&&members.length>1||name&&name!=='solo'&&ribGroupKey(groups.get(name).map(i=>i.id))!==ribGroupKey(lock.targets))throw Error('組分けが固定した組と異なります。位置固定を解除してください。');}
  const u=supported.length?group(members,lock.facing,lock.spacing):plain(members[0]);u.lock=lock;units.push(u);members.forEach(i=>used.add(i.id));
 }
 for(const members of groups.values()){if(members.every(i=>used.has(i.id)))continue;units.push(group(members));members.forEach(i=>used.add(i.id));}
 for(const item of items.filter(i=>chosen.has(i.id)&&assigned[i.id]==='solo'&&!used.has(i.id))){units.push(group([item]));used.add(item.id);}
 const pending=items.filter(i=>chosen.has(i.id)&&!used.has(i.id)).sort((a,b)=>risk(b)-risk(a)||size(b)[2]-size(a)[2]||a.id.localeCompare(b.id));
 while(pending.length){let n=Math.min(limit,pending.length),u;while(n){u=group(pending.slice(0,n));const fits=(p.allowRotation?[0,90,180,270]:[u.facing]).some(rotation=>{const b=unitBox(u,rotation,p.brimWidth);return b.max.every((v,i)=>v-b.min[i]<=p.bed[i]-2*p.margin+EPS);});if(fits)break;n--;}if(!n)throw Error((pending[0].name||pending[0].id)+' とリブ・ブリム用の範囲が印刷範囲に収まりません。');units.push(u);pending.splice(0,n);}
 for(const item of items.filter(i=>!chosen.has(i.id)&&!used.has(i.id)))units.push(plain(item));for(const u of units){const plates=[...new Set(u.local.flatMap(v=>p.optimizationLocks?.[v.item.id]?.position?[p.optimizationLocks[v.item.id].plate??0]:[]))];if(plates.length>1)throw Error('固定したプレートが異なる部品は同じ壁にまとめられません。');if(plates.length)u.pinPlate=plates[0];}return units;
}
function unitBox(u,rotation,brim){const ps=[[u.min[0],u.min[1],0],[u.max[0],u.min[1],0],[u.max[0],u.max[1],0],[u.min[0],u.max[1],0]].map(v=>ribRotate(v,rotation));return {min:[0,1].map(i=>Math.min(...ps.map(p=>p[i]))-brim),max:[0,1].map(i=>Math.max(...ps.map(p=>p[i]))+brim)};}
const overlaps=(a,b)=>a.x<b.x+b.pw-EPS&&b.x<a.x+a.pw-EPS&&a.y<b.y+b.ph-EPS&&b.y<a.y+a.ph-EPS;
export function packLayoutUnits(units,p,orderMode){
 if(units.some(u=>u.pinPlate!==undefined&&u.pinPlate!==(p.plateIndex??0)))return null;
 const sx=p.bed[0]-2*p.margin,sy=p.bed[1]-2*p.margin;if(Math.min(sx,sy)<=0)return null;let free=[{x:-sx/2,y:-sy/2,w:sx+p.spacing,h:sy+p.spacing}];const placed=[],forbidden=plateKeepouts(p,p.plateIndex||0);for(const a of forbidden.flatMap(keepoutReservations))free=subtractFree(free,{x:a.min[0]-p.spacing,y:a.min[1]-p.spacing,w:a.max[0]-a.min[0]+p.spacing,h:a.max[1]-a.min[1]+p.spacing});
 const row=(u,rotation,x,y)=>{const box=unitBox(u,rotation,p.brimWidth),w=box.max[0]-box.min[0],h=box.max[1]-box.min[1];return {u,rotation,box,x,y,w,h,pw:w+p.spacing,ph:h+p.spacing};};
 function reserve(r){free=subtractFree(free,{x:r.x,y:r.y,w:r.pw,h:r.ph});placed.push(r);}
 const pinned=new Map(units.map(u=>[u,individualLockRow(u,p,row)]));
 for(const u of units.filter(u=>u.lock||pinned.get(u))){let r=pinned.get(u);if(!r){r=row(u,u.lock.rotation,0,0);r.x=u.lock.center[0]-r.w/2;r.y=u.lock.center[1]-r.h/2;}if(!p.allowRotation&&((r.rotation-u.facing+360)%360)!==0)throw Error('回転しない設定と固定した向きが一致しません。');if(r.x< -sx/2-EPS||r.y< -sy/2-EPS||r.x+r.w>sx/2+EPS||r.y+r.h>sy/2+EPS||placed.some(other=>overlaps(r,other))||forbidden.some(a=>areaOverlap([r.x,r.y],[r.x+r.w,r.y+r.h],a)))throw Error('固定した位置が、リブ・ブリムの余白または別の固定位置と重なります。');if(!movementAllowed(u,p,r.rotation,r.x,r.y,r.box))throw Error('固定位置と許容移動距離を両立できません。');reserve(r);}
 const area=u=>(u.max[0]-u.min[0])*(u.max[1]-u.min[1]),order=units.filter(u=>!u.lock&&!pinned.get(u)).sort((a,b)=>Number(b.supported)-Number(a.supported)||(a.supported?(orderMode?area(b)-area(a):b.risk-a.risk):area(b)-area(a)));
 for(const u of order){let best=null;for(const f of free)for(const rotation of p.allowRotation?[0,90,180,270]:[u.facing]){const r=row(u,rotation,0,0),{w,h,pw,ph}=r;if(pw>f.w+EPS||ph>f.h+EPS)continue;const cx=Math.max(f.x,Math.min(-w/2,f.x+f.w-pw)),cy=Math.max(f.y,Math.min(-h/2,f.y+f.h-ph));
   const anchors=movementAnchors(u,p,rotation,r.box),xs=new Set([f.x,f.x+f.w-pw,cx,...anchors.map(v=>Math.max(f.x,Math.min(v[0],f.x+f.w-pw)))]),ys=new Set([f.y,f.y+f.h-ph,cy,...anchors.map(v=>Math.max(f.y,Math.min(v[1],f.y+f.h-ph)))]);for(const x of xs)for(const y of ys){if(!movementAllowed(u,p,rotation,x,y,r.box))continue;const distance=((x+w/2)/p.bed[0])**2+((y+h/2)/p.bed[1])**2,waste=f.w*f.h-pw*ph,turn=(rotation-u.facing+360)%360,score=u.supported?(p.removalCheck?[turn,distance,waste,y,x]:[distance,waste,turn,y,x]):[waste,-distance,turn,y,x];if(anchors.length)score.unshift(Math.min(...anchors.slice(0,1).map(v=>(v[0]-x)**2+(v[1]-y)**2)));if(!best||ribLayoutLess(score,best.score))best={...r,x,y,score};}}
  if(!best)return null;reserve(best);
 }
 const placements=[],groups=[];let weightedDistance=0;const reserved=[];
 for(const row of placed){const {u,rotation,box,x,y,w,h}=row,offset=[x-box.min[0],y-box.min[1]],members=[];for(const {item,center,wallSide}of u.local){const c=ribRotate(center,rotation),pivot=item.min.map((v,i)=>(v+item.max[i])/2),position=[c[0]+offset[0],c[1]+offset[1],c[2]];placements.push({id:item.id,pivot,position,rotation:(rotation-u.facing+360)%360,supported:u.supported,...(u.bothSides?{wallSide,sourceDirection:(u.facing+wallSide*180)%360}:{sourceDirection:u.facing})});members.push(item.id);}
  const physicalMin=[x+p.brimWidth,y+p.brimWidth],physicalMax=[x+w-p.brimWidth,y+h-p.brimWidth],center=[x+w/2,y+h/2];reserved.push({key:u.key,targets:members,supported:u.supported,min:[x,y],max:[x+w,y+h],physicalMin,physicalMax,center,rotation,facing:u.facing,spacing:u.spacing??p.spacing,locked:!!u.lock,bothSides:!!u.bothSides});
  if(u.supported){weightedDistance+=u.risk*Math.hypot(center[0]/p.bed[0],center[1]/p.bed[1]);groups.push({key:u.key,targets:members,bothSides:!!u.bothSides,sharedWallStyle:u.sharedWallStyle,wallSides:Object.fromEntries(u.local.map(v=>[v.item.id,v.wallSide||0])),direction:rotation,facing:u.facing,spacing:u.spacing??p.spacing,bounds:[[...physicalMin,0],[...physicalMax,Math.max(...u.local.map(({item})=>item.max[2]-item.min[2]))]]});}
 }
 for(const v of placements){const pin=p.optimizationLocks?.[v.id];if(pin?.side!==undefined&&(v.wallSide??0)!==pin.side)throw Error('固定した部品の左右を維持できません。');}
 const occupiedArea=placed.reduce((n,r)=>n+r.w*r.h,0),score=p.layoutPriority==='central'?[weightedDistance,groups.length,occupiedArea]:[groups.length,occupiedArea,weightedDistance];return {placements,groups,score,weightedDistance,occupiedArea,reserved};
}
