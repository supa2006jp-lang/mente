import {Matrix4,Quaternion,Vector3} from 'three';
import {bentParts} from './organic-kit-kinematics.js';
import {targetLimb,pinChain} from './organic-pose-pins.js';
import {checkLimits,clampBend} from './organic-pose-bend.js';

const origin=p=>new Vector3(...p.joint.spec.center);
const vec=p=>new Vector3(...p);
const normalOf=plane=>{
 if(![plane?.normal,plane?.point].every(p=>Array.isArray(p)&&p.length===3&&p.every(x=>Number.isFinite(x)&&Math.abs(x)<=1e6))||Math.hypot(...plane.normal)<.001)
  throw Error('吸着する平面と高さを確認してください。');
 return vec(plane.normal).normalize();
};
function contactParts(parts,target){
 const key=target.part.key;
 return parts.filter(p=>p.key===key||p.owner===key);
}
// Support function on the real mesh, including the sole and coloured inserts.
// A tip/ankle centre is generally well inside the part and is not a contact.
function support(parts,m,n){
 const a=m.elements;
 const x=a[0]*n.x+a[1]*n.y+a[2]*n.z,y=a[4]*n.x+a[5]*n.y+a[6]*n.z,z=a[8]*n.x+a[9]*n.y+a[10]*n.z;
 let d=Infinity,count=0;
 const center=new Vector3(),pt=new Vector3();
 for(const {vertices:v} of parts)for(let i=0;i<v.length;i+=3){
  const h=v[i]*x+v[i+1]*y+v[i+2]*z;
  if(h<d-1e-5){d=h;count=0;center.set(0,0,0);}
  if(h<=d+1e-5){count++;center.add(pt.fromArray(v,i));}
 }
 if(!count)throw Error('接触面がありません。');
 const point=center.divideScalar(count).applyMatrix4(m);
 const min=d+a[12]*n.x+a[13]*n.y+a[14]*n.z;
 return {point:point.addScaledVector(n,min-point.dot(n)),min};
}
export function planeGap(parts,target,matrices,plane){
 const n=normalOf(plane);
 const {point,min}=support(contactParts(parts,target),matrices[target.index],n);
 return {point,gap:min-vec(plane.point).dot(n)};
}
function rigidSolve(parts,target,pose,matrices,plane){
 const {chain}=target,[first,mid,last]=chain;
 const n=normalOf(plane),p=vec(plane.point),A=origin(first),B=origin(mid),C=origin(last);
 const m=matrices[target.index],s=A.clone().applyMatrix4(matrices[parts.indexOf(first)]);
 const l=A.distanceTo(B),r=B.distanceTo(C);
 const rotation=new Quaternion().setFromRotationMatrix(m).normalize();
 if(last.joint.spec.kind==='ankle'&&plane.align!==false){
  // Swing the neutral sole normal onto the plane, retaining the current yaw.
  const up=new Vector3(0,0,1).applyQuaternion(rotation);
  rotation.premultiply(new Quaternion().setFromUnitVectors(up,n));
 }
 const center=C.clone().applyMatrix4(m);
 const goal=new Matrix4().makeRotationFromQuaternion(rotation).setPosition(center)
  .multiply(new Matrix4().makeTranslation(-C.x,-C.y,-C.z));
 const patch=support(contactParts(parts,target),goal,n);
 const shift=p.clone().sub(patch.point);
 if(!plane.exact)shift.copy(n).multiplyScalar(p.dot(n)-patch.min);
 center.add(shift);
 // The wrist centre must lie on both the contact plane (offset by
 // the actual hand thickness) and the spherical shell of joint reach.
 const relative=center.clone().sub(s),h=relative.dot(n);
 if(Math.abs(h)>l+r+1e-7)return;
 const v=relative.projectOnPlane(n),d=v.length(),max=Math.sqrt(Math.max(0,(l+r)**2-h*h)),min=Math.sqrt(Math.max(0,(l-r)**2-h*h));
 const dist=Math.min(max,Math.max(min,d));
 if(Math.abs(dist-d)>1e-6){
  if(plane.exact||d<1e-8)return;
  center.addScaledVector(v,dist/d-1);
 }
 goal.setPosition(center.sub(C.clone().applyQuaternion(rotation)));
 return targetLimb(parts,chain,pose,matrices,goal);
}
// One-piece hands and paws without a wrist have no independent end
// orientation. Minimise only the signed gap while retaining all twist.
function shortSolve(parts,target,pose,plane){
 const angles=structuredClone(pose.angles);
 const err=()=>planeGap(parts,target,bentParts(parts,angles,pose.lower),plane).gap;
 const axes=target.chain.flatMap(p=>{
  angles[p.key]??=[0,0,0];
  return [0,1].map(i=>({row:angles[p.key],i,sign:i?0:pose.limits?.[p.key]}));
 });
 const clamp=(x,sign)=>clampBend(Math.max(-90,Math.min(90,x)),sign);
 for(let pass=0;pass<28;pass++){
  const gap=err();
  if(Math.abs(gap)<.0005)return {...pose,angles};
  let norm=0;
  const slopes=axes.map(({row,i,sign})=>{
   const a=row[i],step=a>=89||sign===-1&&a>=-1?-.4:.4;
   row[i]=clamp(a+step,sign);
   const slope=(err()-gap)/(row[i]-a||1);row[i]=a;norm+=slope*slope;return slope;
  });
  if(norm<1e-12)break;
  const k=Math.min(Math.abs(gap)/norm,14/Math.max(...slopes.map(Math.abs)))*Math.sign(gap);
  axes.forEach(({row,i,sign},j)=>row[i]=clamp(row[i]-k*slopes[j],sign));
 }
}
export function snapLimb(parts,target,pose,plane){
 normalOf(plane);
 const chain=target.chain,keys=new Set(chain.map(p=>p.key));
 if(pose.lock&&target.part.joint.spec.kind==='ankle'||pose.pinned?.some(k=>pinChain(parts,k).some(q=>keys.has(q.key))))
  throw Error('この手足の固定を解除してから吸着してください。');
 const matrices=bentParts(parts,pose.angles,pose.lower);
 const full=chain.length===3&&pinChain(parts,target.part.key).length===3;
 if(!full&&plane.exact)throw Error('この手足は関節が少ないため、位置の指定を外して面だけに合わせてください。');
 const next=full?rigidSolve(parts,target,pose,matrices,plane):shortSolve(parts,target,pose,plane);
 if(!next)throw Error('選んだ面に届きません。位置の指定を外すか、高さ・曲げる向き・姿勢を調整してください。');
 checkLimits(parts,next.angles,pose.limits);
 const actual=bentParts(parts,next.angles,next.lower),contact=planeGap(parts,target,actual,plane);
 if(Math.abs(contact.gap)>.002||plane.exact&&contact.point.distanceTo(vec(plane.point))>.02)
  throw Error('手足の接触位置を合わせられません。面の位置か向きを変えてください。');
 if(plane.contains&&!plane.contains(contact.point))throw Error('接触点が選択した面から外れます。面の手前に手足を移すか、面上の別の位置を選んでください。');
 return {pose:next,contact};
}
