import * as R from 'replicad';
import Clipper from 'clipper-lib';
import {fuseSolids} from './solid-fuse.js';
import {cadMesh} from './cad-mesh.js';
import {supportShapeBounds as bounds} from './print-support-solid-groups.js';

export const upTolerance=1e-5;
export function surfaceNormal(face,point){
 const v=face.normalAt(point);
 try{const n=v.toTuple(),len=Math.hypot(...n);return n.map(x=>x/len);}finally{v.delete();}
}

// Trim the contact lines in XY, while preserving the non-planar Z extent.
export function followingInterior(layer,width,bottom=false){
 const patch=undersidePatch(layer),owned=[],hold=s=>(owned.push(s),s);
 try{
  if(!patch)return {shape:null,preserved:1};
  const [[,,z],[,,top]]=bounds(layer);
  const block=path=>hold(drawPath(path,z-.1,top-z+.2));
  const tools=projection(patch,width).map(({outer,holes})=>{
   let slab=block(outer);
   for(const h of holes)if(h.length>=3)slab=hold(slab.cut(block(h)));
   return slab;
  });
  if(!tools.length){
   if(bottom)throw Error('底面の端の逃げが大きすぎます。値を下げてください。');
   return {shape:null,preserved:1};
  }
  const inner=tools.length===1?tools[0]:hold(R.makeCompound(tools.map(t=>t.clone())).asShape3D());
  return {shape:bottom?layer.cut(inner):inner.clone(),preserved:0};
 }finally{owned.reverse().forEach(s=>s.delete());}
}

// Only project the side which faces the bed. In particular a whole cylinder
// or sphere can be a single CAD face with an upward and a downward half.
export function undersidePatch(face,maxAngle=90){
 const minCos=Math.cos(maxAngle*Math.PI/180);
 const m=cadMesh(face,{tolerance:.04,angularTolerance:.12});
 const vertices=[],triangles=[];
 let low=Infinity,high=-Infinity,point=null,area=0;
 for(let i=0;i<m.triangles.length;i+=3){
  const [a,b,c]=m.triangles.slice(i,i+3).map(k=>m.vertices.slice(k*3,k*3+3));
  const cross=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  if(cross>=-1e-10)continue;
  if(maxAngle<90){
   const dx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]);
   const dy=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);
   if(-cross<minCos*Math.hypot(dx,dy,cross)-1e-10)continue;
  }
  if(-cross>area){
   area=-cross;
   point=a.map((n,j)=>(n+b[j]+c[j])/3);
  }
  const start=vertices.length/3;
  vertices.push(...a,...b,...c);triangles.push(start,start+1,start+2);
  low=Math.min(low,a[2],b[2],c[2]);high=Math.max(high,a[2],b[2],c[2]);
 }
 return point?{vertices,triangles,low,high,point,maxAngle}:null;
}

// The mesh defines the XY silhouette only. Top and bottom surfaces of the
// support come from exact BRep intersections, never from triangle heights.
function projection(patch,margin){
 const scale=10000,clip=new Clipper.Clipper(),fill=Clipper.PolyFillType.pftNonZero;
 for(let i=0;i<patch.vertices.length;i+=9){
  const tri=[0,3,6].map(k=>({X:Math.round(patch.vertices[i+k]*scale),Y:Math.round(patch.vertices[i+k+1]*scale)}));
  clip.AddPath(tri.reverse(),Clipper.PolyType.ptSubject,true);
 }
 const paths=[];clip.Execute(Clipper.ClipType.ctUnion,paths,fill,fill);
 const shrink=new Clipper.ClipperOffset(2,.01*scale),tree=new Clipper.PolyTree();
 shrink.AddPaths(paths,Clipper.JoinType.jtMiter,Clipper.EndType.etClosedPolygon);
 shrink.Execute(tree,-margin*scale);
 const outline=path=>Clipper.Clipper.CleanPolygon(path,.012*scale).map(({X,Y})=>[X/scale,Y/scale]);
 return Clipper.JS.PolyTreeToExPolygons(tree).map(({outer,holes})=>({outer:outline(outer),holes:holes.map(outline)}))
  .filter(({outer})=>outer.length>=3);
}

function cylinderForSphere(face,patch,margin,hold,gap){
 const surface=hold(face.surface),sphere=hold(surface.wrapped.Sphere()),center=hold(sphere.Location());
 const radius=sphere.Radius(),r=radius*Math.sin(patch.maxAngle*Math.PI/180)-margin;
 if(r<.2||Math.abs(patch.low-(center.Z()-radius))>.1)return null;
 // Only use a circular trim for a full sphere. A trimmed dome can have
 // openings or a boundary that is not circular when viewed from above.
 if(Math.abs(R.measureArea(face)-4*Math.PI*radius*radius)>1e-5)return null;
 return hold(R.makeCylinder(r,radius+1+gap,[center.X(),center.Y(),center.Z()-radius-1-gap]));
}

function curvedCaps(face,patch,margin,hold,gap){
 // Intersect the original XY footprint with the outward offset surface.
 // An inside bend also needs the smaller footprint of its offset.
 let source=face,inner;
 if(gap){
  const shell=hold(R.makeOffset(face,gap)),faces=shell.faces.map(hold);
  if(faces.length!==1)throw Error('曲面を指定のすき間で補正できません。すき間を小さくしてください。');
  source=faces[0];
  inner=undersidePatch(source,patch.maxAngle);
  if(!inner)return [];
  if(inner.low>patch.low+.01)throw Error('曲面のすき間の方向を確認できませんでした');
 }
 const tools=[];
 if(face.geomType==='SPHERE'){
  const round=cylinderForSphere(face,patch,margin,hold,gap);
  if(round)tools.push(round);
 }
 if(!tools.length){
  const z=gap?bounds(source)[0][2]-.2:patch.low-.2;
  const height=(gap?bounds(source)[1][2]:patch.high)-z+.2;
  const block=path=>hold(drawPath(path,z,height));
  for(const {outer,holes}of projection(patch,margin)){
   let tool=block(outer);
   for(const hole of holes)if(hole.length>2)tool=hold(tool.cut(block(hole)));
   if(gap){
    const adjusted=projection(inner,margin);
    const masks=adjusted.map(({outer,holes})=>{
     let mask=block(outer);
     for(const h of holes)if(h.length>=3)mask=hold(mask.cut(block(h)));
     return mask;
    });
    if(!masks.length)continue;
    tool=hold(tool.intersect(masks.length===1?masks[0]:hold(R.makeCompound(masks.map(s=>s.clone())).asShape3D())));
   }
   tools.push(tool);
  }
 }
 const caps=[],oc=R.getOC();
 for(const tool of tools){
  const common=hold(new oc.BRepAlgoAPI_Common(source.wrapped,tool.wrapped));
  if(common.HasErrors())throw Error('曲面の投影範囲を切り出せません。外周の余白を調整してください。');
  const pieces=hold(R.cast(common.Shape())).faces;
  for(const part of pieces.map(hold)){
   if(R.measureArea(part)<.04)continue;
   const patch=undersidePatch(part);
   if(patch&&surfaceNormal(part,patch.point)[2]<-upTolerance)caps.push(part);
  }
 }
 return caps;
}

function drawPath(path,z,height){
 let drawing=R.draw(path[0]);
 for(const pt of path.slice(1))drawing=drawing.lineTo(pt);
 return drawing.close().sketchOnPlane('XY',z).extrude(height);
}

export function ceilingVolume(face,patch,settings,inset,hold){
 const {bedZ,topGap,edgeMargin}=settings;
 let caps;
 try{caps=patch?curvedCaps(face,patch,edgeMargin,hold,settings.normalGap?topGap:0):[hold(inset(face,edgeMargin))];}
 catch(error){
  // An incidental bevel narrower than two margins must not prevent the
  // remaining auto-detected ceilings from receiving their ribs.
  if(settings.mode==='auto'&&error.code==='support-inset')return null;
  throw error;
 }
 // A vertical shift d / |n.z| gives exactly d perpendicular clearance.
 const dz=settings.normalGap?(patch?0:topGap/Math.abs(surfaceNormal(face)[2])):topGap;
 const volumes=[];
 for(const cap of caps){
  const top=dz?hold(cap.clone().translate([0,0,-dz])):cap;
  const [[x,y],[u,v,height]]=bounds(top);
  if(height<=bedZ+.1)continue;
  const vDown=hold(new R.Vector([0,0,bedZ-height-1]));
  const swept=hold(R.basicFaceExtrusion(top,vDown));
  const slab=hold(R.makeBox([x-1,y-1,bedZ],[u+1,v+1,height+1]));
  const clipped=hold(swept.intersect(slab));
  if(R.measureVolume(clipped)>.001)volumes.push(clipped);
 }
 if(!volumes.length)return null;
 // The periodic seam of a tube can split its downward patch into two strips.
 // Remove their shared partition before meshing the blocker.
 return volumes.length===1?volumes[0]:hold(fuseSolids(volumes));
}
