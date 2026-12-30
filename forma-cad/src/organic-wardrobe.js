import {addAccessories,removeOwn} from './organic-accessory.js';
import {dressFigure} from './organic-costume.js';
import {bird,hasEars,earAxes} from './organic-animals.js';
import {spanField} from './organic-shapes.js';

// These settings follow the head, back and wrists. Keep them separate from
// editable branches so switching pose does not renumber stroke anchors.
export const wardrobe={
 collar:{none:'なし',tag:'首輪と迷子札',scarf:'マフラー'},
 fabric:{plain:'元の仕上げ',sewn:'襟・袖口・縫い目',folds:'縫い目と布のしわ'},
 shirt:{none:'なし',vest:'ボタン付きベスト',pouch:'ポケット付きの服'},
 pack:{none:'なし',bag:'リュック'},
 ear:{original:'元の耳',round:'丸耳',lop:'垂れ耳',cat:'猫耳',long:'長い耳'},
 tail:{original:'元の形',bob:'丸い尾',curl:'巻き尾',plume:'ふさふさ',sway:'長い尾'},
 horns:{none:'なし',one:'一本角',two:'二本角'},
 wings:{none:'なし',leaf:'丸い羽',flight:'広げた羽'},
 hat:{none:'なし',cap:'ベレー帽',silk:'シルクハット'},
 bow:{none:'なし',neck:'蝶ネクタイ',head:'髪リボン'},
 prop:{none:'なし',flower:'花',board:'看板',heart:'ハート'},
 accent:{base:'本体と同じ',dark:'色 2',light:'色 3',bright:'色 4'},
 hand:{right:'正面で右',left:'正面で左'},
 rest:{keep:'そのまま',lower:'腕を下げる',tuck:'体に寄せる',sweep:'尾を下げる'}
};
export const hasAccent=s=>!!(s?.outfit?.accent&&s.outfit.accent!=='base'&&(s.outfit.hat||s.outfit.bow||s.outfit.prop));
export const contourKeys=['cheek','chin','brow','snout'];
export const canDress=s=>s?.mode==='shape'&&s.figureGuide==='cub'&&s.blobs?.length>=6&&s.branches?.[2]?.points?.length>1&&!s.targets?.length;
export const canRemodel=s=>!s?.locks?.length&&!s?.equations&&!s?.articulations?.length&&!s?.joint&&!s?.separations?.length;
const limits={loft:[80,135,100],propScale:[80,130,100],gripAngle:[-25,25,0],minimum:[1,24,12],...Object.fromEntries(contourKeys.map(k=>[k,[-100,100,0]]))};
export function checkWardrobe(s){
 const a=s.outfit;if(a==null)return;
 if(!canDress(s)||typeof a!=='object'||Array.isArray(a))throw Error('着せ替えには動物の作例を選んでください。');
 for(const [k,v] of Object.entries(a)){
  if((k==='prop'||k==='hat')&&v==='own'&&s.own?.[k])continue;
  if(Object.hasOwn(wardrobe,k)&&Object.hasOwn(wardrobe[k],v)&&typeof v==='string')continue;
  if(Object.hasOwn(limits,k)&&Number.isFinite(v)&&v>=limits[k][0]&&v<=limits[k][1])continue;
  if(k==='strengthen'&&typeof v==='boolean')continue;
  throw Error('作品アレンジの種類と数値を確認してください。');
 }
 if(a.ear&&!hasEars(s))throw Error('この動物に耳はありません。');
}
export function setOption(s,key,value){
 const wear=['prop','propScale','gripAngle','hand','hat','bow','accent','shirt','collar','pack','loft','fabric'].includes(key);
 if(!canDress(s)||!canRemodel(wear?{...s,articulations:null}:s))throw Error('動物を選び、関節・分割や固定の前に調整してください。');
 if(value!=='own')removeOwn(s,key);
 const a=s.outfit??={};
 if(Object.hasOwn(wardrobe,key)&&value===Object.keys(wardrobe[key])[0]||Object.hasOwn(limits,key)&&value===limits[key][2]||key==='strengthen'&&value===false)delete a[key];
 else a[key]=value;
 if(!a[key]&&s.kit?.parts?.includes(key)){
  const k=s.kit;k.parts=k.parts.filter(p=>p!==key);
  if(k.fits)delete k.fits[key];
  if(!k.parts.length&&!k.inlays.length&&!k.moving&&!s.articulations?.length)delete s.kit;
 }
 if(!Object.keys(a).length)delete s.outfit;
 checkWardrobe(s);
}
export function pointedEars(s){return s.outfit?.ear?s.outfit.ear==='cat':s.animal==='cat';}
export function hangingEars(s){return s.outfit?.ear?s.outfit.ear==='lop':s.animal==='dog';}
const axes=[0,1,2],clamp=x=>Math.max(0,Math.min(1,x));
const plus=(a,b,k=1)=>axes.map(i=>a[i]+b[i]*k);
const lerp=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k);
const box=(center,r)=>[-1,1].map(sign=>plus(center,r,sign));
const width=b=>b[3]/45;
const V=(b,p,k)=>p.map((x,i)=>x*k+(i<3?b[i]:0));
export function shapeOutfit(s,info){
 checkWardrobe(s);
 const a=s.outfit||{};
 if(!canDress(s))return;
 const [belly,head,nose,,,tail]=info.ellipsoids,u=belly[5]/35;
 info.taperEars=pointedEars(s);
 if(a.cheek||a.brow||a.chin)info.faceContour=[a.cheek||0,a.brow||0,a.chin||0].map(x=>x*.01);
 if(a.snout){
  const d=nose[4]*a.snout*.0034;nose[1]-=d;nose[4]+=d*1.42;
 }
 if(!s.outfit)return;
 let paw;
 const limb=info.tracks.filter(t=>t.key==='arm2'||t.key==='arm2m'||s.branches[+t.key.slice(3)]?.twinOf===2);
 for(const track of limb){
  const path=track.path,root=path[0],end=path.at(-1),sign=end[0]>=0?1:-1;
  const holds=!!a.prop&&(sign<0)===(a.hand==='left');
  const adjust=a.rest==='lower'||a.rest==='tuck';
  if(!adjust&&!holds)continue;
  const L=Math.max(12*u,path.reduce((sum,p,j)=>j?sum+Math.hypot(...axes.map(i=>p[i]-path[j-1][i])):0,0));
  const reach=Math.max(belly[3]*.52,Math.abs(root[0])+u*4);
  const x=holds?Math.max(reach+7*u,head[3]*.61):reach+(a.rest==='tuck'?0:4)*u;
  const y=holds?Math.min(-belly[4]*.5-3*u,-head[4]*.38):a.rest==='tuck'?-belly[4]*.28:-5*u;
  const z=holds?root[2]-L*.12:Math.max((info.floor??belly[2]-belly[5]/2)+end[3]*.65,root[2]-L*(a.rest==='tuck'?.59:.76));
  // Keep the root fixed, make the elbow lead the wrist and bend smoothly.
  const hand=[belly[0]+sign*x,belly[1]+y,z];
  path.forEach((p,i)=>{
   const t=i/(path.length-1),bend=Math.sin(Math.PI*t);
   for(const j of axes)p[j]=root[j]+(hand[j]-root[j])*t;
   p[0]+=sign*bend*(holds?2:1.5)*u;p[1]+=bend*(holds?3:1)*u;
  });
  if(holds)paw=path.at(-1);
 }
 if(a.prop&&!paw)throw Error('小物を持つ手が見つかりません。腕の左右設定を確認してください。');
 const custom=a.tail&&a.tail!=='original';
 let t=info.tracks.find(t=>t.key==='arm3'&&s.branches[3]?.anchor?.i===5);
 if(custom){
  const styles={
   bob:[[0,0,0,11],[0,3,1,16]],
   curl:[[0,0,0,10],[7,10,0,11],[19,12,3,11],[26,12,11,10],[24,12,20,10],[15,12,23,9],[10,12,18,8]],
   plume:[[0,0,0,11],[9,7,0,13],[20,8,5,18],[27,5,14,19],[29,2,21,14],[26,2,30,5]],
   sway:[[0,0,0,10],[7,7,-3,9],[15,9,-5,9],[25,7,-2,9],[31,3,9,8],[32,1,20,7],[28,0,26,7]]
  };
  const path=styles[a.tail].map(p=>V(tail,p,u));
  if(!t){t={key:'tail-style',k:3*u};info.tracks.push(t);}
  t.path=path;t.profile=null;
  if(!bird(s))tail.splice(3,3,10*u,10*u,10*u);
 }
 if(a.rest==='sweep'&&t){
  const path=t.path,root=path[0],floor=info.floor??belly[2]-belly[5]*.75;
  const tip=path.at(-1),drop=Math.max(0,root[2]-floor-tip[3]*.43);
  for(const [i,p] of path.entries()){
   const f=i/(path.length-1);
   p[0]=root[0]+(p[0]-root[0])*.65+u*f*4;
   p[1]=root[1]+Math.sin(f*1.7)*10*u;p[2]=root[2]-drop*f;
  }
  t.profile=null;
 }
 info.heldAt=paw;
}

// Compute the actual join with the parent ellipsoid. A thin tip is intentional,
// so compare the shorter diameter at the shoulder, not the end of the feature.
const ellipsoidLevel=(p,b)=>Math.hypot(...axes.map(i=>(p[i]-b[i])*2/b[i+3]));
function shoulder(path,b){
 for(let j=1;j<path.length;j++){
  const p=path[j-1],q=path[j];
  if(ellipsoidLevel(q,b)<1)continue;
  let lo=0,hi=1;
  for(let n=0;n<12;n++){
   const mid=(lo+hi)/2;
   if(ellipsoidLevel(lerp(p,q,mid),b)<1)lo=mid;else hi=mid;
  }
  return lerp(p,q,hi);
 }
 return path[0];
}
function hornPaths(s,head){
 const n=s.outfit?.horns,k=width(head),top=[head[0],head[1],head[2]+head[5]*.5];
 return (n==='one'?[0]:n==='two'?[-1,1]:[]).map(sign=>({
  name:sign===0?'角':sign<0?'左の角':'右の角',
  path:[V(top,[sign*7,-9,-6,10],k),V(top,[sign*10,-11,4,7],k),V(top,[sign*14,-9,13,3.6],k)]
 }));
}
export function rootSites(s,info){
 if(!canDress(s))return [];
 const [belly,head,,, ,tail]=info.ellipsoids,sites=[];
 const min=s.outfit?.minimum??12;
 function add(name,p,w,from,to){
  const diameter=Math.min(w*1.8,min);
  sites.push({name,p:p.slice(0,3),w,diameter:Math.max(w,diameter),from,to,thin:w<min-.001});
 }
 for(const {name,path} of hornPaths(s,head)){
  const p=shoulder(path,head);
  add(name,p,p[3],lerp(p,head,.24),lerp(p,path.at(-1),.45));
 }
 if(hasEars(s))for(const i of [4,3]){
  const b=info.ellipsoids[i],axis=earAxes(s,i)[2],dir=hangingEars(s)?-1:1;
  const low=plus(b,axis,-b[5]*.48*dir),hi=plus(b,axis,b[5]*.48*dir);
  const p=shoulder([low,hi],head);
  const r=clamp(Math.hypot(...axes.map(j=>p[j]-b[j]))/(b[5]*.5));
  const w=Math.min(b[3],b[4])*Math.max(.52,Math.sqrt(1-r*r));
  add(i===4?'左耳':'右耳',p,w,lerp(p,head,.18),lerp(p,hi,.4));
 }
 for(const t of info.tracks){
  const isTail=t.key==='tail-style'||t.key==='arm3'&&s.branches[3]?.anchor?.i===5;
  if(!isTail&&t.key!=='arm2'&&t.key!=='arm2m'&&s.branches[+t.key.slice(3)]?.twinOf!==2)continue;
  const path=t.path,p=shoulder(path,belly),name=isTail?'しっぽ':(path.at(-1)[0]<0?'左':'右')+(bird(s)?'の翼':'腕');
  add(name,p,p[3],lerp(p,belly,.2),lerp(p,path.at(-1),.26));
 }
 if(!bird(s)&&!sites.some(q=>q.name==='しっぽ'))add('しっぽ',tail,Math.min(tail[3],tail[5])*.84,lerp(tail,belly,.26),tail);
 return sites;
}

export function accents(s,info){
 if(!s.outfit||!canDress(s))return;
 const a=s.outfit,[belly,head]=info.ellipsoids,k=width(head),u=belly[5]/35;
 const push=(bounds,distance,blend)=>info.motifs.push({bounds,distance,blend});
 function oval(p,w,d,h,tilt=0,blend=.85*k){
  const c=Math.cos(tilt),sn=Math.sin(tilt),r=[w,d,h].map(v=>v/2);
  const bounds=box(p,[Math.hypot(c*r[0],sn*r[2]),r[1],Math.hypot(c*r[2],sn*r[0])]);
  push(bounds,(x,y,z)=>{
   x-=p[0];y-=p[1];z-=p[2];
   return (Math.hypot((x*c+z*sn)/r[0],y/r[1],(z*c-x*sn)/r[2])-1)*Math.min(...r);
  },blend);
 }
 function rod(p,q,w,v=w,b=.9*k){
  const bounds=[Math.min,Math.max].map((op,i)=>axes.map(j=>op(p[j],q[j])+(i?1:-1)*Math.max(w,v)/2));
  push(bounds,spanField([...p.slice(0,3),w],[...q.slice(0,3),v],null,1),b);
 }
 function slab(p,w,d,h,round){
  const r=[w/2,d/2,h/2];
  push(box(p,r),(x,y,z)=>{
   const dx=Math.abs(x-p[0])-r[0]+round,dy=Math.abs(y-p[1])-r[1]+round,dz=Math.abs(z-p[2])-r[2]+round;
   return Math.min(0,Math.max(dx,dy,dz))+Math.hypot(Math.max(0,dx),Math.max(0,dy),Math.max(0,dz))-round;
  },.8*k);
 }
 function disk(p,r,h){
  push(box(p,[r,r,h/2]),(x,y,z)=>Math.max(Math.hypot(x-p[0],y-p[1])-r,Math.abs(z-p[2])-h/2),.8*k);
 }
 // Local accent cuts are derived from the same centres as the geometry,
 // so a change of pose, side or scale needs no separate colour adjustment.
 function patch(name,center,w,h,depth,top=false){
  if(!a.accent)return;
  (info.trim??=[]).push({name,center,kind:'oval',width:w,height:h,depth,
   normal:top?[0,0,1]:[0,-1,0],ink:['base','dark','light','bright'].indexOf(a.accent)});
 }
 const crown=[head[0],head[1],head[2]+head[5]*(.5+.07*(a.brow||0)/100)];
 // Keep the detachable brim inside the space between upright ears.
 const crownScale=s.kit?.parts?.includes('hat')&&hasEars(s)&&!hangingEars(s)?k*.566:k;
 if(a.hat==='cap'){
  oval(V(crown,[0,-1,2],crownScale),35*crownScale,32*crownScale,17*crownScale,.13);
  oval(V(crown,[0,-14,.6],crownScale),30*crownScale,16*crownScale,5.8*crownScale);
  oval(V(crown,[-1,-1,10],crownScale),7*crownScale,7*crownScale,5*crownScale);
  patch('帽子',V(crown,[0,-3,1.5],crownScale),37*crownScale,44*crownScale,2.5*crownScale,true);
 }else if(a.hat==='silk'){
  disk(V(crown,[0,0,-.8],crownScale),18*crownScale,5*crownScale);
  disk(V(crown,[0,0,7],crownScale),11.6*crownScale,16*crownScale);
  patch('帽子',V(crown,[0,0,3],crownScale),26*crownScale,26*crownScale,1.6*crownScale,true);
 }
 for(const {path:[p,q,tip]} of hornPaths(s,head)){
  rod(p,q,p[3],q[3]);rod(q,tip,q[3],tip[3]);
 }
 if(a.wings)for(const sign of [-1,1]){
  const open=a.wings==='flight',y=belly[4]*.36;
  for(let i=0;i<3;i++){
   const h=open?9-i*6:3-i*4;
   const start=[belly[0]+sign*6*u,belly[1]+y,belly[2]+h*u*.4];
   const end=[belly[0]+sign*(open?36-i*6:20-i*3)*u,belly[1]+y+5*u,belly[2]+(open?h*1.8:h*1.9)*u];
   rod(start,end,12*u,(open?6:9)*u);
  }
 }
 if(a.bow){
  const hair=a.bow==='head';
  const mount=hair?[head[0]+head[3]*.27,head[1]-head[4]*.22,head[2]+head[5]*.32]:
   [belly[0],belly[1]-belly[4]*.36,belly[2]+belly[5]*.15];
  const p=[mount[0],hair?head[1]-head[4]*.46:Math.min(belly[1]-belly[4]*.52,head[1]-head[4]*.39)-k*4.4,mount[2]];
  rod(mount,p,9*k,8*k);
  for(const j of [-1,1]){
   rod(V(p,[j*2,0,0],k),V(p,[j*8,0,0],k),5*k,9*k);
   oval(V(p,[j*8,0,0],k),9*k,8*k,15*k,j*.19,.42*k);
  }
  oval(V(p,[0,-3,0],k),8*k,9*k,9*k);
  patch('リボン',p,32*k,18*k,1.0*k);
 }
 addAccessories(s,info,{rod,oval,crown,crownScale,u});
 if(a.prop&&a.prop!=='own'&&info.heldAt&&!(s.kitCore&&s.kit.parts.includes('prop'))){
  const [x,y,z,w]=info.heldAt,v=(a.propScale||100)*.01*u,sign=a.hand==='left'?-1:1;
  const p=[x,y-w*.3,z],angle=(a.gripAngle||0)*Math.PI/180;
  const along=(h,dx=0)=>V(p,[sign*(dx+h*Math.sin(angle)),0,h*Math.cos(angle)],v);
  if(a.prop==='heart'){
   for(const j of [-1,1])rod(along(0),along(10,j*5.5),6*v,12*v);
   patch('ハート',along(8),29*v,25*v,2*v);
  }else{
   const target=along(19);rod(along(-7),target,5.8*v,6*v);
   if(a.prop==='board'){
    slab(target,26*v,7*v,16*v,2*v);
    patch('看板',target,34*v,26*v,.6*v);
   }else{
    for(let i=0;i<5;i++){
     const t=i*Math.PI*.4;
     oval(V(target,[8*Math.sin(t),0,8*Math.cos(t)],v),9.6*v,8.2*v,9.6*v,0,.5*v);
    }
    oval(V(target,[0,-2.6,0],v),11*v,10*v,11*v);
    patch('花びら',target,28*v,28*v,1.9*v);
   }
  }
 }
 dressFigure(s,info,{oval,rod,slab});
 if(a.strengthen)for(const q of rootSites(s,info))if(q.thin){
  rod(q.from,q.p,q.diameter*.94,q.diameter,q.w*.21);
  rod(q.p,q.to,q.diameter,q.w*.82,q.w*.18);
 }
}
