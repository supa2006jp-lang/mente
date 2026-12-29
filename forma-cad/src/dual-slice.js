import * as T from 'three';
import {cadPosition} from './cad-coordinates.js';
import {sectionCap} from './section-cap.js';

export const sliceAxes={XY:['x','y','z'],XZ:['x','z','y'],YZ:['y','z','x']};

// Cache signed distances on a vertex, not on every occurrence of a triangle.
// Avoid allocating 3 vectors per triangle on large meshes outside the plane.
function intersect(geometry,plane){
 const p=cadPosition(geometry),ix=geometry.index,n=plane.normal,out=[],d=new Float64Array(p.count);
 for(let i=0;i<p.count;i++){
  const v=p.getX(i)*n.x+p.getY(i)*n.y+p.getZ(i)*n.z+plane.constant;
  d[i]=Math.abs(v)<1e-7?0:v;
 }
 const v0=new T.Vector3(),v1=new T.Vector3(),tmp=new T.Vector3(),ids=[0,0,0];
 for(let i=0,count=ix?ix.count:p.count;i+2<count;i+=3){
  const a=ix?ix.getX(i):i,b=ix?ix.getX(i+1):i+1,c=ix?ix.getX(i+2):i+2;
  if(d[a]>0&&d[b]>0&&d[c]>0||d[a]<0&&d[b]<0&&d[c]<0||!d[a]&&!d[b]&&!d[c])continue;
  ids[0]=a;ids[1]=b;ids[2]=c;
  let hits=0;
  for(let j=0;j<3;j++){
   const u=ids[j],v=ids[(j+1)%3];
   if(d[u]!==0&&d[u]*d[v]>=0)continue;
   const point=(hits?v1:v0).fromBufferAttribute(p,u);
   if(d[u]!==0)point.lerp(tmp.fromBufferAttribute(p,v),d[u]/(d[u]-d[v]));
   hits++;
  }
  if(hits===2&&v0.distanceToSquared(v1)>1e-12)out.push(v0.x,v0.y,v0.z,v1.x,v1.y,v1.z);
 }
 return out;
}
export function sliceMesh(geometry,matrix,plane,offset){
 const [x,y,z]=sliceAxes[plane],normal=new T.Vector3();normal[z]=1;
 const local=new T.Plane(normal,-offset).applyMatrix4(matrix.clone().invert());
 const segments=intersect(geometry,local),v=new T.Vector3(),lines=[],triangles=[];
 if(!segments.length)return {lines,triangles};
 for(let i=0;i<segments.length;i+=3){
  v.fromArray(segments,i).applyMatrix4(matrix);lines.push(v[x],v[y]);
 }
 // The same closed-loop / nested-hole rules as the 3D section command.
 const cap=sectionCap(segments,local,{precision:true});
 try{
  const p=cap.getAttribute('position');
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(matrix);triangles.push(v[x],v[y]);
  }
 }finally{cap.dispose();}
 return {lines,triangles};
}
export function sliceSnapshot(old,meshes,previews=[]){
 const rows=[];
 let changed=false,preview=false;
 function add(o){
  if(!o?.isMesh||!o.visible||!cadPosition(o.geometry)?.count)return;
  o.updateWorldMatrix(true,false);
  const g=o.geometry,attr=cadPosition(g),ix=g.index,row=old?.[rows.length];
  if(row&&row.g===g&&row.preview===preview&&row.matrix.equals(o.matrixWorld)&&row.p===attr&&row.version===attr.version&&row.ix===ix&&row.indexVersion===ix?.version){
   rows.push(row);return;
  }
  if(!g.boundingBox)g.computeBoundingBox();
  if(g.boundingBox.isEmpty())return;
  changed=true;
  rows.push({g,preview,matrix:o.matrixWorld.clone(),p:attr,version:attr.version,ix,indexVersion:ix?.version,
   box:g.boundingBox.clone().applyMatrix4(o.matrixWorld)});
 }
 for(const m of meshes.values())add(m);
 preview=true;
 for(const group of previews)group?.traverseVisible(add);
 return changed||rows.length!==old?.length?rows:old;
}
export function crossSection(row,plane,offset){
 const [,,z]=sliceAxes[plane];
 if(offset<row.box.min[z]-1e-5||offset>row.box.max[z]+1e-5)return null;
 if(row.last?.plane===plane&&row.last.offset===offset)return row.last;
 return row.last={...sliceMesh(row.g,row.matrix,plane,offset),plane,offset};
}
