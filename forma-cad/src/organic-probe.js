import {series,numberIn} from './organic-profile.js';

function clip(points,distance){
 const out=[];
 for(let i=0;i<points.length;i++){
  const p=points[i],q=points[(i+1)%points.length],a=distance(p),b=distance(q);
  if(a>=0)out.push(p);
  if(a*b<0)out.push(p.map((x,k)=>x+(q[k]-x)*a/(a-b)));
 }
 return out;
}
// Translate a horizontal rod downwards, without assuming a height or a circular
// cross section in the support. Clip every triangle against both half-lengths
// and the actual tapered footprint. At contact, centre Z is the maximum of
// z + sqrt(r(x)^2-y^2). On a plane this concave function has a maximizer
// on an edge (the radial direction has zero second derivative).
function contact(triangles,s,diameter){
 const half=s.length/2,small=(s.tipDiameter||diameter)/2,big=diameter/2;
 const radius=p=>small+(big-small)*(p[0]+half)/s.length;
 const cost=p=>p[2]+(s.square?radius(p):Math.sqrt(Math.max(0,radius(p)**2-p[1]**2)));
 const sides=[null,null];
 for(const tri of triangles){
  if(tri.every(p=>p[1]>radius(p))||tri.every(p=>p[1]<-radius(p)))continue;
  let poly=clip(tri,p=>half+p[0]);
  poly=clip(poly,p=>half-p[0]);
  poly=clip(poly,p=>radius(p)-p[1]);
  poly=clip(poly,p=>radius(p)+p[1]);
  for(let j=0;j<2;j++){
   const face=clip(poly,p=>(j?1:-1)*p[0]);
   function consider(p){
    const z=cost(p);
    if(sides[j]&&sides[j].z>=z-1e-9)return;
    const xy=[s.center+p[0],s.offset+p[1]];
    if(s.axis==='Y')xy.reverse();
    sides[j]={z,point:[...xy,p[2]],fromTip:p[0]+half};
   }
   for(let i=0;i<face.length;i++){
    const a=face[i],b=face[(i+1)%face.length];
    consider(a);
    if(s.square||a[1]===b[1]&&small===big)continue;
    const at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
    let l=0,r=1;
    for(let n=0;n<24;n++){
     const d=(r-l)/3;
     if(cost(at(l+d))<cost(at(r-d)))l+=d;else r-=d;
    }
    consider(at((l+r)/2));
   }
  }
 }
 const height=Math.max(...sides.map(p=>p?.z??-Infinity));
 if(!Number.isFinite(height))return {diameter,sides,miss:true};
 return {diameter,height,tipZ:height-small,sides:sides.map(p=>p&&({...p,gap:height-p.z}))};
}
export function probeSupports(mesh,s){
 if(!['X','Y'].includes(s.axis))throw Error('棒の軸を選んでください。');
 numberIn(s.length,.1,10000,'長さ');
 numberIn(s.center,-10000,10000,'中心');
 numberIn(s.offset,-10000,10000,'横位置');
 numberIn(s.tipDiameter??0,0,1000,'先端径');
 const sizes=series(s.diameters,.1,1000,10,'太さ');
 const u=s.axis==='X'?0:1,reach=Math.max(s.tipDiameter||0,...sizes)/2;
 const {vertices:v,triangles:t}=mesh,triangles=[];
 if(t.length>900000)throw Error('面数が多いため、部品を分けてください。');
 const vertex=i=>[v[3*i+u]-s.center,v[3*i+1-u]-s.offset,v[3*i+2]];
 for(let i=0;i<t.length;i+=3){
  const tri=[vertex(t[i]),vertex(t[i+1]),vertex(t[i+2])];
  if(tri.every(p=>p[0]<-s.length/2)||tri.every(p=>p[0]>s.length/2)||
     tri.every(p=>p[1]<-reach)||tri.every(p=>p[1]>reach))continue;
  triangles.push(tri);
 }
 return sizes.map(d=>contact(triangles,s,d));
}
