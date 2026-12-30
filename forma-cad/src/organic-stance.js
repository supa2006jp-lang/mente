import {currentRow,rowsOf,kinds,keyOf,partner,fixed,bindRoots,rounded,isBranch} from './organic-edit.js';
import {reach,endpoint} from './organic-reach.js';
import {mirrorRow,onAxis,planeOf} from './organic-shapes.js';
import {group,button,note,select,textField,toggle,block} from './organic-fields.js';

const radius=(h,p)=>p[h.kind==='blobs'?5:3]/2;
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
function choices(s){
 const out=[];
 for(const kind of kinds(s)){
  const rows=rowsOf(s,kind),blob=kind==='blobs',arm=isBranch(kind);
  if(!rows?.length||kind==='points'&&s.equations)continue;
  for(const i of blob?rows.keys():[rows.length-1,0]){
   const h={kind,i},key=keyOf(h),p=rows[i];
   if(fixed(s,h)||!blob&&!endpoint(s,h))continue;
   // Moving a parent ellipsoid alone would pull its connected limbs out.
   if(blob&&(s.branches||[]).some(b=>[b.anchor,b.endAnchor].some(a=>keyOf(a)===key)))continue;
   const j=partner(s,h);
   if(j>i)continue;
   const twin=j>=0&&j!==i||arm&&(s.branches[+kind.slice(6)].mirror??s.symmetric)&&!onAxis(s,p);
   const name=(blob?'ふくらみ '+(i+1):(arm?'枝 '+(+kind.slice(6)+1):'中心線')+(i?' の先端':' の始点'))+
    (twin?'（左右一緒）':'');
   const r=radius(h,p),bottom=p[2]-r;
   out.push({key,h,p,twin,blob,r,bottom,name:name+'　足裏 Z '+rounded(Math.max(bottom,s.floorZ??-Infinity))+' mm'});
  }
 }
 return out.sort((a,b)=>a.bottom-b.bottom);
}
function chain(s,h){
 const rows=rowsOf(s,h.kind),paired=partner(s,{kind:h.kind,i:0})>0,step=h.i?-1:1;
 const pts=[rows[h.i]];
 for(let i=h.i+step;i>=0&&i<rows.length;i+=step){
  if(paired&&pts.length>=Math.ceil(rows.length/2))break;
  pts.push(rows[i]);if(fixed(s,{kind:h.kind,i}))break;
 }
 if(pts.length<3)return null;
 return {base:pts.at(-1),length:pts.slice(1).reduce((l,q,i)=>l+distance(q,pts[i]),0)};
}
export function footChoices(s,t){
 const list=choices(s);
 const first=list.find(c=>c.key===t.footA)||list[0];
 const other=first&&!first.twin?list.filter(o=>o!==first&&!o.twin&&(o.blob||o.h.kind!==first.h.kind)):[];
 const second=other.find(o=>o.key===t.footB)||other[0];
 const feet=[first,second].filter(Boolean);
 const trim=t.footTrim??.7;
 let suggested=feet.length?Math.min(...feet.map(a=>a.bottom))+trim:0;
 if(Math.abs(suggested)<4)suggested=0;
 for(const a of feet){
  const limb=!a.blob&&chain(s,a.h);
  if(limb)suggested=Math.max(suggested,limb.base[2]-limb.length-a.r+trim);
 }
 suggested=Math.ceil(suggested*100-1e-6)/100||0;
 const z=t.footFloor??s.floorZ??suggested;
 return {list,other,feet,trim,z,suggested};
}
export function standUp(original,t,center){
 let s=structuredClone(original);bindRoots(s);
 // The levelling buttons explicitly offer to return to equal leg lengths.
 // Remove only the leg modifiers, preserving asymmetric arms and the pose.
 if(s.limbRatios?.legs){
  delete s.limbRatios.legs;
  if(!Object.keys(s.limbRatios).length)delete s.limbRatios;
 }
 const {feet,trim,z,suggested}=footChoices(s,t);
 if(!feet.length||!feet[0].twin&&feet.length<2)throw Error('両足を選んでください。枝には根元・膝・足先の3点が必要です。');
 if(!Number.isFinite(z)||Math.abs(z)>10000||!Number.isFinite(trim)||trim<.1||trim>5||feet.some(f=>trim>f.r*.6))
  throw Error('接地する高さと、ならす量（0.1〜5 mm、足半径の60%以内）を確認してください。');
 if(feet[0].twin&&Math.abs(planeOf(s).n[2])>1e-7)throw Error('左右一緒の脚は、対称面を垂直にしてください。');
 const a=feet[0].p,b=feet[1]?.p||mirrorRow(s,a),mid=[(a[0]+b[0])/2,(a[1]+b[1])/2];
 const span=Math.hypot(b[0]-a[0],b[1]-a[1]),spread=t.footSpan??100;
 if(span<.1||!(spread>=50&&spread<=200))throw Error('左右の足の位置と開き（50〜200%）を確認してください。');
 const offset=[0,1].map(i=>t.footCenter!==false&&center?center[i]-mid[i]:0);
 if(feet[0].twin){
  const {n}=planeOf(s),dot=n[0]*offset[0]+n[1]*offset[1];
  for(let i=0;i<2;i++)offset[i]-=dot*n[i];
 }
 const wanted=feet.map(f=>{
  const q=mid.map((p,i)=>p+offset[i]+(f.p[i]-p)*spread/100);
  q.push(z+f.r-trim);return q;
 });
 for(const [i,f] of feet.entries()){
  const p=reachableGoal(wanted[i],s,f);
  if(f.blob){
   const j=partner(s,f.h);
   if(distance(f.p,p)>f.r*1.5)throw Error('ふくらみが胴から離れるおそれがあります。足元に近い高さか狭い開きを指定してください。');
   if(j===f.h.i&&!onAxis(s,p))throw Error('対称面上のふくらみを横に動かせません。');
   currentRow(s,f.h).splice(0,3,...p);
   if(j>=0&&j!==f.h.i)s.blobs[j].splice(0,3,...mirrorRow(s,p));
  }else{
   const next=reach(s,f.h,p,{ikPole:t.footPole||'auto',carryBlobs:false});
   if(next.miss>.025||distance(currentRow(next.s,f.h),p)>.025)throw Error('指定の高さに届きません。床を '+suggested+' mm 付近にするか、足の開きを変えてください。');
   s=next.s;
  }
 }
 // A second leg must not have moved the first through an anchored child.
 const final=feet.map(f=>currentRow(s,f.h));
 if(final.some((p,i)=>Math.abs(p[2]-wanted[i][2])>.025))throw Error('脚どうしが接続されています。独立した脚を選び直してください。');
 const right=final[1]||mirrorRow(s,final[0]);
 if(Math.hypot(final[0][0]-right[0],final[0][1]-right[1])<.5)throw Error('足が重なりました。間隔を広げてください。');
 // Never silently slice across the abdomen or another limb.
 const allowed=new Set(feet.flatMap(f=>[f.key,f.h.kind+'.'+partner(s,f.h)]));
 for(const kind of kinds(s))for(const [i,p] of rowsOf(s,kind).entries()){
  const h={kind,i};
  if(!allowed.has(keyOf(h))&&p[2]-radius(h,p)<z-.15&&(original.floorZ??-Infinity)<z-.15)
   throw Error('足以外にも床より低い部分があります。床を下げるか脚を選び直してください。');
 }
 s.floorZ=z;s.flatFeet=true;return s;
 function reachableGoal(p,model,f){
  if(f.blob)return p;
  const c=chain(model,f.h);
  if(!c)throw Error('足先から固定点までに3点必要です。膝の固定を確認してください。');
  const {base,length}=c,dz=p[2]-base[2];
  if(Math.abs(dz)>length+1e-6)throw Error('脚が床に届きません。床の高さを '+suggested+' mm 付近にしてください。');
  const max=Math.sqrt(Math.max(0,length*length-dz*dz)),d=Math.hypot(p[0]-base[0],p[1]-base[1]);
  if(d>max)for(let i=0;i<2;i++)p[i]=base[i]+(p[i]-base[i])*max/d;
  return p;
 }
}
export function contactStatus(s,t,mesh){
 if(s.limbRatios?.legs)return '左右の脚の長さが違います。両足を接地するには、脚の長さをそろえてください。';
 if(!s.flatFeet||s.floorZ==null||!mesh?.vertices)return '';
 const {feet}=footChoices(s,t);
 if(!feet.length||!feet[0].twin&&feet.length!==2)return '';
 const ends=feet.map(a=>[a.p,a.r]);
 if(feet[0].twin)ends.push([mirrorRow(s,feet[0].p),feet[0].r]);
 const touched=ends.map(([p,r])=>{
  let hits=0;
  for(let i=0;i<mesh.vertices.length;i+=3){
   const v=mesh.vertices;
   if(Math.abs(v[i+2]-s.floorZ)<.03&&Math.hypot(v[i]-p[0],v[i+1]-p[1])<=r*1.15&&++hits>=3)return true;
  }
  return false;
 });
 return touched.every(Boolean)?'両足の下に接地面あり':'接地を確認できない足があります。ならす量と向きを調整してください。';
}
export function stancePanel(s,t){
 const {list,other,feet,trim,z}=footChoices(s,t);
 const items=opts=>opts.map(c=>[c.key,c.name]);
 const valid=feet.length===2||feet[0]?.twin;
 const setup=valid?group(textField('footFloor','床の高さ Z（mm）',z)+textField('footTrim','ならす量（mm）',trim)+textField('footSpan','開き（%）',t.footSpan??100))+
  select('footPole','膝の曲がる方向',t.footPole||'auto',[['auto','元の向き'],...['X','-X','Y','-Y'].map(a=>[a,a+' 方向'])])+
  toggle('footCenter','重心の下へ両足を寄せる',t.footCenter!==false)+
  group(button('footSuggest','床の高さを自動設定')+button('stand',s.limbRatios?.legs?'脚の長さをそろえて接地':'両足を接地'))+
  note((s.limbRatios?.legs?'左右別の脚の長さを解除してから、':'')+'脚の長さを保って関節を曲げ、床より下を平らにします。開きは届く範囲まで。適用後、青い接地範囲に赤い点が入るか確認してください。'):
  note('根元・膝・足先の3点以上がある枝を2本、または左右対称の枝を用意します。独立したふくらみも選べます。「基本」のこぐまで試せます。');
 return block('両足をそろえる',(list.length?select('footA','足 1',feet[0].key,items(list)):'')+
  (other.length?select('footB','足 2',feet[1].key,items(other)):'')+setup);
}
