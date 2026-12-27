import * as R from 'replicad';
import {cadMesh} from './cad-mesh.js';
import {cadSubshapes} from './cad-topology.js';
import {straightPlanarBoundaryArea} from './straight-planar-boundary.js';

// A valid BREP can still have missing or overlapping triangles after a boolean.
// Compare against exact CAD areas and volumes using native mesh positions.
export function solidMeshComplete(shape,mesh=cadMesh(shape),{faces:borrowed,summary}={}){
 const areas=new Map(),v=mesh.vertices,t=mesh.triangles;
 // Sum in triangle order for the display comparison. Reordered or partial
 // groups retain the independent raw-index verification below.
 const [ox,oy,oz]=v;
 let next=0,areaTotal=0,volume=0,sixVolume=0;
 for(const group of mesh.faceGroups){
  if(summary)next=group.start===next?next+group.count:-1;
  let area=0;
  for(let i=group.start;i<group.start+group.count;i+=3){
   const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3,ux=v[b]-v[a],uy=v[b+1]-v[a+1],uz=v[b+2]-v[a+2],vx=v[c]-v[a],vy=v[c+1]-v[a+1],vz=v[c+2]-v[a+2];
   const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,triangleArea=Math.hypot(x,y,z)/2;
   area+=triangleArea;
   if(summary){
    areaTotal+=triangleArea;
    volume+=(v[a]*(v[b+1]*v[c+2]-v[b+2]*v[c+1])+v[a+1]*(v[b+2]*v[c]-v[b]*v[c+2])+v[a+2]*(v[b]*v[c+1]-v[b+1]*v[c]))/6;
    sixVolume+=(v[a]-ox)*x+(v[a+1]-oy)*y+(v[a+2]-oz)*z;
   }
  }
  areas.set(group.faceId,(areas.get(group.faceId)||0)+area);
 }
 const ordered=!!summary&&next===t.length;
 const planarFaces=[],faces=borrowed??cadSubshapes(shape,'face');let polyhedral=true;
 try{
  for(const face of faces){
   const id=face.hashCode,area=areas.get(id);if(!(area>0))return false;
   let straight=false;
   if(face.geomType==='PLANE'){
    if(summary)planarFaces.push(id);
    const edges=cadSubshapes(face,'edge');
    try{straight=edges.every(edge=>edge.geomType==='LINE');}finally{edges.forEach(edge=>edge.delete());}
   }
   polyhedral&&=straight;
   // Curved boundaries have an intentional chord approximation in the mesh.
   if(straight){
    const expected=R.measureArea(face);
    if(Math.abs(area-expected)>Math.max(.001,expected*1e-5)){
     // CAD surface integration can use slightly different curve endpoints
     // from the shared vertices of a chamfer. Check the actual boundary at
     // the same strict tolerance; never accept a missing/overlapping cap.
     const boundary=straightPlanarBoundaryArea(face);
     if(boundary===null||Math.abs(area-boundary)>Math.max(.001,boundary*1e-5))return false;
    }
   }
  }
  if(polyhedral){
   // Measure relative to the mesh so large world coordinates do not dominate
   // the small differences between vertices on a thin face.
   if(!ordered)sixVolume=0;
   if(!ordered)for(let i=0;i<t.length;i+=3){
    const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3,ax=v[a],ay=v[a+1],az=v[a+2];
    const ux=v[b]-ax,uy=v[b+1]-ay,uz=v[b+2]-az,vx=v[c]-ax,vy=v[c+1]-ay,vz=v[c+2]-az;
    sixVolume+=(ax-ox)*(uy*vz-uz*vy)+(ay-oy)*(uz*vx-ux*vz)+(az-oz)*(ux*vy-uy*vx);
   }
   const expected=Math.abs(R.measureVolume(shape));if(Math.abs(Math.abs(sixVolume/6)-expected)>Math.max(.001,expected*1e-5))return false;
  }
  if(summary){
   summary.planarFaces=planarFaces;
   summary.measures=ordered?{area:areaTotal,volume}:null;
  }
  return true;
 }finally{if(!borrowed)for(const face of faces)face.delete();}
}
