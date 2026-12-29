import {codedName} from './production-records.js';
import {rounded} from './trial-core.js';
export function pickedNumbers(groups,names){
 return groups.flatMap((group,index)=>group.members.map(r=>({frame:index+1,code:r.code,id:r.id,
  name:codedName(r.id,names.get(r.id)),width:rounded(r.width,2),height:rounded(r.height,2)})))
  .sort((a,b)=>a.frame-b.frame||Number(a.code)-Number(b.code));
}
