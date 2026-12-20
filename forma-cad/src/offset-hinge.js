import * as R from 'replicad';
import * as THREE from 'three';
import {planarContact} from './part-workshop.js';
import {cylinderHingeInfo} from './cylinder-hinge.js';
import {fuseSolids} from './solid-fuse.js';
import {coilMotionContact as solidContact} from './coil-collision.js';
import {hingePocket,relievePocket} from './offset-hinge-pocket.js';
import {polygonMount} from './offset-hinge-polygon.js';
import {hingeLimits,inspectHinge,optimiseHinge} from './offset-hinge-sweep.js';
import {gapAfterCuts} from './offset-hinge-cover-tools.js';
import {hingeDimensions} from './offset-hinge-section.js';
import {flatFoundation,offsetFoot,flatKnuckle} from './offset-hinge-foot.js';
import {sideFoundation,sidePair,sideMinimumLength} from './offset-hinge-side.js';
import {addHingeLatch,addLidGuide} from './offset-hinge-latch.js';
import {checkContainerFit,hollowHingeBodies,trimHingeBacks} from './offset-hinge-hollow.js';

const vec=a=>new THREE.Vector3(...a);
const tuple=v=>{try{return v.toTuple();}finally{v.delete();}};
const origin=[0,0,0],up=vec([0,0,1]),eps=1e-4;
function bounds(shape){
 const box=new R.BoundingBox();
 try{R.getOC().BRepBndLib.AddOptimal(shape.wrapped,box.wrapped,false,false);return box.bounds;}
 finally{box.delete();}
}
function interferes(pair,minGap){
 const {distance,overlap}=solidContact(...pair);
 return distance<minGap-.002||overlap>1e-6;
}

function volumeInside(a,b){
 const part=a.intersect(b);
 try{return Math.abs(R.measureVolume(part));}finally{part.delete();}
}
function checkSolid(shape){
 const solids=shape.solids,check=new (R.getOC().BRepCheck_Analyzer)(shape.wrapped,true,false);
 try{if(solids.length!==1||!check.IsValid())throw Error('ヒンジの根元が一体化しません。位置・長さを変更してください');}
 finally{solids.forEach(s=>s.delete());check.delete();}
}
// rotate() consumes its input in replicad. Only pass temporary shapes.
function orient(shape,q){
 const direction=vec([q.x,q.y,q.z]);
 if(direction.length()<1e-10)return shape;
 const angle=2*Math.atan2(direction.length(),q.w)*180/Math.PI;
 return shape.rotate(angle,origin,direction.normalize().toArray());
}
function cylinder(s){
 try{return cylinderHingeInfo(s);}catch{return null;}
}
// At a vertex of a polygon the default outward direction has no flat
// to land on. Snap to an actual adjacent face, keeping explicit angles.
function defaultSide(body,n,d){
 const faces=body.faces,across=n.clone().cross(d);
 let best=d,score=.5;
 try{
  for(const f of faces){
   if(f.geomType!=='PLANE')continue;
   const normal=vec(tuple(f.normalAt()));
   if(Math.abs(n.dot(normal))>1e-7)continue;
   const match=normal.dot(d)+1e-7*normal.dot(across);
   if(match>score){best=normal;score=match;}
  }
  return best.projectOnPlane(n).normalize();
 }finally{faces.forEach(f=>f.delete());}
}
// In addition to shared planar faces, accept true side tangency. For a plane
// against a cylinder, check the actual face rather than its infinite extension.
function tangency(a,b){
 const ca=cylinder(a),cb=cylinder(b);
 if(!ca&&!cb)return null;
 const c=ca||cb,d=vec(c.axis),center=vec(c.origin);
 if(ca&&cb){
  if(Math.abs(d.dot(vec(cb.axis)))<1-1e-8)return null;
  const delta=vec(cb.origin).sub(center),along=delta.dot(d);
  delta.addScaledVector(d,-along);
  if(Math.abs(delta.length()-ca.radius-cb.radius)>eps||Math.min(c.height,along+cb.height)-Math.max(0,along)<eps)return null;
  const n=delta.normalize();
  return {n,d,offset:center.dot(n)+c.radius,radii:[ca.radius,cb.radius],point:center};
 }
 const faces=(ca?b:a).faces;
 try{
  for(const f of faces){
   if(f.geomType!=='PLANE')continue;
   const normal=vec(tuple(f.normalAt())).normalize(),pos=vec(tuple(f.center));
   if(Math.abs(d.dot(normal))>1e-7||Math.abs(center.clone().sub(pos).dot(normal)-c.radius)>eps)continue;
   if(R.measureDistanceBetween(f,ca?a:b)>eps)continue;
   const n=ca?normal.negate():normal;
   return {n,d,offset:pos.dot(n),radii:[ca?.radius,cb?.radius],point:center};
  }
 }finally{faces.forEach(f=>f.delete());}
 return null;
}
export function supportsHingeContact(a,b){
 return !!(planarContact(a,b)||tangency(a,b));
}
function interfaceFrame(a,b,s){
 const plane=planarContact(a,b);
 let n,d,offset,tangent,mount;
 if(plane){
  n=vec(plane.normal);offset=plane.offset;
  d=(Math.abs(n.z)>.9999?vec([0,1,0]):up.clone()).projectOnPlane(n).normalize();
  if(s.polygonMount!=='auto'){
   mount=polygonMount([a,b],plane,n,d,s);
   d=mount.d;
  }else if(!s.legacyHinge&&s.mount==='flat'&&s.azimuth===0&&plane.outline.length>=5&&plane.outline.length<=12)d=defaultSide(a,n,d);
 }else{
  if(s.polygonMount!=='auto')throw Error('円柱の側面には多角形の取付位置を「自動」にしてください。');
  tangent=tangency(a,b);
  if(!tangent)throw Error('接触面がありません。平面同士を合わせるか、円柱の側面を平面または平行な円柱に接してください');
  if(Math.abs(Math.sin(s.azimuth*Math.PI/180))>1e-7)throw Error('円柱の側面に付けるときは取付方向を 0° または 180° にしてください');
  ({n,d,offset}=tangent);
 }
 if(!mount)d.applyAxisAngle(n,s.azimuth*Math.PI/180);
 const k=n.clone().cross(d).normalize();
 const q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(n,d,k));
 let lo,hi,center,plan;
 if(mount){
  plan=mount.points.map(p=>[p.dot(d),p.dot(k)]);
  const projection=plan.map(p=>p[1]);
  lo=Math.min(...projection);hi=Math.max(...projection);center=mount.anchor.dot(k);
 }else if(plane){
  const u=vec(plane.u).dot(k),v=vec(plane.v).dot(k);
  const projection=plane.outline.map(([x,y])=>x*u+y*v);
  const du=vec(plane.u).dot(d),dv=vec(plane.v).dot(d);
  plan=plane.outline.map(([x,y],i)=>[x*du+y*dv,projection[i]]);
  lo=Math.min(...projection);hi=Math.max(...projection);center=(lo+hi)/2;
 }else center=tangent.point.dot(k);
 return {n,d,k,q,offset,lo,hi,center:center+s.position,radii:tangent?.radii,plan,polygon:mount?.info};
}

// Partition only the hardware. The opening, lid, guide and latch still
// belong to a single pair of bodies, with one common rotation axis.
function stationLayout(available,s){
 const n=s.hingeCount,space=2;
 if(n===1)return {pitch:0,centres:[0]};
 const minimum=s.mount==='side'?sideMinimumLength(s):s.minLength;
 const limit=(available-(n-1)*space)/n;
 if(limit<minimum-eps)throw Error(n+' 個には取付幅が '+(n*minimum+(n-1)*space+.4).toFixed(1)+' mm 以上必要です。個数を減らすか、サイズを「従来」にしてください。');
 const length=s.length||Math.min(Math.max(minimum,18),Math.floor((limit+eps)*10)/10);
 if(length<minimum-eps||length>limit+eps)throw Error('1個の長さは '+minimum+'～'+(Math.floor((limit+eps)*10)/10)+' mm で指定してください。');
 const max=(available-length)/(n-1),min=length+space;
 const pitch=s.hingePitch||Math.max(min,Math.min(max,Math.floor(available/n*10)/10));
 if(pitch<min-eps||pitch>max+eps)throw Error('ヒンジの中心間隔は '+min.toFixed(1)+'～'+(Math.floor((max+eps)*10)/10)+' mm です。0 で自動配置します。');
 return {length,pitch,centres:Array.from({length:n},(_,i)=>(i-(n-1)/2)*pitch)};
}

function placement(frame,boxes,s){
 const {offset,center,radii}=frame;
 if(boxes[0][1][0]>offset+eps||boxes[1][0][0]<offset-eps)throw Error('ボディが接触面の反対側まで入り込んでいます。重なりをなくしてください');
 const lo=Math.max(frame.lo??-Infinity,...boxes.map(b=>b[0][2]));
 const hi=Math.min(frame.hi??Infinity,...boxes.map(b=>b[1][2]));
 const available=2*Math.min(center-lo,hi-center)-.4;
 // Keep each foot inside the tangent circle, across the full width of the
 // hinge. Limiting the default span also limits the height of the ramp.
 let auto=Math.min(18,available);
 for(const r of radii||[])if(r)auto=Math.min(auto,2*(Math.sqrt(Math.max(0,r*r-Math.max(0,r-1.3)**2))-Math.abs(s.position)));
 const {length:multiple,pitch,centres}=stationLayout(available,s);
 const minimum=s.extensionMode==='center'?sideMinimumLength(s):s.minLength;
 const length=multiple||s.length||Math.floor(Math.max(auto,minimum)*10+eps)/10;
 const span=length+(s.hingeCount-1)*pitch;
 if(length<minimum-eps||length>available+eps)throw Error('この位置のヒンジ長さは '+minimum+' mm 以上が必要です。配置可能な長さは '+Math.max(0,available).toFixed(1)+' mm です。位置や寸法を調整してください');
 const top=Math.max(...boxes.map(b=>b[1][1]));
 let inset=(Math.SQRT2-1)*s.gap;
 for(const r of radii||[])if(r){
  const last=Math.abs(s.position)+span/2;
  if(last>=r)throw Error('円柱からはみ出します。長さを短くしてください');
  inset=Math.max(inset,r-Math.sqrt(r*r-last*last)+.1);
 }
 const front=inset+s.gap/2,height=s.ramp+front+s.offset;
 const middle=Math.max(s.middleMin,Math.min(length-2*(s.endMin+s.endGap),length*.48));
 return {top,length,span,pitch,centres,middle,front,height,recess:0};
}

// Only trim the seam when both upper corners are solid over the entire
// landing. Leave at least one specified wall under each bevel and keep the
// rotating circumscribed circle a full running gap above the uncut surface.
function lowerAxis(pair,s,pos,hold){
 const boxes=pair.map(bounds);
 const limit=pos.height-s.offset-s.radius-s.gap-.02;
 const depth=Math.floor(100*Math.min(limit,...boxes.map(b=>-b[0][1]-s.wall)))/100;
 if(depth<.2)return pair;
 const half=pos.span/2+s.gap+.05,edge=s.gap/2;
 const width=Math.max(depth+s.wall,s.flat),h=depth+s.wall;
 for(const [i,shape] of pair.entries()){
  const left=i?edge:-edge-width;
  const stock=hold(R.makeBox([left,-h,-half],[left+width,0,half]));
  if(volumeInside(shape,stock)<2*half*width*h*(1-1e-7))return pair;
 }
 const trimmed=pair.map((body,i)=>{
  const sign=i?1:-1;
  const cutter=hold(R.draw([sign*(edge-.2),-depth-.2])
   .lineTo([sign*(edge+depth+.2),.2]).lineTo([sign*(edge-.2),.2])
   .close().sketchOnPlane('XY',-half).extrude(2*half));
  return hold(body.cut(cutter));
 });
 pos.height-=depth;pos.recess=depth;
 return trimmed;
}

// Probe a thin rectangle inside the original solid. Every point of the foot
// must be supported by material, including both ends on curved surfaces.
function landing(body,x1,x2,z1,z2,box,recess){
 const roof=box[1][1],span=roof-box[0][1],thick=Math.min(.08,span/8);
 if(span<.4)return null;
 const expected=(x2-x1)*(z2-z1)*thick;
 for(let depth=recess+Math.min(.35,span*.45);depth<span-thick;depth*=1.65){
  const y=roof-depth;
  const probe=R.makeBox([x1,y,z1],[x2,y+thick,z2]);
  try{if(volumeInside(body,probe)>=expected*(1-1e-6))return y;}
  finally{probe.delete();}
 }
 return null;
}
function knuckle(body,box,sign,start,end,s,pos){
 const {front,height}=pos;
 const reach=(sign<0?-box[0][0]:box[1][0])-.02;
 const back=Math.min(reach,front+Math.max(s.flat,2*s.wall));
 if(back-front<Math.max(1.05,s.wall))throw Error('ヒンジの根元を支える幅が足りません。肉厚や長さを調整してください');
 const x1=sign<0?-back:front,x2=sign<0?-front:back;
 const foot=landing(body,x1,x2,start,end,box,pos.recess);
 if(foot==null)throw Error('根元の下に空間ができます。平らな場所へ移動するか、ヒンジを短くしてください');
 // The free side rises at 45° or steeper. The other side runs back into
 // its own body, so each complete section is supported from below.
 const point=([x,y])=>[-sign*x,height+y];
 const last=s.points.at(-1);
 if(s.halfWidth-back>height+(pos.pocket?pos.recess:0)+last[1]+eps)throw Error('オフセットを増やして根元の傾斜を確保してください');
 let path=R.draw([sign*back,foot]).lineTo([sign*front,foot]).lineTo([sign*front,-pos.recess]).lineTo(point(s.points[0]));
 if(s.arc)path=path.threePointsArcTo(point(last),point([0,s.flat]));
 else for(const v of s.points.slice(1))path=path.lineTo(point(v));
 return path.lineTo([sign*back,pos.pocket?-pos.recess:0]).close().sketchOnPlane('XY',start).extrude(end-start);
}
function cone(z,dir,r,tip,height,axisX){
 const stop=z+dir*(r-tip);
 return R.draw([0,z]).lineTo([r,z]).lineTo([tip,stop]).lineTo([0,stop]).close()
  .sketchOnPlane('XZ').revolve([0,0,1]).translate([axisX,height,0]);
}
function buildPair(a,b,s,pos,hold,flat){
 const {middle,length,height}=pos,axisX=flat?.axisX??0;
 const outer=[a],inner=[b];
 const seat=shape=>hold(flat&&pos.pocket?shape.translate([0,-pos.pocket.travel,0]):shape);
 if(flat){
  outer.push(seat(offsetFoot(flat,0,s.roundEdges)));
  inner.push(seat(offsetFoot(flat,1,s.roundEdges)));
 }
 const boxes=[a,b].map(bounds);
 const leaf=(i,from,to)=>seat(flat?flatKnuckle(s,flat,i,from,to):knuckle(i?b:a,boxes[i],i?1:-1,from,to,s,pos));
 for(const z of pos.centres){
  let middlePart=leaf(1,z-middle/2,z+middle/2);
  for(const sign of [-1,1]){
   const at=z+sign*(middle/2+s.axial),end=z+sign*length/2;
   outer.push(leaf(0,Math.min(at,end),Math.max(at,end)));
   // Start inside each parent to avoid coincident circular cap faces.
   outer.push(hold(cone(at+sign*.1,-sign,s.pin+.1,s.tip,height,axisX)));
   const tool=hold(cone(z+sign*(middle/2+.1),-sign,s.mouth+.1,s.tip,height,axisX));
   middlePart=hold(middlePart.cut(tool));
  }
  inner.push(middlePart);
 }
 const pair=[hold(fuseSolids(outer)),hold(fuseSolids(inner))];
 pair.forEach(checkSolid);
 if(interferes(pair,Math.min(s.gap,s.axial)))throw Error('ヒンジと本体のすき間を確保できません。位置を変更してください');
 return pair;
}

export function makeOffsetHinge(bodies,p,onProgress){
 const a=bodies.get(p.target),b=bodies.get(p.other);
 if(!a||!b||a===b||p.target===p.other)throw Error('接している別々のボディを2つ選択してください');
 const s=hingeDimensions(p);
 if(s.autoEmbed)return optimiseHinge(embedPercent=>buildHinge(a,b,{...s,embedPercent}),onProgress);
 return buildHinge(a,b,s,onProgress);
}
function buildHinge(a,b,s,onProgress){
 onProgress?.({stage:'接触面と根元を支える範囲を確認しています'});
 const frame=interfaceFrame(a,b,s),{q,n,d,k,offset,center}=frame;
 const temp=[],hold=o=>(temp.push(o),o),items=[];
 try{
  const aligned=[a,b].map(shape=>orient(shape.clone(),q.clone().invert()));
  const boxes=aligned.map(bounds);
  let pos,local;
  try{
   checkContainerFit(frame,boxes,s);
   pos=placement(frame,boxes,s);
   local=aligned.map((shape,i)=>hold(shape.clone().translate([-offset+(i?1:-1)*s.gap/2,-pos.top,-center])));
  }finally{aligned.forEach(shape=>shape.delete());}
  onProgress?.({stage:'ヒンジ軸に沿って外周と接地する端を調べています'});
  const legacy=s.legacyHinge===true,localBoxes=local.map(bounds);
  const side=!legacy&&s.mount==='side'?sideFoundation(frame,localBoxes,pos,s):null;
  // The shortest distance across a 45° retaining seat is measured
  // normal to the cone, not along the shaft or across the journal.
  const minGap=s.legacyHingeFit?s.gap:Math.min(s.gap,side?s.axial/Math.SQRT2:s.axial);
  const flat=!legacy&&!side&&!frame.radii?flatFoundation(local,localBoxes,s,{...pos,length:pos.span},cylinder,
   (i,x1,x2,z1,z2)=>landing(local[i],x1,x2,z1,z2,localBoxes[i],0)):null;
  if(flat)pos.height=flat.height;
  if(side)pos.height=side.height;
  // Never notch the roof of a new container. Even a small inward bevel
  // guard would start printing in air inside the common storage space.
  const room=s.bodyMode==='keep'||legacy&&Math.min(...boxes.map(b=>b[1][1]-b[0][1]))>(1+Math.SQRT2)*s.bodyWall+pos.height-s.radius-s.gap;
  let parents=s.hingeCount===1&&!side&&!flat&&s.recess&&!frame.radii&&room?lowerAxis(local,s,pos,hold):local;
  if(s.embedPercent>0){
   onProgress?.({stage:'ヒンジの回転範囲に合わせて本体とふたに逃げを作っています'});
   const pocket=hingePocket(s,pos,side,flat,localBoxes);
   pos.pocket=pocket;
   pos.height=pocket.height;
   if(side){side.travel=pocket.travel;side.swing=pocket.swing;}
   else if(!flat)pos.recess=pocket.depth;
   for(const shape of local){
    const tube=cylinder(shape);
    if(s.autoEmbed&&tube?.innerRadius&&Math.abs(tube.axis[0])>.99999&&pocket.depth>0&&
     tube.radius-tube.innerRadius-pocket.depth<s.bodyWall-eps)
     throw Error('埋め込み後の円筒の肉厚が '+s.bodyWall+' mm を下回ります。');
    if(tube?.innerRadius&&Math.abs(tube.axis[0])>.99999&&tube.radius-tube.innerRadius<=pocket.depth+.05)
     throw Error('埋め込みで円筒の内側まで貫通します。埋め込み量を小さくしてください。');
   }
   parents=local.map(shape=>relievePocket(shape,pocket,hold));
  }
  onProgress?.({stage:'軸と軸受けを各ボディに一体化しています'});
  let pair=side?sidePair(local,s,side,hold,cylinder,parents):buildPair(...parents,s,pos,hold,flat);
  let latch=null;
  if(s.latch){
   onProgress?.({stage:'反対側の外壁にロック爪と受けを作っています'});
   const result=addHingeLatch(pair,frame,localBoxes,pos,s,side?.reverse,flat?.axisX??0,hold);
   pair=result.shapes;latch=result.info;
  }
  if(side||latch){
   pair.forEach(checkSolid);
   if(interferes(pair,minGap))throw Error(latch?'ロックのすき間を確保できません。取付方向を変更してください。':'横に延ばした取付部のすき間が不足しています。取付方向を変更してください。');
  }
  let guide=null;
  const closedGap=s.lidGuide?Math.min(minGap,s.guideClearance):minGap;
  if(s.lidGuide){
   onProgress?.({stage:'ふたの位置決め突起とガイドを作っています'});
   const result=addLidGuide(pair,frame,localBoxes,pos,s,side?.reverse,flat?.axisX??0,latch,hold);
   pair=result.shapes;guide=result.info;
   pair.forEach(checkSolid);
   if(interferes(pair,closedGap))
    throw Error('ふたの位置決めと周囲のすき間が不足します。爪の掛かりや取付方向を変更してください。');
  }
  if(s.bodyMode!=='keep')onProgress?.({stage:'2部品を合わせた外形から、壁厚 '+s.bodyWall+' mm の収納部を作っています'});
  const result=hollowHingeBodies(local,pair,s,pos,hold,checkSolid,flat?.axisX,side);
  const swing=s.autoEmbed||s.autoRelief||s.coverAutoFit||s.checkSwing?
   inspectHinge(result,hingeLimits(s,pos,side,localBoxes,flat?.axisX??0,latch,result.cover),s,onProgress,
    tracks=>trimHingeBacks(tracks,parents,local,pair,s,pos,hold,checkSolid)):null;
  const {shapes,capacity,cover}=result;
  if(cover&&swing?.relief)cover.separation=gapAfterCuts(shapes,cover.separation,result.supports);
  const base=n.clone().multiplyScalar(offset+s.gap/2).addScaledVector(d,pos.top).addScaledVector(k,center);
  const pose=q.clone(),sense=side?.reverse?-1:1,build=side?k.clone().multiplyScalar(sense):flat?n:d,axisX=flat?.axisX??0;
  // An explicit opening belongs to the solids and survives replay.
  // An omitted angle follows the selected print orientation as before.
  const autoAngle=flat&&s.printPose?180:0,printAngle=s.openAngle??autoAngle;
  if(s.printPose){
   if(side){
    // Put the joint on the near side in the default view. Rotate the
    // entire assembly around its centre, never just one of the leaves.
    const mid=vec([(localBoxes[0][0][0]+localBoxes[1][1][0])/2,Math.min(...localBoxes.map(b=>b[0][1]))/2,0]);
    base.add(mid.clone().applyQuaternion(q));
    pose.setFromRotationMatrix(new THREE.Matrix4().makeBasis(vec([-sense,0,0]),vec([0,-1,0]),vec([0,0,sense])));
    base.sub(mid.applyQuaternion(pose));
   }else pose.premultiply(new THREE.Quaternion().setFromUnitVectors(build,up));
   if(!side&&!flat&&!legacy&&Math.abs(localBoxes[0][0][1]-localBoxes[1][0][1])>eps)throw Error('両方の部品が印刷面に接しません。取付方向や長さを調整してください。');
   base.z=side?-side.bed:flat?-flat.feet[0].base:-Math.min(...localBoxes.map(box=>box[0][1]));
  }
  for(const [index,part] of shapes.entries()){
   const placed=index&&printAngle?part.clone().rotate(printAngle,[axisX,pos.height,0],[0,0,1]):part.clone();
   const shape=orient(placed,pose).translate(base.toArray());
   items.push({id:index?s.other:s.target,shape});
  }
  const lift=vec(side?[0,0,sense]:flat?[1,0,0]:[0,1,0]).applyQuaternion(pose),axis=up.clone().applyQuaternion(pose);
  const pivot=vec([axisX,pos.height,0]).applyQuaternion(pose).add(base);
  if(side)pivot.addScaledVector(axis,sense*(side.start+side.end)/2);
  if(latch){
   const turn=new THREE.Quaternion().setFromAxisAngle(up,latch.hookIndex===1?printAngle*Math.PI/180:0);
   const c=vec([axisX,pos.height,0]);
   const world=p=>vec(p).sub(c).applyQuaternion(turn).add(c).applyQuaternion(pose).add(base).toArray();
   latch.point=world(latch.point);
   latch.points=latch.points.map(world);
   latch.outward=vec([0,-1,0]).applyQuaternion(turn).applyQuaternion(pose).toArray();
  }
  if(guide){
   const point=vec(guide.point),c=vec([axisX,pos.height,0]);
   guide.section=point.clone().addScaledVector(vec([0,1,0]),.32).applyQuaternion(pose).add(base).toArray();
   guide.normal=vec([0,-1,0]).applyQuaternion(pose).toArray();
   if(guide.index)point.sub(c).applyAxisAngle(up,printAngle*Math.PI/180).add(c);
   guide.point=point.applyQuaternion(pose).add(base).toArray();
  }
  if(swing)swing.frame=new THREE.Matrix4().makeRotationFromQuaternion(pose).setPosition(base).toArray();
  const parts=items.map(item=>item.shape);
  if(cover)cover.point=vec(cover.point).applyQuaternion(pose).add(base).toArray();
  const onBed=s.printPose&&parts.every(shape=>Math.abs(bounds(shape)[0][2])<=eps);
  const poseGap=printAngle>0&&printAngle<180?R.measureDistanceBetween(...parts):printAngle===0?(cover?.separation??closedGap):minGap;
  if(cover&&poseGap<eps)throw Error('この角度では被せ蓋の山と縁が干渉します。0°に戻すか、もう少し開いてください。');
  if(poseGap<eps)throw Error(latch?'この角度ではロック爪とふたが干渉します。0°に戻すか、もう少し開いてください。':'この角度では部品が接触します。ふたの角度を変更してください。');
  if(flat||side){
   if(s.printPose&&!onBed&&printAngle===autoAngle&&!side?.centered)throw Error('印刷面に接していない部品があります。取付位置を変更してください。');
   const opened=printAngle===180?parts[1]:hold(parts[1].clone().rotate(180-printAngle,pivot.toArray(),axis.toArray()));
   if(R.measureDistanceBetween(parts[0],opened)<minGap-.002)throw Error('開いたときの根元のすき間が不足します。ヒンジの肉厚を調整してください。');
  }
  // Choose a real sleeve section close to the wall centre. A cut at
  // the bed end may miss the wall completely on a polygon or a cylinder.
  let sectionZ=pos.centres[0];
  if(side){
   const f=side.stations[pos.pocket?Math.floor((side.stations.length-1)/2):0];
   const inner=f.bottom+f.catchWidth+.5;
   const upper=side.symmetric?Math.min(-1,f.start*.60):f.stop-1;
   sectionZ=sense*(f.shift+(pos.pocket?Math.max(inner,Math.min(-f.shift,upper)):inner));
  }
  const info={axis:axis.toArray(),pivot:pivot.toArray(),buildDirection:lift.toArray(),aligned:lift.z>.99999&&(!s.printPose||onBed),
   autoAngle,onBed,poseGap,minGap:closedGap,roundEdges:s.roundEdges,...(guide?{guide}:{}),axialClearance:s.legacyHingeFit?null:s.axial,
   foundation:side?'side':flat?'outline':legacy?'legacy':'upright',printAngle,axisShift:axisX,
   footWidth:side?.footWidth??flat?.width??0,footHeights:flat?.feet.map(f=>f.top)??[],rampAngle:45,
   ...(swing?{swing,autoRelief:s.autoRelief,...(s.coverAutoFit?{coverAutoFit:true}:{})}:{}),
   ...(side&&s.rootFillet?{rootFillets:side.rootFillets}:{}),
   ...(side?.centered?{supportHeight:side.start-side.bed}:{}),
   extension:side?.extension??0,extensionMode:side?s.extensionMode:null,bedEnd:side?(side.reverse?'positive':'negative'):null,
   retention:side?s.retention:null,overlap:side?s.overlap:null,reinforced:!!(s.reinforce&&(side||flat)),latch,
   totalLength:side?.length??pos.span,
   hingeCount:s.hingeCount,hingePitch:pos.pitch,hingeCentres:pos.centres,
   ...(frame.polygon?{polygonMount:frame.polygon}:{}),
   ...(pos.pocket?{embedding:{percent:pos.pocket.percent,travel:pos.pocket.travel,depth:pos.pocket.depth,
    originalProjection:pos.pocket.originalProjection,...(pos.pocket.swing>0?{swing:pos.pocket.swing}:{})}}:{}),
   ...(s.hingeCount>1||pos.pocket?{sectionPoint:vec([axisX,pos.height,sectionZ]).applyQuaternion(pose).add(base).toArray()}:{}),
   ...(side?.detent?{detent:{step:s.detentStep,strength:s.detentStrength,depth:s.detentDepth,
    angles:Array.from({length:180/s.detentStep+1},(_,i)=>i*s.detentStep),radius:side.detent.radius,
    centre:vec([0,pos.height,(side.start+side.detent.band/2)*sense]).applyQuaternion(pose).add(base).toArray()}}:{}),
   sideReturns:flat?.feet.map(f=>!!f.footprint)??[],
   bodyMode:s.bodyMode,bodyWall:s.bodyMode==='keep'?null:s.bodyWall,capacity,...(cover?{cover}:{}),
   length:pos.length,pinDiameter:s.pinDiameter,outerDiameter:2*(side?.radius??s.halfWidth),thickness:2*(side?.flat??s.halfHeight),clearance:s.gap,
   projection:pos.height+(side?.flat??(flat?s.halfWidth:s.halfHeight)),axisOffset:pos.height,recess:pos.recess,contact:frame.radii?'tangent':'plane'};
  return {items,info};
 }catch(error){items.forEach(item=>item.shape.delete());throw error;}
 finally{temp.reverse().forEach(o=>o.delete());}
}
