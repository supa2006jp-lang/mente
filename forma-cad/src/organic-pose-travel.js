import {checkLimits,readLimits,lockedBends} from './organic-pose-bend.js';
import {bentParts,requestPose} from './organic-kit-kinematics.js';
import {pinKeys,pinPose,samePose} from './organic-pose-pins.js';
import {kitContacts} from './organic-kit-contact.js';
import {poseScale} from './organic-kit-pose-balance.js';

const zero=[0,0,0];
export function travelPath(parts,poses,feet){
 if(!Array.isArray(poses)||poses.length<2||poses.length>17)throw Error('つなぐポーズを2〜17個選んでください。');
 const rows=poses.map(p=>{
  const angles=requestPose(p.angles,parts),lower=p.lower??0;
  if(!Number.isFinite(lower)||lower<0||lower>10000)throw Error('腰を下げる量を確認してください。');
  if(p.limits)checkLimits(parts,angles,readLimits(parts,p.limits));
  if(p.lock&&!feet)throw Error('足裏を固定できる脚がありません。');
  return {...p,angles,lower,pinned:pinKeys(parts,p.pinned)};
 });
 const keys=parts.filter(p=>p.joint).map(p=>p.key);
 const distance=(a,b)=>Math.max(Math.abs(a.lower-b.lower),...keys.flatMap(k=>(a.angles[k]||zero).map((v,j)=>Math.abs(v-(b.angles[k]||zero)[j]))));
 const segments=rows.slice(1).map((b,i)=>{
  const a=rows[i],lock=a.lock&&b.lock;
  const limits=lock?lockedBends(parts,b.angles,lockedBends(parts,a.angles,a.limits)):a.limits;
  const pins=a.pinned.filter(k=>b.pinned.includes(k)&&samePose(parts,a,b,[k]));
  const released=!!a.lock!==!!b.lock||a.pinned.length!==pins.length||b.pinned.length!==pins.length;
  const at=time=>{
   if(time<=0)return a;if(time>=1)return b;
   const t=time*time*(3-2*time),angles={},lower=a.lower+(b.lower-a.lower)*t;
   for(const k of keys)angles[k]=(a.angles[k]||zero).map((v,j)=>v+((b.angles[k]||zero)[j]-v)*t);
   const p={joint:a.joint,axis:a.axis,pinned:pins,...(lock?feet.solve(angles,lower,limits):{angles,lower,lock:false})};
   return pins.length?pinPose(parts,a,p,pins):p;
  };
  return {a,b,at,pins,released,length:distance(a,b)};
 });
 const end=segments.length;
 const at=time=>{
  if(!Number.isFinite(time))throw Error('再生位置を確認してください。');
  const i=Math.max(0,Math.min(end-1,Math.floor(time)));return segments[i].at(time-i);
 };
 return {segments,distance,end,at};
}

// Sample the actual interpolation, including non-linear planted feet.
// Every step is bounded in both angular and translation space. Retain only
// short reports, not one copy of the mesh per sample.
export function* inspectTravel(parts,poses,feet,weights,inspect,payload){
 const path=travelPath(parts,poses,feet);
 const calc=inspect?null:poseScale(parts,()=>weights,()=>payload);
 const check=inspect||((p)=>{
  const m=bentParts(parts,p.angles,p.lower),r=calc(m),hits=[];
  kitContacts(parts,m,false,(i,j)=>{if(hits.length<4)hits.push(parts[i].name+' × '+parts[j].name);});
  return {hits,risk:!r.stable?'fall':r.angle<6?'near':'',margin:r.margin};
 });
 let pose=path.at(0);
 const frames=[{t:0,...check(pose)}];
 for(const [i,s] of path.segments.entries()){
  const steps=Math.max(20,Math.ceil(s.length*1.5));
  let t=0;
  for(let j=1;j<=steps;j++){
   const goal=j/steps;
   while(t<goal-1e-12){
    let u=goal,p=s.at(u);
    while(path.distance(pose,p)>1.00001){
     if(u-t<1e-10)throw Error('区間 '+(i+1)+' で固定位置を保ったまま滑らかに動かせません。間の姿勢を追加するか固定を解除してください。');
     u=(t+u)/2;p=s.at(u);
    }
    t=u;pose=p;
    frames.push({t:i+t,...check(p)});
    if(frames.length>9000)throw Error('変化が大きいため、ポーズ数を減らして確認してください。');
    yield {progress:(i+t)/path.end};
   }
  }
 }
 return {frames};
}
export function travelAlerts(frames){
 const flag=f=>[f.hits.length>0,f.risk==='fall',f.risk==='near'];
 const labels=['接触','転倒の恐れ','余裕小'],alerts=[];
 for(let i=0;i<frames.length;i++){
  const prev=i?flag(frames[i-1]):[],next=flag(frames[i]);
  const names=labels.filter((_,j)=>next[j]&&!prev[j]);
  if(names.length)alerts.push({i,t:frames[i].t,label:names.join('・'),danger:next[0]||next[1]});
 }
 return alerts;
}
