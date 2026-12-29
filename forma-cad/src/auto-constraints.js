import {addSketchConstraint,sketchConstraints,sketchConstraintsEnabled} from './sketch-constraints.js';
import {sketchFreedom} from './sketch-freedom.js';

const same=(a,b)=>a?.featureId===b?.featureId&&a?.index===b?.index;
const clean=({featureId,index})=>({featureId,index});
export function proposeConstraints(features,{angle=1,distance=.15,focus=[],limit=60}={}){
 if(!sketchConstraintsEnabled(features))throw Error('「拘束」を ON にしてから候補を探してください。');
 if(!Number.isFinite(angle)||angle<0||angle>10||!Number.isFinite(distance)||distance<0||distance>5)throw Error('角度は 0〜10°、距離は 0〜5 mm にしてください。');
 const result=sketchFreedom(features),current=sketchConstraints(features);
 const edges=[],points=[],proposals=[],byId=new Map(features.map(f=>[f.id,f])),targets=new Set(focus);
 let omitted=false;
 function add(type,label,first,second,error,unit,prefix){
  if(targets.size&&!targets.has(first.featureId)&&!targets.has(second?.featureId))return;
  if(current.some(r=>r.type===type&&(same(r.first,first)&&(!second||same(r.second,second))||second&&same(r.first,second)&&same(r.second,first))))return;
  proposals.push({type,label,first:clean(first),second:second&&clean(second),error,unit,prefix});
 }
 const max=450;
 for(const shape of result.shapes){
  const f=byId.get(shape.id);
  if(f.solidBoundaryLink?.enabled||f.sketchMirrorLink?.enabled||f.offsetLink||f.dimensionLinks||f.mateDimensions?.length)continue;
  const label=(features.indexOf(f)+1)+' '+(f.name||'スケッチ');
  for(const p of shape.points){
   if(points.length>=max){omitted=true;break;}
   points.push({...p,group:f.groupId,circle:!!shape.radius,label:label+(shape.radius?' 中心':' 点'+(p.ref.index+1))});
  }
  for(const [i,[a,b]] of shape.edges.entries()){
   if(edges.length>=max){omitted=true;break;}
   const p=shape.points[a],q=shape.points[b];
   const delta=q.p.clone().sub(p.p),len=delta.length();
   if(len<1e-6)continue;
   const r={featureId:shape.id,index:i},name=label+' 辺'+(i+1),mobile=!!(p.dirs.length||q.dirs.length);
   const u=delta.normalize();
   if(mobile)for(const [type,title,axis] of [['horizontal','水平','u'],['vertical','垂直','v']]){
    const deg=Math.acos(Math.min(1,Math.abs(u.dot(p.basis[axis]))))*180/Math.PI;
    if(deg<=angle+1e-6)add(type,title,r,null,deg,'°',name);
   }
   edges.push({r,len,u,name,mobile,n:p.basis.n,p:p.p,group:f.groupId});
  }
 }
 const together=(p,q,n)=>p.group===q.group&&Math.abs(n.dot(p.p.clone().sub(q.p)))<1e-7;
 for(let i=0;i<points.length&&proposals.length<600;i++){
  const p=points[i];
  for(let j=i+1;j<points.length;j++){
   const q=points[j];
   if((!p.dirs.length&&!q.dirs.length)||p.ref.featureId===q.ref.featureId||p.circle!==q.circle||!together(p,q,p.basis.n)||Math.abs(p.basis.n.dot(q.basis.n))<1-1e-8)continue;
   const gap=p.p.distanceTo(q.p);
   if(gap>distance+1e-8)continue;
   const [a,b]=!q.dirs.length?[q,p]:[p,q];
   add('coincident',p.circle?'同心':'端点一致',a.ref,b.ref,gap,'mm',a.label+' と '+b.label);
  }
 }
 for(let i=0;i<edges.length&&proposals.length<1000;i++){
  const p=edges[i];
  for(let j=i+1;j<edges.length;j++){
   const q=edges[j];
   if(!p.mobile&&!q.mobile||!together(p,q,p.n)||Math.abs(p.n.dot(q.n))<1-1e-8)continue;
   const err=Math.abs(p.len-q.len),[a,b]=q.mobile?[p,q]:[q,p];
   if(err<=distance+1e-8)add('equal','等長',a.r,b.r,err,'mm',a.name+' と '+b.name);
  }
 }
 const order={coincident:0,horizontal:1,vertical:1,equal:2};
 proposals.sort((a,b)=>order[a.type]-order[b.type]||a.error-b.error);
 return {list:proposals.slice(0,limit),omitted:omitted||proposals.length>limit,initial:result};
}

export function applyProposals(features,selected){
 let next=features,preview=sketchFreedom(features);
 const accepted=[],skipped=[];
 for(const c of selected){
  try{
   const test=addSketchConstraint(next,c.type,c.first,c.second);
   const state=sketchFreedom(test);
   if(state.dof>=preview.dof)throw Error('他の拘束で決まるため省略しました。');
   next=test;preview=state;accepted.push(c);
  }catch(error){skipped.push({item:c,reason:error.message});}
 }
 return {next,accepted,skipped,preview};
}
