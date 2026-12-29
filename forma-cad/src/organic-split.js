import * as R from 'replicad';
import {supportNonDestructiveBoolean} from './print-support-boolean.js';
import {inks} from './organic-regions.js';

function measure(body){
 const volume=R.measureVolume(body);
 if(!Number.isFinite(volume)||volume<0)throw Error('色別の部品の体積を確認できません。');
 if(volume>1e-8){
  const check=new (R.getOC().BRepCheck_Analyzer)(body.wrapped,true,false);
  try{if(!check.IsValid())throw Error('色の境界に不正な面があります。範囲か深さを少し変えてください。');}
  finally{check.delete();}
 }
 return volume;
}
function prism(frame,start,end){
 const face=R.makePolygon(frame.ring(start)),direction=new R.Vector(frame.normal.map(v=>v*(end-start)));
 try{return R.basicFaceExtrusion(face,direction);}
 finally{direction.delete();face.delete();}
}
function toolsFor(region,bounds){
 const tools=[];
 try{
  for(const frame of region.tools){
   const origin=frame.ring()[0],range=1+Math.hypot(...origin.map((x,i)=>Math.max(...bounds.map(p=>Math.abs(x-p[i])))));
   tools.push(prism(frame,region.through?-range:-region.depth,range));
  }
  if(tools.length===1)return tools.pop();
  return tools[0].fuse(tools[1]);
 }finally{for(const tool of tools)tool.delete();}
}
// Carve the most recently drawn regions first. Each cell is disjoint from
// the remainder. No duplicate shell is emitted underneath a colour inlay.
export function splitRegions(body,s,regions,emit,progress,perPiece=false){
 const box=body.boundingBox;
 let bounds;try{bounds=box.bounds;}finally{box.delete();}
 const volume=R.measureVolume(body),epsilon=Math.max(volume*1e-7,1e-6);
 let stock=body.clone(),rest=volume;
 const parts=[];
 try{
  for(const [i,r] of [...regions].reverse().entries()){
   if(perPiece&&rest<=epsilon)break;
   progress?.({stage:'色ごとにボディを分けています',current:i+1,total:regions.length});
   let tool,part,next;
   try{
    tool=toolsFor(r,bounds);
    part=supportNonDestructiveBoolean('common',stock,tool);
    const v=measure(part);
    if(v<=epsilon&&perPiece)continue;
    if(v<=epsilon)throw Error('本体に届かないか、新しい色に完全に隠れています。');
    next=supportNonDestructiveBoolean('cut',stock,tool);
    const left=measure(next);
    if(left<=epsilon&&!perPiece)throw Error('本体が残りません。範囲や奥行きを小さくしてください。');
    if(Math.abs(v+left-rest)>Math.max(.001,rest*2e-5))throw Error('分割前後で体積が変わります。境界をずらしてください。');
    parts.unshift({id:s.id+'-region-'+r.id,shape:part,volume:v,color:r.color,name:r.name});
    part=null;stock.delete();stock=next;next=null;rest=left;
   }catch(e){throw Error(r.name+' の色分けを確認してください。'+(typeof e?.message==='string'?e.message:'輪郭や深さを調整してください。'));}
   finally{tool?.delete();part?.delete();next?.delete();}
  }
  if(!perPiece||rest>epsilon){parts.unshift({id:s.id,shape:stock,volume:rest,color:(s.inks||inks)[0],name:'本体'});stock=null;}
  const regionsOut=parts.map(({shape,...item})=>{emit(item.id,shape,undefined,item.color);return item;});
  return {regions:regionsOut,partNames:regionsOut.map(({id,name})=>({id,name})),originalVolume:volume};
 }finally{stock?.delete();for(const p of parts)p.shape.delete();}
}
