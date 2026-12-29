import {Quaternion,Vector3} from 'three';
import {fixed,partner,currentRow,rowsOf,bindRoots} from './organic-edit.js';
import {axes,mirrorRow,onPlane,planeOf} from './organic-shapes.js';
const vec=p=>new Vector3(...p),epsilon=1e-8;
function unit(p,fallback){
 return p.lengthSq()<1e-16?fallback.clone():p.normalize();
}
const transverse=(p,n)=>p.clone().addScaledVector(n,-p.dot(n));
function pole(points,dir,option,plane){
 let best=new Vector3();
 if(option&&option!=='auto'){
  const a=axes['XYZ'.indexOf(option.at(-1))];
  if(a)best=transverse(vec(a).multiplyScalar(option[0]==='-'?-1:1),dir);
 }
 if(best.length()<epsilon)for(const v of points.slice(1,-1)){
  const q=transverse(v.clone().sub(points[0]),dir);
  if(q.lengthSq()>best.lengthSq())best=q;
 }
 if(plane){
  const across=dir.clone().cross(plane);
  return across.multiplyScalar(across.dot(best)<0?-1:1).normalize();
 }
 if(best.length()<epsilon)best=transverse(vec(axes[Math.abs(dir.z)>.9?0:2]),dir);
 return best.normalize();
}

// Two segments have a closed-form solution. For longer chains pin each end
// in turn and restore distances, using a bend hint to escape straight poses.
export function reachPoints(rows,goal,bend='auto',plane=null){
 if(rows.length<3||!goal.slice(0,3).every(Number.isFinite))throw Error('動かせる点が3個以上必要です。');
 const p=rows.map(vec),base=p[0].clone(),last=vec(goal),n=p.length-1;
 const lengths=p.slice(1).map((v,i)=>v.distanceTo(p[i]));
 if(lengths.some(l=>l<.001))throw Error('隣の点を少し離してください。');
 const max=lengths.reduce((a,b)=>a+b,0),min=Math.max(0,2*Math.max(...lengths)-max);
 const dir=unit(last.clone().sub(base),unit(p[n].clone().sub(base),unit(p[1].clone().sub(base),vec(axes[0]))));
 const wanted=last.distanceTo(base),distance=Math.min(max,Math.max(min,wanted,epsilon));
 const target=base.clone().addScaledVector(dir,distance),hint=pole(p,dir,bend,plane);
 if(distance>=max-epsilon||min>epsilon&&distance<=min+epsilon){
  const big=lengths.indexOf(Math.max(...lengths));
  for(let i=1;i<=n;i++)p[i]=p[i-1].clone().addScaledVector(dir,lengths[i-1]*(distance>=max-epsilon||i-1===big?1:-1));
 }else if(n===2){
  const [a,b]=lengths,x=(a*a-b*b+distance**2)/(2*distance);
  p[1]=base.clone().addScaledVector(dir,x).addScaledVector(hint,Math.sqrt(Math.max(0,a*a-x*x)));
  p[n]=target;
 }else{
  const straight=p.slice(1,-1).every(v=>transverse(v.clone().sub(base),dir).length()<.0001);
  const arc=.33*Math.sqrt(max*max-distance*distance);
  if(straight||bend!=='auto')for(let i=1;i<n;i++)
   p[i]=base.clone().lerp(target,i/n).addScaledVector(hint,arc*Math.sin(Math.PI*i/n));
  for(let iter=0;iter<180;iter++){
   p[n]=target.clone();
   for(let i=n-1;i>=0;i--)p[i]=p[i+1].clone().addScaledVector(unit(p[i].clone().sub(p[i+1]),hint),lengths[i]);
   p[0]=base.clone();
   for(let i=1;i<=n;i++)p[i]=p[i-1].clone().addScaledVector(unit(p[i].clone().sub(p[i-1]),dir),lengths[i-1]);
   if(p[n].distanceToSquared(target)<1e-12)break;
  }
 }
 return {positions:p.map(v=>v.toArray()),miss:p[n].distanceTo(last)};
}
export function endpoint(s,h){
 const a=rowsOf(s,h?.kind);
 return !!a&&h.kind!=='blobs'&&a.length>=3&&(h.i===0||h.i===a.length-1)&&!fixed(s,h);
}
export function reach(original,h,next,tool={}){
 if(!endpoint(original,h))throw Error('固定されていない線の端を選んでください。');
 const {kind}=h,s=structuredClone(original),a=rowsOf(s,kind);
 const paired=partner(s,{kind,i:0})>0,planar=partner(s,{kind,i:0})===0;
 const step=h.i?1:-1,indices=[h.i];
 for(let i=h.i-step;i>=0&&i<a.length;i-=step){
  if(paired&&indices.length>=Math.ceil(a.length/2))break;
  indices.unshift(i);if(fixed(s,{kind,i}))break;
 }
 if(indices.length<3)throw Error('端から固定点までに3点必要です。固定を解除するか、点を追加してください。');
 const chain=indices.map(i=>a[i]),goal=planar?onPlane(s,next):next;
 const {positions,miss}=reachPoints(chain,goal,tool.ikPole,planar?vec(planeOf(s).n):null);
 const motions=new Map();
 function place(key,i,to,q){
  const prev=rowsOf(original,key)[i],v=rowsOf(s,key)[i];
  const dest=vec(to);
  if(dest.distanceTo(vec(prev))>.000001&&fixed(s,{kind:key,i})&&!key.startsWith('branch'))throw Error('動かす側に固定点があります。');
  if(s.locks?.includes(key+'.'+i)&&dest.distanceTo(vec(prev))>.000001)throw Error('つながっている枝に固定点があります。');
  if(to.some(x=>!Number.isFinite(x)||Math.abs(x)>10000))throw Error('点の移動範囲を超えます。');
  v.splice(0,3,...to);
  motions.set(prev,{q,move:p=>vec(p).sub(vec(prev)).applyQuaternion(q).add(dest)});
 }
 const turn=(i,j,rows,points)=>new Quaternion().setFromUnitVectors(vec(rows[i]).sub(vec(rows[j])).normalize(),vec(points[i]).sub(vec(points[j])).normalize());
 const before=indices.map(i=>rowsOf(original,kind)[i]);
 for(let j=1;j<indices.length;j++){
  const i=indices[j];
  place(kind,i,positions[j],turn(j,j-1,before,positions));
  if(paired){
   const other=positions.map(p=>mirrorRow(s,p));
   place(kind,a.length-1-i,other[j],turn(j,j-1,before.map(p=>mirrorRow(s,p)),other));
  }
 }
 if(kind==='points'&&!s.symmetric&&tool.carryBlobs!==false)for(const [i,p] of original.blobs.entries()){
  const nearest=original.points.reduce((a,b)=>vec(a).distanceToSquared(vec(p))<=vec(b).distanceToSquared(vec(p))?a:b);
  const change=motions.get(nearest);
  if(change)place('blobs',i,change.move(p).toArray(),change.q);
 }
 for(const [i,b] of (s.branches||[]).entries()){
  const key='branch'+i;if(kind===key)continue;
  const anchors=[b.anchor,b.endAnchor].filter(Boolean);
  const change=anchors.map(e=>motions.get(currentRow(original,e))).find(Boolean);
  if(!change)continue;
  for(const e of anchors){
   if(change.move(currentRow(original,e)).distanceTo(vec(currentRow(s,e)))>.0001)
    throw Error('両端が接続された枝を引っ張るため動かせません。片端の接続を解除してください。');
   if(e.offset)e.offset=vec(e.offset).applyQuaternion(change.q).toArray();
  }
  b.basis=(b.basis||axes).map(p=>vec(p).applyQuaternion(change.q).toArray());
  original.branches[i].points.forEach((p,j)=>place(key,j,change.move(p).toArray(),change.q));
 }
 bindRoots(s);
 return {s,miss};
}
