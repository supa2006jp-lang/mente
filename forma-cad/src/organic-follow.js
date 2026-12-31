import {mirroredForm} from './organic-clay-forms.js';
import {Vector3,Quaternion} from 'three';
import {mirrorRow,mirrorVector,planeOf} from './organic-shapes.js';
import {sculptTree} from './sculpt-surface.js';

const vec=p=>new Vector3(...p);
const same=(a,b)=>a.every((v,i)=>Math.abs(v-b[i])<1e-8);
const valid=(p,positive=false)=>Array.isArray(p)&&p.length===3&&p.every(n=>Number.isFinite(n)&&Math.abs(n)<1e6&&(!positive||n>0));
const clamp=x=>Math.max(0,Math.min(1,x));
export function checkLayer(layer){
 if(!layer||typeof layer!=='object'||layer.name!=null&&(typeof layer.name!=='string'||layer.name.length>50)||
  ['hidden','mirror','follow'].some(k=>layer[k]!=null&&typeof layer[k]!=='boolean'))throw Error('表面のレイヤー名と表示設定を確認してください。');
 if(layer.pins!=null){
  if(!Array.isArray(layer.pins)||layer.pins.length!==(layer.path?.length??1)||
    layer.pins.some(p=>p!==null&&(!p||typeof p.key!=='string'||!/^(line|body|blob[0-9]{1,2}|arm[0-7]m?|tail-style)$/.test(p.key)||
     !Number.isFinite(p.u)||p.u<0||p.u>1||!valid(p.o)||!valid(p.r,true)||p.axis&&(!valid(p.axis)||Math.abs(Math.hypot(...p.axis)-1)>.005))))
   throw Error('表面の追従位置を確認してください。');
 }
}
function frame(track,u){
 const line=track.path,x=u*(line.length-1),i=Math.min(line.length-2,Math.floor(x)),k=x-i;
 const a=line[i],b=line[i+1],diff=vec(b).sub(vec(a));
 if(diff.lengthSq()<1e-10)return;
 const r=(a[3]*(1-k)+b[3]*k)/2;
 return {key:track.key,u,o:vec(a).lerp(vec(b),k).toArray(),r:[r,r,r],axis:diff.normalize().toArray()};
}
function contours(info){
 const tracks=[...info.tracks];
 if(info.path.length)tracks.push({key:'line',path:info.path});
 const bases=info.ellipsoids.map((b,i)=>({key:'blob'+i,u:0,o:b.slice(0,3),r:b.slice(3,6).map(x=>x/2)}));
 function position(key,u){
  if(key==='body')return info.outlines?.section(u);
  if(key.startsWith('blob'))return bases[+key.slice(4)];
  const track=tracks.find(t=>t.key===key);
  if(track)return frame(track,u);
 }
 // A hit is attached to the exposed skin nearest the sample, not the
 // nearest control point. Centreline coordinates are independent of pitch.
 function nearest(p){
  let best=Infinity,anchor=null;
  function consider(b){
   if(!b)return;
   const d=Math.hypot(...b.o.map((v,i)=>(p[i]-v)/b.r[i]));
   const error=Math.abs(d-1)*Math.min(...b.r);
   if(error<best){anchor=b;best=error;}
  }
  for(const b of bases)consider(b);
  if(info.outlines){
   const [lo,hi]=info.outlines.bounds,u=clamp((p[2]-lo[2])/(hi[2]-lo[2]));
   const b=position('body',u);
   if(p[2]>=lo[2]-.5&&p[2]<=hi[2]+.5)consider(b);
  }
  for(const t of tracks){
   const line=t.path;
   let along=0,minimum=Infinity;
   for(let j=1;j<line.length;j++){
    const a=line[j-1],b=line[j],x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
    const k=clamp(((p[0]-a[0])*x+(p[1]-a[1])*y+(p[2]-a[2])*z)/(x*x+y*y+z*z||1));
    const d=(p[0]-a[0]-x*k)**2+(p[1]-a[1]-y*k)**2+(p[2]-a[2]-z*k)**2;
    if(d<minimum){minimum=d;along=(j-1+k)/(line.length-1);}
   }
   consider(frame(t,along));
  }
  return anchor;
 }
 return {nearest,position};
}
export function attachLayer(info,layer){
 if(layer.follow===false){delete layer.pins;return;}
 const {nearest}=contours(info),pins=(layer.path||[layer.center]).map(p=>nearest(p));
 if(pins.some(Boolean))layer.pins=pins;
 else delete layer.pins;
}
export function attachLayers(s,info){
 for(const layer of [...s.surface||[],...s.cuts||[],...s.regions||[],...s.motifs||[],...(s.maskStack||[]).filter(p=>p.path)])
  if(!layer.pins&&layer.follow!==false)attachLayer(info,layer);
}
function mapSample(old,next,p){
 if(!next||same(old.o,next.o)&&same(old.r,next.r)&&(!old.axis||same(old.axis,next.axis)))return p;
 const rotation=old.axis&&next.axis?new Quaternion().setFromUnitVectors(vec(old.axis),vec(next.axis)):new Quaternion();
 const ratio=vec(next.r).divide(vec(old.r));
 const xyz=vec(p).sub(vec(old.o)).multiply(ratio).applyQuaternion(rotation).add(vec(next.o));
 if(p.length===3)return xyz.toArray();
 const n=vec(p.slice(3)).divide(ratio).applyQuaternion(rotation).normalize();
 return [...xyz.toArray(),...n.toArray()];
}
export function followed(info,layer){
 checkLayer(layer);
 if(!layer.pins||layer.follow===false)return layer;
 const {position}=contours(info);
 let changed=false,lost=false;
 const points=(layer.path||[layer.center]).map((p,i)=>{
  const old=layer.pins[i];if(!old)return p;
  const next=position(old.key,old.u);
  if(!next){lost=true;return p;}
  const mapped=mapSample(old,next,p);
  if(mapped!==p)changed=true;
  return mapped;
 });
 if(lost)return {...layer,detached:true};
 if(!changed)return layer;
 if(!layer.path){
  const result={...layer,center:points[0]};
  if(layer.normal&&layer.pins[0]){
   const old=layer.pins[0],next=position(old.key,old.u);
   const normal=vec(layer.normal).normalize();
   const right=layer.right?vec(layer.right):Math.abs(normal.z)<.96?new Vector3(0,0,1).cross(normal):new Vector3(1,0,0);
   const rotation=old.axis&&next.axis?new Quaternion().setFromUnitVectors(vec(old.axis),vec(next.axis)):new Quaternion();
   const ratio=vec(next.r).divide(vec(old.r));
   result.normal=normal.divide(ratio).applyQuaternion(rotation).normalize().toArray();
   result.right=right.multiply(ratio).applyQuaternion(rotation).normalize().toArray();
  }
  return result;
 }
 const p={...layer,path:points,reproject:true};
 if(layer.pivot)p.pivot=vec(layer.pivot).add(vec(points[0]).sub(vec(layer.path[0]))).toArray();
 if(layer.depthAxis){
  const rotation=new Quaternion().setFromUnitVectors(vec(layer.path[0].slice(3)),vec(points[0].slice(3)));
  p.depthAxis=vec(layer.depthAxis).applyQuaternion(rotation).normalize().toArray();
 }
 if(layer.clay?.action==='turn'){
  const n=vec(layer.path[0].slice(3)),m=vec(points[0].slice(3));
  const rotation=new Quaternion().setFromUnitVectors(n,m);
  p.clay={...layer.clay,normal:vec(layer.clay.normal).applyQuaternion(rotation).toArray()};
 }
 if(layer.delta){
  const n=vec(layer.path[0].slice(3)),m=vec(points[0].slice(3));
  const rotation=new Quaternion().setFromUnitVectors(n,m);
  p.delta=vec(layer.delta).applyQuaternion(rotation).toArray();
  if(layer.frameRight)p.frameRight=vec(layer.frameRight).applyQuaternion(rotation).toArray();
 }
 return p;
}
export function rebound(info,layer){
 const moved=followed(info,layer);
 if(layer.path)layer.path=moved.path;else layer.center=moved.center;
 if(layer.normal){layer.normal=moved.normal;if(moved.right)layer.right=moved.right;}
 if(layer.delta)layer.delta=moved.delta;
 if(layer.clay)layer.clay=moved.clay;
 if(layer.depthAxis)layer.depthAxis=moved.depthAxis;
 if(layer.pivot)layer.pivot=moved.pivot;
 delete layer.pins;
}
// Reproject against the checked mesh at this exact point in the stroke stack.
// A missing branch must not turn a stroke into an edit on a different limb.
export function projectGesture(mesh,stroke){
 if(!stroke.reproject||stroke.brush==='patch'||stroke.flow)return stroke;
 const tree=sculptTree(mesh),p=new Vector3();
 const path=stroke.path.map(row=>{
  const hit=tree.closestPointToPoint(p.fromArray(row),{},0,Math.max(.35,stroke.radius*1.8,mesh.pitch*2||0));
  return hit?[...hit.point.toArray(),...row.slice(3)]:null;
 });
 return path.some(q=>!q)?null:{...stroke,path};
}
export function surfaceCopies(s,stroke){
 if(!stroke.mirror)return [stroke];
 if(stroke.brush==='form')return [stroke,mirroredForm(s,stroke)];
 const reflected=p=>mirrorVector(s,vec(p)).toArray();
 const path=stroke.path.map(p=>[...mirrorRow(s,p.slice(0,3)),...reflected(p.slice(3))]);
 const twin={...stroke,path};
 if(stroke.depthAxis)twin.depthAxis=reflected(stroke.depthAxis);
 if(stroke.delta)twin.delta=reflected(stroke.delta);
 if(stroke.clay?.action==='turn')twin.clay={...stroke.clay,normal:reflected(stroke.clay.normal),angle:-stroke.clay.angle};
 if(stroke.frameRight){
  twin.frameRight=reflected(stroke.frameRight);
  twin.loop=stroke.loop.map(([x,y])=>[x,-y]).reverse();
  if(stroke.flow)twin.flow=stroke.flow.map(l=>l.map(([x,y])=>[x,-y]));else twin.turn=-stroke.turn;
 }
 if(stroke.pivot)twin.pivot=mirrorRow(s,stroke.pivot);
 return [stroke,twin];
}
export function mirroredCut(s,cut,center){
 const {n,offset}=planeOf(s),r=Math.max(...cut.bounds[1].map((v,i)=>v-center[i]));
 const p=mirrorRow(s,center);
 if(same(p,center)&&n.some(x=>Math.abs(x)===1))return;
 return {...cut,bounds:[p.map(v=>v-r),p.map(v=>v+r)],distance(x,y,z){
  const d=2*(x*n[0]+y*n[1]+z*n[2]-offset);
  return cut.distance(x-d*n[0],y-d*n[1],z-d*n[2]);
 }};
}
