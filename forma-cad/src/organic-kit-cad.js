import * as R from 'replicad';
import {supportNonDestructiveBoolean as combine} from './print-support-boolean.js';
import {cadSubshapes} from './cad-topology.js';
import {validCadShape} from './cad-shape-check.js';
import {atFrame,keyed} from './organic-kit-plan.js';
import {inks} from './organic-regions.js';

function area(p){
 return p.reduce((s,[x,y],i)=>s+x*p[(i+1)%p.length][1]-y*p[(i+1)%p.length][0],0)/2;
}
// Parallel edges instead of a scale: the specified lateral fit is also
// respected on the narrow end of an oval and on the orientation flat.
export function offsetKey(p,gap){
 const sign=Math.sign(area(p));
 const n=p.map(([x,y],i)=>{
  const [u,v]=p.at(i-1),d=sign*Math.hypot(x-u,y-v);return [(y-v)/d,(u-x)/d];
 });
 const out=p.map(([x,y],i)=>{
  const a=n[i],b=n[(i+1)%n.length],k=gap/(1+a[0]*b[0]+a[1]*b[1]);
  return [x+k*(a[0]+b[0]),y+k*(a[1]+b[1])];
 });
 if(out.some(([x,y],i)=>(x-out.at(i-1)[0])*(p[i][0]-p.at(i-1)[0])+(y-out.at(i-1)[1])*(p[i][1]-p.at(i-1)[1])<=1e-7))
  throw Error('細い部分が残りません。すき間を小さくしてください。');
 return out;
}
export function prism(f,p,start,end){
 const face=R.makePolygon(p.map(([x,y])=>atFrame(f,x,y,start))),dir=new R.Vector(f.normal.map(x=>x*(end-start)));
 try{return R.basicFaceExtrusion(face,dir);}
 finally{face.delete();dir.delete();}
}
function solid(shape,kind){
 const v=R.measureVolume(shape);
 if(!(v>.05)||!validCadShape(shape))throw Error(kind+'の形が不完全です。大きさか位置を変えてください。');
 const roots=cadSubshapes(shape,'solid');
 try{if(roots.length!==1)throw Error(kind+'が複数に分かれます。重なる飾りを外すか位置を変えてください。');}
 finally{for(const r of roots)r.delete();}
 return v;
}
export function shaftLoop(pin){
 return keyed(Array.from({length:28},(_,i)=>[Math.cos(i*Math.PI/14)*pin/2,Math.sin(i*Math.PI/14)*pin/2]));
}
function splitOne(stock,f,k){
 const temps=[];
 const keep=v=>(temps.push(v),v);
 const shape=(action,x,y)=>keep(combine(action,x,y));
 const tool=(p,start=0,end=f.travel)=>keep(prism(f,p,start,end));
 let rest,part;
 try{
  const base=f.pin?0:-f.depth;
  rest=shape('cut',stock,tool(f.loop,base));
  part=shape('common',stock,tool(offsetKey(f.loop,-k.gap),base));
  const v=solid(part,'取り付け部品'),left=solid(rest,'本体');
  if(f.pin){
   const ring=shaftLoop(k.pin);
   const socket=offsetKey(ring,k.gap);
   const socketDepth=k.depth+k.gap;
   const hole=tool(socket,-.3,socketDepth);
   part=shape('cut',part,hole);
   const after=solid(part,'受け穴の周囲');
   if(Math.abs((v-after)/(area(socket)*socketDepth)-1)>.001)throw Error('受け穴が表に出ます。軸を短くするか、細くしてください。');
   const shaft=tool(ring,-.65,k.depth);
   rest=shape('fuse',rest,shaft);
   const joined=solid(rest,'軸の根元');
   if(Math.abs((joined-left)/(area(ring)*k.depth)-1)>.001)throw Error('軸の根元が細すぎます。軸径を小さくしてください。');
  }
  return {rest:rest.clone(),part:part.clone()};
 }finally{for(const o of temps)o.delete();}
}
function flatBack(shape,normal){
 const axis=[normal[1],-normal[0],0],deg=Math.acos(Math.max(-1,Math.min(1,normal[2])))*180/Math.PI;
 if(deg<.00001)return shape;
 return shape.rotate(deg,[0,0,0],Math.hypot(...axis)>.00001?axis:[1,0,0]);
}
export function splitKit(body,s,plan,send,progress){
 const k=s.kit,parts=[],partNames=[],regions=[],sectionTitles={};
 let stock=body.clone();
 try{
  for(const [j,f] of plan.entries()){
   progress?.({stage:f.name+'の取り付け面を加工しています',current:j+1,total:plan.length});
   try{
    const {rest,part}=splitOne(stock,f,f.fit||k);
    stock.delete();stock=rest;
    parts.push({id:s.id+'-kit-'+f.id,section:'kit-'+f.id,name:f.name,color:f.color,shape:part,normal:f.normal});
   }catch(e){throw Error(f.name+'　'+(e.message||'分割できません。部位と寸法を見直してください。'));}
  }
  parts.unshift({id:s.id,section:'kit-main',name:'本体',color:(s.inks||inks)[0],shape:stock});stock=null;
  for(const p of parts){
   const {id,name,section,color}=p;
   if(k.layout!=='assembled'&&p.normal)p.shape=flatBack(p.shape,p.normal);
   partNames.push({id,name,section});sectionTitles[section]=name;
   regions.push({id,name,color,volume:R.measureVolume(p.shape)});
   send(id,p.shape,undefined,color);
  }
  return {regions,partNames,sectionTitles};
 }finally{stock?.delete();for(const p of parts)p.shape.delete();}
}
