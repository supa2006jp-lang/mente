import * as R from 'replicad';

// Set the operands on an empty builder so each operation is built once.
// The ribs, skins and previews may share topology. Keep their geometry intact.
export function supportNonDestructiveBoolean(kind,source,tool,{simplify=false}={}){
 const oc=R.getOC();
 const builder=kind==='fuse'?new oc.BRepAlgoAPI_Fuse():kind==='cut'?new oc.BRepAlgoAPI_Cut():new oc.BRepAlgoAPI_Common();
 const argumentsList=new oc.NCollection_List_TopoDS_Shape(),toolsList=new oc.NCollection_List_TopoDS_Shape();
 let result;
 try{
  argumentsList.Append(source.wrapped);toolsList.Append(tool.wrapped);
  builder.SetArguments(argumentsList);builder.SetTools(toolsList);
  builder.SetNonDestructive(true);builder.SetFuzzyValue(0);
  // Support operations only consume the finished shape.
  builder.SetToFillHistory(false);
  builder.Build();
  if(builder.HasErrors())throw Error('サポートの形状を切り出せませんでした');
  if(simplify)builder.SimplifyResult(true,true,.001);
  result=builder.Shape();
  return R.cast(result).asShape3D();
 }finally{
  result?.delete();
  // Release the intersection data of a multi-face operand before the next
  // cut. The result wrapper above owns its copy of the shape handle.
  try{builder.Clear();}finally{builder.delete();argumentsList.delete();toolsList.delete();}
 }
}

export function supportOverlapVolume(source,tool){
 let common;
 try{common=supportNonDestructiveBoolean('common',source,tool);}
 catch(error){
  if(error instanceof WebAssembly.RuntimeError)throw error;
  common=source.intersect(tool);
 }
 try{return R.measureVolume(common);}
 finally{common.delete();}
}
