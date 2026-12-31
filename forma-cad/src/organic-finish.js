import {reinforce} from './organic-reinforce.js';
import {sourceColors,formColors} from './organic-pigments.js';
import {transferPigments} from './organic-original.js';
import {addClayForms} from './organic-remodel.js';
import {embossExpression,faceGuards} from './organic-expression-print.js';
import {advect} from './organic-ink-motion.js';
import {flowMap} from './organic-flow.js';
import {brushMask} from './organic-mask.js';
import {Triangle,Vector3} from 'three';
import {refineSculptRegion} from './sculpt-refine.js';
import {inspectSculptSurface} from './sculpt-safety.js';
import {shorten,regularize} from './organic-rebuild.js';
import {patterns} from './organic-relief.js';
import {followed,projectGesture,surfaceCopies} from './organic-follow.js';
import {guardWeight,paintPair,readGestures,surfaceData} from './organic-brush.js';

const cap=10000;
const edgeKey=(a,b)=>Math.min(a,b)+','+Math.max(a,b);
function region(mesh,stroke,guards){
 const {vertices:v,triangles:t}=mesh,r=stroke.radius,edges=new Set();
 const flows=stroke.flow?stroke.path.map((p,i)=>flowMap(stroke.copies?.[i]||stroke)):null;
 const samples=stroke.path.map(p=>new Vector3(...p));
 const tri=new Triangle(),closest=new Vector3(),normal=new Vector3();
 for(let i=0;i<t.length;i+=3){
  tri.a.fromArray(v,t[i]*3);tri.b.fromArray(v,t[i+1]*3);tri.c.fromArray(v,t[i+2]*3);
  const loX=Math.min(tri.a.x,tri.b.x,tri.c.x)-r,hiX=Math.max(tri.a.x,tri.b.x,tri.c.x)+r;
  const loY=Math.min(tri.a.y,tri.b.y,tri.c.y)-r,hiY=Math.max(tri.a.y,tri.b.y,tri.c.y)+r;
  const loZ=Math.min(tri.a.z,tri.b.z,tri.c.z)-r,hiZ=Math.max(tri.a.z,tri.b.z,tri.c.z)+r;
  tri.getNormal(normal);
  for(let j=0;j<samples.length;j++){
   const p=samples[j],a=stroke.path[j];
   if(normal.x*a[3]+normal.y*a[4]+normal.z*a[5]<-.05)continue;
   if(flows){
    const c=tri.getMidpoint(closest);
    if(!flows[j].coords(c.x,c.y,c.z)||guardWeight(guards,c.x,c.y,c.z)===1)continue;
    for(let k=0;k<3;k++)edges.add(edgeKey(t[i+k],t[i+(k+1)%3]));
    break;
   }
   if(p.x<loX||p.x>hiX||p.y<loY||p.y>hiY||p.z<loZ||p.z>hiZ)continue;
   tri.closestPointToPoint(p,closest);
   if(p.distanceToSquared(closest)>r*r||guardWeight(guards,closest.x,closest.y,closest.z)===1)continue;
   for(let k=0;k<3;k++)edges.add(edgeKey(t[i+k],t[i+(k+1)%3]));
   break;
  }
 }
 return edges;
}

function refine(base,stroke,guards,rest){
 const explicit=stroke.brush==='refine'||stroke.brush==='rebuild'||stroke.brush==='reinforce';
 const target=stroke.brush==='reinforce'?Math.max(.12,stroke.radius/4):explicit?stroke.edge:patterns.includes(stroke.brush)?Math.min(stroke.spacing/3.2,stroke.radius/3):stroke.radius/(stroke.brush==='carve'?6:['ridge','groove','crease','pinch'].includes(stroke.brush)?4.5:3);
 let mesh=base,limited=false;
 const maxTriangles=Math.min(cap,base.triangles.length/3+(explicit?3400:1300));
 for(let i=0;i<9;i++){
  const regionEdges=region(mesh,stroke,guards);
  if(!regionEdges.size)break;
  const result=refineSculptRegion(mesh,{center:stroke.path[0].slice(0,3),radius:stroke.radius},
   {regionEdges,maxTriangles,edgeLength:target,rest});
  if(!result.added){limited=result.limited;break;}
  mesh=result.mesh;rest=result.rest;
  if(result.limited||i===8){limited=true;break;}
 }
 // Interpolate a curved midpoint on smooth faces. Keep mechanical creases,
 // protected vertices and level floors fixed. If a fillet is too small the
 // exact linear subdivision remains a valid detail mesh.
 if(stroke.brush==='refine'&&mesh!==base){
  const {vertices:v}=mesh,{neighbors,normals}=surfaceData(mesh);
  const next=[...v];
  for(let i=base.vertices.length/3;i<v.length/3;i++){
   const p=3*i;
   const inside=stroke.path.some(q=>(v[p]-q[0])**2+(v[p+1]-q[1])**2+(v[p+2]-q[2])**2<stroke.radius**2);
   if(!inside||guardWeight(guards,v[p],v[p+1],v[p+2]))continue;
   let offset=0,smooth=true;
   for(const neighbor of neighbors[i]){
    const j=3*neighbor;
    if(normals[p]*normals[j]+normals[p+1]*normals[j+1]+normals[p+2]*normals[j+2]<.88){smooth=false;break;}
    for(let k=0;k<3;k++)offset+=(v[j+k]-v[p+k])*(normals[j+k]-normals[p+k]);
   }
   if(smooth)for(let k=0;k<3;k++)next[p+k]+=normals[p+k]*offset/(6*neighbors[i].size);
  }
  const curved={vertices:next,triangles:mesh.triangles};
  if(inspectSculptSurface(curved).ok)mesh=curved;
 }
 return {mesh,rest,limited,added:(mesh.triangles.length-base.triangles.length)/3};
}

// Only edges elongated by the proposed stroke are candidates. Split the
// original edge, then evaluate the brush again at the new points. Merely
// dividing the stretched triangles would leave exactly the same silhouette.
function stretch(mesh,rest,stroke,changes){
 const {vertices:v,triangles:t}=mesh,next=changes.vertices,regionEdges=new Set();
 const squared=(v,a,b)=>(v[a]-v[b])**2+(v[a+1]-v[b+1])**2+(v[a+2]-v[b+2])**2;
 const limit=stroke.radius/5;
 for(let i=0;i<t.length;i+=3)for(let j=0;j<3;j++){
  const a=t[i+j],b=t[i+(j+1)%3];
  if(a>b)continue;
  const length=squared(next,a*3,b*3);
  if(length>limit*limit&&length>1.28**2*squared(v,a*3,b*3))regionEdges.add(edgeKey(a,b));
 }
 if(!regionEdges.size)return;
 if(t.length/3>=cap)return {limited:true};
 try{
  return refineSculptRegion(mesh,{center:stroke.path[0].slice(0,3),radius:stroke.radius},
   {regionEdges,edgeLength:0,maxTriangles:Math.min(cap,t.length/3+880),rest});
 }catch{
  // Precision may prevent a midpoint on a microscopic edge. The normal
  // stroke still goes through all fold and self-intersection checks.
  return {limited:true};
 }
}

// Prevent local folds as well as remote collisions. Clamp before storing a
// change, never silently substitute an open or self-intersecting shell.
function safe(mesh,next,resolve){
 const v=mesh.vertices,t=mesh.triangles;
 function normal(p,i){
  const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3;
  const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2],u=p[c]-p[a],w=p[c+1]-p[a+1],h=p[c+2]-p[a+2];
  return [y*h-z*w,z*u-x*h,x*w-y*u];
 }
 for(let scale=1;scale>=1/128;scale*=.5){
  const vertices=scale===1?next:resolve?resolve(scale):v.map((n,i)=>n+(next[i]-n)*scale);
  if(!vertices)continue;
  let valid=true;
  for(let i=0;i<t.length;i+=3){
   const a=normal(v,i),b=normal(vertices,i);
   if(a[0]*b[0]+a[1]*b[1]+a[2]*b[2]<.08*(a[0]**2+a[1]**2+a[2]**2)){valid=false;break;}
  }
  if(!valid)continue;
  const candidate={vertices,triangles:t};
  if(inspectSculptSurface(candidate).ok)return {mesh:candidate,scale};
 }
 throw Error('面が折り返すため、この操作を適用できません。「戻す」で1つ戻し、強さを下げてください。');
}

const equal=(a,b)=>a.length===b.length&&a.every((n,i)=>n===b[i]);
let last;
// Cache only an exactly identical input and stroke prefix between previews.
// No native OCCT resources or references to the mutable UI are retained.
export function finishOrganic(base,s,mechanical,progress,info){
 const mesh=finishStrokes(base,s,mechanical,progress,info);
 if(!s.monochrome)return mesh;
 progress?.({stage:'表情の色を単色用の凹凸に変換しています'});
 return embossExpression(mesh,s,mechanical,safe);
}
function finishStrokes(base,s,mechanical,progress,info){
 const strokes=readGestures(s.surface).filter(p=>!p.hidden).map(layer=>layer.pins&&info?followed(info,layer):layer);
 if(!strokes.length){
  const colors=sourceColors(s.meshSource,base);
  return colors?{...base,colors}:base;
 }
 const masks=(s.maskStack||[]).map(p=>p.pins&&info?followed(info,p):p);
 const masked={...s,maskStack:masks};
 const options=JSON.stringify([mechanical,s.meshSource?.keepColors,s.meshSource?.colors,s.detail,s.floorZ,s.flatFeet,s.plane,masks,strokes.some(p=>p.dragInks||p.protectFace)?[s.regions,s.blobs,s.branches,s.points,s.outlines,s.motifs,s.ears]:null]),keys=strokes.map(stroke=>JSON.stringify(stroke));
 const resume=!info?.retain&&last&&last.options===options&&last.keys.length<=keys.length&&last.keys.every((k,i)=>k===keys[i])&&
  // Consecutive forms use the same grid. Never accidentally resample a
  // cached prefix a second time when another impression joins the group.
  !(strokes[last.keys.length]?.brush==='form'&&strokes[last.keys.length-1]?.brush==='form')&&
  equal(last.base.vertices,base.vertices)&&equal(last.base.triangles,base.triangles);
 const stats=resume?{...last.stats}:{refined:0,limited:false,scale:1,unchanged:0};
 let mesh=resume?last.mesh:base,motion=resume?last.motion:null;
 // Rest coordinates live only in the worker cache and transient preview.
 // Interpolate them through edge splits to preserve tangential pulls too.
 let rest=resume?last.rest:base.vertices;
 let colors=resume?last.colors:sourceColors(s.meshSource,base);
 function refinePaint(from,to){
  if(colors&&from!==to&&from.triangles!==to.triangles)colors=transferPigments({...from,colors},to);
 }
 for(let i=resume?last.keys.length:0;i<strokes.length;i++){
  const stroke=projectGesture(mesh,strokes[i]);
  if(!stroke||stroke.detached){stats.unchanged++;stats.detached=(stats.detached||0)+1;continue;}
  progress?.({stage:'表面の加工と保護を確認しています',current:i+1,total:strokes.length});
  const mask=brushMask(masked,null,stroke),guards=mask?[...mechanical,mask]:[...mechanical];
  if(stroke.protectFace)guards.push(...faceGuards(s,info,motion));
  if(stroke.brush==='form'){
   const run=[stroke];
   while(strokes[i+1]?.brush==='form'&&strokes[i+1].maskEnd===stroke.maskEnd&&
     strokes[i+1].maskInverse===stroke.maskInverse&&!strokes[i+1].detached&&!strokes[i+1].reproject){
    run.push(strokes[++i]);
   }
   const next=addClayForms(mesh,rest,s,run,guards,progress,colors);
   info?.retain?.forms(run,guards);
   colors=formColors(mesh,colors,next.mesh,s,run,next.inks);
   mesh=next.mesh;rest=next.rest;
   stats.forms=(stats.forms||0)+run.length;stats.pitch=mesh.pitch;
   continue;
  }
  const rebuild=stroke.brush==='rebuild',only=stroke.brush==='refine',copies=surfaceCopies(s,stroke);
  if(only||rebuild||stroke.detail||stroke.brush==='reinforce'){
   const reference=mesh;
   if(rebuild){
    mesh=shorten(mesh,{...stroke,path:copies.flatMap(c=>c.path)},guards,s.floorZ,rest);
    if(mesh.rest){rest=mesh.rest;mesh={vertices:mesh.vertices,triangles:mesh.triangles};}
   }
   const area=copies.length===1?stroke:{...stroke,copies,path:copies.flatMap(c=>c.path)};
   const detail=refine(mesh,area,guards,rest);rest=detail.rest;
   refinePaint(reference,detail.mesh);
   mesh=detail.mesh;stats.refined+=detail.added;stats.limited||=detail.limited;
   if(rebuild){
    const previous=mesh;
    mesh=regularize(mesh,area,guards,s.floorZ,reference);
    info?.retain?.warp(previous,mesh);
    stats.rebuilt=(stats.rebuilt||0)+1;
    continue;
   }
   if(only){
    if(!detail.added)stats.unchanged++;
    continue;
   }
  }
  if(stroke.brush==='reinforce'){
   const raised=reinforce(mesh,stroke,s,guards);
   const result=safe(mesh,raised.vertices);
   const after=raised.measure(result.mesh.vertices);
   stats.wall={before:raised.before,after,target:stroke.wallTarget,scale:result.scale};
   info?.retain?.warp(mesh,result.mesh);
   motion=advect(s,mesh,result.mesh,stroke,motion);
   mesh=result.mesh;stats.scale=Math.min(stats.scale,result.scale);
   continue;
  }
  const change=()=>paintPair(stroke.brush==='restore'?{...mesh,rest}:mesh,stroke,s,guards,undefined,s.floorZ);
  let changed=change();
  if(stroke.adaptive&&changed.moved){
   for(let pass=0;pass<2;pass++){
    const split=stretch(mesh,rest,stroke,changed);
    if(!split)break;
    if(split.limited)stats.limited=true;
    if(!split.added)break;
    refinePaint(mesh,split.mesh);
    mesh=split.mesh;rest=split.rest;
    stats.refined+=split.added;stats.stretched=(stats.stretched||0)+split.added;
    changed=change();
    if(split.limited)break;
   }
  }
  if(!changed.moved){stats.unchanged++;continue;}
  const result=safe(mesh,changed.vertices,changed.resolve);
  if(stroke.clay||stroke.fold||stroke.brush==='trace')stats.clayScale=result.scale*(changed.factor||1);
  if(changed.measured)stats.measuredMm=changed.measured(result.mesh.vertices);
  info?.retain?.warp(mesh,result.mesh);
  motion=advect(s,mesh,result.mesh,stroke,motion);
  mesh=result.mesh;stats.scale=Math.min(stats.scale,result.scale*(changed.factor||1));
 }
 if(!info?.retain)last={options,keys,base,mesh,stats,motion,rest,colors};
 return {vertices:[...mesh.vertices],triangles:[...mesh.triangles],...(colors?{colors:colors.slice()}:{}),pitch:stats.pitch??base.pitch,...(s.type==='organicPreview'?{rest:[...rest]}:{}),finish:{...stats},...(motion?{inkMotion:motion}:{})};
}
