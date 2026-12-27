import * as R from 'replicad';
import * as THREE from 'three';
import {basisFor,worldPoint} from './frames.js';
import {selectedProfilePlanarFaces} from './cad-planar-face.js';
import {fillRectangleGap,gapSources} from './extrusion-gap.js';

const vector=p=>{try{return new THREE.Vector3(...p.toTuple());}finally{p.delete();}};
const problem=()=>new Error('隙間を埋める2つの長方形を確認できません。同じ平面で向かい合う長方形を選び直してください。');

// A planar patch may span old B-rep seams. Ignore the interior vertices only
// when the area of the source faces accounts for the entire rectangle.
function outline(points,area){
 const ordered=points.sort(([x,y],[a,b])=>x-a||y-b);
 const cross=([x,y],[a,b],[u,v])=>(a-x)*(v-y)-(b-y)*(u-x);
 function half(ring){
  const path=[];
  for(const p of ring){
   while(path.length>=2&&cross(path.at(-2),path.at(-1),p)<=1e-9)path.pop();
   path.push(p);
  }
  path.pop();return path;
 }
 const outer=[...half(ordered),...half(ordered.reverse())];
 const covered=outer.reduce((sum,p,i)=>sum+cross(outer[0],p,outer[(i+1)%outer.length]),0)/2;
 if(outer.length!==4||Math.abs(covered-area)>Math.max(1e-7,area*1e-9))throw problem();
 return outer;
}

function exactRectangle(region,bodies){
 const id=region.cadFace?.bodyId||region.bodyId;
 if(!id)return region;
 const body=bodies.get(id);
 if(!body)throw problem();
 const basis=basisFor(region);
 const selection=region.cadFace?.point?region.cadFace:{
  point:region.outer.reduce((sum,p)=>sum.add(worldPoint(region,p)),new THREE.Vector3())
   .multiplyScalar(1/region.outer.length).toArray(),normal:basis.n.toArray()
 };
 const faces=selectedProfilePlanarFaces(body,selection,region);
 try{
  const n=vector(faces[0].normalAt()).normalize();
  const u=basis.u.addScaledVector(n,-basis.u.dot(n)).normalize(),v=n.clone().cross(u);
  const offset=vector(faces[0].center).dot(n);
  const points=[];
  let area=0;
  for(const face of faces){
   area+=R.measureArea(face);
   const edges=face.edges;
   try{
    for(const edge of edges){
     if(edge.geomType!=='LINE')throw problem();
     const project=p=>{const a=vector(p);points.push([a.dot(u),a.dot(v)]);};
     project(edge.startPoint);project(edge.endPoint);
    }
   }finally{edges.forEach(edge=>edge.delete());}
  }
  return {...region,plane:'CUSTOM',frame:{u:u.toArray(),v:v.toArray(),n:n.toArray()},
   offset,area,outer:outline(points,area)};
 }finally{faces.forEach(face=>face.delete());}
}

// Display vertices can be rounded by a few microns. A prism made from them
// can miss one rail or create sliver faces, especially on inclined planes.
export function exactGapExtrusion(feature,bodies){
 const sources=gapSources(feature.region);
 if(!sources.some(r=>r.cadFace?.bodyId||r.bodyId))return feature;
 const region=fillRectangleGap(sources.map(r=>exactRectangle(r,bodies)));
 if(!region)throw problem();
 return {...feature,region,plane:region.plane,frame:region.frame};
}
