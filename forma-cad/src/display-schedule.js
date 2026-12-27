// Scheduling estimates never enter geometry calculations. Saved triangle
// counts can badly underestimate the cost of a curved sweep. Look at a
// bounded prefix of the native surface table for high-order spline patches.
export function displayEstimate(o){
 const data=o.brep,triangles=o.triangles.length/3;
 const start=data.indexOf('Surfaces ');
 let curved=0;
 if(start>=0){
  const table=data.slice(start,start+131072).split('Triangulations',1)[0];
  for(const m of table.matchAll(/^9 [01] [01] [01] [01] (\d{1,2}) (\d{1,2}) (\d{1,5}) (\d{1,5}) /gm)){
   curved+=Math.sqrt(m[3]*m[4])*m[1]*m[2];
   if(curved>6000)break;
  }
 }
 return 1+triangles*.034+Math.min(500,data.length/3200)+Math.min(1700,curved*.52);
}
const slot=({featureIndex,outputIndex})=>featureIndex+':'+outputIndex;
export function displayWorkCosts(entries,plan,samples){
 const identity=new Map(),times=new Map(),estimates=new Map();
 for(const pair of Array.isArray(samples)?samples:[]){
  if(!Array.isArray(pair))continue;
  const [k,value]=pair;
  if(Number.isFinite(value)&&value>0&&value<=300000)times.set(k,value);
 }
 if(plan)entries.forEach((e,i)=>identity.set(slot(e),plan.shapes.get(plan.keys[i])));
 let learned=0;
 function cost(e){
  if(estimates.has(e))return estimates.get(e);
  const measured=times.get(identity.get(slot(e)));
  if(measured)learned++;
  const value=measured||displayEstimate(e.output);
  estimates.set(e,value);
  return value;
 }
 function observations(results){
  const updates=[];
  for(const result of results){
   for(const [f,o,ms] of result.costs||[]){
    const key=identity.get(f+':'+o);
    if(key&&Number.isFinite(ms)&&ms>0)updates.push([key,ms]);
   }
  }
  return updates;
 }
 return {cost,observations,learned:()=>learned};
}

// Group native sources once, even across different visibility classes.
// When one copy is on screen the whole group gets its best priority.
function classifier(view){
 const selected=new Set(view?.selected),away=new Set(view?.outside),hidden=new Set(view?.hidden);
 return group=>{
  let tier=3;
  for(const {output:{id}} of group){
   if(selected.has(id))return 0;
   tier=Math.min(tier,hidden.has(id)?3:away.has(id)?2:1);
  }
  return tier;
 };
}
export function partitionDisplay(entries,count,cost=entry=>displayEstimate(entry.output),view){
 if(!entries.length||count<1)return [];
 const byShape=new Map(),tier=classifier(view);
 for(const entry of entries){
  const key=entry.output.brep;
  if(!byShape.has(key))byShape.set(key,[]);
  byShape.get(key).push(entry);
 }
 const groups=[...byShape.values()].map(batch=>{
  let weight=0;
  const settings=new Set();
  for(const entry of batch){
   const key=JSON.stringify(entry.output.displayMesh||null);
   if(!settings.has(key)){settings.add(key);weight+=cost(entry);}
  }
  return {weight,batch,priority:tier(batch)};
 });
 groups.sort((a,b)=>a.priority-b.priority||b.weight-a.weight);
 const result=[];
 for(let p=0;p<=3;p++){
  const rows=groups.filter(g=>g.priority===p);
  if(!rows.length)continue;
  // Large jobs keep their own reply, so a long computation never holds
  // smaller results hostage. Fill only lighter bins with additional work.
  const n=Math.min(rows.length,Math.max(1,Math.ceil(count*rows.length/groups.length)));
  const bins=rows.slice(0,n);
  for(const item of rows.slice(n)){
   const lane=bins.reduce((a,b)=>a.weight<=b.weight?a:b);
   lane.batch.push(...item.batch);
   lane.weight+=item.weight;
  }
  result.push(...bins.map(bin=>bin.batch));
 }
 return result;
}

export function scheduleDisplay(entries,count,cost,getView,quick){
 let view=getView?.();
 const batches=partitionDisplay(entries,Math.max(1,count*12),cost,view);
 const tier=classifier(view);
 const deferred=batches.reduce((n,b)=>n+(tier(b)>=2?b.length:0),0);
 if(quick&&batches.length>count){
  // Let the parent produce one small *visible* result while the helpers
  // start. Never take an off-screen shape from the end of the queue.
  const first=tier(batches[0]);
  let i=0;
  while(i+1<batches.length&&tier(batches[i+1])===first)i++;
  if(i>=count){
   const [last]=batches.splice(i,1),key=last.at(-1).output.brep;
   const a=last.filter(e=>e.output.brep===key),b=last.filter(e=>e.output.brep!==key);
   if(b.length)batches.splice(i,0,b);
   batches.splice(count-1,0,a);
  }
 }
 function refresh(cursor){
  const next=getView?.();
  if(next===view||cursor>=batches.length-1)return;
  view=next;
  const rank=classifier(view);
  const rest=batches.slice(cursor).map(batch=>({batch,p:rank(batch)})).sort((a,b)=>a.p-b.p);
  for(const [i,row] of rest.entries())batches[cursor+i]=row.batch;
 }
 return {batches,deferred,refresh};
}
