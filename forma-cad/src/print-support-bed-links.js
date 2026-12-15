import * as R from 'replicad';
import {closestCadPoints} from './assembly-contact.js';
import {supportHoleCylinder} from './print-support-hole-protection.js';
import {supportBoxesTouch as touch,supportShapeBounds as bounds,fuseSupportSolids} from './print-support-solid-groups.js';
import {supportOverlapVolume as overlap} from './print-support-boolean.js';
import {finishingDefaults} from './print-support-finishing-settings.js';
import {turnPoint} from './print-support-rib-frame.js';
import {sectionSpans} from './rib-bed-sections.js';

// Intersect a mesh only to nominate stations. Approval, trimming and fusion
// below use the exact solid, including the taper of an edge resting on the bed.
function outline(shape,z,angle){
 const {vertices:v,triangles:t}=shape.mesh({tolerance:.025,angularTolerance:.16});
 const lines=[];
 for(let i=0;i<t.length;i+=3){
  for(let j=0;j<3;j++){
   const a=t[i+j]*3,b=t[i+(j+1)%3]*3;
   if((v[a+2]>z)===(v[b+2]>z))continue;
   const f=(z-v[a+2])/(v[b+2]-v[a+2]);
   const [x,y]=turnPoint([v[a]+(v[b]-v[a])*f,v[a+1]+(v[b+1]-v[a+1])*f],-angle);
   lines.push(x,y);
  }
 }
 return lines;
}

function stations(body,foot,p,z){
 const choices=[];
 for(const direction of [0,90]){
  const angle=(p.ribAngle||0)+direction;
  const a=outline(body,z,angle),b=outline(foot,z,angle);
  if(!a.length||!b.length)continue;
  const range=v=>{
   let lo=Infinity,hi=-Infinity;
   for(let i=1;i<v.length;i+=2){lo=Math.min(lo,v[i]);hi=Math.max(hi,v[i]);}
   return [lo,hi];
  };
  const [l,r]=range(a),[u,v]=range(b),lo=Math.max(l,u),hi=Math.min(r,v);
  if(hi-lo<.05)continue;
  const n=Math.min(32,Math.max(1,Math.ceil((hi-lo)/p.firstLayerPitch)));
  // On an edge both feet start at nearly the same point. Stagger the
  // opposing bands so they cannot touch each other under that edge.
  const pitch=(hi-lo)/n,offset=Math.min(pitch*.25,(p.firstLayerWidth+.5)/2);
  for(let i=0;i<n;i++)for(const sign of [-1,1]){
   const y=lo+pitch*(i+.5)+offset*sign+1e-6;
   const spans=sectionSpans(b,y);
   for(const [left,right]of sectionSpans(a,y))for(const [start,end]of spans){
    if(end>=left&&start<=right)continue;
    const [from,to]=end<left?[left,end]:[right,start];
    if((to-from)*sign<=0||Math.abs(from-to)>p.firstLayerReach)continue;
    choices.push([from,to].map(x=>turnPoint([x,y,z],angle)));
   }
  }
 }
 if(!choices.length){
  const {points,distance}=closestCadPoints(body,foot);
  if(points&&distance<=p.firstLayerReach)choices.push(points);
 }
 return choices;
}

// Keep the bed height and the full overlap at the rib. Narrow only the
// contact at the model, then trim the profile against the actual body.
function bandBlank(p,length,lap){
 const w=p.firstLayerWidth/2,h=p.firstLayerHeight;
 if(!p.firstLayerNeck)return R.makeBox([-lap,-w,0],[length+lap,w,h]);
 const n=p.firstLayerNeckWidth/2,start=Math.min(.45,length*.35);
 const end=Math.min(length,start+Math.max(.6,w-n));
 return R.draw([-lap,-n]).lineTo([start,-n]).lineTo([end,-w]).lineTo([length+lap,-w])
  .lineTo([length+lap,w]).lineTo([end,w]).lineTo([start,n]).lineTo([-lap,n])
  .close().sketchOnPlane('XY').extrude(h);
}

export function* addBedLinks(support,bodies,settings,onProgress){
 const p={...finishingDefaults,...settings},target=bodies.get(p.target),z=p.bedZ,h=p.firstLayerHeight,w=p.firstLayerWidth;
 const summary={width:w,height:h,links:[],skipped:0};
 if(p.firstLayerNeck)summary.neckWidth=p.firstLayerNeckWidth;
 const unchanged=reason=>({shape:support,summary:{...summary,reason}});
 if(Math.abs(bounds(target)[0][2]-z)>.001)return unchanged('本体の下端がベッド面にありません');
 if(Math.abs(bounds(support)[0][2]-z)>.001)return unchanged('ベッドに接するリブがありません');
 const owned=[],hold=s=>(owned.push(s),s);
 try{
  const islands=s=>{
   const [a,b]=bounds(s);
   const box=hold(R.makeBox([a[0]-1,a[1]-1,z-.01],[b[0]+1,b[1]+1,z+h/2+.0001]));
   const contact=hold(s.intersect(box));
   return contact.solids.map(hold).filter(body=>bounds(body)[0][2]<z+.001&&R.measureVolume(body)>1e-7);
  };
  const base=islands(target),feet=islands(support);
  if(!base.length||!feet.length)return unchanged('第1層で接続できる断面がありません');
  const reserved=[...bodies].filter(([id])=>id!==p.target).map(([,s])=>s);
  for(const protection of [...(p.holeProtections||[]),...(p.hingeZones||[])])reserved.push(hold(supportHoleCylinder(protection)));
  for(const [x,y,u,v]of p.noSupport||[])reserved.push(hold(R.makeBox([x,y,z-.1],[u,v,z+h+.1])));
  const [a,b]=bounds(support);
  for(const {axis,at,width,start,end}of p.supportCuts||[]){
   const lo=[a[0]-100,a[1]-100,z-.1],hi=[b[0]+100,b[1]+100,z+h+.1];
   lo[axis]=at-width/2;hi[axis]=at+width/2;
   if(start!=null){lo[1-axis]=start;hi[1-axis]=end;}
   reserved.push(hold(R.makeBox(lo,hi)));
  }
  const avoid=reserved.map(shape=>({shape,box:bounds(shape)}));
  const picks=[],links=summary.links,bands=[];
  for(const foot of feet){
   yield;
   const [lo,hi]=bounds(foot);
   for(const body of base){
    if(!touch(bounds(body),[lo.map(x=>x-p.firstLayerReach),hi.map(x=>x+p.firstLayerReach)]))continue;
    for(const [from,to]of stations(body,foot,p,z+h/2)){
     const length=Math.hypot(to[0]-from[0],to[1]-from[1]);
     if(length>.015&&length<=p.firstLayerReach+.00001)picks.push({from,to,length,foot,body});
    }
   }
  }
  picks.sort((a,b)=>Math.round(a.length*100)-Math.round(b.length*100));
  const close=(a,b,d)=>Math.hypot(a[0]-b[0],a[1]-b[1])<d;
  for(const {from,to,length,body,foot}of picks){
   if(bands.length>=48){summary.limited=true;break;}
   if(links.some(l=>{
    const sameSide=(l.to[0]-l.from[0])*(to[0]-from[0])+(l.to[1]-l.from[1])*(to[1]-from[1])>0;
    return close(l.from,from,sameSide?Math.max(w+.3,p.firstLayerPitch*.60):w+.3)||close(l.to,to,w);
   }))continue;
   yield;
   onProgress?.({stage:'第1層の本体とリブの接続を確認しています（'+(bands.length+1)+'本目）'});
   const angle=Math.atan2(to[1]-from[1],to[0]-from[0])*180/Math.PI;
   const lap=Math.max(.7,p.lineWidth);
   const raw=hold(bandBlank(p,length,lap).rotate(angle,[0,0,0],[0,0,1]).translate([from[0],from[1],z]));
   const box=bounds(raw);
   if(avoid.some(o=>touch(box,o.box)&&R.measureDistanceBetween(raw,o.shape)<.01)||
      overlap(raw,body)<1e-6||overlap(raw,foot)<1e-6){summary.skipped++;continue;}
   // Cutting an edge through a band can leave a second piece on the far
   // side. Keep only the side which reaches this foot and the actual model.
   const clipped=hold(raw.cut(target));
   const strip=clipped.solids.map(hold).find(s=>overlap(s,foot)>1e-6&&R.measureDistanceBetween(s,body)<1e-5);
   if(!strip||bands.some(s=>touch(bounds(s),box)&&R.measureDistanceBetween(strip,s)<.01)||
      feet.some(other=>other!==foot&&touch(bounds(other),box)&&R.measureDistanceBetween(strip,other)<.01)){
    summary.skipped++;continue;
   }
   bands.push(strip);links.push({from:from.slice(0,2),to:to.slice(0,2),length});
  }
  if(!bands.length)return unchanged('距離・除外範囲・第1層の接地位置を確認してください');
  const shape=fuseSupportSolids([support,...bands],{onProgress});
  return {shape,summary};
 }finally{owned.reverse().forEach(s=>s.delete());}
}
