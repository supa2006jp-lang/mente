import {Vector3} from 'three';
import {dimensions,axisOf} from './organic-articulation-plan.js';

const degrees=180/Math.PI;
const clamp=v=>Math.max(-1,Math.min(1,v));
const wrap=t=>Math.atan2(Math.sin(t),Math.cos(t));

// In a side view angles are measured from the downward vertical. Solve
// both segments at their actual rest lengths, including the bend already
// present in the sculpt. The ankle cancels both rotations so the ENTIRE
// foot stays still, not just one contact vertex.
function leg(chain){
 const [a,b,c]=chain.map(p=>dimensions(p.joint.spec));
 if(![a,b,c].every(j=>j.axis==='z-'&&axisOf(j.facing)===axisOf(a.facing)))return;
 const k=axisOf(a.facing);
 const link=(p,q)=>{
  const u=q.center[k]-p.center[k],w=p.center[2]-q.center[2];
  return {d:Math.hypot(u,w),t:Math.atan2(u,w),w,u};
 };
 const A=link(a,b),B=link(b,c),rest=link(a,c);
 if(A.w<=.1||B.w<=.1)return;
 const sign=[a,b,c].map(j=>j.facing[1]==='+'?1:-1);
 const dir=Math.abs(B.t-A.t)>.0001?Math.sign(B.t-A.t):sign[1];
 const keys=chain.map(p=>p.key);
 function angles(lower,required){
  if(lower===0)return [0,0,0];
  const h=rest.w-lower,d=Math.hypot(h,rest.u);
  if(h<=0||d<Math.abs(A.d-B.d)||d>A.d+B.d+1e-7)return;
  const desired=required?sign[1]*required:dir;
  // For a pre-bent leg the opposite branch would jump at zero.
  if(Math.abs(B.t-A.t)>.0001&&desired!==dir)return;
  const turn=desired*Math.acos(clamp((d*d-A.d*A.d-B.d*B.d)/(2*A.d*B.d)));
  const upper=Math.atan2(rest.u,h)-Math.atan2(B.d*Math.sin(turn),A.d+B.d*Math.cos(turn));
  const x=wrap(upper-A.t),y=wrap(turn-B.t+A.t);
  const result=[x,y,-x-y].map((n,i)=>degrees*n*sign[i]);
  return result.every(v=>Number.isFinite(v)&&Math.abs(v)<=90)?result:null;
 }
 return {keys,height:rest.w,root:new Vector3(...a.center),angles};
}

export function footLock(parts){
 const byKey=new Map(parts.map(p=>[p.key,p])),legs=[];
 if(parts.some(p=>p.base))return null;
 for(const foot of parts){
  if(foot.joint?.spec.kind!=='ankle')continue;
  const middle=byKey.get(foot.joint.parent),top=byKey.get(middle?.joint?.parent);
  if(!middle?.joint||!top?.joint||top.joint.parent!=='main')return null;
  const pair=top.joint.spec.kind+'-'+middle.joint.spec.kind;
  if(!['hip-knee','shoulder-elbow'].includes(pair))return null;
  const row=leg([top,middle,foot]);if(!row)return null;
  legs.push(row);
 }
 if(!legs.length)return null;
 const keys=new Set(legs.flatMap(p=>p.keys));
 if(keys.size!==legs.length*3)return null;
 // A missing foot must not be translated through the floor with the
 // torso. A pair of shoulders in a biped still belongs to the arms.
 const quadruped=legs.some(l=>byKey.get(l.keys[0]).joint.spec.kind==='shoulder');
 const chains=quadruped?['hip','knee','shoulder','elbow']:['hip','knee'];
 if(parts.some(p=>chains.includes(p.joint?.spec.kind)&&!keys.has(p.key)))return null;
 const soles=legs.map(l=>byKey.get(l.keys[2]).box?.min.z);
 const floor=Math.min(...soles),bottom=byKey.get('main')?.box?.min.z;
 if(Number.isFinite(floor)&&soles.some(z=>z>floor+.0001))return null;
 const center=legs.reduce((p,q)=>p.add(q.root),new Vector3()).multiplyScalar(1/legs.length);
 let lo=0,hi=Math.min(...legs.map(p=>p.height));
 if(Number.isFinite(bottom-floor))hi=Math.min(hi,Math.max(0,bottom-floor));
 for(let i=0;i<28;i++){
  const middle=(lo+hi)/2;
  if(legs.every(p=>p.angles(middle)))lo=middle;else hi=middle;
 }
 const max=Math.floor(lo*10)/10;
 if(max<=0)return null;
 function solve(old,lower,limits={}){
  if(!Number.isFinite(lower)||lower<0||lower>max+1e-8)throw Error('足裏を固定できる高さにしてください。');
  const angles={...old};
  for(const l of legs){
   const values=l.angles(lower,limits[l.keys[1]]);
   if(!values)throw Error('足裏の位置を保てません。下げる量か、肘・膝の曲げる向きを確認してください。');
   for(let i=0;i<3;i++)angles[l.keys[i]]=[values[i],0,0];
  }
  return {angles,lower,lock:true};
 }
 return {keys,center,count:legs.length,max,solve};
}
