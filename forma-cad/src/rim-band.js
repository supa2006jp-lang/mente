import Clipper from 'clipper-lib';
import * as THREE from 'three';
import {basisFor} from './frames.js';

const scale=1e5;
const encode=path=>path.map(([x,y])=>({X:Math.round(x*scale),Y:Math.round(y*scale)}));
function clean(path){
 const polygon=encode(path),original=new Map(polygon.map(({X,Y},i)=>[X+','+Y,path[i]]));
 return Clipper.Clipper.CleanPolygon(polygon,2).map(({X,Y})=>new THREE.Vector2(...original.get(X+','+Y)));
}
const edges=ring=>ring.map((a,i)=>[a,ring[(i+1)%ring.length]]);
export function containsRimRectangle(rect,face){
 const clip=new Clipper.Clipper(),out=[];
 clip.AddPath(encode(rect),Clipper.PolyType.ptSubject,true);
 clip.AddPaths([face.outer,...face.holes].map(encode),Clipper.PolyType.ptClip,true);
 clip.Execute(Clipper.ClipType.ctDifference,out,Clipper.PolyFillType.pftEvenOdd,Clipper.PolyFillType.pftEvenOdd);
 return out.reduce((n,ring)=>n+Math.abs(Clipper.Clipper.Area(ring)),0)/scale**2<1e-5;
}

// Find the parallel inner edge under the pick. Extend its band to both
// OUTER corners, rejecting rectangles that would bridge a cutout in the rim.
export function rimBand(face,point){
 if(!face?.frame||!face.outer?.length||!point)return null;
 const {u,v}=basisFor(face),p=new THREE.Vector3(...point),hit=new THREE.Vector2(p.dot(u),p.dot(v));
 const outside=edges(clean(face.outer)),inside=face.holes.flatMap(h=>edges(clean(h)));
 const candidates=[];
 for(const [a,b] of outside){
  const length=a.distanceTo(b);
  if(length<.001)continue;
  const dx=b.clone().sub(a).normalize(),dy=new THREE.Vector2(-dx.y,dx.x);
  const along=q=>q.clone().sub(a).dot(dx),across=q=>q.clone().sub(a).dot(dy);
  const pick=along(hit),side=across(hit);
  if(pick<-.0001||pick>length+.0001)continue;
  candidates.push({a,b,length,dy,along,across,pick,side});
 }
 candidates.sort((a,b)=>Math.abs(a.side)-Math.abs(b.side));
 for(const {a,b,length,dy,along,across,pick,side} of candidates.slice(0,4)){
  let best;
  for(const [c,d] of inside.length?inside:outside){
   const h=across(c),width=Math.abs(h);
   if(width<.001||width>=length||Math.abs(across(d)-h)>2e-5||h*side< -1e-6||Math.abs(side)>width+.0001)continue;
   const lo=Math.min(along(c),along(d)),hi=Math.max(along(c),along(d));
   if(hi-lo<.001||lo<-.0001||hi>length+.0001||hi-lo>=length-.0001)continue;
   if(pick<lo-width-.0001||pick>hi+width+.0001||best&&width>=best.width)continue;
   const offset=dy.clone().multiplyScalar(h);
   const corners=[a,b,b.clone().add(offset),a.clone().add(offset)];
   if(h<0)corners.reverse();
   const outer=corners.map(q=>q.toArray());
   if(!containsRimRectangle(outer,face))continue;
   best={width,length,outer};
  }
  if(best)return {id:'rim-'+crypto.randomUUID(),plane:face.plane,frame:face.frame,offset:face.offset,
   bodyId:face.bodyId,sourceIds:[],outer:best.outer,holes:[],area:length*best.width,rimWidth:best.width,rimLength:length};
 }
 return null;
}
