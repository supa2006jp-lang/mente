import {MODEL_PRECISION} from './model-precision.js';
import * as R from 'replicad';
import {basisFor} from './frames.js';
import {validateExtrusionOverlap} from './extrusion-overlap-validation.js';
export {validateExtrusionOverlap};

export function commonSection(face,body,operation='common'){
 const oc=R.getOC(),argumentsList=new oc.NCollection_List_TopoDS_Shape(),tools=new oc.NCollection_List_TopoDS_Shape(),builder=operation==='cut'?new oc.BRepAlgoAPI_Cut():operation==='fuse'?new oc.BRepAlgoAPI_Fuse():new oc.BRepAlgoAPI_Common();
 let raw;
 try{
  argumentsList.Append(face.wrapped);tools.Append(body.wrapped);builder.SetArguments(argumentsList);builder.SetTools(tools);
  builder.SetNonDestructive(true);builder.SetToFillHistory(false);builder.SetFuzzyValue(MODEL_PRECISION.topology);builder.Build();
  if(!builder.IsDone()||builder.HasErrors())throw Error('スケッチとソリッドの重なりを計算できませんでした');
  raw=builder.Shape();return raw.IsNull()?null:R.cast(raw);
 }finally{raw?.delete();builder.delete();tools.delete();argumentsList.delete();}
}

// Boolean operations stay on the sketch plane, including native circular edges.
export function partitionSection(face,bodies,outside=false){
 let result=outside?face.clone():null;
 const faceBox=face.boundingBox;let bounds;
 try{bounds=faceBox.bounds.map(point=>[...point]);}finally{faceBox.delete();}
 try{
  for(const body of bodies){
   const bodyBox=body.boundingBox;let separate;
   try{separate=bodyBox.bounds[0].some((value,axis)=>value>bounds[1][axis]+1e-6||bodyBox.bounds[1][axis]<bounds[0][axis]-1e-6);}
   finally{bodyBox.delete();}
   if(separate)continue;
   if(outside){if(!result)break;const next=commonSection(result,body,'cut');result.delete();result=next;}
   else {const part=commonSection(face,body);if(!part)continue;try{const next=result?commonSection(result,part,'fuse'):part.clone();result?.delete();result=next;}finally{part.delete();}}
  }
  const selected=result;result=null;return selected;
 }finally{result?.delete();}
}

// Intersect the sketch-plane face with the actual BREP, then extrude that
// section. Never use a screen silhouette or intersect the finished extrusion
// with the original body: that would discard the outward extension.
export function overlappingProfileSolid(f,bodies,makeUnclipped){
 validateExtrusionOverlap(f);
 const targets=f.overlapTargets.map(id=>bodies?.get(id));
 if(targets.some(body=>!body))throw Error('重なりを判定するボディが見つかりません。対象を選び直してください');
 const normal=basisFor(f.region||f).n,offset=f.region?.offset??normal.x*f.x+normal.y*f.y+normal.z*f.z;
 const probe=makeUnclipped({...f,region:f.region?.overlapSource||f.region,overlapOnly:false,unextrudedOnly:false,throughAll:false,depth:1}),faces=probe.faces;
 const selection=f.region?.overlapPoint?R.makeVertex(f.region.overlapPoint):null;
 const vector=new R.Vector(normal.clone().multiplyScalar(f.depth).toArray());let combined;
 try{
  for(const face of faces){
   if(face.geomType!=='PLANE')continue;
   const center=face.center,n=face.normalAt();
   let start;
   try{start=Math.abs(normal.dot({x:center.x,y:center.y,z:center.z})-offset)<1e-6&&Math.abs(normal.dot({x:n.x,y:n.y,z:n.z}))>.999999;}
   finally{center.delete();n.delete();}
   if(!start)continue;
   {
    const section=partitionSection(face,targets,f.unextrudedOnly||f.region?.partitionSide==='outside');if(!section)continue;
    const sections=section.faces;
    try{
     for(const patch of sections){
      if(R.measureArea(patch)<1e-7)continue;
      if(selection&&R.measureDistanceBetween(patch,selection)>1e-4)continue;
      const part=R.basicFaceExtrusion(patch,vector);
      try{
       const volume=R.measureVolume(part);if(Math.abs(volume)<1e-8)continue;
       if(volume<0)part.wrapped.Reverse();
       const next=combined?combined.fuse(part):part.clone();combined?.delete();combined=next;
      }finally{part.delete();}
     }
    }finally{sections.forEach(patch=>patch.delete());section.delete();}
   }
  }
  if(!combined){
   if(f.unextrudedOnly)throw Object.assign(Error('未押し出しの部分がありません。スケッチ面の全体が既存ソリッドで埋まっています。'),{code:'no-unextruded-area'});
   throw Error('スケッチ平面上でソリッドと重なる部分がありません。平面位置と対象を確認してください');
  }
  const result=combined;combined=null;return result;
 }finally{selection?.delete();combined?.delete();vector.delete();faces.forEach(face=>face.delete());probe.delete();}
}
