import {Vector3} from 'three';
import {anchored,bindRoots,currentRow,isBranch,kinds,keyOf,partner,rowsOf,rounded} from './organic-edit.js';
import {axes,mirrorRow,onAxis,mirrorVector} from './organic-shapes.js';
import {organicProfile} from './organic-profile.js';

const vec=a=>new Vector3(...a);
const ref=h=>({kind:h.kind,i:h.i});
const branchId=kind=>Number(kind.slice(6));
const point=(v,d)=>[...v.toArray().map(rounded),d];
export function setSection(s,h,value){
 if(!currentRow(s,h)||h.kind==='blobs')throw Error('断面を変える中心線か枝の点を選んでください。');
 for(const i of new Set([h.i,partner(s,h)])){
  if(i<0)continue;
  const key=h.kind+'.'+i;
  if(value)(s.pointSections??={})[key]={...value};
  else if(s.pointSections)delete s.pointSections[key];
 }
 if(s.pointSections&&!Object.keys(s.pointSections).length)delete s.pointSections;
}
function slot(s){
 const branches=s.branches??=[];
 if(branches.length>=8)throw Error('枝は8本までです。');
 return branches;
}
function requireBranch(s,kind){
 const b=isBranch(kind)&&s.branches?.[branchId(kind)];
 if(!b)throw Error('編集したい枝の点を選んでください。');
 return b;
}
export function targetsFor(s,kind){
 if(!isBranch(kind))return [];
 return ['points','blobs',...Array.from({length:branchId(kind)},(_,i)=>'branch'+i)].flatMap(k=>
  rowsOf(s,k).map((_,i)=>({kind:k,i})));
}
export function attachEnd(s,kind,key,target){
 const b=requireBranch(s,kind);
 if(!['anchor','endAnchor'].includes(key))throw Error('接続する端を選んでください。');
 const i=key==='anchor'?0:b.points.length-1;
 if(target){
  if(!targetsFor(s,kind).some(a=>keyOf(target)===keyOf(a)))throw Error('先に作った線かふくらみの点を指定してください。');
  if(s.locks?.includes(kind+'.'+i))throw Error('接続する点の固定を解除してください。');
  b[key]=ref(target);
 }else delete b[key];
 bindRoots(s);
 return {kind,i};
}
// Retain the offset from the nearby parent station instead of snapping a
// picked face back to the centreline. A change to that station carries the pad.
function faceAnchor(s,p){
 if(s.targets?.length||s.outlines||s.equations)return;
 let match,score=Infinity;
 for(const kind of kinds(s))rowsOf(s,kind).forEach((q,i)=>{
  const delta=vec(p).sub(vec(q)),distance=delta.length(),r=Math.max(...q.slice(3))/2;
  if(distance>r*2.5+p[3])return;
  const cost=Math.abs(distance-r)+.18*distance;
  if(cost<score){score=cost;match={kind,i,offset:delta.toArray()};}
 });
 return match;
}
// Both contact pads overlap their picked face. End tangents follow the
// two normals, with a common lift for handles spanning edges or corners.
export function bridge(s,a,b,{diameter:d,length:l}){
 if(!(d>=.5&&d<=500&&l>=1&&l<=2000))throw Error('枝の直径は0.5〜500、高さは1〜2000 mmです。');
 const u=vec(a.point),v=vec(b.point),line=v.clone().sub(u),n=vec(a.normal).normalize(),m=vec(b.normal).normalize();
 if(!n.length()||!m.length()||line.length()<Math.max(.1,d*1.05))throw Error('直径より離れた2か所を選んでください。');
 const span=line.length();line.normalize();
 const lift=n.clone().add(m);
 lift.addScaledVector(line,-lift.dot(line));
 if(lift.length()<.05){
  lift.set(0,0,1);if(Math.abs(line.z)>.88)lift.set(0,1,0);
  lift.addScaledVector(line,-lift.dot(line));
 }
 lift.normalize();
 const t=Math.min(l*.7,span*.38),couple=Math.min(d*.22,span*.1);
 const cap=(o,r)=>point(o.clone().addScaledVector(r,-couple),d);
 const tangent=(o,r)=>point(o.clone().addScaledVector(r,t*.62).addScaledVector(lift,t*.38),d);
 const top=k=>point(u.clone().lerp(v,k).addScaledVector(lift,l*(k===.5?1:.9)),d);
 const pts=[cap(u,n),tangent(u,n),top(.17),top(.5),top(.83),tangent(v,m),cap(v,m)];
 const anchor=faceAnchor(s,pts[0]),endAnchor=faceAnchor(s,pts.at(-1));
 slot(s).push({points:pts,...(anchor?{anchor}:{}),...(endAnchor?{endAnchor}:{})});
 s.autoBlend??=true;
 return {kind:'branch'+(s.branches.length-1),i:3};
}

export function branchLinked(s,kind){
 return !!(requireBranch(s,kind).mirror??s.symmetric);
}
export function setLinked(s,kind,enabled){
 const b=requireBranch(s,kind);
 if(enabled&&b.points.every(p=>onAxis(s,p)))throw Error('枝の点を対称面から離すか、対称面の位置を変えてください。');
 b.mirror=!!enabled;
}
// A linked twin is generated from its source, never rounded a second time.
// Detaching materializes it as an ordinary branch with independent points.
export function duplicateBranch(s,h,reflect=false,angle=30,axis='Z'){
 const b=requireBranch(s,h.kind),list=slot(s),kind='branch'+list.length;
 if(!Number.isFinite(angle)||Math.abs(angle)>360||!axes['XYZ'.indexOf(axis)])throw Error('回転軸と角度を確認してください。');
 const origin=vec(b.points[0]),n=vec(axes['XYZ'.indexOf(axis)]);
 const points=b.points.map(p=>reflect?mirrorRow(s,p):point(vec(p).sub(origin).applyAxisAngle(n,angle*Math.PI/180).add(origin),p[3]));
 if(points.every((p,i)=>vec(p).distanceTo(vec(b.points[i]))<.01))throw Error('2本が重なります。回転軸・角度または対称面を変更してください。');
 // Transform the frame as well as the centres. This keeps an asymmetric
 // teardrop in the same orientation when a linked branch becomes editable.
 const basis=(b.basis||axes).map(a=>
  (reflect?mirrorVector(s,vec(a)):vec(a).applyAxisAngle(n,angle*Math.PI/180)).toArray());
 const copy={points,mirror:false,basis};
 for(const key of ['anchor','endAnchor'])if(b[key]&&(reflect||key==='anchor')){
  const a=b[key],p=points.at(key==='anchor'?0:-1);
  const source=currentRow(s,a),dest=reflect?mirrorRow(s,source):source;
  const i=rowsOf(s,a.kind).findIndex(q=>vec(dest).distanceTo(vec(q))<.0001);
  if(i>=0)copy[key]={kind:a.kind,i,...(a.offset?{offset:vec(p).sub(vec(dest)).toArray()}:{})};
 }
 if(reflect){
  // The linked reflected surface is now a branch in its own right. Keep
  // existing marks on the same side without changing their rest frames.
  const oldKey='arm'+branchId(h.kind)+'m',newKey='arm'+list.length;
  for(const layer of [...s.surface||[],...s.cuts||[],...s.regions||[],...s.motifs||[],...(s.maskStack||[]).filter(p=>p.path)])
   for(const pin of layer.pins||[])if(pin?.key===oldKey)pin.key=newKey;
  b.mirror=false;
 }
 list.push(copy);
 for(let i=0;i<points.length;i++){
  const e=s.pointSections?.[h.kind+'.'+i];if(!e)continue;
  s.pointSections[kind+'.'+i]={...e};
 }
 bindRoots(s);
 return {kind,i:h.i};
}

// Rotate a chain as a rigid group. Only a shared joint is stationary. Reject
// locked endpoints and bridges that would stretch, before mutating any point.
export function pose(s,h,{axis='Y',degrees=30,reverse=false,carryBlobs=true}={}){
 const row=currentRow(s,h),a=rowsOf(s,h?.kind),idx='XYZ'.indexOf(axis);
 if(!row||h.kind==='blobs')throw Error('関節にする中心線か枝の点を選んでください。');
 if(!axes[idx]||!Number.isFinite(degrees)||Math.abs(degrees)>360)throw Error('回転軸と曲げ角度を確認してください。');
 const pivot=vec(row),normal=vec(axes[idx]),rotation=degrees*Math.PI/180;
 const planned=new Map(),moved=new Set(),bases=new Map();
 const moves=p=>moved.has(p);
 const rotates=i=>reverse?i<h.i:i>h.i;
 const rotate=p=>vec(p).sub(pivot).applyAxisAngle(normal,rotation).add(pivot);
 function schedule(kind,i,pos){
  const p=rowsOf(s,kind)[i];
  if(pos.distanceTo(vec(p))<1e-9)return;
  if(s.locks?.includes(kind+'.'+i))throw Error('曲がる側に固定点があります。先に固定を解除してください。');
  if(pos.toArray().some(v=>Math.abs(v)>10000))throw Error('移動量が大きすぎます。');
  planned.set(p,pos.toArray());moved.add(p);
 }
 if(!a.some((_,i)=>rotates(i)))throw Error('曲げる側に点がありません。向きを反転してください。');
 const paired=partner(s,{kind:h.kind,i:0})>0;
 if(paired&&rotates(a.length-1-h.i))throw Error('左右連動の中心を越えます。曲げる側を反転するか、連動を解除してください。');
 for(let i=0;i<a.length;i++)if(rotates(i)){
  if(anchored(s,{kind:h.kind,i}))throw Error('接続した端を動かせません。向きを反転するか、端の接続を解除してください。');
  const pos=rotate(a[i]);
  if(s.symmetric&&h.kind==='points'&&!paired&&!onAxis(s,pos.toArray()))throw Error('対称面の外に曲がります。回転軸を変えるか、左右連動を解除してください。');
  schedule(h.kind,i,pos);
  if(paired)schedule(h.kind,a.length-1-i,vec(mirrorRow(s,pos.toArray())));
 }
 if(carryBlobs&&h.kind==='points'&&!s.symmetric){
  for(const [i,b] of s.blobs.entries()){
   const nearest=a.reduce((p,q)=>vec(q).distanceToSquared(vec(b))<vec(p).distanceToSquared(vec(b))?q:p);
   if(moves(nearest))schedule('blobs',i,rotate(b));
  }
 }
 for(const [j,b] of (s.branches||[]).entries()){
  const kind='branch'+j;
  if(kind===h.kind)continue;
  const anchors=[b.anchor,b.endAnchor].filter(Boolean).map(p=>currentRow(s,p));
  const anchor=anchors.find(moves);
  if(!anchor)continue;
  // A child of the mirrored half rotates about the reflected joint.
  const reflected=paired&&rotate(anchor).distanceTo(vec(planned.get(anchor)))>1e-5;
  const rotateChild=p=>reflected?vec(mirrorRow(s,rotate(mirrorRow(s,p)).toArray())):rotate(p);
  for(const p of anchors)if(rotateChild(p).distanceTo(vec(planned.get(p)||p))>.0001)throw Error('両端の接続で枝の長さが変わります。片方の接続を解除してください。');
  const origin=rotateChild([0,0,0]);
  bases.set(b,(b.basis||axes).map(v=>rotateChild(v).sub(origin).toArray()));
  b.points.forEach((p,i)=>schedule(kind,i,rotateChild(p)));
 }
 if(!planned.size&&degrees)throw Error('回転軸上に点があります。別の軸を選んでください。');
 for(const [row,pos] of planned)row.splice(0,3,...pos);
 for(const [b,basis] of bases){
  b.basis=basis;
  for(const end of ['anchor','endAnchor'])if(b[end]?.offset){
   b[end].offset=vec(b.points.at(end==='anchor'?0:-1)).sub(vec(currentRow(s,b[end]))).toArray();
  }
 }
 bindRoots(s);
 organicProfile(s);
 return h;
}
