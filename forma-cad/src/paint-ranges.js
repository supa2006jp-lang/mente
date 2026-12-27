// A paint operation records runs of face numbers in print-part coordinates.
// Ranges use an exclusive end. An absent range list means full validation.
function merge(runs){
 const ranges=[];
 for(const {start,count} of runs.sort((a,b)=>a.start-b.start)){
  const last=ranges.at(-1);
  if(last&&start<=last[1])last[1]=Math.max(last[1],start+count);
  else ranges.push([start,start+count]);
 }
 return ranges;
}
const equalMap=(a,b)=>a.size===b.size&&[...a].every(([k,v])=>b.has(k)&&b.get(k)===v);

export function createPaintTracker(){
 let last;
 return function plan(parts,settings){
  const palette=settings.palette,overrides=settings.bodySlots,areas=[...settings.regionSlots];
  const previous=last&&last.palette===palette&&equalMap(overrides,last.overrides)?last:null;
  const before=previous?.areas||[],changed=new Map();
  let shared=0;
  while(shared<before.length&&shared<areas.length&&
   before[shared][0]===areas[shared][0]&&before[shared][1]===areas[shared][1])shared++;
  if(previous){
   for(const [region] of [...before.slice(shared),...areas.slice(shared)]){
    for(const run of region.runs){
     if(!changed.has(run.index))changed.set(run.index,[]);
     changed.get(run.index).push(run);
    }
   }
  }
  const ranges=new Map(),append=shared===before.length;
  if(previous)for(const [index,p] of parts.entries()){
   if(previous.parts[index]!==p)continue;
   const runs=changed.get(index)||[];
   if(!runs.length){ranges.set(index,[]);continue;}
   const n=p.triangles.length/3;
   // A historical stroke may also affect the children of a subdivided face.
   // The ordinary replay handles those inherited assignments exactly.
   if(p.brushParents&&runs.some(r=>(r.limit??p.brushBaseCount??n)<n))continue;
   ranges.set(index,merge(runs));
  }
  const track={previous:previous?.layers,ranges,append,shared,
   commit(layers){last={parts:parts.slice(),areas,palette,overrides:new Map(overrides),layers};}
  };
  return track;
 };
}

// Rebuild just the touched portion of a run-length encoded print layer.
// Adjacent runs of the same value are joined after undo/erase as well.
export function colorRuns(length,read,previous,ranges){
 const out=[];
 function add(start,end,value){
  if(value==null||value<0||end<=start)return;
  const last=out.at(-1);
  if(last&&last.value===value&&last.start+last.count===start)last.count+=end-start;
  else out.push({start,count:end-start,value});
 }
 function scan(a,b){
  for(let i=a;i<b;){
   const start=i,value=read(i++);
   while(i<b&&value===read(i))i++;
   add(start,i,value);
  }
 }
 if(!previous||!ranges){scan(0,length);return out;}
 if(!ranges.length)return previous;
 let ptr=0,cursor=0;
 function retain(end){
  while(ptr<previous.length){
   const r=previous[ptr],stop=r.start+r.count;
   if(r.start>=end)break;
   add(Math.max(r.start,cursor),Math.min(end,stop),r.value);
   if(stop>end)break;
   ptr++;
  }
 }
 for(const [a,b] of ranges){retain(a);scan(a,b);cursor=b;}
 retain(length);
 return out;
}

// Summary of the actual slots used by a body, independent of the number
// of triangles in unchanged regions. Keep spool identity even for equal RGB.
export function countPaintedFaces(part,slots,override,palette,filaments,previous,ranges){
 const delta=previous&&ranges&&previous.counts.length===filaments.length;
 const counts=delta?previous.counts.slice():new Array(filaments.length).fill(0);
 let changed=delta?previous.changed:0;
 function apply(values,i,sign){
  const shade=(part.faceColors?.[i]??part.color).toLowerCase();
  const raw=values?.[i],slot=raw>=0?raw:override??palette.get(shade);
  counts[slot]+=sign;
  if(filaments[slot]!==shade)changed+=sign;
 }
 if(!delta){
  if(!slots&&!part.faceColors){
   const n=part.triangles.length/3;
   apply(slots,0,n);
  }else for(let i=0;i<part.triangles.length/3;i++)apply(slots,i,1);
 }else for(const [start,end] of ranges)for(let i=start;i<end;i++){
  apply(previous.slots,i,-1);apply(slots,i,1);
 }
 return {counts,changed,slots};
}
