import {coverBevels} from './offset-hinge-cover-fit.js';
import {coverCut,coverCommon,coverFuse,closestSupports} from './offset-hinge-cover-tools.js';
import {supportlessCover} from './offset-hinge-supportless.js';
import * as R from 'replicad';
import {pocketRim,relievePocket} from './offset-hinge-pocket.js';
import {offsetSolid} from './enclose.js';
import {fuseSolids} from './solid-fuse.js';
import {coilMotionContact as solidContact} from './coil-collision.js';
import {snapLidTools} from './snap-lid.js';
import {coverSettings} from './snap-lid-fields.js';

const shells=shape=>Array.from(R.iterTopo(shape.wrapped,'shell'),s=>R.cast(s));
const tol=1e-5;
const fail='収納部をひと続きにできません。接触面を広げるか、本体の壁厚を小さくしてください。';

function singleCavity(shape,hold){
 const solids=shape.solids.map(hold),faces=shells(shape).map(hold);
 if(solids.length!==1||faces.length!==1||R.measureVolume(shape)<=tol)throw Error(fail);
 return faces[0];
}

// Only the two small bevels at the hinge can get closer to the cavity than
// the specified wall. Protect the ceiling there with a single symmetric ramp.
// No partition or flange runs around the split inside the storage space.
function protectCeiling(core,s,pos,hold){
 if(!pos.recess||pos.pocket)return core;
 const half=pos.length/2+s.gap+.05+s.bodyWall;
 const limit=pos.recess+Math.SQRT2*s.bodyWall;
 const wedge=hold(R.draw([-limit-.2,.2]).lineTo([0,-limit]).lineTo([limit+.2,.2])
  .close().sketchOnPlane('XY',-half).extrude(2*half));
 return hold(core.cut(wedge));
}

export function checkContainerFit(frame,boxes,s){
 if(s.bodyMode==='keep')return;
 if(frame.radii)throw Error('点や線で接する円柱には収納用の開口を作れません。平らな端面を合わせるか「元のまま」を選んでください。');
 const [a,b]=boxes;
 const bound=Math.min(...[1,2].map(i=>(Math.min(a[1][i],b[1][i])-Math.max(a[0][i],b[0][i]))/2));
 if(s.bodyWall+tol>=bound)throw Error('壁厚 '+s.bodyWall+' mm では開口が残りません。壁厚を '+Number(bound.toFixed(4))+' mm 未満にするか、「元のまま」を選んでください。');
 const depth=Math.min(a[1][0]-a[0][0],b[1][0]-b[0][0]);
 if(!s.cover&&s.bodyWall>depth+tol)throw Error('片側が壁厚より薄いため収納部が開きません。壁厚を '+Number(depth.toFixed(4))+' mm 以下にしてください。');
}

function coveredHingeBodies(local,pair,s,pos,axisX,side,hold,checkSolid){
 // Recover the two matching profiles BEFORE adding hinge or latch hardware.
 // Rotate X to Z for the shared snap-lid tools, then cut the finished parts.
 const upright=(part,dx)=>hold(part.clone().translate([dx,0,0]).rotate(-90,[0,0,0],[0,1,0]));
 const tool=part=>hold(part.clone().rotate(90,[0,0,0],[0,1,0]));
 const p=coverSettings(s);
 const rim=local.map(shape=>pocketRim(shape,pos.pocket,hold));
 // Only the selected layout determines which parts of the ridge remain.
 // Bed orientation affects the support check, never the collar or pads.
 const t=snapLidTools(upright(rim[0],0),upright(rim[1],-s.gap),p,hold,s.gap,{cut:coverCut,fuse:coverFuse});
 const [low,high]=t.info.bounds;
 // A flat print can put the hinge axis far below the mouth of a shallow
 // lid. At the point the tip crosses the mouth, compare the swept radii.
 // The straight neck should not need more flex than the retaining bead.
 if(Math.abs(axisX)>tol){
  const mouth=s.gap/2-axisX,tip=mouth+p.insertion;
  const front=pos.height-low[1]-p.lidWall-p.clearance,back=pos.height-high[1]+p.lidWall+p.clearance;
  if(Math.hypot(front,tip)>Math.hypot(front+p.ridge,mouth)+tol||
     Math.hypot(back,tip)<Math.hypot(back-p.ridge,mouth)-tol)
   throw Error('平置きの軸位置では開閉時に差し込み部が当たります。「横へ延長・横倒し」を選ぶか、差し込み高さを小さくしてください。');
 }
 const base=hold(coverCut(pair[0],tool(t.hollowTool)));
 const neck=tool(t.neckRidge);
 let body=hold(fuseSolids([base,neck]));
 const empty=hold(coverCut(pair[1],tool(t.lidCavity)));
 let lid=hold(coverCut(empty,tool(t.grooveOuter))),supports;
 function verify(fixed,moving){
  for(const shape of [fixed,moving]){
   checkSolid(shape);
   singleCavity(shape,hold);
  }
  supports=undefined;
  const {distance:gap,overlap}=solidContact(fixed,moving,query=>{
   if(s.coverAutoFit||s.autoRelief)supports=closestSupports(query,hold);
  });
  if(!(gap>tol)||overlap>tol)
   throw Error('被せ蓋と本体が干渉します。山と溝のすき間を増やしてください。');
  return gap;
 }
 const support=side&&s.coverSupportless?supportlessCover({body,lid,side,pos,gap:s.gap,p,t,hold,verify}):null;
 if(support){body=support.body;lid=support.lid;}
 const separation=support?.separation??verify(body,lid);
 const shapes=[body,lid];
 // Count the usable bore up through the collar. Exclude the narrow
 // annular fit clearance and groove even though they contain air.
 const {bodyHeight,lidHeight}=t.info;
 const boreArea=R.measureVolume(t.hollowTool)/(bodyHeight-p.floor+p.insertion+1);
 const lidArea=R.measureVolume(t.lidCavity)/(lidHeight-p.floor+.1);
 const capacity=boreArea*(bodyHeight-p.floor+p.insertion+s.gap)+lidArea*(lidHeight-p.floor-p.insertion);
 if(!Number.isFinite(capacity)||capacity<=tol)throw Error(fail);
 const point=[s.gap/2+p.insertion/2,low[1]+p.lidWall,-(low[0]+high[0])/2];
 // Limit every pass to the measured track inside the lid. The deepest
 // tool has the same offset as the original retaining groove. Never
 // touch the outer shell, floor, collar, shaft or the front catch.
 const relieve=(track,depth,keepTo)=>{
  const {min,max}=track,margin=.25;
  const x0=Math.max(s.gap/2-.06,min.x-margin),x1=Math.min(s.gap/2+p.insertion,max.x+margin);
  const y0=Math.max(keepTo,min.y-margin);
  if(x0>=x1-tol||y0>=max.y+margin-tol)return null;
  const window=hold(R.makeBox([x0,y0,min.z-margin],[x1,max.y+margin,max.z+margin]));
  const cutter=hold(coverCommon(tool(t.mouthTool(depth)),window));
  const result=hold(coverCut(lid,cutter));
  checkSolid(result);singleCavity(result,hold);
  const removed=R.measureVolume(lid)-R.measureVolume(result);
  if(!(removed>tol))throw Error('蓋の内側に削れる部分がありません。');
  return {shapes:[body,result],removed,depth,surface:'ふたの内側'};
 };
 const bevels=s.coverAutoFit?coverBevels({shapes,neck,mouth:s.gap/2,t,p,hold,tool,
  validate:shape=>{checkSolid(shape);singleCavity(shape,hold);}}):null;
 return {shapes,capacity,relieve,...bevels,supports,cover:{...p,entry:t.entry,ridgeFit:t.fit,neckWall:t.neckWall,retention:t.fit.retention,separation,point,
  ...(support?{supportless:support.report}:{})}};
}

// First reverse the print clearance. A single inward offset of the union
// gives both parts the same opening even when their outer profiles differ.
// Cutting each half with that same tool then restores the running clearance.
export function hollowHingeBodies(local,pair,s,pos,hold,checkSolid,axisX=0,side=null){
 if(s.bodyMode==='keep')return {shapes:pair,capacity:0};
 if(s.cover)return coveredHingeBodies(local,pair,s,pos,axisX,side,hold,checkSolid);
 const shift=i=>(i?1:-1)*s.gap/2;
 const stock=local.map((body,i)=>hold(body.clone().translate([-shift(i),0,0])));
 let core,volume;
 try{
  const joined=hold(fuseSolids(stock));
  const outer=singleCavity(joined,hold);
  const copy=hold(R.deserializeShape(joined.serialize()).asShape3D());
  core=protectCeiling(hold(offsetSolid(copy,-s.bodyWall,false)),s,pos,hold);
  core=relievePocket(core,pos.pocket,hold,s.bodyWall,s.gap/2);
  if(pos.extra)core=relievePocket(core,pos.extra,hold,s.bodyWall,s.gap/2);
  const inner=singleCavity(core,hold);
  const distance=R.measureDistanceBetween(outer,inner);
  volume=R.measureVolume(core);
  if(!Number.isFinite(distance)||distance<s.bodyWall-tol||!Number.isFinite(volume)||volume>=R.measureVolume(joined)-tol)throw Error(fail);
 }catch(error){
  if(error instanceof WebAssembly.RuntimeError)throw error;
  if(pos.pocket)throw Error('埋め込み部の壁厚を残して収納部を作れません。埋め込み量か壁厚を小さくしてください。');
  throw Error(fail);
 }
 let capacity=0;
 const shapes=pair.map((assembly,i)=>{
  const tool=hold(core.clone().translate([shift(i),0,0]));
  const result=hold(assembly.cut(tool));
  checkSolid(result);
  // A blind void has an extra shell. Never return two independent sealed
  // chambers. A lid exactly as thin as the requested wall can stay flat.
  if(shells(result).map(hold).length!==1)throw Error('収納部が閉じています。壁厚を小さくして、接触面に開口を確保してください。');
  const removed=R.measureVolume(assembly)-R.measureVolume(result);
  if(!Number.isFinite(removed)||removed < -tol)throw Error(fail);
  capacity+=removed;
  return result;
 });
 const tolerance=Math.max(tol,volume*1e-7);
 if(Math.abs(capacity-volume)>tolerance){
  if(!pos.pocket)throw Error(fail);
  // Intersecting cylindrical faces can give different numerical volumes
  // after the seam splits them. Check the actual missing solid instead
  // of accepting a larger volume tolerance for a potentially open wall.
  let missing=core;
  for(const [i,assembly] of pair.entries()){
   const aligned=hold(assembly.clone().translate([-shift(i),0,0]));
   missing=hold(missing.cut(aligned));
  }
  if(!(Math.abs(R.measureVolume(missing))<=tolerance))throw Error(fail);
  capacity=volume;
 }
 return {shapes,capacity};
}

// Restrict a rear relief to the swept contact patch on the original
// stock. A pocket must never eat into the newly added pin or sleeve.
// For a container the same slots (expanded by the wall) also trim the
// cavity tool, so making room cannot leave a hole into the contents.
export function trimHingeBacks(tracks,parents,local,pair,s,pos,hold,checkSolid){
 const pad=s.gap/2+.025,slots=[];
 let removed=0;
 const trimmed=pair.map((shape,i)=>{
  const {min,max}=tracks[i];
  if(max.y>tol||min.y<Math.min(pos.height,0)-s.wall-s.gap)return shape;
  const x1=i?Math.max(s.gap/2,min.x-pad):min.x-pad;
  const x2=i?max.x+pad:Math.min(-s.gap/2,max.x+pad);
  if(x1>=x2-tol)return shape;
  const z1=min.z-pad,z2=max.z+pad,depth=pad-min.y;
  const block=hold(R.makeBox([x1,-depth,z1],[x2,.01,z2]));
  const stock=hold(parents[i].intersect(block));
  if(R.measureVolume(stock)<tol)return shape;
  if(s.bodyMode==='keep'){
   // Without a generated cavity, require intact backing in the stock.
   const backing=hold(R.makeBox([x1,-depth-s.bodyWall,z1],[x2,-depth,z2]));
   const full=R.measureVolume(backing);
   if(R.measureVolume(hold(parents[i].intersect(backing)))<full-tol)return shape;
  }
  const cut=hold(shape.cut(stock));
  checkSolid(cut);
  removed+=R.measureVolume(shape)-R.measureVolume(cut);
  slots.push({x1,x2,z1,z2,depth});
  return cut;
 });
 if(!(removed>tol))return null;
 const next=hollowHingeBodies(local,trimmed,s,{...pos,extra:{cuts:slots}},hold,checkSolid);
 return {...next,removed,depth:Math.max(...slots.map(c=>c.depth)),surface:'背面'};
}
