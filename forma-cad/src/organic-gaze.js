// Build overlays in each eye's *own* tangent frame after mirroring and
// deformation. The same screen-right shift applies to both pupils.
const limits=x=>Number.isFinite(x)&&Math.abs(x)<=1;
export function eyeRegion(r){
 return r.kind==='oval'&&/瞳|目|eye/i.test(r.name||'')&&!r.hidden;
}
export function gazeLayers(s,regions,make,colors){
 const look=s.gaze;
 if(!look||s.monochrome)return regions;
 if(!limits(look.x)||!limits(look.y)||typeof look.glint!=='boolean'||typeof look.white!=='boolean')
  throw Error('視線は枠の中で指定してください。');
 const ids=new Set(regions.map(r=>r.id));let counter=9300;
 const id=()=>{while(ids.has(counter))counter++;return counter++;};
 const out=[],len=Math.max(1,Math.hypot(look.x,look.y));
 for(const r of regions){
  const source=s.regions?.find(e=>e.id===r.id);
  if(!source||!eyeRegion(source)||source.height<source.width*.36){out.push(r);continue;}
  const w=source.width,h=source.height,small=Math.min(w,h);
  const white=source.ink===2?3:2;
  const left=[],dots=[],points=[];
  for(const frame of r.tools){
   const {origin,right,normal,up}=frame;
   const move=(a,b,v=origin)=>v.map((x,i)=>x+a*right[i]*(right[0]<0?-1:1)+b*up[i]*(up[2]<0?-1:1));
   const oval=(center,w,h)=>make({center,right,normal,depth:r.depth},Array.from({length:24},(_,i)=>{
    const a=i*Math.PI/12;return [Math.cos(a)*w/2,Math.sin(a)*h/2];
   }));
   if(look.white)left.push(oval(origin,w*1.28,h*1.2));
   const center=move(w*look.x*.218/len,h*look.y*.18/len);
   dots.push(oval(center,w*.78,h*.8));
   if(look.glint&&small>1.85)points.push(oval(move(-w*.115,h*.12,center),small*.26,small*.26));
  }
  const light=(tools,name)=>({id:id(),name,ink:white,color:colors[white],depth:r.depth,tools});
  if(left.length)out.push(light(left,'白目'));
  out.push({...r,tools:dots});
  if(points.length)out.push(light(points,'瞳の光'));
 }
 return out;
}
