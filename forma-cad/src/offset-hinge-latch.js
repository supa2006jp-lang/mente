import * as R from 'replicad';
import {fuseSolids} from './solid-fuse.js';

// Interpolate the true face at a latch or alignment pad. Both fixtures
// attach outside the original container before its cavity is cut.
function frontProfile(frame,pos,front,sign,mid){
 const outline=frame.plan.map(([y,z])=>[y-pos.top-front,sign*(z-mid)]);
 // Use the common face rather than anchoring on the bounding box of a
 // circular or polygonal case. Keep the lock centred if the pin moves.
 function wall(z){
  let min=Infinity,max=-Infinity;
  for(let i=0;i<outline.length;i++){
   const [a,b]=outline[i],[c,d]=outline[(i+1)%outline.length];
   if(z<Math.min(b,d)-1e-6||z>Math.max(b,d)+1e-6)continue;
   const y=Math.abs(d-b)<1e-8?Math.min(a,c):a+(c-a)*(z-b)/(d-b);
   min=Math.min(min,y);max=Math.max(max,y);
  }
  if(!Number.isFinite(min)||max-min<.25)throw Error('ロックを支える外壁がありません。取付方向を変更してください。');
  return min;
 }
 function wallDepth(z1,z2,mirror=false){
  const at=z=>mirror?Math.max(wall(z),wall(-z)):wall(z);
  let inset=Math.max(at(z1),at(z2));
  for(const [,z] of outline){
   const q=mirror?Math.abs(z):z;
   if(q>z1&&q<z2)inset=Math.max(inset,at(q));
  }
  return inset+.55;
 }
 return {wall,wallDepth};
}

// A lead-in tongue on the keeper enters two short rails on the opposite
// wall. The rails only constrain travel along the hinge, without a blind
// socket that could bind as the lid swings. They fit under the free spring.
export function addLidGuide(pair,frame,boxes,pos,s,reverse,axisX,latch,hold){
 const front=Math.min(...boxes.map(b=>b[0][1])),mid=(frame.hi+frame.lo)/2;
 const sign=reverse?-1:1,flip=axisX>1e-5,edge=s.gap/2;
 const {wallDepth}=frontProfile(frame,pos,front,sign,mid);
 const clearance=s.guideClearance,half=1.2,inner=half+clearance,outer=inner+1.28;
 const centre=latch?.mode==='single' ? .72 : 0;
 const reach=boxes.map((box,i)=>(i?box[1][0]:-box[0][0])-edge);
 if(frame.hi-frame.lo<2*(centre+outer+.8)||Math.min(...reach)<2.2)
  throw Error('位置決めの取付面が足りません。幅を広げるか、位置決めをオフにしてください。');
 const onBead=latch?.mode==='symmetric';
 const height=latch?Math.min(2.1,latch.reach-latch.armThickness-s.gap-.16):2.1;
 // Bound inward travel until the free end clears the seam on a shifted
 // flat-print axis. Shorten the tongue rather than entering the wall.
 const slope=Math.abs(axisX)/(pos.height-front);
 const base=Math.max(.38,s.gap+.02);
 const length=slope<1e-6?1.65:Math.min(1.65,(height-base-.86)/slope);
 if(length<1.05)throw Error('位置決めの突起が外壁に当たります。横倒しにするか、爪の掛かりを深くしてください。');
 const back=base+slope*length;
 const x1=-edge-length,x2=edge+1.1;
 const make=(profile,from,to)=>{
  const plane=new R.Plane([0,front-from,mid-frame.center],[1,0,0],[0,-1,0]);
  const pt=([x,z])=>[flip?-x:x,sign*(centre+z)];
  let curve=R.draw(pt(profile[0]));
  for(const p of profile.slice(1))curve.lineTo(pt(p));
  return hold(curve.close().sketchOnPlane(plane).extrude(to-from));
 };
 const tongue=make([[x2,-half],[x1+.45,-half],[x1,-half+.45],[x1,half-.45],
  [x1+.45,half],[x2,half]],back,height);
 const blocks=[tongue];
 if(!onBead)blocks.push(make([[edge+.05,-1.75],[edge+2,-1.75],[edge+2,1.75],[edge+.05,1.75]],
  -wallDepth(centre-1.75,centre+1.75),height));
 const rails=[-1,1].map(dir=>{
  const z1=dir*inner,z2=dir*outer;
  const end=-edge-.05,root=-edge-2.05;
  return make([[root,z1],[end-.38,z1],[end,z1+dir*.38],[end,z2],[root,z2]],
   -wallDepth(centre+Math.min(z1,z2),centre+Math.max(z1,z2)),height);
 });
 const index=flip?0:1;
 const shapes=pair.map((part,i)=>hold(fuseSolids([part,...(i===index?blocks:rails)])));
 return {shapes,info:{index,clearance,length,width:half*2,height,lead:.45,
  closedPlay:Math.min(s.axial,clearance),point:[(flip?-1:1)*x1,front-height,mid-frame.center+sign*centre]}};
}

// The hook flexes away from the case, across the split at the wall
// opposite the pin. Local U is outward, and Z grows from the bed end.
// Build the roots before hollowing so the original cavity cuts them too.
export function addHingeLatch(pair,frame,boxes,pos,s,reverse,axisX,hold){
 const g=s.gap,edge=g/2,sign=reverse?-1:1;
 const half=(frame.hi-frame.lo)/2,mid=(frame.hi+frame.lo)/2;
 const front=Math.min(...boxes.map(b=>b[0][1]));
 const legacy=s.legacyLatch===true,longTab=s.legacyLongTab===true;
 const local=!(s.legacyLatchBase||legacy||longTab||s.legacyTwinLatch);
 const flexThickness=legacy||longTab||s.legacyHingeFit||s.legacyTwinLatch?1.35:s.latchArmThickness;
 const armThickness=flexThickness+(legacy?0:1.5);
 // X measures the tab along the lid. The tooth projects towards the
 // keeper along -U, independently of the length of that tab.
 const tabLength=longTab?4.05:2.05,land=longTab?1.55:.55;
 // Deepen the engagement, not the finger tab. Keep both earlier tooth
 // profiles for automatic rebuilds of saved projects.
 const inward=legacy||longTab?0:(local&&!s.legacyShortTooth?1.5:.5);
 const span=Math.min(10,half-(local?1.6:.6)),root=span-13.6;
 // In the legacy flat arrangement the pivot can be well below the
 // seam. Put the flexible tab on the deeper half and follow the actual
 // circular path of the keeper instead of assuming a sliding lid.
 const flip=axisX>1e-5,depths=[-boxes[0][0][0]-edge,boxes[1][1][0]-edge];
 const armWidth=Math.min(3.4,depths[flip?1:0]-.1);
 const keeperWidth=Math.min(2.65,depths[flip?0:1]-.15);
 if(half<9||-front<12-1e-6||armWidth<2.1||keeperWidth<1.95)
  throw Error('ロックの取付面が不足しています。幅18 mm、奥行き12 mm、本体とふたの厚みは各2.2 mm以上が目安です。');
 // The flat end of the tab is centred on the case, independently of
 // the pivot. Leave 13 mm per side for the ramp, flexure and anchor.
 const symmetric=s.latchMode==='symmetric',oldPair=symmetric&&s.legacyTwinLatch===true;
 // Circular contact outlines can be a few microns short of their
 // diameter. Round to the same 0.01 mm used by the dimension readout.
 const maxWidth=Math.round((2*half-26)*100)/100;
 if(symmetric&&maxWidth<6)throw Error('左右対称のロックには幅32 mm以上が必要です。ロックの配置を片側にしてください。');
 if(symmetric&&s.latchWidth>maxWidth)throw Error('爪の幅は 0（自動）または 6～'+maxWidth+' mm で指定してください。');
 const width=symmetric&&!oldPair?(s.latchWidth||Math.min(27,maxWidth,Math.round(half*.85))):3;
 // Preserve saved two-tooth geometry only when replaying an old history.
 const oldMax=Math.floor((2*half-22+1e-6)*100)/100;
 const spacing=oldPair?(s.latchSpacing||Math.min(24,Math.max(10,oldMax-1.2),half*.75)):0;
 const centre=spacing/2;
 // A centred spring running down the wall keeps even a wide tooth within
 // its own footprint. Shallow cases use short transverse arms instead.
 const depth=depths[flip?1:0],centralStem=local&&symmetric&&depth>=16;
 const anchorAt=local?Math.min(half-3,width/2+12):Math.min(half-1.5,oldPair?centre+13.6:width/2+16.5);
 const radius=pos.height-front+1.5;
 const axis=Math.abs(axisX),hook=edge+keeperWidth+g+.1;
 const tip=hook+Math.max(.5,.85-.4*axis/radius);
 const travel=(axis+tip)**2-(axis+edge+keeperWidth-.35)**2;
 const drop=radius-Math.sqrt(Math.max(0,radius*radius-travel));
 const pathOverlap=axis<1e-5 ? .46:Math.max(.46,drop+.34);
 if(pathOverlap>1.65)throw Error('平置きではふたの回転軌道に爪が届きません。横倒しを選んでください。');
 // An explicit value is the actual distance between the flat tooth and
 // the crest, including on an off-centre (flat print) pivot.
 const adjust=local&&s.latchEngagement!==undefined;
 const overlap=adjust?s.latchEngagement:pathOverlap+inward;
 if(overlap<pathOverlap-1e-6)throw Error('この平置きの軌道には爪の掛かりが '+(Math.ceil(pathOverlap*100)/100)+' mm 以上必要です。横倒しでも作成できます。');
 // Raise the keeper and backing together just enough to leave the
 // running clearance plus 0.1 mm between the longer nose and the wall.
 const lift=Math.max(1.5,overlap+g+.1);
 const inside=lift+g+.1,springOutside=inside+flexThickness,outside=inside+armThickness;
 const {wall,wallDepth}=frontProfile(frame,pos,front,sign,mid);
 const yz=new R.Plane([0,front,0],[0,-1,0],[-1,0,0]);
 const xz=new R.Plane([0,front,0],[1,0,0],[0,-1,0]);
 // Seat a pad directly on the wall, including on round and pointed cases.
 // Only the inboard depth follows the outline. Neither end grows towards
 // the bed. Evaluate both sides when the second pad is mirrored.

 function wallPad(x1,x2,z1,z2,t,mirror=false){
  const back=-wallDepth(z1,z2,mirror);
  return hold(R.draw([back,z1]).lineTo([t,z1]).lineTo([t,z2]).lineTo([back,z2])
   .close().sketchOnPlane(yz).extrude(x2-x1).translate([x2,0,0]));
 }
 // Only replays of earlier projects use the original bed-reaching ramps.
 function pad(x1,x2,z1,z2,t){
  // Slope the lower edge back into actual material. For steep profiles
  // the ramp can instead start on the bed itself.
  // Z is horizontal for a flat layout. Stop before a pointed corner
  // rather than adding an unnecessary full-height support to that end.
  const lower=s.mount==='flat'?Math.max(-half+.5,z1-1.5):-half;
  let z=z1-t,depth=0;
  for(;z>lower;z-=.25){
   const d=wall(z);
   if(z-z1+t< -d-.3)break;
  }
  z=Math.max(z,lower);
  for(let a=z+.01;a<z2;a+=.25)depth=Math.max(depth,wall(a));
  depth=Math.max(depth,wall(z2))+.5;
  const start=Math.max(-depth+.05,z-z1+t);
  const path=R.draw([-depth,z]).lineTo([start,z]).lineTo([t,z1]);
  if(z2>z1)path.lineTo([t,z2]);
  return hold(path.lineTo([-depth,z2]).close().sketchOnPlane(yz).extrude(x2-x1).translate([x2,0,0]));
 }
 // With a negative z1 the keeper spans the centre in one extrusion.
 // Slope both ends back into the wall for printing on either end.
 function symmetricPad(x1,x2,z1,z2,t){
  const limit=s.mount==='flat'?half-.25:half;
  let depth=.55;
  for(let z=z1<0?0:Math.max(.05,z1-t-depth);z<=Math.min(limit,z2+t+depth);z+=.25){
   const a=Math.min(z,half-.25);
   depth=Math.max(depth,wall(a)+.55,wall(-a)+.55);
  }
  const to=Math.min(limit,z2+t+depth-.05),from=z1<0?-to:Math.max(.05,z1-t-depth+.05);
  return hold(R.draw([-depth,from]).lineTo([t+from-z1,from]).lineTo([t,z1])
   .lineTo([t,z2]).lineTo([t+z2-to,to]).lineTo([-depth,to]).close()
   .sketchOnPlane(yz).extrude(x2-x1).translate([x2,0,0]));
 }
 const left=-edge-(centralStem?Math.min(16.4,depth-2):armWidth),right=-edge-.08;
 const stemHalf=Math.min(width,Math.max(6.8,Math.min(11,width*.42)))/2;
 const rootRadius=s.latchReinforce?1.4:centralStem ? .8 : 0;
 function makeAnchor(){
  if(!local)return symmetric?symmetricPad(left,right,anchorAt-.4,anchorAt+1,springOutside):pad(left,right,root-1,root+.4,springOutside);
  if(centralStem){
   // Round the inside of the cantilever root without flaring the foot
   // sideways. Leave the working part of the arm at the chosen thickness.
   const foot=left+3,r=rootRadius,k=r*(1-Math.SQRT1_2),bottom=front+wallDepth(-stemHalf,stemHalf);
   const inner=front-inside;
   return hold(R.draw([left,bottom]).lineTo([foot,bottom]).lineTo([foot,inner+r])
    .threePointsArcTo([foot+r,inner],[foot+k,inner+k])
    .lineTo([foot+r,inner-.4]).lineTo([left,inner-.4]).close()
    .sketchOnPlane('XY',-stemHalf).extrude(stemHalf*2));
  }
  if(rootRadius){
   // A concave quarter-circle blends the inner face into the anchor.
   // Mirror the same profile for the two arms of a shallow wide lock.
   const z=symmetric?anchorAt-1.15:root+1.1,dir=symmetric?-1:1;
   const back=-wallDepth(symmetric?z:z-2.6,symmetric?z+2.6:z,symmetric);
   const r=rootRadius,k=r*(1-Math.SQRT1_2),far=z-dir*2.6;
   return hold(R.draw([back,z]).lineTo([inside-r,z])
    .threePointsArcTo([inside,z+dir*r],[inside-k,z+dir*k])
    .lineTo([inside+.35,z+dir*r]).lineTo([inside+.35,z])
    .lineTo([springOutside,z]).lineTo([springOutside,far]).lineTo([back,far])
    .close().sketchOnPlane(yz).extrude(right-left).translate([right,0,0]));
  }
  if(symmetric)return wallPad(left,right,anchorAt-1.15,anchorAt+1.45,springOutside,true);
  return wallPad(left,right,root-1.5,root+1.1,springOutside);
 }
 const anchor=makeAnchor();
 const nose=lift-overlap,toothDepth=inside-nose;
 const xy=(points,start,end)=>{
  let path=R.draw([points[0][0],front-points[0][1]]);
  for(const [x,u,blend] of points.slice(1)){
   if(Array.isArray(blend))path.threePointsArcTo([x,front-u],[blend[0],front-blend[1]]);
   else{
    path.lineTo([x,front-u]);
    if(blend)path.customCorner(blend);
   }
  }
  return hold(path.close().sketchOnPlane('XY',start).extrude(end-start));
 };
 // Only the two vertices on the nose move inward. Taper the backing
 // into the flexible stem on its outer face.
 const end=tip+tabLength,gripLength=s.latchGrip?2.4:0,handle=end+gripLength;
 // Keep the lead-in, catch face and spring unchanged. The pull lip and
 // two round ribs grow on the free end, away from the keeper.
 const finish=s.roundEdges,lip=finish ? .48 : 0;
 const finger=s.latchGrip?[
  [end,inside],[end+.52,inside+.55],[handle,inside+.55,lip],
  [handle,outside+.85,lip],[handle-1.18,outside+.85,finish ? .35 : 0],[end+.6,outside],
  [end+.33,outside],[end-.57,outside,[end-.12,outside+.4]],
  [end-1.16,outside],[end-2.06,outside,[end-1.61,outside+.4]]
 ]:finish?[[end,inside,.32],[end,outside,.62]]:[[end,inside],[end,outside-.3],[end-.3,outside]];
 const back=legacy?[]:[[hook,outside],[right,springOutside]];
 const extent=centralStem?width/2:anchorAt+.25;
 const blank=xy([[left,inside],[hook,inside],[tip,nose],[tip+land,nose],
  [tip+land+1.1,inside],...finger,...back,[left,springOutside]],
  symmetric?-extent:root-.25,symmetric?extent:span);
 // Shape the shoulders without splitting the backing or retaining tooth.
 const armStart=span-3-(end-right);
 let path;
 if(centralStem){
  // Flare into the single thick back plate while keeping the whole
  // retaining edge straight. The root stays narrower than the tooth.
  const shoulder=Math.min(4,(width/2-stemHalf)*.9);
  path=R.draw([left-.2,-stemHalf]).lineTo([right-1.5-shoulder,-stemHalf])
   .lineTo([right-1.5,-width/2-.2]).lineTo([handle+.2,-width/2-.2])
   .lineTo([handle+.2,width/2+.2]).lineTo([right-1.5,width/2+.2])
   .lineTo([right-1.5-shoulder,stemHalf]).lineTo([left-.2,stemHalf]);
 }else if(symmetric){
  const run=end-right+width/2;
  const wing=[...(gripLength?[[handle+.3,width/2],[end,width/2]]:[[end+.3,centre+width/2-.3]]),
   [right,centre+run],[right,anchorAt+.5]];
  let middle=[];
  if(oldPair){
   wing.unshift([end+.3,centre-1.2]);
   middle=centre>run+.0001?[[right,run-centre],[right,centre-run]]:[[end+1.5-centre,0]];
  }
  path=R.draw([left-.2,-anchorAt-.5]);
  for(const pt of [...wing.slice().reverse().map(([x,z])=>[x,-z]),...middle,...wing])path.lineTo(pt);
  path.lineTo([left-.2,anchorAt+.5]);
 }else{
  path=R.draw([left-.2,root-.25]).lineTo([right,root-.25]).lineTo([right,armStart]);
  if(gripLength)path.lineTo([end,span-3]).lineTo([handle+.3,span-3]);
  else path.lineTo([end+.3,span-2.7]);
  path.lineTo([handle+.3,span+.2]).lineTo([left-.2,span+.2]);
 }
 const mask=hold(path.close().sketchOnPlane(xz).extrude(outside+1));
 const arm=hold(blank.intersect(mask));
 const keeperCenter=symmetric?0:span-1.5,keeperHalf=width/2+s.axial+.05;
 const stop=local?wallPad(edge+.05,edge+keeperWidth,keeperCenter-keeperHalf,keeperCenter+keeperHalf,lift):
  symmetric?symmetricPad(edge+.05,edge+keeperWidth,centre-width/2-.05,centre+width/2+.05,lift):
   pad(edge+.05,edge+keeperWidth,span-3.3,span-.2,lift);
 // Chamfer only the projecting bead, keeping full contact at the wall.
 const keeperMask=xy([[edge,front],[edge,lift-.7],[edge+.75,lift,finish ? .32 : 0],[edge+keeperWidth-.35,lift],
  [edge+keeperWidth,lift-.4],[edge+keeperWidth,front]],-half-.1,(symmetric||local?half:span)+.1);
 const bead=hold(stop.intersect(keeperMask));
 const place=part=>{
  if(flip)part=hold(part.clone().mirror('YZ'));
  const oriented=reverse?hold(part.clone().mirror('XY')):part;
  return hold(oriented.clone().translate([0,0,mid-frame.center]));
 };
 const hookIndex=flip?1:0;
 const ends=(part,both)=>both?[part,hold(part.clone().mirror('XY'))]:[part];
 const shapes=pair.map((part,i)=>hold(fuseSolids([part,...(i===hookIndex?[...ends(anchor,symmetric&&!centralStem),arm]:ends(bead,oldPair)).map(place)])));
 const positions=oldPair?[-centre,centre]:[symmetric?0:span-1.5];
 const points=positions.map(z=>[flip?-tip:tip,front-outside,mid-frame.center+sign*z]);
 const point=oldPair?[(flip?-1:1)*(left+right)/2,front-springOutside,mid-frame.center]:points[0];
 return {shapes,info:{mode:s.latchMode,count:points.length,...(oldPair?{spacing}:{width}),points,point,
  ...(local?{mounting:'wall',spring:centralStem?'central':'transverse',keeperWidth:2*keeperHalf,
   inward:adjust?overlap-pathOverlap:inward,rootRadius,gripLength,gripHeight:gripLength ? .85 : 0,wallGap:nose}:{}),
  hookIndex,overlap,armThickness,flexThickness,tipLength:tabLength,toothDepth,reach:outside,release:adjust?overlap+g:.46+inward+g}};
}
