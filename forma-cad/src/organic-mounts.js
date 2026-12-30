import {maskChoices,printFace} from './organic-mask-bank.js';
import {fitOf} from './organic-kit-fit.js';
import {inks} from './organic-regions.js';
import {hangingEars} from './organic-wardrobe.js';
import {hasEars} from './organic-animals.js';

export const masks={smile:'笑顔',angry:'怒り顔',sleep:'眠り顔'};
export const hasMounts=k=>k?.version===2||k?.parts?.some(t=>['shirt','pack','face'].includes(t));
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
const neg=p=>p.map(v=>-v);
const add=(p,q,k)=>[0,1,2].map(j=>p[j]+q[j]*k);
export const ovalLoop=(w,h,n=36)=>Array.from({length:n},(_,i)=>[w*.5*Math.cos(i*2*Math.PI/n),h*.5*Math.sin(i*2*Math.PI/n)]);
export function insetBox(w,h,b){
 const u=w*.5,v=h*.5;
 return [[-u+b,-v],[u-b,-v],[u,-v+b],[u,v-b],[u-b,v],[-u+b,v],[-u,v-b],[-u,-v+b]];
}
// Detachable decorations do not take part in sampling the original body.
// A new style on an existing seat must not change the tessellation of the
// torso or introduce a sliver of the old decoration under the replacement.
export function kitCore(s){
 const k=s.kit;
 if(!hasMounts(k))return s;
 const outfit={...s.outfit};
 for(const key of ['hat','shirt','pack'])if(k.parts.includes(key)&&!s.own?.[key])delete outfit[key];
 if(!outfit.shirt&&!outfit.pack)delete outfit.fabric;
 const motifs=k.parts.includes('face')?s.motifs?.filter(m=>!['eye','mouth','cheek','brow','lip'].includes(m.motif)&&!m.faceMouth):s.motifs;
 return {...s,motifs,outfit,kitCore:true};
}
export function faceSlot(s,h){
 const colors=s.inks||inks;
 const mood=s.kit.mood||'smile',ratio=Math.min(h[3]/45,h[4]/34,h[5]/36);
 return {id:'face',name:'表情・'+maskChoices(s,masks)[mood],origin:[h[0],h[1]-h[4]*.254,h[2]],normal:neg(Y),right:X,up:Z,
  loop:ovalLoop(h[3]*.698,h[5]*.65),travel:h[4]*1.1,color:colors[2],pin:true,fit:fitOf(s.kit,'face'),
  decor:{kind:'face',style:mood,ratio,custom:printFace(s,mood)}};
}
export function garmentSlots(s,profile){
 const [b,,,,,t]=profile.ellipsoids,k=s.kit,colors=s.inks||inks,a=s.outfit;
 const [x,y,z,w,d,h]=b,g=(a?.loft||100)/100,out=[];
 const addPanel=(key,id,name,p,n,rt,up,width,height,thickness)=>{
  const unit=Math.min(width/20,height/15,thickness/7);
  out.push({id,name,origin:p,normal:n,right:rt,up,loop:insetBox(width,height,Math.min(width,height)*.165),
   travel:Math.max(32*unit,thickness*3.4),color:key==='pack'?colors[1]:colors[3],pin:true,
   fit:fitOf(k,key),decor:{kind:key,style:a[key],fabric:a.fabric,ratio:unit,thickness,loft:g}});
 };
 if(s.quad){
  const [,along,up]=profile.blobFrames[0];
  if(k.parts.includes('shirt'))for(const sign of [1,-1]){
   addPanel('shirt',sign>0?'flankR':'flankL',sign>0?'服・右側':'服・左側',[x+sign*w*.346,y,z],
    sign>0?X:neg(X),sign>0?along:neg(along),up,d*.318,h*.486,w*.212+1.1);
  }
  if(k.parts.includes('pack'))addPanel('pack','pack','リュック',add(add(b,along,.044*d),up,h*.325),up,X,along,w*.625,d*.34,h*.23+1.25);
 }else{
  if(k.parts.includes('shirt')){
   addPanel('shirt','shirt',a.shirt==='pouch'?'胸当て・ポケット':'胸当て・ベスト',[x,y-d*.315,z-h*.087],
    neg(Y),X,Z,w*.663,h*.433,d*.25+1.35);
  }
  if(k.parts.includes('pack')){
   const bottom=Math.max(z-h*.011,t[2]+t[5]*.51+.9);
   const ph=h*.37;
   addPanel('pack','pack','リュック',[x,y+d*.315,bottom+ph*.5],Y,neg(X),Z,w*.612,ph,d*.28+1.75);
  }
 }
 return out;
}
// The D-key and its orientation are shared by catalogue variants.
// Imported solids retain their own cut geometry and are checked separately.
export function dressMount(s,f,profile){
 const [b,h]=profile.ellipsoids;
 if(!hasMounts(s.kit)||s.own?.[f.id])return;
 if(f.id==='hat'){
  const narrow=hasEars(s)&&!hangingEars(s);
  f.decor={kind:'hat',style:s.outfit.hat,ratio:h[3]/45*(narrow?1:1.49)};
 }
 if(f.id==='prop'){
  const [x,y,z,d]=profile.heldAt;
  f.origin=[x,y+.05*d,z];
  f.loop=ovalLoop(d*1.045,d*1.045);
  f.travel=d*1.64;
  f.decor={kind:'prop',style:s.outfit.prop,ratio:(s.outfit.propScale||100)/100*b[5]/35,
   thickness:.57*d+.7,angle:(s.outfit.gripAngle||0)*(s.outfit.hand==='left'?-1:1)};
 }
}
