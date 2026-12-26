import {snapThresholds} from './sketch-snap-options.js';

const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const plus=(a,b,t=1)=>[a[0]+b[0]*t,a[1]+b[1]*t];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const length=p=>Math.hypot(p[0],p[1]);
const normal=p=>[-p[1],p[0]];
const mm=n=>Number(n.toFixed(4))+' mm';
function inside(point,rings){
 const [x,y]=point;
 let material=false;
 for(const ring of rings)for(const [[x1,y1],[x2,y2]] of ring){
  if((y1>y)!==(y2>y)&&x<(x2-x1)*(y-y1)/(y2-y1)+x1)material=!material;
 }
 return material;
}

// Offset only actual exterior walls. The foot has to be on the finite
// segment, including after combining two distances at an oblique corner.
function margins({solids},hit,step,distance,limit,offer){
 for(const [body,{outline,rings}] of solids.entries()){
  if(!inside(hit,rings))continue;
  const planes=[];
  for(const [i,e] of outline.entries()){
   if(e.radius){
    const d=sub(hit,e.center),r=length(d),gap=step*Math.round((e.radius-r)/step);
    if(gap<=0||gap>=e.radius||r<1e-8)continue;
    const p=plus(e.center,d,(e.radius-gap)/r);
    if(distance(hit,p)<=limit&&inside(p,rings))offer('margin',p,'外周から '+mm(gap),[[plus(e.center,d,e.radius/r),p]],body+'c'+i+'/'+gap);
    continue;
   }
   const n=normal(e.unit),delta=sub(hit,e.a),v=dot(delta,n),along=dot(delta,e.unit);
   if(v<=0||along<0||along>e.length||distance(e.a,e.b)<8)continue;
   const size=Math.round(v/step)*step,p=plus(hit,n,size-v);
   planes.push({v,n,size,p,i,e});
  }
  // Do not pick a more distant parallel wall through an adjacent pocket.
  const near=planes.filter(o=>o.size>0&&distance(o.p,hit)<=limit&&Math.abs(o.size-o.v)<step*.45&&
    !planes.some(q=>q.v<o.v-1e-7&&Math.abs(dot(q.n,o.n))>.999999))
    .sort((a,b)=>distance(a.p,hit)-distance(b.p,hit)).slice(0,5);
  for(const [i,a] of near.entries()){
   const id=body+'e'+a.i+'/'+a.size,foot=(q,t)=>plus(q,t.n,-t.size);
   if(inside(a.p,rings))offer('margin',a.p,'外周から '+mm(a.size),[[foot(a.p,a),a.p]],id);
   for(const b of near.slice(i+1)){
    const det=dot(a.e.unit,b.n);
    if(Math.abs(det)<.1)continue;
    const p=plus(a.p,a.e.unit,dot(sub(b.p,a.p),b.n)/det);
    const on=t=>{const u=dot(sub(p,t.e.a),t.e.unit);return u>=0&&u<=t.e.length;};
    if(distance(p,hit)>limit*1.42||!on(a)||!on(b)||!inside(p,rings))continue;
    offer('margin',p,'外周から '+mm(a.size)+'・'+mm(b.size),[[foot(p,a),p],[foot(p,b),p]],id+'/'+b.i+'/'+b.size,{both:true});
   }
  }
 }
}

function alignPoints({anchors},hit,start,locks,distance,limit,offer,targets){
 const axes=[null,null];
 for(const [i,{p,kind}] of anchors.entries()){
  if(!targets[kind]||start&&length(sub(start,p))<1e-7)continue;
  const span=distance(hit,p);
  if(span<limit)continue;
  for(let axis=0;axis<2;axis++){
   if(locks[axis])continue;
   const q=[...hit];q[axis]=p[axis];
   const delta=distance(hit,q),last=axes[axis];
   if(delta<=limit&&(!last||delta<last.delta-1e-6||Math.abs(delta-last.delta)<1e-6&&span<last.span))axes[axis]={p,q,delta,span,i};
  }
 }
 const [x,y]=axes;
 if(x&&y){
  const p=[x.p[0],y.p[1]];
  offer('align',p,'水平・垂直合わせ',[[x.p,p],[y.p,p]],'xy'+x.i+'/'+y.i,{both:true,axes:[0,1]});
 }
 for(const [i,a] of axes.entries())if(a)offer('align',a.q,i?'水平合わせ':'垂直合わせ',[[a.p,a.q]],(i?'y':'x')+a.i,{axes:[i]});
}

function onCircles({circles},hit,start,line,distance,limit,offer){
 for(const [i,{center,radius}] of circles.entries()){
  const to=sub(hit,center),r=length(to),key=String(i);
  if(!r)continue;
  const rim=plus(center,to,radius/r);
  if(line&&start){
   const from=sub(start,center),d2=dot(from,from),r2=radius*radius;
   if(Math.abs(Math.sqrt(d2)-radius)<1e-5){
    // Draw away from an existing point of tangency as well as towards it.
    const t=normal(from),v=sub(hit,start),along=dot(v,t)/d2;
    if(length(v)>.1&&Math.abs(dot(v,from))<=.08*radius*length(v))offer('tangentLine',plus(start,t,along),'円から接線',[[center,start]],key+'out');
   }else if(d2>r2&&distance(hit,rim)<=limit){
    const base=plus(center,from,r2/d2),scale=radius*Math.sqrt(d2-r2)/d2;
    for(const sign of [-1,1]){
     const p=plus(base,normal(from),scale*sign);
     offer('tangent',p,'円への接点',[[center,p],[start,p]],key+'t'+sign);
    }
   }
  }
  if(distance(hit,rim)>limit)continue;
  for(const [j,axis] of [[1,0],[0,1],[-1,0],[0,-1]].entries()){
   const p=plus(center,axis,radius);
   offer('quadrant',p,'円の四分点',[[center,p]],key+'q'+j);
  }
  offer('circleEdge',rim,'円周',[[center,rim]],key);
 }
}

function directions({lines},hit,start,distance,limit,offer,scale){
 const delta=sub(hit,start),len=length(delta);
 if(len<.1||distance(hit,start)<10)return;
 const nearest=[null,null];
 for(const [i,{a,b,unit,length:size}] of lines.entries()){
  if(distance(a,b)<10)continue;
  for(let j=0;j<2;j++){
   const v=j?normal(unit):unit;
   const off=Math.abs(dot(delta,normal(v)));
   if(off>len*Math.sin(3*scale*Math.PI/180))continue;
   const p=plus(start,v,dot(delta,v)),d=distance(p,hit);
   if(d>limit)continue;
   const foot=plus(a,unit,Math.max(0,Math.min(size,dot(sub(start,a),unit))));
   const cost=d+Math.min(1,distance(foot,start)/1000);
   if(!nearest[j]||nearest[j].cost>cost)nearest[j]={cost,p,a,b,i,foot};
  }
 }
 for(const [j,ref] of nearest.entries())if(ref){
  const {p,a,b,i,foot}=ref;
  offer(j?'normal':'parallel',p,j?'辺に直角':'辺に平行',[[a,b],[foot,start]],String(i));
 }
}

// The reflected point is on the starting edge. Keep its station along that
// edge while the opposite rectangle corner moves in the normal direction.
// A second, nearby boundary may supply the other dimension (e.g. a wall).
function edgeAlignment(start,edge,hit,contact,distance,band){
 const {unit,uv,axes}=edge;
 const offset=p=>dot(sub(p,uv),unit);
 const projected=plus(hit,unit,-offset(hit));
 if(axes.length===2&&distance(hit,uv)<=band)return {point:uv,fixed:true};
 if(contact){
  let p=null;
  if(Math.abs(offset(contact.uv))<1e-6)p=contact.uv;
  else if(contact.edge){
   const [a,b]=contact.edge,span=sub(b,a),den=dot(span,unit);
   const t=Math.abs(den)>1e-9?-offset(a)/den:-1;
   if(t>=0&&t<=1)p=plus(a,span,t);
  }
  // The starting edge itself would pin a horizontal/vertical rectangle
  // to zero height/width and prevent drawing a narrow strip.
  if(p&&p.every((v,i)=>Math.abs(v-start[i])>=.1)&&distance(p,hit)<=band*1.42)return {point:p,fixed:true};
 }
 return {point:projected,fixed:false};
}

// All geometry uses coordinates on the current sketch plane. The caller
// supplies the orthographic metric so the same tolerances work on any face.
export function inferenceCandidates({refs,hit,start=null,profile,options,distance,locked=[],previous=null,angle=null,symmetry=null,edgeSymmetries=[],contact=null}){
 const {targets,margin,strength}=options;
 const {pixels,release,scale}=snapThresholds(strength);
 const line=profile==='line'&&!!start,limit=pixels*release;
 const result=[],direction=angle===null?null:[Math.cos(angle*Math.PI/180),Math.sin(angle*Math.PI/180)];
 const offer=(kind,p,label,guides,key,extra={})=>{
  const id=kind+':'+key,held=previous===id;
  const d=distance(p,hit),band=pixels*(held?release:1);
  if(!Number.isFinite(d)||d>band*(extra.both||extra.fixed?1.42:1)+1e-8)return;
  if(extra.both&&guides.some(([a,b])=>distance(plus(hit,sub(a,b),dot(sub(p,hit),sub(a,b))/(dot(sub(a,b),sub(a,b))||1)),hit)>band+1e-8))return;
  if(start&&length(sub(p,start))<1e-6)return;
  if(direction){
   const delta=sub(p,start);
   if(dot(delta,direction)<0||Math.abs(dot(delta,normal(direction)))>1e-6)return;
  }
  // Single guides compete by cursor distance. A nearby horizontal offset
  // must not displace an exact parallel or normal direction.
  const rank=kind==='symmetry'||extra.rimCorner?-2:kind==='edgeSymmetry'?-.5:extra.sliding?1.25:kind==='spacing'||kind==='quadrant'||kind==='tangent'?0:extra.both?1:2;
  result.push({kind,uv:p,id,guides,label,distance:d,priority:rank+(d/pixels)*.45-(held?.55:0),...extra});
 };
 if(targets.symmetry&&profile==='rect'&&start&&symmetry&&!locked.some(Boolean)){
  const {center,uv}=symmetry;
  offer('symmetry',uv,'面の中心で点対称',[[start,center],[center,uv]],'rect');
 }
 if(targets.edgeSymmetry&&profile==='rect'&&start)for(const [edgeIndex,edge] of edgeSymmetries.entries()){
  const {uv,center,axes,margin,rim}=edge;
  if(axes.some(i=>locked[i]))continue;
  const suffix=margin>1e-5?' · 両端 '+mm(margin):'';
  const band=pixels*(previous==='edgeSymmetry:'+edgeIndex?release:1);
  const typed=locked.some(Boolean);
  const {point,fixed}=edgeAlignment(start,edge,hit,typed?null:contact,distance,band);
  if(rim&&!typed){
   // When a grid or wall contact is the same corner, retain its full
   // tolerance and avoid a duplicate sliding candidate in the Tab cycle.
   const same=length(sub(point,rim.uv))<1e-6;
   offer('edgeSymmetry',rim.uv,'辺の点対称'+suffix,[[start,rim.center],[rim.center,rim.uv]],'rim'+edgeIndex,
    {axes:[0,1],edgeIndex,rimCorner:true,sliding:false,fixed:fixed&&same});
   if(same)continue;
  }
  const label=(rim?'辺の両端をそろえる':'辺の点対称')+suffix;
  offer('edgeSymmetry',point,label,[[start,center],[center,uv],[uv,point]],edgeIndex,{axes,edgeIndex,fixed,sliding:true});
 }
 if(targets.circle)onCircles(refs,hit,start,line,distance,limit,offer);
 // Circles and regular polygons share the centre-first sketch tool.
 // A wall offset or a row of centres locates the centre, not the radius.
 const sizing=profile==='circle'&&!!start;
 // Repeat placements only while picking an origin. An extrapolated centre
 // must not shorten a new line when its end happens to pass close to it.
 if(!start&&targets.spacing)for(const [i,[a,b]] of refs.patterns.entries()){
  const delta=sub(b,a),gap=length(delta);
  if(gap<.1||distance(a,b)<pixels*2)continue;
  for(const [from,to,sign] of [[a,b,1],[b,a,-1]]){
   const p=plus(to,delta,sign);
   if(distance(p,hit)<=limit)offer('spacing',p,'等間隔 '+mm(gap),[[from,to],[to,p]],i+'/'+sign);
  }
 }
 if(targets.spacing&&profile==='line'&&!start)for(const [i,row] of (refs.rows??[]).entries()){
  const {p,unit,n,lo,hi,offset}=row,t=dot(sub(hit,p),unit);
  if(t<lo||t>hi)continue;
  const a=plus(p,unit,t),b=plus(a,n,offset);
  if(distance(a,b)<pixels*2)continue;
  for(const [from,to,sign] of [[a,b,1],[b,a,-1]]){
   const q=plus(to,n,sign*offset);
   if(distance(q,hit)<=limit)offer('spacing',q,'平行線の間隔 '+mm(Math.abs(offset)),[[from,to],[to,q]],'row'+i+'/'+sign,{sliding:true});
  }
 }
 if(targets.align)alignPoints(refs,hit,start,locked,distance,limit,offer,targets);
 if(!sizing&&targets.margin)margins(refs,hit,margin,distance,limit,offer);
 if(targets.direction&&line&&!direction)directions(refs,hit,start,distance,limit,offer,scale);
 return result.sort((a,b)=>a.priority-b.priority).slice(0,12);
}
