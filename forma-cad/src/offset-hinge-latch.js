import * as R from 'replicad';
import {fuseSolids} from './solid-fuse.js';

// The hook flexes away from the case, across the split at the wall
// opposite the pin. Local U is outward, and Z grows from the bed end.
// Build the roots before hollowing so the original cavity cuts them too.
export function addHingeLatch(pair,frame,boxes,pos,s,reverse,axisX,hold){
 const g=s.gap,edge=g/2,sign=reverse?-1:1;
 const half=(frame.hi-frame.lo)/2,mid=(frame.hi+frame.lo)/2;
 const front=Math.min(...boxes.map(b=>b[0][1]));
 const legacy=s.legacyLatch===true,longTab=s.legacyLongTab===true;
 const flexThickness=legacy||longTab||s.legacyHingeFit||s.legacyTwinLatch?1.35:s.latchArmThickness;
 const armThickness=flexThickness+(legacy?0:1.5);
 // X measures the tab along the lid. The tooth projects towards the
 // keeper along -U, independently of the length of that tab.
 const tabLength=longTab?4.05:2.05,land=longTab?1.55:.55;
 const inward=legacy||longTab?0:.5;
 const span=Math.min(10,half-.6),root=span-13.6;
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
 const centre=spacing/2,anchorAt=Math.min(half-1.5,oldPair?centre+13.6:width/2+16.5);
 const radius=pos.height-front+1.5;
 const axis=Math.abs(axisX),hook=edge+keeperWidth+g+.1;
 const tip=hook+Math.max(.5,.85-.4*axis/radius);
 const travel=(axis+tip)**2-(axis+edge+keeperWidth-.35)**2;
 const drop=radius-Math.sqrt(Math.max(0,radius*radius-travel));
 const pathOverlap=axis<1e-5 ? .46:Math.max(.46,drop+.34);
 if(pathOverlap>1.65)throw Error('平置きではふたの回転軌道に爪が届きません。横倒しを選んでください。');
 const overlap=pathOverlap+inward;
 // Keep the nose clear of the lid wall even at large print gaps.
 const lift=Math.max(1.5,overlap+g+.1);
 const inside=lift+g+.1,springOutside=inside+flexThickness,outside=inside+armThickness;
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
 const yz=new R.Plane([0,front,0],[0,-1,0],[-1,0,0]);
 const xz=new R.Plane([0,front,0],[1,0,0],[0,-1,0]);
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
 const left=-edge-armWidth,right=-edge-.08;
 const anchor=symmetric?symmetricPad(left,right,anchorAt-.4,anchorAt+1,springOutside):pad(left,right,root-1,root+.4,springOutside);
 const nose=lift-overlap,toothDepth=inside-nose;
 const xy=(points,start,end)=>{
  let path=R.draw([points[0][0],front-points[0][1]]);
  for(const [x,u] of points.slice(1))path=path.lineTo([x,front-u]);
  return hold(path.close().sketchOnPlane('XY',start).extrude(end-start));
 };
 // Only the two vertices on the nose move inward. Taper the backing
 // into the flexible stem on its outer face.
 const end=tip+tabLength;
 const back=legacy?[]:[[hook,outside],[right,springOutside]];
 const blank=xy([[left,inside],[hook,inside],[tip,nose],[tip+land,nose],
  [tip+land+1.1,inside],[end,inside],[end,outside-.3],[end-.3,outside],...back,[left,springOutside]],
  symmetric?-anchorAt-.25:root-.25,symmetric?anchorAt+.25:span);
 // Clip only the outer 45° shoulders of the symmetric tab. Its backing
 // and inward-facing tooth remain continuous through the centre.
 const armStart=span-3-(end-right);
 let path;
 if(symmetric){
  const run=end-right+width/2;
  const wing=[[end+.3,centre+width/2-.3],[right,centre+run],[right,anchorAt+.5]];
  let middle=[];
  if(oldPair){
   wing.unshift([end+.3,centre-1.2]);
   middle=centre>run+.0001?[[right,run-centre],[right,centre-run]]:[[end+1.5-centre,0]];
  }
  path=R.draw([left-.2,-anchorAt-.5]);
  for(const pt of [...wing.slice().reverse().map(([x,z])=>[x,-z]),...middle,...wing])path.lineTo(pt);
  path.lineTo([left-.2,anchorAt+.5]);
 }else{
  path=R.draw([left-.2,root-.25]).lineTo([right,root-.25]).lineTo([right,armStart])
   .lineTo([end+.3,span-2.7]).lineTo([end+.3,span+.2]).lineTo([left-.2,span+.2]);
 }
 const mask=hold(path.close().sketchOnPlane(xz).extrude(outside+1));
 const arm=hold(blank.intersect(mask));
 const stop=symmetric?symmetricPad(edge+.05,edge+keeperWidth,centre-width/2-.05,centre+width/2+.05,lift):
  pad(edge+.05,edge+keeperWidth,span-3.3,span-.2,lift);
 // Chamfer only the projecting bead. The mounting wedge must extend
 // all the way back to the wall, including at a receding corner.
 const keeperMask=xy([[edge,front],[edge,lift-.7],[edge+.75,lift],[edge+keeperWidth-.35,lift],
  [edge+keeperWidth,lift-.4],[edge+keeperWidth,front]],-half-.1,(symmetric?half:span)+.1);
 const bead=hold(stop.intersect(keeperMask));
 const place=part=>{
  if(flip)part=hold(part.clone().mirror('YZ'));
  const oriented=reverse?hold(part.clone().mirror('XY')):part;
  return hold(oriented.clone().translate([0,0,mid-frame.center]));
 };
 const hookIndex=flip?1:0;
 const ends=(part,both)=>both?[part,hold(part.clone().mirror('XY'))]:[part];
 const shapes=pair.map((part,i)=>hold(fuseSolids([part,...(i===hookIndex?[...ends(anchor,symmetric),arm]:ends(bead,oldPair)).map(place)])));
 const positions=oldPair?[-centre,centre]:[symmetric?0:span-1.5];
 const points=positions.map(z=>[flip?-tip:tip,front-outside,mid-frame.center+sign*z]);
 const point=oldPair?[(flip?-1:1)*(left+right)/2,front-springOutside,mid-frame.center]:points[0];
 return {shapes,info:{mode:s.latchMode,count:points.length,...(oldPair?{spacing}:{width}),points,point,
  hookIndex,overlap,armThickness,flexThickness,tipLength:tabLength,toothDepth,reach:outside,release:.46+inward+g}};
}
