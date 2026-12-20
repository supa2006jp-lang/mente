// A surface projection stores independent world-space curves. It is a history
// operation with no solid replacements and is never passed to the planar solver.
export function surfaceSketchRecord({paths,partial,directions,bodyId}){
 const feature={id:crypto.randomUUID(),kind:'cadop',name:'曲面投影',outputs:[],remove:[],surfaceProjection:{paths,partial,...(directions?{directions}:{}),...(bodyId?{bodyId}:{})}};
 validateSurfaceSketch(feature);
 return feature;
}
export function validateSurfaceSketch(f){
 const data=f.surfaceProjection;
 if(f.kind!=='cadop'||f.spec||f.outputs?.length!==0||f.remove?.length!==0||
    !Array.isArray(data?.paths)||!data.paths.length||data.paths.length>10000||
    typeof data.partial!=='boolean'||data.hidden!==undefined&&typeof data.hidden!=='boolean')
  throw Error('曲面投影の履歴が不正です。');
 if(data.bodyId!==undefined&&typeof data.bodyId!=='string'||data.directions!==undefined&&
   (!Array.isArray(data.directions)||data.directions.length!==data.paths.length||data.directions.some(v=>
    !Array.isArray(v)||v.length!==3||v.some(x=>!Number.isFinite(x))||Math.abs(Math.hypot(...v)-1)>1e-5)))
  throw Error('曲面投影の方向が不正です。');
 let count=0;
 for(const path of data.paths){
  if(!Array.isArray(path)||!path.length||(count+=path.length)>60000||
     path.some(p=>!Array.isArray(p)||p.length!==3||p.some(x=>!Number.isFinite(x)||Math.abs(x)>100000)))
   throw Error('曲面投影の座標が不正です。');
 }
}

export function projectedPipePaths(features){
 const result=[];let number=0;
 for(const feature of features){
  if(!feature.surfaceProjection)continue;
  number++;
  feature.surfaceProjection.paths.forEach((points,i)=>{
   if(points.length<2)return;
   result.push({kind:'surfacePath',id:feature.id+'-'+i,name:'曲面投影 '+number+'・経路 '+(i+1),profile:'3D曲線',points3D:points});
  });
 }
 return result;
}

export function closedSurfacePath(path){
 return path?.length>=4&&path[0].every((x,i)=>Math.abs(x-path.at(-1)[i])<1e-6);
}
