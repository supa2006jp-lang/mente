// A bounded, geometric preview of the actual solids in each build pose.
// Ray intersections at XY cell centres provide the occupied Z intervals.
// Keep each part separate: a nearby movable part cannot support the other.
const round=n=>Math.round(n*100)/100;

function bounds({vertices}){
 const low=[Infinity,Infinity,Infinity],high=[-Infinity,-Infinity,-Infinity];
 for(let i=0;i<vertices.length;i+=3){
  for(let k=0;k<3;k++){
   low[k]=Math.min(low[k],vertices[i+k]);
   high[k]=Math.max(high[k],vertices[i+k]);
  }
 }
 return {low,high};
}

function inspectPart({vertices:v,triangles:t},{low,high},floor,pitch,dz,mark){
 const cols=Math.ceil((high[0]-low[0])/pitch)+2,rows=Math.ceil((high[1]-low[1])/pitch)+2;
 const size=cols*rows,layers=Math.ceil((high[2]-floor)/dz)+1;
 const filled=new Uint8Array(size*layers);
 let bed=0,visits=0;
 // Offset the samples slightly to avoid regularly hitting vertical seams.
 const x0=low[0]-.4921*pitch,y0=low[1]-.5017*pitch;
 for(let i=0;i<t.length;i+=3){
  const a=3*t[i],b=3*t[i+1],c=3*t[i+2];
  const x=v[a],y=v[a+1],z=v[a+2],ux=v[b]-x,uy=v[b+1]-y,vx=v[c]-x,vy=v[c+1]-y;
  const det=ux*vy-uy*vx;
  if(Math.abs(det)<1e-10)continue;
  if(Math.max(z,v[b+2],v[c+2])<floor+.0001)bed+=Math.abs(det)/2;
  const x1=Math.ceil((Math.min(x,v[b],v[c])-x0)/pitch),x2=Math.floor((Math.max(x,v[b],v[c])-x0)/pitch);
  const y1=Math.ceil((Math.min(y,v[b+1],v[c+1])-y0)/pitch),y2=Math.floor((Math.max(y,v[b+1],v[c+1])-y0)/pitch);
  visits+=(x2-x1+1)*(y2-y1+1);
  if(visits>30000000)throw Error('面数が多いため印刷方向の簡易診断を省略しました');
  for(let j=y1;j<=y2;j++)for(let k=x1;k<=x2;k++){
   const dx=x0+k*pitch-x,dy=y0+j*pitch-y;
   const u=(dx*vy-dy*vx)/det,w=(dy*ux-dx*uy)/det;
   if(u<0||w<0||u+w>1)continue;
   const height=z+u*(v[b+2]-z)+w*(v[c+2]-z);
   const layer=Math.max(0,Math.ceil((height-floor)/dz-.5));
   filled[layer*size+j*cols+k]^=1;
  }
 }
 // Report the same sampled cells used by the diagnosis. Marker coordinates
 // are preview-only, never part of the saved solid or the exported mesh.
 const emit=mark?(kind,i,l)=>mark(kind,x0+i%cols*pitch,y0+Math.floor(i/cols)*pitch,floor+l*dz):null;
 const islands=mark?new Uint8Array(size):null;
 const state=new Uint8Array(size),stack=new Uint32Array(size),span=new Uint16Array(size);
 const offsets=[1,-1,cols,-cols];
 let first=0,floating=0,bridge=0,overhang=0,hasMaterial=false;
 for(let l=0;l<layers;l++){
  const base=l*size;
  let fresh=0;
  for(let i=0;i<size;i++){
   const old=l?filled[base-size+i]:0;
   const solid=filled[base+i]^=old;
   state[i]=solid?(old?1:2):0;
   if(solid&&!old)fresh++;
  }
  if(!fresh)continue;
  hasMaterial=true;
  if(!l){
   first=fresh;
   if(emit&&low[2]>floor+.01)for(let i=0;i<size;i++)if(state[i]===2)emit('floating',i,l);
   continue;
  }
  islands?.fill(0);
  // Find new connected islands, not individual down-facing facets.
  // A bridge anchored to a wall therefore is not counted as floating.
  for(let i=0;i<size;i++){
   if(state[i]!==2)continue;
   let n=1,attached=false;
   stack[0]=i;state[i]=3;
   for(let j=0;j<n;j++){
    for(const d of offsets){
     const k=stack[j]+d;
     if(state[k]===1)attached=true;
     else if(state[k]===2){stack[n++]=k;state[k]=3;}
    }
   }
   if(!attached&&n*pitch*pitch>.16){
    floating++;
    if(emit)for(let j=0;j<n;j++){islands[stack[j]]=1;emit('floating',stack[j],l);}
   }
  }
  // Shortest of the two doubly supported spans at a cell, then the
  // longest such span across the part. Ignore one-layer sloping edges.
  span.fill(0);
  for(const step of [1,cols]){
   for(let i=0;i<size;i++){
    if(state[i]!==3||state[i-step]!==1)continue;
    let k=i+step;
    while(state[k]===3)k+=step;
    if(state[k]!==1)continue;
    const width=(k-i)/step;
    for(let j=i;j<k;j+=step)span[j]=span[j]?Math.min(width,span[j]):width;
   }
  }
  for(let i=0;i<size;i++){
   if(state[i]!==3||state[i-1]===1||state[i+1]===1||state[i-cols]===1||state[i+cols]===1)continue;
   if(emit&&!islands[i])emit(span[i]?'bridge':'overhang',i,l);
   if(span[i])bridge=Math.max(bridge,span[i]*pitch);
   else overhang++;
  }
 }
 if(!hasMaterial)throw Error('細部を判定できません。スライサーで確認してください');
 if(low[2]>floor+.01&&!floating)floating=1;
 return {bed:round(bed),first:round(first*pitch*pitch),floating,bridge:round(bridge),overhang:round(overhang*pitch*pitch)};
}

export function measureHingePrint(outputs,mark){
 const boxes=outputs.map(bounds);
 const floor=Math.min(...boxes.map(b=>b.low[2]));
 const span=Math.max(...boxes.flatMap(b=>[b.high[0]-b.low[0],b.high[1]-b.low[1]]));
 const pitch=Math.max(.24,span/260),dz=Math.max(.24,(Math.max(...boxes.map(b=>b.high[2]))-floor)/360);
 const parts=outputs.map((o,i)=>inspectPart(o,boxes[i],floor,pitch,dz,mark));
 const sum=k=>round(parts.reduce((a,p)=>a+p[k],0));
 return {bed:sum('bed'),first:sum('first'),floating:sum('floating'),overhang:sum('overhang'),
  bridge:Math.max(...parts.map(p=>p.bridge)),pitch:round(pitch),dz:round(dz),parts};
}

export function rankHingePrint(rows){
 const usable=rows.filter(r=>!r.error);
 // Prefer both bodies on the bed, then fewer unsupported regions. Keep
 // the user's current setup when the difference is below the grid size.
 const score=r=>r.floating*1e6+r.parts.filter(p=>p.first<1).length*1e5+
  Math.round(r.bridge)*10+Math.round(Math.sqrt(r.overhang))*2;
 return usable.sort((a,b)=>score(a)-score(b)||
  (Math.abs(a.first-b.first)>Math.max(a.first,b.first)*.05?b.first-a.first:0))[0]?.key;
}

// Rebuild each candidate: simply flipping an existing mesh would put
// the retaining head on the bed and would miss the opposite extension.
export function hingePrintCheck(spec,current,outputs,generate){
 const key=current.foundation==='side'?current.bedEnd:'flat';
 const pending=spec.diagnosePrint==='current';
 // Flat placement changes the joint itself and would remove centre-only mode.
 const keys=[...new Set([key,'negative','positive'])];
 if(current.extensionMode!=='center'&&!keys.includes('flat'))keys.push('flat');
 // The first preview already has meshes for the selected print pose.
 // A comparison requested later only needs its small measurement record.
 const rows=(pending?(spec.printPose===false?[]:[key]):keys).map(k=>{
  const mount=k==='flat'?'flat':'side';
  try{
   if(k===key&&spec.printPose!==false){
    if(!outputs){
     const existing=current.printCheck?.rows.find(row=>row.key===key);
     if(existing)return existing;
    }
    if(k==='flat'&&current.foundation!=='outline')throw Error('平置き用の取付面が不足しています');
    if(outputs)return {key:k,...measureHingePrint(outputs)};
   }
   // Compare print directions at the selected depth without launching
   // a new search for each orientation.
   const alternative=generate({...spec,mount,printPose:true,bedEnd:k==='flat'?'nearest':k,
    autoEmbed:false,embedPercent:current.embedding?.percent??0,checkSwing:false});
   try{
    if(mount==='flat'&&alternative.info.foundation!=='outline')throw Error('平置き用の取付面が不足しています');
    return {key:k,...measureHingePrint(alternative.items.map(({shape})=>shape.mesh({tolerance:.04,angularTolerance:.15})))};
   }finally{alternative.items.forEach(({shape})=>shape.delete());}
  }catch(error){
   if(error instanceof WebAssembly.RuntimeError)throw error;
   return {key:k,error:error.message||'この向きでは作成できません'};
  }
 });
 return pending?{current:key,pending:true,rows}:{current:key,recommended:rankHingePrint(rows),rows};
}
