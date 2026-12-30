import {Vector3} from 'three';

// A bounding-box centre can be in the air (ring, curled tail) or behind
// a nearer part. Pick a point inside each visible projected silhouette.
export function anchors(parts,shifts,camera,rows,bounds){
 const {ox,oy,cw,ch,lx,ly,scale}=bounds,w=620,h=560,n=w*h;
 const owner=new Uint16Array(n),z=new Float32Array(n).fill(Infinity);
 const q=new Vector3();
 for(const [j,p] of parts.entries()){
  const v=p.vertices,tri=p.triangles,d=shifts[j],projected=new Float32Array(v.length);
  for(let i=0;i<v.length;i+=3){
   q.set(v[i]+d[0],v[i+1]+d[1],v[i+2]+d[2]).project(camera);
   projected[i]=(q.x+1)*w/2;projected[i+1]=(1-q.y)*h/2;projected[i+2]=q.z;
  }
  for(let k=0;k<tri.length;k+=3){
   const a=tri[k]*3,b=tri[k+1]*3,c=tri[k+2]*3;
   const x=projected[a],y=projected[a+1],u=projected[b],v=projected[b+1],r=projected[c],s=projected[c+1];
   const det=(u-x)*(s-y)-(r-x)*(v-y);
   if(Math.abs(det)<1e-8)continue;
   const y0=Math.max(1,Math.ceil(Math.min(y,v,s))),y1=Math.min(h-2,Math.floor(Math.max(y,v,s)));
   const x0=Math.max(1,Math.ceil(Math.min(x,u,r))),x1=Math.min(w-2,Math.floor(Math.max(x,u,r)));
   for(let t=y0;t<=y1;t++)for(let i=x0;i<=x1;i++){
    const m=((i-x)*(s-y)-(t-y)*(r-x))/det,l=((u-x)*(t-y)-(v-y)*(i-x))/det;
    if(m<0||l<0||m+l>1)continue;
    const depth=projected[a+2]*(1-l-m)+projected[b+2]*m+projected[c+2]*l,index=t*w+i;
    if(depth<z[index]){owner[index]=j+1;z[index]=depth;}
   }
  }
 }
 const distance=new Uint16Array(n),best=new Map();
 for(let i=w;i<n-w;i++)if(owner[i]){
  distance[i]=1+Math.min(owner[i-1]===owner[i]?distance[i-1]:0,owner[i-w]===owner[i]?distance[i-w]:0);
 }
 for(let i=n-w-1;i>=w;i--){
  const j=owner[i];if(!j)continue;
  const a=distance[i]=Math.min(distance[i],owner[i+1]===j?distance[i+1]+1:1,owner[i+w]===j?distance[i+w]+1:1);
  if(a<=(best.get(j)?.a||0))continue;
  const x=ox+(i%w/w-lx)*cw*scale,y=oy+(Math.floor(i/w)/h-ly)*ch*scale;
  best.set(j,{x,y,a,n:rows.indexOf(parts[j-1])});
 }
 return [...best.values()];
}
