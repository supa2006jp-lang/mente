import * as R from 'replicad';

// The .75-turn sweeps share their end caps. Feed them as separate tools to
// the same splitter: it intersects the bore once and removes the internal
// caps. Do not change the spline span, profile, end positions or tolerance.
function cutSurfaceSurvives(builder,tool){
 const faces=tool.faces;
 try{return faces.some(f=>f.geomType!=='PLANE'&&!builder.IsDeleted(f.wrapped));}
 finally{faces.forEach(f=>f.delete());}
}

// Neighbouring sweeps have exactly coincident end disks. Alternate them
// between two argument lists so the boolean can match just these disks.
// Keeping the native edge curves avoids duplicate triangles at the seams.
// Fall back to the independent tools on any topology or history mismatch.
function stitchedTool(segments,validVolume){
 const oc=R.getOC(),builder=new oc.BRepAlgoAPI_Fuse(),args=new oc.NCollection_List_TopoDS_Shape(),tools=new oc.NCollection_List_TopoDS_Shape();
 const groups=[],source=[];
 let solid,faces,previous;
 try{
  for(const [i,{shape}] of segments.entries()){
   const fs=shape.faces;
   source.push(...fs);
   const ends=fs.filter(f=>f.geomType==='PLANE'),sides=fs.filter(f=>f.geomType==='BSPLINE_SURFACE');
   if(ends.length!==2||!sides.length||fs.length!==sides.length+2)return null;
   // helixTube supplies equal circular ends normal to the same path.
   // Check their positions before enabling coincident-face gluing.
   const [lo,hi]=ends.map(f=>{
    const c=f.center;
    try{return c.toTuple();}finally{c.delete();}
   }).sort((a,b)=>a[2]-b[2]);
   if(!(hi[2]-lo[2]>1e-7)||previous&&!(Math.hypot(...lo.map((v,j)=>v-previous[j]))<=1e-7))return null;
   previous=hi;
   groups.push(sides);
   (i%2?tools:args).Append(shape.wrapped);
  }
  builder.SetArguments(args);builder.SetTools(tools);
  builder.SetNonDestructive(true);builder.SetGlue(oc.BOPAlgo_GlueEnum.BOPAlgo_GlueFull);
  builder.SetToFillHistory(true);builder.Build();
  if(!builder.IsDone()||builder.HasErrors()||!builder.HasHistory())return null;
  solid=R.cast(builder.Shape()).asShape3D();
  const volume=validVolume(solid),sum=segments.reduce((v,s)=>v+R.measureVolume(s.shape),0);
  if(!(volume>0&&Math.abs(volume-sum)<=Math.max(1e-6,sum*1e-8)))return null;
  faces=solid.faces;
  const used=new Set(),bySegment=groups.map(group=>group.map(f=>{
   const mods=builder.Modified(f.wrapped);
   // Map every original side to the corresponding face of the tool.
   const mod=mods.Size()===1?mods.First():null;
   try{
    const match=faces.find(x=>x.wrapped.IsSame(mod||f.wrapped));
    if(match)used.add(match);
    return match;
   }finally{mod?.delete();mods.delete();}
  }));
  if(faces.length!==source.length-2*(segments.length-1)||used.size!==faces.length-2||
     bySegment.some(group=>group.some(f=>!f)))return null;
  const result={shape:solid,faces,bySegment};
  solid=faces=null;
  return result;
 }catch(e){if(e instanceof WebAssembly.RuntimeError)throw e;return null;}
 finally{
  faces?.forEach(f=>f.delete());solid?.delete();
  source.forEach(f=>f.delete());builder.delete();args.delete();tools.delete();
 }
}

// A single non-destructive cut without a second Build or simplification
// is sufficient for the existing material-retention volume test.
function retained(base,candidate){
 const oc=R.getOC(),cut=new oc.BRepAlgoAPI_Cut(),args=new oc.NCollection_List_TopoDS_Shape(),tools=new oc.NCollection_List_TopoDS_Shape();
 let remainder;
 try{
  args.Append(base.wrapped);tools.Append(candidate.wrapped);
  cut.SetArguments(args);cut.SetTools(tools);cut.SetNonDestructive(true);cut.SetToFillHistory(false);cut.Build();
  if(!cut.IsDone()||cut.HasErrors())return false;
  remainder=R.cast(cut.Shape()).asShape3D();
  return Math.abs(R.measureVolume(remainder))<.001;
 }finally{remainder?.delete();cut.delete();args.delete();tools.delete();}
}

function tryBatch(base,segments,add,validVolume,runout,onProgress){
 const joined=segments.length>1?stitchedTool(segments,validVolume):null;
 if(joined){
  try{
   const result=applyBatch(base,segments,add,validVolume,runout,joined);
   if(result){
    onProgress?.({stage:'コイルの区間をつないで加工しました',stitchedCoil:add?'body':'lid',sections:segments.length});
    return result;
   }
  }finally{joined.faces.forEach(f=>f.delete());joined.shape.delete();}
 }
 return applyBatch(base,segments,add,validVolume,runout);
}

function applyBatch(base,segments,add,validVolume,runout,joined){
 const oc=R.getOC(),op=add?new oc.BRepAlgoAPI_Fuse():new oc.BRepAlgoAPI_Cut();
 const args=new oc.NCollection_List_TopoDS_Shape(),tools=new oc.NCollection_List_TopoDS_Shape();
 let candidate;
 try{
  args.Append(base.wrapped);
  if(joined)tools.Append(joined.shape.wrapped);
  else for(const {shape} of segments)tools.Append(shape.wrapped);
  if(runout)tools.Append(runout.tool.wrapped);
  op.SetArguments(args);op.SetTools(tools);op.SetNonDestructive(true);
  op.SetToFillHistory(true);op.Build();
  if(!op.IsDone()||op.HasErrors())return null;
  op.SimplifyResult(true,true);
  if(!op.HasHistory()||segments.some((s,i)=>s.required&&!(joined?
   joined.bySegment[i].some(f=>!op.IsDeleted(f.wrapped)):cutSurfaceSurvives(op,s.shape))))return null;
  if(runout&&!cutSurfaceSurvives(op,runout.tool))return null;
  candidate=R.cast(op.Shape()).asShape3D();
  if(runout)candidate=runout.discardTips(candidate);
  const before=R.measureVolume(base),after=validVolume(candidate);
  if(!Number.isFinite(before)||!(after>1e-7))return null;
  if(add){
   const sweep=segments.reduce((v,s)=>v+R.measureVolume(s.shape),0);
   if(!(sweep>0&&after-before>sweep*.01&&after<=before+sweep+Math.max(.001,sweep*1e-6)))return null;
   // One real difference against the whole original sleeve proves retention
   // across the entire group. The history check above also rejects a dropped
   // ridge, even if the total volume looks plausible.
   if(!retained(base,candidate))return null;
  }else if(!(before-after>Math.max(1e-7,before*1e-9)))return null;
  const result=candidate;candidate=null;
  return result;
 }catch(e){if(e instanceof WebAssembly.RuntimeError)throw e;return null;}
 finally{candidate?.delete();tools.delete();args.delete();op.delete();}
}

// A failed group never changes the input. Re-run its original operations in
// order, including the full per-segment material/volume tests. Limit peak
// native memory on long coils rather than collecting every turn.
export function* machineCoilThread(base,{add,start,end,step,create,required,validVolume,single,onProgress,serial=false,runout}){
 let part=base.clone();
 const total=Math.ceil((end-start)/step-1e-9);
 try{
  for(let z=start,index=0;z<end-1e-8;){
   if(index&&typeof Worker!=='undefined')yield {type:'coilCheckpoint'};
   const group=[];
   try{
    for(;group.length<8&&z<end-1e-8;z+=step){
     const span=Math.min(step,end-z);
     index++;
     onProgress?.({stage:add?'オスのコイルを作成しています':'メスの受け溝を作成しています',current:index,total});
     group.push({required:add||required(z,span),shape:create(z,span)});
    }
    // The relief meets only the first group. If the splitter drops any
    // required surface, leave it to the original independent relief cut.
    let batch=null;
    if(!serial&&!add&&runout&&index===group.length){
     batch=tryBatch(part,group,false,validVolume,runout,onProgress);
     if(batch){
      runout.combined();
      onProgress?.({stage:'受け溝と入口の逃げをまとめて加工しました',combinedCoilMouth:true});
     }
    }
    if(!batch&&!serial&&group.length>1)batch=tryBatch(part,group,add,validVolume,null,onProgress);
    if(batch){
     part.delete();part=batch;
     onProgress?.({stage:add?'ねじ山の結合と母材を確認しました':'受け溝をまとめて加工しました',coilBatch:add?'body':'lid',sections:group.length});
    }else{
     for(const {shape,required:loss} of group){
      if(typeof Worker!=='undefined')yield {type:'coilCheckpoint'};
      const next=single(part,shape,loss);part.delete();part=next;
     }
    }
   }finally{group.forEach(s=>s.shape.delete());}
  }
  const done=part;part=null;return done;
 }finally{part?.delete();}
}
