import {Box3,DoubleSide,Ray,Vector3} from 'three';
import {sculptTree} from './sculpt-surface.js';
import {colorRegions} from './organic-regions.js';
import {sectionModel,scanSections,layerAt} from './organic-slices.js';

const fixable=new Set(['thin','absent','loose','missing','pair','shallow']);
const ceil=v=>Math.ceil(v*100)/100;
const range=(loop,i)=>Math.max(...loop.map(p=>p[i]))-Math.min(...loop.map(p=>p[i]));
// Cast into the actual sculpted surface (including prior strokes). Each eye
// gets its own front and back limits even when it shares a mirrored tool.
function material(tree,frame,max){
 const n=new Vector3(...frame.normal),p=new Vector3(...frame.origin);
 const hits=tree.raycast(new Ray(p.clone().addScaledVector(n,max),n.clone().negate()),DoubleSide)
  .sort((a,b)=>a.distance-b.distance);
 let best;
 for(let i=0;i<hits.length;i++){
  const a=hits[i];if(a.face.normal.dot(n)<.01)continue;
  const b=hits.find(h=>h.distance>a.distance+.0001&&h.face.normal.dot(n)<-.01);
  if(!b)continue;
  const offset=a.distance-max,limit=b.distance-max;
  if(!best||Math.abs(offset)<Math.abs(best.offset))best={offset,limit};
 }
 return best;
}
function measures(s,mesh,m,motion){
 const tree=sculptTree({vertices:mesh.vertices,triangles:Array.from(mesh.triangles)});
 const span=tree.getBoundingBox(new Box3()).getSize(new Vector3()).length();
 const minDepth=Math.max(m.nozzle*1.5,m.layerHeight*3);
 const minWidth=Math.max(m.nozzle*1.5,m.layerHeight*3);
 const result=new Map();
 for(const r of colorRegions(s,true,motion)){
  const frames=r.tools.map(t=>material(tree,t,span*2+Math.hypot(...t.origin)));
  const known=frames.filter(Boolean);
  const lo=Math.max(...known.map(p=>p.offset+minDepth));
  const hi=Math.min(...known.map(p=>p.limit-Math.max(m.nozzle,.2)));
  const w=range(r.tools[0].loop,0),h=range(r.tools[0].loop,1);
  const shallow=!r.through&&known.length&&r.depth<lo-.02;
  const tiny=Math.min(w,h)<minWidth*.8;
  const canReach=known.length===frames.length&&lo<=hi&&lo<Math.max(10,r.depth*2.5,minWidth*5);
  result.set(r.id,{w,h,shallow,tiny,canReach,depth:ceil(lo),maxDepth:hi,minWidth});
 }
 return result;
}
export function colorFindings(s,mesh,m,report,motion){
 const stats=measures(s,mesh,m,motion);
 const byRegion=new Map();
 for(const issue of report.problems){
  const id=Number(m.items[issue.code]?.region);
  if(!id||!fixable.has(issue.kind))continue;
  if(!byRegion.has(id))byRegion.set(id,new Set());
  byRegion.get(id).add(issue.kind);
 }
 const suggestions=[];
 for(const [id,info] of stats){
  const item=m.items.find(a=>a?.ink&&+a.region===id);
  if(!item)continue;
  const reasons=byRegion.get(id)||new Set();
  if(info.shallow||info.tiny){
   if(!reasons.size)report.problems.push({kind:'shallow',layer:layerAt(m,item.z),code:item.code,name:item.name,reason:info.shallow?'表面への食い込みが浅い':'模様がノズル径に対して細い'});
   reasons.add('shallow');
  }
  if(!reasons.size)continue;
  const r=s.regions.find(a=>a.id===id),change={},lines=[];
  const f=v=>Number(v.toFixed(2));
  if(!r.through&&info.canReach){
   const bump=['loose','missing','absent','pair'].some(k=>reasons.has(k))?m.nozzle*.65:0;
   const target=Math.min(Math.floor(info.maxDepth*100)/100,ceil(Math.max(info.depth,r.depth+bump)));
   if(target-r.depth>.005){change.depth=target;lines.push('深さ '+f(r.depth)+' → '+target+' mm');}
  }
  if(info.tiny||reasons.has('thin')){
   const need=Math.min(4,info.minWidth/Math.min(info.w,info.h));
   const factor=a=>Math.max(reasons.has('thin')?1.12:1,Math.min(need,info.minWidth/a));
   const kx=factor(info.w),ky=factor(info.h);
   if(r.kind==='oval'){
    change.width=ceil(r.width*kx);change.height=ceil(r.height*ky);
    if(r.faceH)change.faceH=r.faceH*ky;
   }else if(r.loop){
    const avg=i=>r.loop.reduce((v,p)=>v+p[i],0)/r.loop.length;
    const x0=avg(0),y0=avg(1);
    change.loop=r.loop.map(([x,y])=>[x0+(x-x0)*kx,y0+(y-y0)*ky]);
   }
   lines.push('幅と高さ '+f(info.w)+' × '+f(info.h)+' → '+f(info.w*kx)+' × '+f(info.h*ky)+' mm');
  }
  if(Object.keys(change).length)suggestions.push({id,name:r.name||'部位 '+id,lines,change});
 }
 return suggestions;
}
export function applyColorFixes(s,changes){
 if(!changes?.length)throw Error('安全に補正できる色がありません。');
 for(const a of changes){
  const r=s.regions?.find(p=>p.id===a.id&&!p.hidden);
  if(!r)throw Error('色を選び直してから全層を検査してください。');
  Object.assign(r,structuredClone(a.change));
 }
 colorRegions(s);
}
// Check the proposed colour boundaries before touching the actual feature.
// Never accept a change that erases a different colour, crosses the back
// surface, or fails to clear an existing missing/thin warning.
export async function checkColorFixes(s,mesh,list,opts,active=()=>true,progress){
 if(!list.length)return [];
 const copy=structuredClone(s),problems=async q=>{
  const m=sectionModel(q,mesh,opts);
  const report=await scanSections(m,{active,progress});if(!report||!active())return;
  colorFindings(q,mesh,m,report,opts.motion);
  return report.problems.filter(p=>fixable.has(p.kind)).map(p=>({code:p.code,id:+m.items[p.code].region,kind:p.kind}));
 };
 const before=await problems(copy);if(!before)return [];
 applyColorFixes(copy,list);
 const after=await problems(copy);if(!after)return [];
 if(after.some(p=>!before.some(q=>p.kind===q.kind&&p.code===q.code)))return [];
 return list.filter(a=>!after.some(p=>p.id===a.id));
}
