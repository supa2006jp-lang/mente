import {MODEL_PRECISION} from './model-precision.js';
import * as THREE from 'three';
import {retainCadCoordinates} from './cad-coordinates.js';

// Build caps and walls from profile doubles. Recovering Float32 vertices by
// coordinate matching is ambiguous for small features far from the origin.
export function preciseExtrusionGeometry(shapes,options){
 if(options.bevelEnabled!==false||(options.steps??1)!==1)throw Error('精密押し出しの設定が不正です');
 const list=Array.isArray(shapes)?shapes:[shapes],vertices=[],depth=options.depth;
 const triangle=(a,az,b,bz,c,cz)=>vertices.push(a.x,a.y,az,b.x,b.y,bz,c.x,c.y,cz);
 const ring=(points,outer)=>{const p=points.filter((v,i)=>!i||v.distanceToSquared(points[i-1])>MODEL_PRECISION.zero**2);if(p.length>1&&p[0].distanceToSquared(p.at(-1))<=MODEL_PRECISION.zero**2)p.pop();if((THREE.ShapeUtils.area(p)>0)!==outer)p.reverse();return p;};
 const cap=(contour,holes,lower,upper)=>{
  const points=[contour,...holes].flat(),faces=THREE.ShapeUtils.triangulateShape(contour,holes);
  for(const indices of faces){
   let [a,b,c]=indices.map(i=>points[i]);
   if((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)<0)[b,c]=[c,b];
   if(lower!=null)triangle(a,lower,c,lower,b,lower);
   if(upper!=null)triangle(a,upper,b,upper,c,upper);
  }
 };
 const side=(path,lo,hi)=>{
  for(let i=0;i<path.length;i++){
   const a=path[i],b=path[(i+1)%path.length];
   triangle(a,lo,b,lo,b,hi);triangle(a,lo,b,hi,a,hi);
  }
 };
 const sections=list.map(shape=>{
  const paths=shape.extractPoints(options.curveSegments??12);
  return {contour:ring(paths.shape,true),holes:paths.holes.map(p=>ring(p,false))};
 });
 const floor=options.floorDepth;
 if(!floor){
  for(const {contour,holes} of sections){
   cap(contour,holes,0,depth);
   for(const path of [contour,...holes])side(path,0,depth);
  }
 }else{
  // Only emit exposed faces. A wall around an inner sketch loop starts
  // on top of the floor and leaves a matching opening in its top surface.
  const reverse=floor<0,level=reverse?depth+floor:floor;
  const rim=sections.reduce((a,b)=>Math.abs(THREE.ShapeUtils.area(a.contour))>=Math.abs(THREE.ShapeUtils.area(b.contour))?a:b);
  const islands=sections.filter(s=>s!==rim).map(s=>s.contour);
  cap(rim.contour,[],reverse?null:0,reverse?depth:null);
  for(const {contour,holes} of sections){
   cap(contour,holes,reverse?0:null,reverse?null:depth);
   for(const path of [contour,...holes]){
    const full=path===rim.contour;
    side(path,full||reverse?0:level,full||!reverse?depth:level);
   }
   for(const hole of holes){
    const inside=contour===rim.contour?islands.filter(p=>insideRing(p[0],hole)):[];
    cap(hole,inside,reverse?level:null,reverse?null:level);
   }
  }
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float64Array(vertices),3));g.computeVertexNormals();return g;
}
function insideRing(p,ring){
 let inside=false;
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const a=ring[i],b=ring[j];
  if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)inside=!inside;
 }
 return inside;
}
export function renderPreciseGeometry(g){const p=g.attributes.position;if(p.array instanceof Float64Array){retainCadCoordinates(g,p.array);g.setAttribute('position',new THREE.Float32BufferAttribute(p.array,3));g.userData.cadCoordinatePrecision=true;}return g;}
