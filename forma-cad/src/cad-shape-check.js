import * as R from 'replicad';

// A BRepCheck result can retain references to the rest of the checked
// topology after its wrapper is deleted. Reset the native result map before
// disposal, especially for repeated cuts on the same high-detail shell.
export function validCadShape(shape,detailed=true){
 const oc=R.getOC();
 const check=new oc.BRepCheck_Analyzer(shape.wrapped,detailed,false);
 let empty,builder;
 try{return check.IsValid();}
 finally{
  try{
   empty=new oc.TopoDS_Compound();
   builder=new oc.TopoDS_Builder();
   builder.MakeCompound(empty);
   check.Init(empty,false);
  }finally{check.delete();builder?.delete();empty?.delete();}
 }
}
