import {clampBend} from './organic-pose-bend.js';
import {Vector3} from 'three';
import {dimensions} from './organic-articulation-plan.js';
import {bentParts} from './organic-kit-kinematics.js';

const limit=v=>Math.min(90,Math.max(-90,v));
// Use the actual end piece. On a one-piece arm the handle sits toward
// the hand. On a multi-link leg only the foot gets a target.
export function reachTargets(parts){
 const parents=new Set(parts.filter(p=>p.joint).map(p=>p.joint.parent));
 const byKey=new Map(parts.map(p=>[p.key,p])),out=[];
 for(const [index,part] of parts.entries()){
  if(!part.joint||parents.has(part.key))continue;
  const q=dimensions(part.joint.spec);
  if(!['shoulder','hip','elbow','knee','wrist','ankle'].includes(q.kind))continue;
  const chain=[];
  for(let p=part;p?.joint&&chain.length<4;p=byKey.get(p.joint.parent)){
   if(!['shoulder','hip','elbow','knee','wrist','ankle'].includes(p.joint.spec.kind))break;
   chain.unshift(p);
  }
  const v=part.vertices,n=new Vector3(...q.n),center=new Vector3(...q.center);
  const point=new Vector3(),tip=new Vector3();let d=0;
  for(let j=0;j<v.length;j+=3)d=Math.max(d,point.fromArray(v,j).sub(center).dot(n));
  let count=0;
  for(let j=0;j<v.length;j+=3){
   const h=point.fromArray(v,j).sub(center).dot(n);
   if(h>=d*.62){tip.add(point.add(center));count++;}
  }
  if(!count||d<.1)continue;
  tip.multiplyScalar(1/count);
  out.push({index,part,chain,tip});
 }
 return out;
}
// A small damped least-squares solve in the plane parallel to the screen.
// Every forward pass uses the same joint order as the collision checker.
// Neither twist nor any joint outside this limb is consumed by dragging.
export function reachPose(target,initial,matrix,right,up,dx,dy,limits={}){
 if(![dx,dy].every(Number.isFinite))throw Error('手足の移動量を確認してください。');
 const {chain,tip}=target,rows=chain.map(p=>({...p}));
 // A manually rigged limb can start at the waist. Use its parent's
 // current orientation as a fixed root for this solve.
 const part=rows[0];part.joint={...part.joint,parent:'main'};
 const pose={},axes=[];
 for(const p of rows){
  pose[p.key]=initial[p.key]?.slice()||[0,0,0];
  pose[p.key][0]=clampBend(pose[p.key][0],limits[p.key]);
  const hinge=['elbow','knee'].includes(p.joint.spec.kind);
  const foot=p.joint.spec.kind==='ankle';
  axes.push([p.key,0,hinge ? 2 : foot ? .32 : 1],[p.key,1,hinge ? .13 : foot ? .27 : 1]);
 }
 const point=()=>{
  const m=bentParts(rows,pose).at(-1),q=tip.clone().applyMatrix4(m);
  if(matrix)q.applyMatrix4(matrix);
  return [q.dot(right),q.dot(up)];
 };
 const start=point(),goal=[start[0]+dx,start[1]+dy];
 const error=p=>Math.hypot(goal[0]-p[0],goal[1]-p[1]);
 let p=start,best=error(p),solution=structuredClone(pose);
 const hinge=chain.find(p=>['knee','elbow'].includes(p.joint.spec.kind));
 if(hinge&&chain.length>=2){
  // In a straight limb a first-order solve can take up all shortening
  // with lateral swing. Seed a bend toward the socket window and let
  // the projected error drive the final angles, including sideways reach.
  const root=new Vector3(...part.joint.spec.center);
  if(matrix)root.applyMatrix4(matrix);
  const dist=p=>Math.hypot(p[0]-root.dot(right),p[1]-root.dot(up));
  const len=dist(start),shorten=Math.max(0,len-dist(goal));
  if(len>1&&shorten>.02){
   const k=pose[hinge.key],sign=limits[hinge.key]||(k[0]<-3?-1:1);
   const bend=sign*Math.min(32,.72*Math.acos(Math.max(0,1-shorten/len))*180/Math.PI,shorten*6);
   k[0]=limit(k[0]+bend);
   if(hinge.key!==part.key){
    const a=pose[part.key];
    a[0]=limit(a[0]+(part.joint.spec.facing===hinge.joint.spec.facing?-1:1)*bend*.62);
   }
   p=point();
  }
 }
 for(let i=0;i<20&&best>.025;i++){
  let aa=.00075,bb=.00075,ab=0;
  const cols=axes.map(([key,j,gain])=>{
   const value=pose[key][j],step=value>89?-.2:.2;
   pose[key][j]=value+step;
   const at=point();pose[key][j]=value;
   const a=(at[0]-p[0])/step,b=(at[1]-p[1])/step;
   aa+=a*a*gain;bb+=b*b*gain;ab+=a*b*gain;
   return {row:pose[key],j,gain,a,b,sign:j?0:limits[key]};
  });
  const u=goal[0]-p[0],v=goal[1]-p[1],det=aa*bb-ab*ab;
  const x=(bb*u-ab*v)/det,y=(aa*v-ab*u)/det;
  const delta=cols.map(({gain,a,b})=>gain*(a*x+b*y)),k=11/Math.max(11,...delta.map(Math.abs));
  let moved=0;
  cols.forEach(({row,j,sign},index)=>{
   const value=clampBend(limit(row[j]+k*delta[index]),sign);moved+=Math.abs(row[j]-value);row[j]=value;
  });
  p=point();const e=error(p);
  if(e<best){best=e;solution=structuredClone(pose);}
  if(moved<.002)break;
 }
 for(const [id,v] of Object.entries(solution))pose[id]=v.map((a,i)=>i===2||a===initial[id]?.[i]?a:Math.round(a));
 return {angles:pose,residual:error(point())};
}
