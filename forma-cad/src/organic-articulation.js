import * as R from 'replicad';
import {validCadShape} from './cad-shape-check.js';
import {supportNonDestructiveBoolean as clip} from './print-support-boolean.js';
import {fuseSolid} from './solid-fuse.js';
import {trialLayout} from './organic-ball-trial.js';
import {articulationPlan,axisOf} from './organic-articulation-plan.js';

function validate(shape,what){
 const bodies=shape.solids;
 try{
  if(bodies.length!==1||!validCadShape(shape)||R.measureVolume(shape)<1)
   throw Error(what+' が一体につながりません。中心や切り出す幅を調整してください。');
 }finally{bodies.forEach(b=>b.delete());}
}
function bounds(body){const b=body.boundingBox;try{return b.bounds;}finally{b.delete();}}
const origin=[0,0,0],up=[0,0,1];
function turned(r,q){
 let shape=r;
 if(q.idx===0)shape=shape.rotate(90*q.sign,origin,[0,1,0]);
 if(q.idx===1)shape=shape.rotate(-90*q.sign,origin,[1,0,0]);
 if(q.idx===2&&q.sign<0)shape=shape.rotate(180,origin,[1,0,0]);
 return shape.translate(q.center);
}
function revolve(line){
 return line.close().sketchOnPlane(new R.Plane(origin,[1,0,0],[0,-1,0])).revolve(up);
}
function male(q){
 const r=q.diameter/2,h=q.stem/2,z=-Math.sqrt(r*r-h*h),start=-q.base;
 const root=h+Math.min(1.15,h*.35);
 const profile=R.draw([0,start-1.25]).lineTo([root,start-1.25]).lineTo([root,start+.06])
  .lineTo([h,start+Math.min(.75,(z-start)*.45)]).lineTo([h,z]).threePointsArcTo([0,r],[r,0]);
 return turned(revolve(profile),q);
}
function cavity(q){
 const r=q.seat/2,m=q.mouth/2,throat=-q.edge+q.lip;
 const flare=Math.min(.36,q.lip*.56);
 const profile=R.draw([0,-q.edge-1]).lineTo([m+flare,-q.edge-1]).lineTo([m+flare,-q.edge])
  .lineTo([m,throat-.12*q.lip]).lineTo([m,throat]).threePointsArcTo([0,r],[r,0]);
 return turned(revolve(profile),q);
}
function rim(q,hold){
 const outer=q.outer,top=q.seat/2+q.wall,entry=-q.edge;
 const profile=R.draw([0,entry]).lineTo([outer-.31,entry]).lineTo([outer,entry+.31])
  .lineTo([outer,top-.42]).lineTo([outer-.42,top]).lineTo([0,top]);
 let shell=hold(revolve(profile));
 // All reliefs stop before the back of the cup. Four flexible fingers are
 // optional. Elbows, knees, wrists, ankles and neck start with unbroken rims.
 if(q.slits){
  const w=Math.min(1.1,Math.max(.72,q.diameter*.115));
  for(let k=0;k<4;k++){
   const tool=hold(R.makeBox([0,-w/2,entry-.5],[outer+1,w/2,q.diameter*.15]).rotate(45+k*90,origin,up));
   shell=hold(clip('cut',shell,tool));
  }
 }
 shell=hold(turned(shell,q));
 if(q.window){
  const w=q.stem/2+.42,idx=axisOf(q.facing),sgn=q.facing[1]==='+'?1:-1;
  const start=[-w,-w,-w],end=[w,w,w];
  start[q.idx]=q.sign>0?entry-.5:-(w+.05);end[q.idx]=q.sign>0?w+.05:-entry+.5;
  start[idx]=sgn>0?0:-outer-1;end[idx]=sgn>0?outer+1:0;
  const slot=hold(R.makeBox(start,end).translate(q.center));
  shell=hold(clip('cut',shell,slot));
 }
 return shell;
}
function split(body,q,hold,trim=0){
 const [lo,hi]=bounds(body);
 const tool=(d,gap=0)=>{
  const start=lo.map(x=>x-2),end=hi.map(x=>x+2);
  for(const [i,k] of [q.a,q.b].entries())if(q.span[i]){
   start[k]=q.center[k]-q.span[i]/2+gap;end[k]=q.center[k]+q.span[i]/2-gap;
  }
  (q.sign>0?start:end)[q.idx]=q.center[q.idx]+d*q.sign;
  if(start.some((x,i)=>x>=end[i]))throw Error('切り出す向きと中心を確認してください。');
  return hold(R.makeBox(start,end));
 };
 const stemSide=hold(clip('cut',body,tool(-q.base)));
 // Adjacent movable legs may share a cutting plane. Relieve both
 // cheeks while leaving the stem blank and the spherical seat untouched.
 const cupSide=hold(clip('common',body,tool(q.cap,trim)));
 validate(stemSide,'軸の根元');validate(cupSide,'受け側の部品');
 const ball=hold(fuseSolid(stemSide,hold(male(q)),{batchFaces:true}));
 const full=hold(fuseSolid(cupSide,rim(q,hold),{batchFaces:true}));
 const cup=hold(clip('cut',full,hold(cavity(q))));
 validate(ball,'球と根元');validate(cup,'球受け');
 return [ball,cup];
}
// The trial uses the production revolutions, stem, slits and window.
// Raised tabs are part of each flat foot, so numbering survives export.
function foot(x,y,side,number){
 const h=side/2,pitch=Math.min(2.4,(side-1)/5),w=pitch*.53;
 let line=R.draw([x-h,y-h]);
 for(let i=0;i<number;i++){
  const a=x+pitch*(i-(number-1)/2)-w/2;
  line=line.lineTo([a,y-h]).lineTo([a,y-h-1.6]).lineTo([a+w,y-h-1.6]).lineTo([a+w,y-h]);
 }
 return line.lineTo([x+h,y-h]).lineTo([x+h,y+h]).lineTo([x-h,y+h]).close().sketchOnPlane('XY').extrude(2.2);
}
export function jointTrials(s,emit){
 const {side,ball,steps,q}=trialLayout(s.ballTrial),pin=s.id+'-pin';
 const temps=[],hold=a=>(temps.push(a),a);
 try{
  const common={idx:2,a:0,b:1,facing:'y+'};
  const stud=hold(male({...q,...common,sign:1,center:[...ball,q.base+2.18]}));
  const sample=hold(fuseSolid(hold(foot(...ball,side,0)),stud));validate(sample,'試験用の球');emit(pin,sample);
  const rows=[];
  for(const {number,q,at,adjust} of steps){
   const cfg={...q,...common,sign:-1,center:[...at,q.outer+1.72]};
   const shell=hold(fuseSolid(hold(foot(...at,side,number)),rim(cfg,hold)));
   const cup=hold(clip('cut',shell,hold(cavity(cfg))));
   validate(cup,'試験用の受け '+number);
   const id=s.id+'-cup-'+number;
   emit(id,cup);
   rows.push({id,pin,number,adjust,mouth:q.mouth,seat:q.seat,label:number+' 番',diameter:q.diameter,at});
  }
  return {rows,trial:true,ball,side};
 }finally{for(const obj of new Set(temps.reverse()))obj.delete();}
}
export function splitArticulations(pieces,s,keep,progress){
 const plan=articulationPlan(s),sectionTitles={A:'本体'},directions={};
 for(const q of plan){
  const temps=[],hold=obj=>(temps.push(obj),obj);
  progress?.({stage:q.name+' の球と受けを作成中　'+q.order+' / '+plan.length,current:q.order,total:plan.length});
  try{
   const [parent,child]=split(pieces[q.index],q,hold,s.kit?.moving?Math.max(.32,s.kit.gap):0);
   pieces[q.index]=keep(parent,pieces[q.index]);pieces.push(keep(child));
   sectionTitles[q.section]=q.name+' の受け';
   directions[q.section]=q.axis;
  }catch(e){
   throw Error(q.name+'　'+(typeof e.message==='string'?e.message:'切り出せません。軸か取り付け位置を調整してください。'));
  }finally{for(const o of new Set(temps.reverse()))o.delete();}
 }
 return {sectionTitles,directions,articulations:plan};
}
