// Pocket lettering on mating flats only. Coordinates are in mm in the
// original slot frame, before print orientation or bed translation.
import * as R from 'replicad';
import {supportNonDestructiveBoolean as clip} from './print-support-boolean.js';

const box=(l,b,r,t)=>[[l,b],[r,b],[r,t],[l,t]];
const block=box(0,0,3,5),top=box(1,3,2,4),bottom=box(1,1,2,2);
const glyphs={
 0:[block,box(1,1,2,4)],
 1:[[[0,0],[3,0],[3,1],[2,1],[2,5],[0,5],[0,4],[1,4],[1,1],[0,1]]],
 2:[[[0,0],[3,0],[3,1],[1,1],[1,2],[3,2],[3,5],[0,5],[0,4],[2,4],[2,3],[0,3]]],
 3:[[[0,0],[3,0],[3,5],[0,5],[0,4],[2,4],[2,3],[0,3],[0,2],[2,2],[2,1],[0,1]]],
 4:[[[2,0],[3,0],[3,5],[2,5],[2,3],[1,3],[1,5],[0,5],[0,2],[2,2]]],
 5:[[[0,0],[3,0],[3,3],[1,3],[1,4],[3,4],[3,5],[0,5],[0,2],[2,2],[2,1],[0,1]]],
 6:[[[0,0],[3,0],[3,3],[1,3],[1,4],[3,4],[3,5],[0,5]],bottom],
 7:[[[2,0],[3,0],[3,5],[0,5],[0,4],[2,4]]],
 8:[block,top,bottom],
 9:[[[0,0],[3,0],[3,5],[0,5],[0,2],[2,2],[2,1],[0,1]],top],
 L:[[[0,0],[3,0],[3,1],[1,1],[1,5],[0,5]]],
 R:[[[0,0],[1,0],[1,2],[1.18,2],[2.28,0],[3.4,0],[2.24,2],[3,2],[3,5],[0,5]],top]
};
const width=.78,depth=.36;
export function markLabel(n,key,side=''){
 const suffix=/(?:ear|flank|shoulder|hip|elbow|knee|frontAnkle|rearAnkle)[LR]$/.test(key)?key.at(-1):side;
 return String(n).padStart(2,'0')+suffix;
}
export function designMark(text){
 if(!/^\d{2,3}[LR]?$/.test(text))throw Error('部品番号を確認してください。');
 const w=(text.length*4-1+(text.endsWith('R') ? .4 : 0))*width,h=5*width;
 const loops=[...text].map((letter,i)=>glyphs[letter].map(poly=>poly.map(([x,y])=>[(i*4+x)*width-w/2,y*width-h/2])));
 return {w,h,loops};
}
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const inside=(p,x,y)=>{
 let ok=false;
 for(const [i,[a,b]] of p.entries()){
  const [c,d]=p.at(i-1);
  if((b>y)!==(d>y)&&x<a+(y-b)*(c-a)/(d-b))ok=!ok;
 }
 return ok;
};
// Check a whole rectangular pad in both solids. The outline alone does
// not guarantee there is material behind a curved or trimmed accessory.
function contained(part,f,loop,start,end,prism){
 const tool=prism(f,loop,start,end);
 let common;
 try{
  const volume=R.measureVolume(tool);common=clip('common',part,tool);
  return volume>.01&&Math.abs(R.measureVolume(common)-volume)<volume*.00008;
 }finally{common?.delete();tool.delete();}
}
function site(child,owner,f,design,reverse,prism){
 const {w,h}=design,base=f.pin?0:-f.depth,margin=.65;
 const gap=(f.pin?f.fit.pin/2+f.fit.gap+1.18:0),offset=gap+h/2;
 // The D socket requires a clear band. Inlays without a socket can
 // instead use the middle of their hidden face.
 const candidates=f.pin?[[0,offset,0],[0,-offset,0],[offset,0,1],[-offset,0,1]]:[[0,0,0],[0,0,1]];
 const [a,b,c]=f.right,[u,v,t]=f.up;
 const handed=Math.sign(dot([b*t-c*v,c*u-a*t,a*v-b*u],f.normal));
 if(!handed)return;
 const sign=reverse?1:-1;
 for(const [x,y,k] of candidates){
  const map=([i,j])=>k?[x-j,y+handed*sign*i]:[x+handed*sign*i,y+j];
  const pad=box(-w/2-margin,-h/2-margin,w/2+margin,h/2+margin).map(map);
  if(!pad.every(([a,b])=>inside(f.loop,a,b)))continue;
  const thickness=depth+1.12;
  try{
   if(!contained(child,f,pad,base+.002,base+(reverse ? .56 : thickness),prism)||
      !contained(owner,f,pad,base-(reverse?thickness:.56),base-.002,prism))continue;
   return {map,base,x,y,k,reverse};
  }catch{/* No mark if coverage could not be established. */}
 }
}
function cutOnce(p,f,site,design,prism,solid){
 const {map,base,reverse}=site,items=[];
 const keep=s=>(items.push(s),s);
 const tool=(loop,d=0)=>keep(prism(f,loop.map(map),base-(reverse?depth:.08)-d,base+(reverse ? .08 : depth)+d));
 const volume=R.measureVolume(p.shape);let expected=0,shape=p.shape;
 try{
  for(const [outline,...holes] of design.loops){
   let cutter=tool(outline);
   for(const hole of holes)cutter=keep(clip('cut',cutter,tool(hole,.05)));
   expected+=R.measureVolume(cutter)*depth/(depth+.08);
   shape=keep(clip('cut',shape,cutter));
  }
  const removed=volume-solid(shape,'部品番号の刻印');
  if(Math.abs(removed-expected)>expected*.002)return;
  const result=shape.clone();p.shape.delete();p.shape=result;
  return removed;
 }finally{for(const shape of items)shape.delete();}
}
export function markKit(parts,plan,prism,solid,progress){
 const slots=new Map(plan.map((f,i)=>[f.id,{f,i}]));
 const items=new Map();
 for(const p of parts){
  const key=p.section.slice(4),entry=slots.get(key.startsWith('face-')?'face':key);
  const n=entry?entry.i+2:1;
  const side=/正面から左/.test(p.name)?'L':/正面から右/.test(p.name)?'R':'';
  p.mark={n,text:markLabel(n,key,side),cut:false,reason:entry?.f.joint?'可動部分を保護':'隠れる平面または肉厚が不足'};
  items.set(key,p);
 }
 for(const p of parts){
  const key=p.section.slice(4),f=slots.get(key.startsWith('face-')?'face':key)?.f;
  if(!f||f.joint)continue;
  const owner=items.get(f.owner||'main')||p.host;
  if(!owner)continue;
  const attempts=[];
  for(const body of [p,owner]){
   if(!body.mark||body.mark.cut)continue;
   progress?.({stage:body.name+'の隠れる面を確認しています'});
   const design=designMark(body.mark.text);
   const where=site(p.shape,owner.shape,f,design,body!==p,prism);
   if(where)attempts.push({body,design,where});
  }
  for(const {body,design,where} of attempts)try{
   const removed=cutOnce(body,f,where,design,prism,solid);
   if(removed){
    const {n,text}=body.mark,{x,y,k,reverse}=where;
    body.mark={n,text,cut:true,slot:f.id,x,y,rotated:!!k,reverse,depth,removed};
   }
  }catch{body.mark.reason='刻印後の形状を保護できないため省略';}
 }
}
