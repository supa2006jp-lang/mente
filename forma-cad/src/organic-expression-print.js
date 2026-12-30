import {colorRegions,insideLoop} from './organic-regions.js';
import {organicProfile} from './organic-profile.js';
import {followed} from './organic-follow.js';
import {mirrorRow} from './organic-shapes.js';
import {refineSculptRegion} from './sculpt-refine.js';
import {guardWeight,surfaceData} from './organic-brush.js';

export const faceColor=p=>!!(p.faceMouth||p.faceH||/黒目|瞳|両目|左目|右目|目$|鼻|口元$|^口$|くちばし|eye|nose|mouth|beak/i.test(p.name||''));
export const hasExpression=s=>s.regions?.some(p=>!p.hidden&&faceColor(p))||
 s.motifs?.some(p=>!p.hidden&&['eye','nose','beak'].includes(p.motif));
export function faceGuards(s,info,motion){
 const guards=[];
 const add=(center,radius)=>guards.push({kind:'ball',center,radius,normal:[0,0,1]});
 info??=organicProfile(s);
 for(const p of s.motifs||[]){
  if(p.hidden||!['eye','nose','beak'].includes(p.motif))continue;
  const a=followed(info,p);
  if(a.detached)continue;
  const r=a.size*Math.max(a.motif==='beak'?.95:.72,(a.reach??1)*.5);
  add(a.center,r);if(p.mirror)add(mirrorRow(s,a.center),r);
 }
 for(const cell of colorRegions(s,true,motion)){
  if(!faceColor(s.regions.find(p=>p.id===cell.id)))continue;
  for(const tool of cell.tools){
   const max=Math.max(...tool.loop.map(([x,y])=>Math.hypot(x,y)));
   add(tool.origin,max*1.12+.38);
  }
 }
 return guards;
}
const dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2];
function distance(loop,x,y){
 let best=Infinity;
 for(let i=0;i<loop.length;i++){
  const a=loop[i],b=loop[(i+1)%loop.length],dx=b[0]-a[0],dy=b[1]-a[1];
  const t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));
  best=Math.min(best,(x-a[0]-dx*t)**2+(y-a[1]-dy*t)**2);
 }
 return (insideLoop(loop,x,y)?-1:1)*Math.sqrt(best);
}
function features(s,motion){
 const all=colorRegions(s,true,motion);
 const relevant=all.filter(r=>faceColor(s.regions.find(p=>p.id===r.id)));
 return (relevant.length?relevant:all).flatMap(r=>{
  const p=s.regions.find(a=>a.id===r.id);
  const recess=p.faceMouth||/^(口|mouth)$/i.test(r.name)||(p.opening??1)<.4;
  return r.tools.map(t=>{
   const radius=Math.max(...t.loop.map(([x,y])=>Math.hypot(x,y)));
   const width=Math.max(.2,Math.min(.72,radius*.21)),depth=Math.min(radius*.26,.68);
   return {...t,id:r.id,radius,depth:Math.max(r.depth,radius*.56),width,outline:!relevant.length,
    rise:depth*(recess?-1:1),max:0};
  });
 });
}
// Subdivide a narrow band around the outlines, not the entire model.
// A point on the opposite skin or below the chosen floor is never moved.
function local(mesh,stamps,step){
 const {triangles:t,vertices:v}=mesh,keys=new Set();
 for(let i=0;i<t.length;i+=3){
  for(let j=0;j<3;j++){
   const a=t[i+j],b=t[i+(j+1)%3];
   if(a>b)continue;
   const p=[0,1,2].map(k=>(v[a*3+k]+v[b*3+k])/2);
   const length=Math.hypot(...p.map((x,k)=>v[a*3+k]-x));
   if(length*2<=step)continue;
   for(const f of stamps){
    const q=p.map((x,k)=>x-f.origin[k]);
    const band=length+f.width*1.25,ax=dot(q,f.normal);
    if(ax< -f.depth-band||ax>f.radius*1.6+band||dot(q,q)>(f.radius*2.25+band)**2)continue;
    if(Math.abs(distance(f.loop,dot(q,f.right),dot(q,f.up)))>band)continue;
    keys.add(a+','+b);break;
   }
  }
 }
 return keys;
}
export function embossExpression(mesh,s,mechanical,safe){
 const stamps=features(s,mesh.inkMotion);
 if(!stamps.length)return mesh;
 const target=Math.min(.57,Math.max(.34,Math.min(...stamps.map(f=>f.width))));
 let skin=mesh;
 for(let i=0;i<6;i++){
  const keys=local(skin,stamps,target);
  if(!keys.size)break;
  const r=refineSculptRegion(skin,{center:[0,0,0],radius:1},{regionEdges:keys,maxTriangles:10000,edgeLength:target});
  if(!r.added)break;
  skin=r.mesh;if(r.limited)break;
 }
 const {vertices:v}=skin,{normals}=surfaceData(skin),next=[...v];
 for(let i=0;i<v.length;i+=3){
  const n=[normals[i],normals[i+1],normals[i+2]];
  let peak=0;
  for(const f of stamps){
   if(dot(n,f.normal)<.13)continue;
   const q=f.origin.map((x,k)=>v[i+k]-x),z=dot(q,f.normal);
   if(z< -f.depth||z>f.radius*1.6||dot(q,q)>(f.radius*2.25+1)**2)continue;
   const d=distance(f.loop,dot(q,f.right),dot(q,f.up));
   const u=Math.min(1,Math.max(0,f.outline?1-Math.abs(d)/f.width:.5-d/(2*f.width)));
   const fade=Math.min(1,(z+f.depth)/f.width),amount=f.rise*u*u*(3-2*u)*fade;
   if(Math.abs(amount)>Math.abs(peak))peak=amount;
   f.max=Math.max(f.max,Math.abs(amount));
  }
  if(!peak||s.floorZ!=null&&v[i+2]<=s.floorZ+Math.abs(peak))continue;
  peak*=1-guardWeight(mechanical,v[i],v[i+1],v[i+2]);
  for(let j=0;j<3;j++)next[i+j]+=n[j]*peak;
 }
 const result=safe(skin,next);
 const relief={scale:result.scale,depths:stamps.map(f=>({id:f.id,depth:f.max*result.scale}))};
 return {...mesh,...result.mesh,relief};
}
