// Intersect the actual hatched material, including separate islands and voids,
// with a line on which coordinate "axis" is fixed. Return intervals on the other axis.
export function sectionMaterial(triangles,axis,fixed){
 const spans=[],other=1-axis;
 for(const tri of triangles){
  let low=Infinity,high=-Infinity;
  for(let i=0;i<3;i++){
   const a=tri[i],b=tri[(i+1)%3];
   if((a[axis]>fixed)===(b[axis]>fixed))continue;
   const t=(fixed-a[axis])/(b[axis]-a[axis]);
   const hit=a[other]+(b[other]-a[other])*t;
   low=Math.min(low,hit);high=Math.max(high,hit);
  }
  if(high>low+1e-8)spans.push([low,high]);
 }
 spans.sort((a,b)=>a[0]-b[0]);
 const runs=[];
 for(const span of spans){
  const prev=runs.at(-1);
  if(prev&&prev[1]+.00001>=span[0])prev[1]=Math.max(prev[1],span[1]);
  else runs.push(span);
 }
 return runs;
}

// A folded cutting tool introduces a spurious edge exactly at a bend.
// Only suppress the intervals solid on BOTH flanks. A real step or the
// portion of a hole seen only from one side must remain visible.
export function clearSectionSeams(view,steps,station){
 const axis=Math.abs(station[0])>.99?0:1,other=1-axis;
 const joins=steps.map(t=>{
  const at=t.at*station[axis];
  const left=sectionMaterial(view.triangles,axis,at-.0001),right=sectionMaterial(view.triangles,axis,at+.0001);
  const spans=[];
  for(let i=0,j=0;i<left.length&&j<right.length;){
   const a=left[i],b=right[j],lo=Math.max(a[0],b[0]),hi=Math.min(a[1],b[1]);
   if(hi-lo>.0001)spans.push([lo,hi]);
   if(a[1]<b[1])i++;else j++;
  }
  return {at,spans};
 });
 function trim(d){
  let previous;
  return d.replace(/[MLACQZ][^MLACQZ]*/gi,cmd=>{
   const a=previous,b=cmd.slice(1).trim().split(/[\s,]+/).slice(-2).map(Number);
   previous=b;
   if(!a||cmd[0]!=='L'||Math.abs(b[axis]-a[axis])>.00002)return cmd;
   const join=joins.find(j=>Math.abs(j.at-b[axis])<.00002);
   if(!join)return cmd;
   const lo=Math.min(a[other],b[other]),hi=Math.max(a[other],b[other]),keep=[];
   let start=lo;
   for(const [u,v] of join.spans){
    if(v<=start||u>=hi)continue;
    if(u>start+.0003)keep.push([start,u]);
    start=Math.max(start,v);
   }
   if(start===lo)return cmd;
   if(start<hi-.0003)keep.push([start,hi]);
   const xy=t=>(axis?[t,b[axis]]:[b[axis],t]).join(' ');
   return keep.map(([u,v])=>'M '+xy(u)+' L '+xy(v)+' ').join('')+'M '+b.join(' ')+' ';
  }).trim();
 }
 for(const k of ['visible','hidden'])view[k]=view[k].map(trim).filter(d=>/[LACQ]/i.test(d));
}
