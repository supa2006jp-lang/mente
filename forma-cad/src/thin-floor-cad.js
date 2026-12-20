import * as R from 'replicad';
import {basisFor} from './frames.js';
import {draftExtrusion} from './extrusion-taper.js';

// The outside wire of the starting cap already includes the requested
// wall offset, including exact circles, ellipses and sketch arcs. The
// other rings, if present, stand on the same continuous bottom.
function startOutline(tool,f){
 const n=basisFor(f.region||f).n;
 const start=f.region?.offset??n.x*f.x+n.y*f.y+n.z*f.z;
 const faces=tool.faces;
 let largest=0,outline;
 try{
  for(const face of faces){
   if(face.geomType!=='PLANE')continue;
   const normal=face.normalAt(),center=face.center;
   try{
    if(Math.abs(n.dot(normal))<.999999||Math.abs(n.dot(center)-start)>1e-6)continue;
   }finally{normal.delete();center.delete();}
   const wire=face.clone().outerWire();
   let flat;
   try{
    flat=R.makeFace(wire);
    const area=R.measureArea(flat);
    if(area>largest){outline?.delete();outline=flat;largest=area;flat=null;}
   }finally{flat?.delete();wire.delete();}
  }
  if(!outline)throw Error('底を作るスケッチの外周を取得できません。');
  const result=outline;outline=null;return result;
 }finally{faces.forEach(face=>face.delete());outline?.delete();}
}

// Consume the input in the same way as draftExtrusion. The bottom follows
// the exterior draft only. Inner-wall taper does not change its footprint.
export function draftWithThinFloor(tool,f,thickness){
 const depth=Math.sign(f.depth)*thickness;
 let outline,vector,wall,floor,result,check;
 try{
  outline=startOutline(tool,f);
  vector=new R.Vector(basisFor(f.region||f).n.multiplyScalar(depth).toArray());
  const plate=R.basicFaceExtrusion(outline,vector);
  floor=draftExtrusion(plate,{...f,depth,taperAngle:f.taperMode==='inner'?0:f.taperAngle,
   taperMode:f.taperMode==='oneSide'?'oneSide':'all'});
  const raw=tool;tool=null;
  wall=draftExtrusion(raw,f);
  result=wall.fuse(floor);
  check=new (R.getOC().BRepCheck_Analyzer)(result.wrapped,true,false);
  const solids=result.solids;
  try{
   if(solids.length!==1||!check.IsValid())throw Error('底と壁を一体化できません。壁厚やテーパー角度を確認してください。');
  }finally{solids.forEach(s=>s.delete());}
  const shape=result;result=null;return shape;
 }finally{check?.delete();result?.delete();wall?.delete();floor?.delete();outline?.delete();vector?.delete();tool?.delete();}
}
