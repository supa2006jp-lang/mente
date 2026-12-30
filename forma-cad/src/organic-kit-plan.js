import {maskChoices,faceOrder} from './organic-mask-bank.js';
import {checkMovement,jointFrames} from './organic-kit-joints.js';
import {dressMount,faceSlot,garmentSlots,masks} from './organic-mounts.js';
import {fitOf,checkOverrides,checkFit} from './organic-kit-fit.js';
import {organicProfile} from './organic-profile.js';
import {finishedRegions,inks} from './organic-regions.js';
import {canDress,canRemodel,hangingEars} from './organic-wardrobe.js';
import {hasEars} from './organic-animals.js';

// Only independent front-facing markings can be removed in one direction.
// An additional overlaid glint, for example, would leave a loose sliver.
export function kitOptions(s){
 const parts={},marks=[];
 if(!canDress(s))return {parts,marks};
 if(s.outfit?.hat)parts.hat=s.own?.hat?.asset.label||'帽子';
 if(hasEars(s))parts.ears='両耳';
 parts.tail='しっぽ';
 parts.face='交換式の顔';
 if(s.outfit?.shirt)parts.shirt=s.quad?'服・左右のパネル':'服・前面の胸当て';
 if(s.outfit?.pack)parts.pack='リュック';
 if(s.outfit?.prop)parts.prop=s.own?.prop?.asset.label||'手の小物';
 for(const r of s.regions||[]){
  if(!r.hidden&&r.kind==='oval'&&!r.through&&!/内側|垂れ耳|口元|足先|胸の羽|^顔$/.test(r.name)&&Math.min(r.width,r.height)>=2.2)
   marks.push({id:r.id,name:r.name||'部位 '+r.id,ink:r.ink});
 }
 return {parts,marks};
}
const unique=(a,allowed)=>Array.isArray(a)&&new Set(a).size===a.length&&a.every(v=>allowed.includes(v));
export function validateKit(s){
 const k=s.kit,{parts,marks}=kitOptions(s);
 if(!canDress(s)||!canRemodel({...s,articulations:null})||s.printPack||s.proofPiece)throw Error('他の分割や配置を解除してから、組み立てを設定してください。');
 checkMovement(s);
 if(!k||!unique(k.parts,Object.keys(parts))||!unique(k.inlays,marks.map(m=>m.id)))throw Error('取り外す部位が変わりました。「組み立て」で選び直してください。');
 if(!k.parts.length&&!k.inlays.length&&!k.moving&&!s.articulations?.length)throw Error('外すパーツか、別の色で印刷する部位を選んでください。');
 if(k.version!=null&&k.version!==2)throw Error('分割の形式を確認してください。');
 if(k.engrave!=null&&typeof k.engrave!=='boolean')throw Error('刻印の指定を確認してください。');
 if(k.faceSet!=null&&(k.faceSet!==true||!k.parts.includes('face')||k.layout!=='color'))throw Error('表情セットは交換式の顔を選んで色別に出力します。');
 if(k.faceOrder!=null){if(!k.faceSet)throw Error('表情の一括出力を選び直してください。');faceOrder(s,masks);}
 if(k.mood!=null&&(!k.parts.includes('face')||!Object.hasOwn(maskChoices(s,masks),k.mood)))throw Error('交換する顔の表情を選んでください。');
 for(const r of s.regions||[])if(k.inlays.includes(r.id)){
  if(k.parts.includes('face')&&/目|瞳|鼻|口|頬|ほっぺ|くちばし/.test(r.name))throw Error('交換式の顔には目と口を彫り込みます。目や鼻の個別のはめ込みを外してください。');
  if(k.parts.includes('shirt')&&/胸|おなか|腹/.test(r.name))throw Error('服を取り外す場合は胸やおなかのはめ込みを外してください。');
 }
 if(k.parts.includes('pack')&&s.fittings?.magnet)throw Error('リュックの座と重なるので背中の磁石穴を解除してください。');
 checkFit(k);checkOverrides(k);
 if(!['plate','color','assembled'].includes(k.layout))throw Error('配置を選び直してください。');
 if(k.parts.includes('hat')&&s.fittings?.loop)throw Error('頭のリングを外してから帽子を分けてください。');
 if(k.parts.includes('tail')&&s.tailStand)throw Error('自立用のしっぽは本体と一緒に印刷します。取り外す場合は「補強・姿勢」で自立補助を解除してください。');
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
export function kitPlan(s,motion,mesh){
 const k=validateKit(s),out=[],profile=organicProfile(s);
 const [b,h,,, ,t]=profile.ellipsoids,u=b[5]/35,w=h[3]/45;
 const colors=s.inks||inks,accent=colors[{dark:1,light:2,bright:3}[s.outfit?.accent]||3];
 function part(id,name,origin,normal,right,up,loop,color,travel){
  out.push({id,name,origin,normal,right,up,loop,color,travel,pin:true,fit:fitOf(k,id)});
 }
 const split=h[3]*.252;
 if(k.parts.includes('hat')){
  const end=hasEars(s)&&!hangingEars(s)?split:22*w;
  part('hat',s.own?.hat?.asset.label||'帽子',[h[0],h[1],h[2]+h[5]*(.5+.07*(s.outfit.brow||0)/100)-3.6*w],Z,X,Y,box(-end,-25*w,end,21*w),accent,45*w);
 }
 if(k.parts.includes('ears')){
  for(const [i,side] of [[3,1],[4,-1]]){
   const ear=profile.ellipsoids[i],id=side===1?'earR':'earL',name='耳・正面から'+(side===1?'右':'左');
   if(hangingEars(s)){
    const x=h[0]+side*h[3]*.393;
    part(id,name,[x,ear[1],ear[2]],[side,0,0],[0,side,0],Z,box(-14*w,-ear[5]*.56,14*w,ear[5]*.62),colors[0],35*w);
   }else{
    const edge=h[0]+side*split;
    const fit=fitOf(k,id);
    const x=h[0]+side*Math.max(split+fit.pin*.6+fit.gap,Math.abs(ear[0]-h[0]));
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
  const p=[x,y+d*(s.own?.prop?-.15:flower?-.12:.105),z],lim=Math.min(18*u,Math.abs(x-b[0])-(flower?10:12.2)*u);
  part('prop',s.own?.prop?.asset.label||'手の小物',p,[0,-1,0],X,Z,box(side>0?-lim:-32*u,(s.own?.prop?-25:-12)*u,side>0?32*u:lim,41*u),accent,(s.own?.prop?44:25)*u);
 }
 for(const f of out)dressMount(s,f,profile);
 if(k.parts.includes('face'))out.push(faceSlot(s,h));
 out.push(...garmentSlots(s,profile));
 const layers=k.inlays.length?finishedRegions({...s,monochrome:false},false,motion):[];
 for(const id of k.inlays){
  const region=layers.find(r=>r.id===id);
  if(!region)throw Error('別色にする部位を選び直してください。');
  for(const [i,frame] of region.tools.entries()){
   const name=region.name+(region.tools.length===1?'':'・正面から'+(frame.origin[0]<h[0]?'左':'右'));
   const {normal,right,up,origin}=frame;
   out.push({id:'ink'+id+'_'+i,name,normal,right,up,origin,pin:false,fit:fitOf(k,'ink'+id),loop:keyed(frame.loop),color:region.color,
    travel:Math.max(12*u,region.depth),depth:Math.max(2.8,region.depth)});
  }
 }
 return [...out,...jointFrames(s,profile,mesh,out)];
}
