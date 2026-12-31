import {Vector3,Triangle} from 'three';
import {cadPosition} from './cad-coordinates.js';

// Use actual triangles in the selected planar patch. Matching coordinates
// across duplicated CAD seam vertices preserves holes and separate steps.
export function pickedPlane(geometry,faceIndex,hit){
 const pos=cadPosition(geometry),idx=geometry.index,count=(idx?.count??pos.count)/3;
 if(!Number.isInteger(faceIndex)||faceIndex<0||faceIndex>=count)throw Error('面の内側を選んでください。');
 const at=i=>new Vector3().fromBufferAttribute(pos,idx?idx.getX(i):i);
 const tri=i=>new Triangle(at(i*3),at(i*3+1),at(i*3+2));
 const seed=tri(faceIndex),n=seed.getNormal(new Vector3()),d=n.dot(seed.a);
 if(n.lengthSq()<.99)throw Error('平面を選び直してください。');
 const near=p=>Math.abs(n.dot(p)-d)<.0001;
 const hash=p=>[p.x,p.y,p.z].map(x=>Math.round(x*1e5)).join(',');
 const tris=new Map(),links=new Map();
 for(let i=0;i<count;i++){
  const t=tri(i);
  if(!near(t.a)||!near(t.b)||!near(t.c)||t.getNormal(new Vector3()).dot(n)<.99999)continue;
  const ids=[t.a,t.b,t.c].map(hash);
  const edges=ids.map((a,j)=>[a,ids[(j+1)%3]].sort().join('/'));
  tris.set(i,{t,edges});
  for(const k of edges){
   if(!links.has(k))links.set(k,[]);
   links.get(k).push(i);
  }
 }
 const connected=new Set([faceIndex]),vertices=[],faces=[];
 for(const id of connected){
  const {t,edges}=tris.get(id);
  for(const k of edges)for(const j of links.get(k))connected.add(j);
  for(const p of [t.a,t.b,t.c])vertices.push(p.x,p.y,p.z);
  faces.push(t);
 }
 const point=seed.closestPointToPoint(hit,new Vector3());
 const contains=p=>{
  const out=new Vector3();
  return faces.some(f=>f.closestPointToPoint(p,out).distanceToSquared(p)<.0004);
 };
 return {normal:n.toArray(),point:point.toArray(),vertices,contains};
}
