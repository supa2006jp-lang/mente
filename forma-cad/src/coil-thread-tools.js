import * as R from 'replicad';

// The .75-turn sweeps share their end caps. Feed them as separate tools to
// the same splitter: it intersects the bore once and removes the internal
// caps. Do not change the spline span, profile, end positions or tolerance.
function cutSurfaceSurvives(builder,tool){
 const faces=tool.faces;
 try{return faces.some(f=>f.geomType!=='PLANE'&&!builder.IsDeleted(f.wrapped));}
 finally{faces.forEach(f=>f.delete());}
}

function tryBatch(base,segments,add,validVolume,runout){
 const oc=R.getOC(),op=add?new oc.BRepAlgoAPI_Fuse():new oc.BRepAlgoAPI_Cut();
 const args=new oc.NCollection_List_TopoDS_Shape(),tools=new oc.NCollection_List_TopoDS_Shape();
 let candidate;
 try{
  args.Append(base.wrapped);
  for(const {shape} of segments)tools.Append(shape.wrapped);
  if(runout)tools.Append(runout.tool.wrapped);
  op.SetArguments(args);op.SetTools(tools);op.SetNonDestructive(true);
  op.SetToFillHistory(true);op.Build();
  if(!op.IsDone()||op.HasErrors())return null;
  op.SimplifyResult(true,true);
  if(!op.HasHistory()||segments.some(s=>s.required&&!cutSurfaceSurvives(op,s.shape)))return null;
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
   const remainder=base.cut(candidate);
   try{if(!(Math.abs(R.measureVolume(remainder))<.001))return null;}
   finally{remainder.delete();}
  }else if(!(before-after>Math.max(1e-7,before*1e-9)))return null;
  const result=candidate;candidate=null;
  return result;
 }catch(e){if(e instanceof WebAssembly.RuntimeError)throw e;return null;}
 finally{candidate?.delete();tools.delete();args.delete();op.delete();}
}

// A failed group never changes the input. Re-run its original operations in
// order, including the full per-segment material/volume tests. Limit peak
// native memory on long coils rather than collecting every turn.
export function machineCoilThread(base,{add,start,end,step,create,required,validVolume,single,onProgress,serial=false,runout}){
 let part=base.clone();
 const total=Math.ceil((end-start)/step-1e-9);
 try{
  for(let z=start,index=0;z<end-1e-8;){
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
     batch=tryBatch(part,group,false,validVolume,runout);
     if(batch){
      runout.combined();
      onProgress?.({stage:'受け溝と入口の逃げをまとめて加工しました',combinedCoilMouth:true});
     }
    }
    if(!batch&&!serial&&group.length>1)batch=tryBatch(part,group,add,validVolume);
    if(batch){
     part.delete();part=batch;
     onProgress?.({stage:add?'ねじ山の結合と母材を確認しました':'受け溝をまとめて加工しました',coilBatch:add?'body':'lid',sections:group.length});
    }else{
     for(const {shape,required:loss} of group){
      const next=single(part,shape,loss);part.delete();part=next;
     }
    }
   }finally{group.forEach(s=>s.shape.delete());}
  }
  return part;
 }catch(error){part.delete();throw error;}
}
