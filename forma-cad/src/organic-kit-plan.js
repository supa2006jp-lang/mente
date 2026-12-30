import {organicProfile} from './organic-profile.js';
import {finishedRegions,inks} from './organic-regions.js';
import {canDress,canRemodel,hangingEars} from './organic-wardrobe.js';
import {hasEars} from './organic-animals.js';

// Only independent front-facing markings can be removed in one direction.
// An additional overlaid glint, for example, would leave a loose sliver.
export function kitOptions(s){
 const parts={},marks=[];
 if(!canDress(s))return {parts,marks};
 if(s.outfit?.hat)parts.hat='帽子';
 if(hasEars(s))parts.ears='両耳';
 parts.tail='しっぽ';
 if(s.outfit?.prop)parts.prop='手の小物';
 for(const r of s.regions||[]){
  if(!r.hidden&&r.kind==='oval'&&!r.through&&!/内側|垂れ耳|口元|足先|胸の羽|^顔$/.test(r.name)&&Math.min(r.width,r.height)>=2.2)
   marks.push({id:r.id,name:r.name||'部位 '+r.id,ink:r.ink});
 }
 return {parts,marks};
}
const unique=(a,allowed)=>Array.isArray(a)&&new Set(a).size===a.length&&a.every(v=>allowed.includes(v));
export function validateKit(s){
 const k=s.kit,{parts,marks}=kitOptions(s);
 if(!canDress(s)||!canRemodel(s)||s.printPack||s.proofPiece)throw Error('組み立ては関節や他の分割を付ける前に設定してください。');
 if(!k||!unique(k.parts,Object.keys(parts))||!unique(k.inlays,marks.map(m=>m.id)))throw Error('取り外す部位が変わりました。「組み立て」で選び直してください。');
 if(!k.parts.length&&!k.inlays.length)throw Error('外すパーツか、別の色で印刷する部位を選んでください。');
 if(!Number.isFinite(k.pin)||k.pin<2||k.pin>6||!Number.isFinite(k.depth)||k.depth<1.5||k.depth>7||
    !Number.isFinite(k.gap)||k.gap<.05||k.gap>.6||!['plate','assembled'].includes(k.layout))
  throw Error('軸径は2〜6、長さは1.5〜7、片側すき間は0.05〜0.6 mmです。');
 if(k.parts.includes('hat')&&s.fittings?.loop)throw Error('頭のリングを外してから帽子を分けてください。');
 if(k.parts.includes('tail')&&s.fittings?.magnet)throw Error('背中の磁石穴を外してから、しっぽを分けてください。');
 return k;
}
const Z=[0,0,1],X=[1,0,0],Y=[0,1,0];
const box=(u,v,r,t)=>[[u,v],[r,v],[r,t],[u,t]];
const add=(a,b,k)=>a.map((x,i)=>x+k*b[i]);
export function atFrame(f,u,v,z){
 return add(add(add(f.origin,f.right,u),f.up,v),f.normal,z);
}
// Clip one end of an oval. This flat edge pairs with the matching key in
// the pocket even on rotated/mirrored tangent frames.
export function keyed(loop){
 const low=Math.min(...loop.map(p=>p[1])),high=Math.max(...loop.map(p=>p[1]));
 const y=low+(high-low)*.09,out=[];
 for(const [j,p] of loop.entries()){
  const q=loop.at(j-1);
  if((p[1]>y)!==(q[1]>y))out.push([p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1]),y]);
  if(p[1]>y)out.push(p);
 }
 return out.filter((p,i)=>Math.hypot(...p.map((v,j)=>v-out.at(i-1)[j]))>1e-5);
}
export function kitPlan(s,motion){
 const k=validateKit(s),out=[],profile=organicProfile(s);
 const [b,h,,, ,t]=profile.ellipsoids,u=b[5]/35,w=h[3]/45;
 const colors=s.inks||inks,accent=colors[{dark:1,light:2,bright:3}[s.outfit?.accent]||3];
 function part(id,name,origin,normal,right,up,loop,color,travel){
  out.push({id,name,origin,normal,right,up,loop,color,travel,pin:true});
 }
 const split=h[3]*.252;
 if(k.parts.includes('hat')){
  const end=hasEars(s)&&!hangingEars(s)?split:22*w;
  part('hat','帽子',[h[0],h[1],h[2]+h[5]*(.5+.07*(s.outfit.brow||0)/100)-3.6*w],Z,X,Y,box(-end,-25*w,end,21*w),accent,45*w);
 }
 if(k.parts.includes('ears')){
  for(const [i,side] of [[3,1],[4,-1]]){
   const ear=profile.ellipsoids[i],id=side===1?'earR':'earL',name='耳・正面から'+(side===1?'右':'左');
   if(hangingEars(s)){
    const x=h[0]+side*h[3]*.393;
    part(id,name,[x,ear[1],ear[2]],[side,0,0],[0,side,0],Z,box(-14*w,-ear[5]*.56,14*w,ear[5]*.62),colors[0],35*w);
   }else{
    const edge=h[0]+side*split;
    const x=h[0]+side*Math.max(split+k.pin*.6+k.gap,Math.abs(ear[0]-h[0]));
    const z=h[2]+h[5]*.278;
    part(id,name,[x,ear[1],z],Z,[side,0,0],[0,side,0],box((edge-x)*side,-15*w,40*w,15*w),colors[0],h[5]*3);
   }
  }
 }
 if(k.parts.includes('tail')){
  // The diagonal seat follows the initial bend of a long tail. The step
  // above the root keeps the back of the head outside its pull direction.
  const long=s.branches[3]?.anchor?.i===5||s.outfit?.tail&&s.outfit.tail!=='bob';
  const style=s.outfit?.tail;
  const a=style==='curl'?0:long ? .36 : 0,c=Math.cos(a),f=Math.sin(a);
  const tilt=style==='curl' ? .245 : style==='plume' ? .17 : 0,cs=Math.cos(tilt),sn=Math.sin(tilt);
  const seat=[t[0]+(long?2:0)*u,Math.min(t[1]-.7*u,b[1]+b[4]*.417),t[2]];
  const path=tilt?[[-12,-45],[55,-45],[55,12],[-12,12]]:[[-14,-12],[21,-12],[21,-45],[58,-45],[58,20],[-14,20]];
  part('tail','しっぽ',seat,[f*cs,c*cs,-sn],[c,-f,0],[-sn*f,-sn*c,-cs],path.map(p=>p.map(v=>v*u)),colors[0],55*u);
 }
 if(k.parts.includes('prop')){
  const [x,y,z,d]=profile.heldAt,side=Math.sign(x-b[0])||1;
  const flower=s.outfit.prop==='flower';
  const p=[x,y+d*(flower?-.12:.105),z],lim=Math.min(18*u,Math.abs(x-b[0])-(flower?10:12.2)*u);
  part('prop','手の小物',p,[0,-1,0],X,Z,box(side>0?-lim:-32*u,-12*u,side>0?32*u:lim,41*u),accent,25*u);
 }
 const layers=k.inlays.length?finishedRegions({...s,monochrome:false},false,motion):[];
 for(const id of k.inlays){
  const region=layers.find(r=>r.id===id);
  if(!region)throw Error('別色にする部位を選び直してください。');
  for(const [i,frame] of region.tools.entries()){
   const name=region.name+(region.tools.length===1?'':'・正面から'+(frame.origin[0]<h[0]?'左':'右'));
   const {normal,right,up,origin}=frame;
   out.push({id:'ink'+id+'_'+i,name,normal,right,up,origin,pin:false,loop:keyed(frame.loop),color:region.color,
    travel:Math.max(12*u,region.depth),depth:Math.max(2.8,region.depth)});
  }
 }
 return out;
}
