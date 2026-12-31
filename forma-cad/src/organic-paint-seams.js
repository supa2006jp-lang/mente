import {Triangle,Vector3} from 'three';
import {smoothUnion} from './organic-lattice.js';
import {guardWeight} from './organic-brush.js';
import {inspectSculptSurface} from './sculpt-safety.js';

// Intersect only triangles straddling the material boundary. Every shared
// edge gets one crossing, so a coloured eye remains part of a closed solid.
export function paintSeams(mesh,base,tree,forms,run,guards){
 if(!run.some(f=>f.ink&&!f.subtract))return;
 const index=tree.geometry.index.array,skin=base.vertices,hit={};
 const p=new Vector3(),tri=new Triangle(),n=new Vector3();
 const vertices=mesh.vertices.slice(),t=mesh.triangles,triangles=[],inks=[];
 const labels=[],dist=[];
 const fallback=base.colors?undefined:'#398987';
 for(let i=0;i<vertices.length;i+=3){
  const {x,y,z}=p.fromArray(vertices,i);
  tree.closestPointToPoint(p,hit);
  const j=hit.faceIndex*3;
  tri.a.fromArray(skin,index[j]*3);tri.b.fromArray(skin,index[j+1]*3);tri.c.fromArray(skin,index[j+2]*3);
  let d=tri.getNormal(n).dot(p.sub(hit.point))<0?-hit.distance:hit.distance;
  let ink=fallback,margin=Infinity;
  if(!guards.length||guardWeight(guards,x,y,z)<.5)for(let k=0;k<forms.length;k++){
   const f=forms[k],v=f.distance(x,y,z);
   if(f.remove){d=-smoothUnion(-d,v,f.blend);continue;}
   const next=run[k].ink||fallback;
   if(ink!==next){
    if(v<d){ink=next;margin=d-v;}else margin=Math.min(margin,v-d);
   }
   d=smoothUnion(d,v,f.blend);
  }
  labels.push(ink);dist.push(margin);
 }
 const seams=new Map();
 function edge(a,b){
  const id=Math.min(a,b)*65536+Math.max(a,b);
  if(seams.has(id))return seams.get(id);
  const sum=dist[a]+dist[b];
  const f=Number.isFinite(sum)&&sum>0?Math.max(.08,Math.min(.92,dist[a]/sum)):.5;
  const m=vertices.length/3;
  for(let i=0;i<3;i++)vertices.push((1-f)*vertices[3*a+i]+f*vertices[3*b+i]);
  seams.set(id,m);return m;
 }
 const add=(a,b,c,ink)=>{triangles.push(a,b,c);inks.push(ink);};
 // Keep cyclic orientation, splitting off the corner of a different colour.
 for(let i=0;i<t.length;i+=3){
  let a=t[i],b=t[i+1],c=t[i+2];
  if(labels[a]===labels[b]&&labels[b]===labels[c]){add(a,b,c,labels[a]);continue;}
  if(labels[a]===labels[b])[a,b,c]=[c,a,b];
  else if(labels[c]===labels[a])[a,b,c]=[b,c,a];
  const ab=edge(a,b),ca=edge(c,a);
  if(labels[b]===labels[c]){
   add(a,ab,ca,labels[a]);add(ab,b,c,labels[b]);add(c,ca,ab,labels[b]);
  }else{
   const bc=edge(b,c),m=vertices.length/3;
   for(let j=0;j<3;j++)vertices.push((vertices[3*ab+j]+vertices[3*bc+j]+vertices[3*ca+j])/3);
   for(const [point,next,prev] of [[a,ab,ca],[b,bc,ab],[c,ca,bc]]){
    add(point,next,m,labels[point]);add(point,m,prev,labels[point]);
   }
  }
  if(inks.length+(t.length-i-3)/3>9600)return;
 }
 if(!seams.size)return {mesh,inks};
 const next={...mesh,vertices,triangles};
 if(inspectSculptSurface(next).ok)return {mesh:next,inks};
}
