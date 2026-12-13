// A longitudinal section through a selected strap or foot, in the same
// part coordinates as the bed editor. Keep the two solids separate: a
// section of their union loses the engagement inside the original part.
export function sectionSpans(edges,z){
 const hits=[];
 for(let i=0;i<edges.length;i+=4){
  const x=edges[i],a=edges[i+1],y=edges[i+2],b=edges[i+3];
  if((a>z)!==(b>z))hits.push(x+(y-x)*(z-a)/(b-a));
 }
 hits.sort((x,y)=>x-y);
 const spans=[];
 for(let i=1;i<hits.length;i+=2)if(hits[i]-hits[i-1]>1e-7)spans.push([hits[i-1],hits[i]]);
 return spans;
}
export function spanOverlap(a,b){
 const out=[];
 for(const [l,r] of a)for(const [u,v] of b){
  const x=Math.max(l,u),y=Math.min(r,v);
  if(y-x>1e-7)out.push([x,y]);
 }
 return out;
}
function sectionEdges({vertices:v,triangles:t},x,y,c,s,top){
 const result=[];
 const dist=i=>(v[i+1]-y)*c-(v[i]-x)*s-1e-6;
 for(let k=0;k<t.length;k+=3){
  const i=3*t[k],j=3*t[k+1],l=3*t[k+2];
  if(Math.min(v[i+2],v[j+2],v[l+2])>top)continue;
  // Offset the plane by one nanometre to avoid double-counting an
  // entire shared triangle edge exactly on the section plane.
  const a=dist(i),b=dist(j),d=dist(l);
  if((a>0)===(b>0)&&(b>0)===(d>0))continue;
  const cross=(i,j,a,b)=>{
   const f=a/(a-b);
   result.push((v[i]+f*(v[j]-v[i])-x)*c+(v[i+1]+f*(v[j+1]-v[i+1])-y)*s,v[i+2]+f*(v[j+2]-v[i+2]));
  };
  if((a>0)!==(b>0))cross(i,j,a,b);
  if((b>0)!==(d>0))cross(j,l,b,d);
  if((d>0)!==(a>0))cross(l,i,d,a);
 }
 return result;
}
export function bedSections(body,support,links,feet,height){
 const settings={tolerance:.025,angularTolerance:.16};
 const original=body.mesh(settings),rib=support.mesh(settings);
 function section(x,y,c,s,length){
  const top=Math.max(3,(length+3)*.55);
  const part=sectionEdges(original,x,y,c,s,top),aid=sectionEdges(rib,x,y,c,s,top);
  const atMid=spanOverlap(sectionSpans(part,height/2),[[0,length]]);
  const contact=spanOverlap(atMid,sectionSpans(aid,height/2));
  const depth=contact.reduce((n,[l,r])=>n+r-l,0);
  return {part,aid,length,top,contact,depth};
 }
 for(const link of links){
  const {side,from,to,tangent}=link,theta=Math.PI/2*side,c=Math.cos(theta),s=Math.sin(theta);
  link.section=section(from*c-tangent*s,from*s+tangent*c,c,s,to-from);
 }
 for(const foot of feet){
  const {start,angle,length}=foot,theta=angle*Math.PI/180;
  foot.section=section(start[0],start[1],Math.cos(theta),Math.sin(theta),length);
 }
}
