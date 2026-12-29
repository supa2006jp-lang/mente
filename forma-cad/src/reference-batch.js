// Use consistent normals (or parallel straight edges), not just proximity.
// A close tie is intentionally left for the designer to resolve.
const length=v=>Math.hypot(...v);
const unit=v=>v?.length===3&&length(v)>1e-7?v.map(x=>x/length(v)):null;
const aligned=(a,b)=>a&&b?a.reduce((sum,v,i)=>sum+v*b[i],0):0;
const direction=ends=>ends?.length===6?unit(ends.slice(3).map((x,k)=>x-ends[k])):null;
export function bestReplacement(slot,rows,normal){
 const edge=slot.kind==='edge',axis=edge?direction(slot.highlight):unit(normal||slot.original?.normal);
 if(!axis)return null;
 const matches=rows.filter(r=>{
  const other=edge?direction(r.points):unit(r.normal);
  return (edge?Math.abs(aligned(axis,other)):aligned(axis,other))>.995&&Number.isFinite(r.distance);
 }).sort((a,b)=>a.distance-b.distance);
 const [first,second]=matches;
 if(!first||second&&second.distance-first.distance<Math.max(.05,first.distance*.1))return null;
 if(edge&&first.distance>Math.max(1,length(slot.highlight.slice(3).map((x,i)=>x-slot.highlight[i]))*.55))return null;
 return {bodyId:slot.bodyId,point:first.point,...(!edge?{normal:first.normal}: {})};
}
export function unambiguousBatch(slots,suggest){
 const key=r=>r.bodyId+'|'+r.point.map(n=>Math.round(n*100000)).join(',');
 const proposed=slots.map(slot=>slot.kept||slot.replacement?null:suggest(slot));
 const all=new Map();
 for(const [i,slot] of slots.entries()){
  for(const r of slot.kept||[slot.replacement||proposed[i]])if(r?.point)all.set(key(r),(all.get(key(r))||0)+1);
 }
 return proposed.map(r=>r&&all.get(key(r))===1?r:null);
}
