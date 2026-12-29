import * as R from 'replicad';
import {readGuards} from './organic-brush.js';

function corners(shape){
 const b=shape.boundingBox;
 try{return b.bounds;}finally{b.delete();}
}

// The brush mask protects samples. For one CAD source, also restore the actual
// B-rep inside the mask, so a cylindrical bore or analytic ball does not turn
// into polygonal slices. Abort on a failed seam rather than losing the feature.
export function preserveMachining(source,body,guards){
 const points=[...corners(body),...corners(source)];
 let current=body.clone();
 try{
  for(const g of readGuards(guards)){
   const temp=[],hold=v=>(temp.push(v),v);
   try{
    const {kind,center:c,radius:r,normal:n}=g;
    const extent=Math.hypot(...[0,1,2].map(i=>Math.max(...points.map(p=>Math.abs(p[i]-c[i])))))+1;
    const half=kind==='flat'?r:extent;
    const tool=hold(kind==='ball'?R.makeSphere(r).translate(c):
     R.makeCylinder(kind==='flat'?extent:r,2*half,c.map((x,i)=>x-n[i]*half),n));
    const core=hold(source.intersect(tool));
    const outside=hold(current.cut(tool));
    const insideVolume=R.measureVolume(core),remaining=R.measureVolume(outside);
    if(remaining<1e-8&&insideVolume<1e-8)throw Error();
    const result=hold(remaining<1e-8?core.clone():insideVolume<1e-8?outside.clone():outside.fuse(core));
    const check=new (R.getOC().BRepCheck_Analyzer)(result.wrapped,true,false),solids=result.solids;
    try{
     const volume=R.measureVolume(result);
     if(!check.IsValid()||solids.length!==1||!(volume>1e-6)||
       Math.abs(volume-remaining-insideVolume)>Math.max(.001,volume*1e-5))throw Error();
    }finally{check.delete();solids.forEach(s=>s.delete());}
    current.delete();current=result.clone();
   }finally{for(const obj of temp.reverse())obj.delete();}
  }
  const result=current;current=null;return result;
 }catch{throw Error('保護部分を元の部品とつなげません。保護範囲を加工部より少し広げ、境界を平らな場所に移してください。');}
 finally{current?.delete();}
}
