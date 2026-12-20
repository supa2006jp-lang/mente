import {Vector3} from 'three';
import {basisFor} from './frames.js';
import {holeProfileRotation} from './hole-profiles.js';

// Vertices are in a local coordinate system with positive z along the
// direction being checked. Retain the part on the positive side of a plane.
function clip(points,plane){
 const result=[];
 for(let i=0;i<points.length;i++){
  const a=points[i],b=points[(i+1)%points.length],da=plane(a),db=plane(b);
  if(da>=0)result.push(a);
  if(da*db<0){
   const t=da/(da-db);
   result.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]);
  }
 }
 return result;
}

// Minimise depth over a clipped triangle intersected with a disk. Include
// the downhill point of the circle, which can fall inside a sloping face.
function diskDepth(poly,c,r){
 let min=Infinity;
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length];
  const x=a[0]-c,y=a[1],dx=b[0]-a[0],dy=b[1]-a[1];
  const s=x*x+y*y-r*r;
  if(s<=1e-10)min=Math.min(min,a[2]);
  const len=dx*dx+dy*dy;
  if(len<1e-18)continue;
  const dot=x*dx+y*dy,k=dot*dot-len*s;
  if(k<0)continue;
  for(const t of [(-dot-Math.sqrt(k))/len,(-dot+Math.sqrt(k))/len]){
   if(t>=0&&t<=1)min=Math.min(min,a[2]+t*(b[2]-a[2]));
  }
 }
 if(poly.length<3)return min;
 const [a,b,d]=poly,dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
 const ex=d[0]-a[0],ey=d[1]-a[1],ez=d[2]-a[2],det=dx*ey-ex*dy;
 if(Math.abs(det)<1e-14)return min;
 const gx=(dz*ey-ez*dy)/det,gy=(ez*dx-dz*ex)/det,l=Math.hypot(gx,gy);
 const x=c-(l?r*gx/l:0),y=l?-r*gy/l:0;
 for(let i=0;i<poly.length;i++){
  const p=poly[i],q=poly[(i+1)%poly.length];
  if(((q[0]-p[0])*(y-p[1])-(q[1]-p[1])*(x-p[0]))*Math.sign(det)<-1e-10)return min;
 }
 return Math.min(min,a[2]+gx*(x-a[0])+gy*(y-a[1]));
}

// Unlike a sparse ring of rays this also catches narrow ribs and small
// cavities between sample points. Geometry is the visible world-space mesh.
export function axialSurface(geometry,origin,face,{radius,half=0,angle=0,tear=false,outward=false,from=.0001,to=Infinity}){
 const pos=geometry?.attributes?.position;
 if(!pos||from>=to)return Infinity;
 const {u,v,n}=basisFor(face),index=geometry.index,cos=Math.cos(angle),sin=Math.sin(angle);
 const cross=u.clone().multiplyScalar(-sin).addScaledVector(v,cos);
 const along=u.clone().multiplyScalar(cos).addScaledVector(v,sin);
 const axis=n.clone().multiplyScalar(outward?1:-1);
 const tri=[[0,0,0],[0,0,0],[0,0,0]],p=new Vector3();
 const width=half+radius,height=tear?radius*Math.SQRT2:radius;
 const nearPlane=p=>p[2]-from,lower=p=>p[1]+radius,upper=p=>radius-p[1];
 const left=p=>p[0]+half,right=p=>half-p[0];
 const roof=[p=>p[1],p=>height-p[0]-p[1],p=>height+p[0]-p[1]];
 let nearest=to;
 for(let i=0;i<(index?.count??pos.count);i+=3){
  let leftOf=0,rightOf=0,below=0,above=0,behind=0,beyond=0;
  for(let j=0;j<3;j++){
   p.fromBufferAttribute(pos,index?index.getX(i+j):i+j).sub(origin);
   const t=tri[j];
   t[0]=p.dot(along);t[1]=p.dot(cross);t[2]=p.dot(axis);
   if(t[0]<-width)leftOf++;
   if(t[0]>width)rightOf++;
   if(t[1]<-radius)below++;
   if(t[1]>height)above++;
   if(t[2]<from)behind++;
   if(t[2]>=nearest)beyond++;
  }
  if(leftOf===3||rightOf===3||below===3||above===3||behind===3||beyond===3)continue;
  const poly=behind?clip(tri,nearPlane):tri;
  nearest=Math.min(nearest,diskDepth(poly,half,radius));
  if(half)nearest=Math.min(nearest,diskDepth(poly,-half,radius));
  if(half||tear){
   let part=poly;
   for(const side of half?[left,right,lower,upper]:roof)part=clip(part,side);
   for(const v of part)nearest=Math.min(nearest,v[2]);
  }
  if(nearest<=from+1e-9)return from;
 }
 return nearest<to?nearest:Infinity;
}
export function holeSurface(geometry,placement,f,radius,range={}){
 return axialSurface(geometry,placement.point,placement.face,{radius,angle:holeProfileRotation(f),
  half:(f.holeSlot?.travel||0)/2,tear:f.holePrint?.type==='tear',...range});
}
