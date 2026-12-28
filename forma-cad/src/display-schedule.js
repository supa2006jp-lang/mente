// Scheduling estimates never enter geometry calculations. Saved triangle
// counts can badly underestimate the cost of a curved sweep. Look at a
// bounded prefix of the native surface table for high-order spline patches.
function profile(o){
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
 const facets=1+triangles*.034+Math.min(500,data.length/3200);
 const patches=Math.min(1700,curved*.52);
 // Bucket similar amounts of work, independently of filenames or body IDs.
 const kind=patches>facets?'spline':data.length>triangles*64?'native':'mesh';
 const estimate=facets+patches;
 return {estimate,group:kind+':'+Math.floor(Math.log2(estimate)/2)};
}
export function displayEstimate(o){return profile(o).estimate;}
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
 const scales=new Map();
 function cost(e){
  const id=slot(e);
  if(!estimates.has(id)){
   const measured=times.get(identity.get(id));
   if(measured)learned++;
   estimates.set(id,measured?{estimate:measured}:profile(e.output));
  }
  return estimates.get(id).estimate;
 }
 // Learn only from native timings (which exclude WASM startup, transfers
 // and time in the queue). A single unusually slow operation is bounded.
 // Exact history for an identical native source always takes precedence.
 function observe(batch,result){
  if(!result?.costs?.length||result.placedParts||result.warnings?.length)return false;
  let changed=false;
  const members=new Set(batch.map(slot));
  for(const [f,o,elapsed] of result.costs){
   const id=f+':'+o,p=estimates.get(id);
   if(!p?.group||!members.delete(id)||!Number.isFinite(elapsed)||elapsed<=0||elapsed>300000)continue;
   const scale=scales.get(p.group)||{sum:1,n:1};
   scale.sum+=Math.min(3,Math.max(.25,elapsed/p.estimate));
   scale.n++;scales.set(p.group,scale);changed=true;
  }
  return changed;
 }
 function predict(e){
  const base=cost(e),scale=scales.get(estimates.get(slot(e)).group);
  return scale?base*scale.sum/scale.n:base;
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
 return {cost,observations,learned:()=>learned,observe,predict};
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
  const key=entry.family||entry.output.brep;
  if(!byShape.has(key))byShape.set(key,[]);
  byShape.get(key).push(entry);
 }
 const groups=[...byShape.values()].map(batch=>{
  let weight=0;
  const settings=new Set();
  for(const entry of batch){
   const key=JSON.stringify(entry.output.displayMesh||null);
   if(entry.family||!settings.has(key)){settings.add(key);weight+=cost(entry);}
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

export function scheduleDisplay(entries,count,cost,getView,quick,forecast){
 let view=getView?.();
 // Extra bins keep small visible groups from being tied to a long
 // triangulation. Only the streaming path needs these early replies.
 const batches=partitionDisplay(entries,Math.max(1,Math.min(96,count*(quick&&count>1?32:12))),cost,view);
 const tier=classifier(view);
 const deferred=batches.reduce((n,b)=>n+(tier(b)>=2?b.length:0),0);
 if(quick&&batches.length>count){
  // Let the parent produce one small *visible* result while the helpers
  // start. Never take an off-screen shape from the end of the queue.
  const first=tier(batches[0]);
  let i=0;
  while(i+1<batches.length&&tier(batches[i+1])===first)i++;
  if(i>=count){
   const [last]=batches.splice(i,1),key=last.at(-1).family||last.at(-1).output.brep;
   const a=last.filter(e=>(e.family||e.output.brep)===key),b=last.filter(e=>(e.family||e.output.brep)!==key);
   if(b.length)batches.splice(i,0,b);
   batches.splice(count-1,0,a);
  }
 }
 // Keep slow native jobs running on the helpers while the parent makes
 // progress on many cheap visible parts. Stop borrowing that lane in time
 // to finish the large tail. A selection always wins, even on a helper.
 let rank=tier,shortWork=0,quickBatches=0;
 const weights=new Map(),items=new Map();
 const adaptive=forecast&&count>1&&batches.length>count;
 const shortcuts=quick&&batches.length>=Math.max(6,count*3);
 let budget=0,updated=false,rebalanced=0;
 if(shortcuts||adaptive){
  for(const batch of batches){
   const sources=new Map(),unique=[];
   let weight=0;
   for(const e of batch){
    const {brep,displayMesh}=e.output;
    if(!sources.has(brep))sources.set(brep,new Set());
    const seen=sources.get(brep),key=JSON.stringify(displayMesh||null);
    if(!seen.has(key)){seen.add(key);unique.push(e);weight+=cost?cost(e):displayEstimate(e.output);}
   }
   items.set(batch,unique);
   weights.set(batch,weight);
   if(shortcuts&&rank(batch)===1)budget+=weight;
  }
  budget*=count===1 ? .14 : .65/count;
 }
 function completed(batch,result){
  if(adaptive&&forecast.observe(batch,result))updated=true;
 }
 function refresh(cursor,helper){
  const next=getView?.();
  if(cursor>=batches.length-1)return;
  if(next!==view||updated){
   if(next!==view){view=next;rank=classifier(view);}
   const rest=batches.slice(cursor).map(batch=>{
    if(updated)weights.set(batch,items.get(batch).reduce((s,e)=>s+forecast.predict(e),0));
    return {batch,p:rank(batch)};
   });
   rest.sort((a,b)=>a.p-b.p||(updated?weights.get(b.batch)-weights.get(a.batch):0));
   if(updated&&rest[0].batch!==batches[cursor])rebalanced++;
   for(const [i,row] of rest.entries())batches[cursor+i]=row.batch;
   updated=false;
  }
  if(helper||!budget||shortWork>=budget||cursor<count||batches.length-cursor<=count*2||
    count===1&&cursor%3!==1||rank(batches[cursor])!==1)return;
  let best=cursor,score=0;
  for(let i=cursor;i<batches.length&&rank(batches[i])===1;i++){
   const group=batches[i],weight=weights.get(group);
   if(weight>budget-shortWork)continue;
   const efficiency=group.length/weight;
   if(efficiency>score){best=i;score=efficiency;}
  }
  if(score){
   const [picked]=batches.splice(best,1);
   batches.splice(cursor,0,picked);
   shortWork+=weights.get(picked);
   quickBatches++;
  }
 }
 return {batches,deferred,refresh,completed,quickBatches:()=>quickBatches,rebalanced:()=>rebalanced};
}
