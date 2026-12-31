import {lockedBends} from './organic-pose-bend.js';
import {bentParts,requestPose} from './organic-kit-kinematics.js';
import {pinPose} from './organic-pose-pins.js';
import {kitContacts} from './organic-kit-contact.js';

// Collect pair identities, not labels (left and right can have identical
// names). A pre-existing contact may be backed out of, but after it clears
// the same pair must stop the next movement.
function contacts(parts,pose){
 const pairs=new Map();
 kitContacts(parts,bentParts(parts,pose.angles,pose.lower),false,(i,j)=>pairs.set(i+','+j,parts[i].name+' × '+parts[j].name));
 return pairs;
}
const zeros=[0,0,0];

export function* sweepPose(parts,from,to,feet,probe=p=>contacts(parts,p)){
 const a=requestPose(from.angles,parts),b=requestPose(to.angles,parts);
 const keys=[...new Set([...Object.keys(a),...Object.keys(b)])];
 const fixed=from.lock&&to.lock;
 const limits=fixed?lockedBends(parts,b,lockedBends(parts,a,from.limits)):from.limits;
 function at(t){
  const angles={},lower=(from.lower||0)*(1-t)+(to.lower||0)*t;
  for(const k of keys)angles[k]=(a[k]||zeros).map((v,i)=>v+((b[k]||zeros)[i]-v)*t);
  const p=fixed?feet.solve(angles,lower,limits):{angles,lower,lock:false};
  return from.pinned?.length?pinPose(parts,from,p):p;
 }
 const distance=(p,q)=>Math.max(Math.abs((p.lower||0)-(q.lower||0)),...keys.flatMap(k=>(p.angles[k]||zeros).map((v,i)=>Math.abs((q.angles[k]||zeros)[i]-v))));
 const length=distance(from,to);
 if(length<1e-8)return {pose:to};
 const baseline=probe(from);
 const firstNew=p=>{
  const pairs=probe(p);
  for(const [key,name] of pairs)if(!baseline.has(key))return name;
  for(const k of baseline.keys())if(!pairs.has(k))baseline.delete(k);
 };
 const steps=Math.ceil(length);
 let t=0,pose=from;
 for(let i=1;i<=steps;i++){
  const target=i/steps;
  while(t<target-1e-12){
   let u=target,p=u===1?to:at(u);
   // Subdivide the high angular velocity next to a fully straight leg.
   while(distance(pose,p)>1.00001&&u-t>1e-10){u=(t+u)/2;p=at(u);}
   let hit=firstNew(p);
   if(hit){
    while(distance(pose,p)>.09999&&u-t>1e-10){
     const mid=(t+u)/2,m=at(mid),block=firstNew(m);
     if(block){u=mid;p=m;hit=block;}else{t=mid;pose=m;}
     yield {progress:t};
    }
    return {pose,hit};
   }
   t=u;pose=p;
   yield {progress:t};
  }
 }
 return {pose:to};
}

// Each request supersedes the previous one. The model stays at the last
// checked pose while the next segment is tested. A long slider jump never
// blocks cancellation and never displays an unchecked endpoint.
export function stopController(parts,feet,notify,accept){
 let frame=0,work=null;
 function cancel(){if(frame)cancelAnimationFrame(frame);frame=0;work=null;}
 function advance(){
  frame=0;const started=performance.now();
  do{
   const row=work.next();
   if(row.done){work=null;accept(row.value);return;}
   if(performance.now()-started>=16){
    notify(Math.round(row.value.progress*100));frame=requestAnimationFrame(advance);return;
   }
  }while(work);
 }
 return {cancel,pending:()=>!!work,run(a,b){cancel();work=sweepPose(parts,a,b,feet);advance();}};
}
