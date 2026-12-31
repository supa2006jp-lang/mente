import {bentParts,requestPose} from './organic-kit-kinematics.js';
import {pinPose,pinChain} from './organic-pose-pins.js';
import {kitContacts} from './organic-kit-contact.js';
import {checkLimits,readLimits} from './organic-pose-bend.js';

export function rangeBands(samples){
 const bands=[];
 for(const {angle,state} of samples){
  const last=bands.at(-1);
  if(last?.state===state&&last.end===angle-1)last.end=angle;
  else bands.push({start:angle,end:angle,state});
 }
 return bands;
}
// Compare only pairs whose relative transform may change. An unrelated
// collision elsewhere must not colour the whole fan red.
export function* inspectRange(parts,pose,probe){
 const {joint,axis}=pose,k=Number(axis),angles=requestPose(pose.angles,parts);
 if(!parts.some(p=>p.joint&&p.key===joint)||![0,1,2].includes(k))throw Error('調べる関節と回転軸を選んでください。');
 const limits=readLimits(parts,pose.limits);
 const group=new Set([joint]);
 for(let prev=-1;prev!==group.size;){
  prev=group.size;
  for(const p of parts)if(group.has(p.joint?.parent||p.owner))group.add(p.key);
 }
 const moves=parts.map(p=>group.has(p.key)),pinned=!!pose.pinned?.length;
 // A pinned extremity under the selected joint stays still while its
 // upper and lower segments counter-rotate. These segments also need
 // testing against the rest of the moving subtree, including clothing.
 const motion=moves.map(m=>m?joint:'');
 if(pinned)for(const key of pose.pinned){
  if(!group.has(key))continue;
  const chain=pinChain(parts,key);
  if(chain.length!==3)continue;
  for(const [i,p] of parts.entries()){
   const owner=p.joint?p.key:p.owner;
   if(owner===key)motion[i]='';
   else if(chain.some(c=>c.key===owner))motion[i]=owner;
  }
 }
 const test=probe||((p)=>{
  const hits=[];
  kitContacts(parts,bentParts(parts,p.angles,p.lower),false,(i,j)=>{
   if(hits.length<3)hits.push(parts[i].name+' × '+parts[j].name);
  },(i,j)=>motion[i]!==motion[j]);
  return hits;
 });
 const samples=[];
 for(let angle=-90;angle<=90;angle++){
  const row=angles[joint]?.slice()||[0,0,0];row[k]=angle;
  let p={...pose,angles:{...angles,[joint]:row}},reason='';
  try{
   checkLimits(parts,p.angles,limits);
   if(pinned){
    p=pinPose(parts,pose,p);
    checkLimits(parts,p.angles,limits);
   }
  }catch(e){reason=e.message;}
  const hits=reason?[]:test(p),state=reason?'limited':hits.length?'hit':'free';
  samples.push({angle,state,reason:reason||hits.join('、')});
  yield {progress:(angle+91)/181};
 }
 return {samples,bands:rangeBands(samples)};
}
