import {BufferGeometry,Float32BufferAttribute,Vector2,ShapeUtils} from 'three';

const turn=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
function polygons(loop){
 if(loop.every((p,i)=>turn(loop.at(i-1),p,loop[(i+1)%loop.length])>=0))return [loop];
 return ShapeUtils.triangulateShape(loop.map(a=>new Vector2(...a)),[]).map(t=>t.map(i=>loop[i]));
}
const bounds=points=>[Math.min(...points.map(q=>q[0])),Math.max(...points.map(q=>q[0])),
 Math.min(...points.map(q=>q[1])),Math.max(...points.map(q=>q[1]))];
const apart=(a,b)=>a[0]>b[1]||a[1]<b[0]||a[2]>b[3]||a[3]<b[2];
function clip(poly,dist){
 const out=[];let a=poly.at(-1),da=dist(a);
 for(const b of poly){
  const db=dist(b);
  if((da<0)!==(db<0))out.push(a.map((n,k)=>n+(b[k]-n)*da/(da-db)));
  if(db>=0)out.push(b);
  a=b;da=db;
 }
 return out;
}
// Clip the actual skin. A tiny patch in the middle of a large flat triangle
// must be visible even if none of its vertices fall inside the patch.
export function tintGeometry(src,frame,depth,track=false){
 const links=track?[]:null;
 const {right,up,normal,origin,loop}=frame;
 const {position:v,normal:n}=src.attributes;
 const parts=polygons(loop).map(p=>({box:bounds(p),edges:p.map((b,i)=>q=>turn(p.at(i-1),b,q))}));
 const box=bounds(loop),points=[],positions=[],normals=[];
 for(let i=0;i<v.count;i++){
  const x=v.getX(i)-origin[0],y=v.getY(i)-origin[1],z=v.getZ(i)-origin[2];
  const dot=a=>x*a[0]+y*a[1]+z*a[2];
  points.push([dot(right),dot(up),dot(normal),v.getX(i),v.getY(i),v.getZ(i),n.getX(i),n.getY(i),n.getZ(i)]);
 }
 const indices=src.index?.array;
 for(let i=0;i<(indices?.length??v.count);i+=3){
  let tri=[points[indices?indices[i]:i],points[indices?indices[i+1]:i+1],points[indices?indices[i+2]:i+2]];
  const b=bounds(tri);
  if(apart(b,box))continue;
  // Clip the barycentric coordinates too. They allow a painted patch
  // (even a tiny one with no shared vertices) to follow the live skin.
  if(track)tri=tri.map((p,k)=>[...p,+(k===0),+(k===1),+(k===2)]);
  if(Number.isFinite(depth))tri=clip(tri,q=>q[2]+depth);
  if(tri.length<3)continue;
  for(const part of parts){
   if(apart(b,part.box))continue;
   let poly=tri;
   for(const side of part.edges){
    poly=clip(poly,side);
    if(poly.length<3)break;
   }
   for(let j=1;j+1<poly.length;j++)for(const q of [poly[0],poly[j],poly[j+1]]){
    if(track)links.push(i,q[9],q[10],q[11]);
    positions.push(q[3],q[4],q[5]);normals.push(q[6],q[7],q[8]);
   }
  }
 }
 if(!positions.length)return;
 const geo=new BufferGeometry();
 geo.setAttribute('position',new Float32BufferAttribute(positions,3));
 geo.setAttribute('normal',new Float32BufferAttribute(normals,3));
 if(track)geo.userData.anchors=new Float32Array(links);
 return geo;
}

export function followTint(src,geo){
 const links=geo.userData.anchors;
 if(!links)return;
 const ids=src.index?.array;
 for(const name of ['position','normal']){
  const field=geo.attributes[name],out=field.array,v=src.attributes[name].array;
  for(let j=0,k=0;j<links.length;j+=4){
   const i=links[j],a=3*(ids?ids[i]:i),b=3*(ids?ids[i+1]:i+1),c=3*(ids?ids[i+2]:i+2);
   for(let q=0;q<3;q++)out[k++]=links[j+1]*v[a+q]+links[j+2]*v[b+q]+links[j+3]*v[c+q];
  }
  field.needsUpdate=true;
 }
}
