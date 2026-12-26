import {cutAxes,cutFromPoints,cutPosition,dot2} from './drawing-cut-path.js';
import {drawingProjections,drawingProjectionNames,drawingSectionPlane} from './drawing-view-preferences.js';
import {drawingCurves} from './drawing-curves.js';
import {completeDrawingCircles} from './drawing-auto-dimensions.js';
import {sectionMaterial} from './drawing-section-material.js';

const near=(a,b,tol=.0001)=>Math.abs(a-b)<tol;
const dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0);
const round=n=>Number(n.toFixed(4));
const geometry=new WeakMap();
export function viewGeometry(view){
 if(!geometry.has(view)){
  const curves=drawingCurves(view.visible??[]),circles=completeDrawingCircles(view,curves.arcs);
  const points=new Map();
  function add(center,radius,rank){
   if(!center||!(radius>0))return;
   const id=center.map(round).join(',');
   if((points.get(id)?.rank??0)<rank)points.set(id,{center,radius,rank});
  }
  for(const h of view.holeMachining??[])add(h.center,h.radius,h.thread?12:h.counterbore?7:5);
  for(const shaft of view.threadShafts??[])add(shaft.center,shaft.radius,9);
  for(const circle of circles)add(circle.center,circle.radius,1);
  geometry.set(view,{...curves,circles,centers:[...points.values()].sort((a,b)=>b.rank-a.rank||b.radius-a.radius)});
 }
 return geometry.get(view);
}

export function sameCut(s,t){
 if(s.review||t.review||s.view!==t.view||s.orientation!==t.orientation||!near(s.coordinate,t.coordinate)||
    !near(s.angle??0,t.angle??0)||(s.steps?.length??0)!==(t.steps?.length??0))return false;
 return !s.steps||s.steps.every(({at,offset},i)=>near(at,t.steps[i].at)&&near(offset,t.steps[i].offset));
}

// Rank genuine bores and shafts before unclassified circular edges. Do not
// silently identify a circle as a hole: the cap scan below checks the void.
export function productionCuts(data,names=drawingProjectionNames){
 const list=[];
 for(const view of drawingProjectionNames){
  const shape=data?.views[view];if(!shape||!names.includes(view))continue;
  const {centers}=viewGeometry(shape),title=drawingProjections[view].title;
  const points=centers.slice(0,80);
  for(const mode of ['horizontal','vertical']){
   const {along,across}=cutAxes({orientation:mode}),axis=mode==='horizontal'?'横':'縦';
   const rows=[];
   for(const p of points){
    const v=dot2(p.center,across);
    let row=rows.find(r=>near(r.v,v));
    if(!row){row={v,points:[]};rows.push(row);}
    row.points.push(p);
   }
   for(const row of rows){
    const score=row.points.reduce((sum,p)=>sum+p.rank,0);
    const cut=cutFromPoints(view,mode,[row.points[0].center],true);
    if(Math.abs(cut.coordinate)<1e-8)cut.coordinate=0;
    const what=row.points.some(p=>p.rank>=9)?'ねじ中心':row.points.some(p=>p.rank>1)?'穴中心':'円の中心';
    list.push({cut,score,label:title+'・'+axis+' '+what+' '+row.points.length+'か所（'+round(row.v)+' mm）'});
   }
   // Only offer a stepped cut where each station fits between the projected
   // rims. Stepping inside a bore would misrepresent its diameter.
   if(rows.length>1){
    const group=[];
    for(const p of points.filter(p=>p.rank>1)){
     if(group.length===16)break;
     if(group.every(q=>Math.abs(dot2(p.center,along)-dot2(q.center,along))>2*Math.max(p.radius,q.radius)+.02))group.push(p);
    }
    if(group.length>1){
     const cut=cutFromPoints(view,'step-'+mode,group.map(p=>p.center),true);
     if(cut.steps)list.push({cut,score:group.reduce((n,p)=>n+p.rank,0)-1,label:title+'・段付き（'+axis+'） '+group.length+'か所'});
    }
   }
  }
 }
 return list.sort((a,b)=>b.score-a.score);
}

// Work in a station/depth coordinate system. The entry side of the parent
// projection is always at small depth, even for a reversed or side cut.
function sectionFrame(s,view){
 const projection=drawingProjections[s.view],plane=view.plane??drawingSectionPlane(s);
 const basis=[plane.horizontal,plane.vertical],inward=projection.normal.map(n=>-n);
 const depth=Math.abs(dot(basis[0],inward))>.99?0:1,width=1-depth,sign=dot(basis[depth],inward)>0?1:-1;
 const station=point=>dot2(point,[dot(basis[width],projection.horizontal),dot(basis[width],projection.vertical)]);
 const xy=(u,z)=>depth===1?[u,sign*z]:[sign*z,u];
 const project=p=>[dot(p,basis[width]),dot(p,inward)];
 return {station,xy,project,depth,width,sign,projection};
}

function bands(triangles,depth,sign){
 let low=Infinity,high=-Infinity;
 const levels=new Set();
 for(const tri of triangles)for(let k=0;k<3;k++){
  const a=tri[k],b=tri[(k+1)%3],z=sign*a[depth];
  low=Math.min(low,z);high=Math.max(high,z);
  if(near(a[depth],b[depth],1e-6)&&Math.abs(a[1-depth]-b[1-depth])>.02)levels.add(round(z));
 }
 levels.add(round(low));levels.add(round(high));
 const planes=[...levels].sort((a,b)=>a-b);
 // A heavily tessellated freeform model may have thousands of unrelated levels.
 // Reject that case instead of drafting invented drilling dimensions.
 if(planes.length>300||planes.length*triangles.length>2500000)return [];
 const rows=[];
 for(let i=1;i<planes.length;i++){
  const a=planes[i-1],b=planes[i];if(b-a<.001)continue;
  const mid=(a+b)/2,runs=sectionMaterial(triangles,depth,sign*mid);
  rows.push({a,b,mid,runs,check:sectionMaterial(triangles,depth,sign*(mid+(b-a)*.23))});
 }
 return rows;
}
function voidAt(runs,u){
 for(let i=1;i<runs.length;i++){
  const left=runs[i-1][1],right=runs[i][0];
  if(left<u&&u<right&&near(u,(left+right)/2,.002))return {radius:(right-left)/2,left,right,outer:runs[i][1]};
 }
}
function threadBands(data,s,frame,frontFrame){
 const map=p=>frontFrame?[frontFrame.u,frontFrame.v,frontFrame.n].map(v=>dot(p,v)):p;
 const result=[];
 for(const t of data.threads??[]){
  if(!t?.origin||!t.axis)continue;
  const origin=map(t.origin),axis=map(t.axis),[u,z]=frame.project(origin),[du,dz]=frame.project(axis);
  const p=[dot(origin,frame.projection.horizontal),dot(origin,frame.projection.vertical)];
  if(!near(du,0)||!near(Math.abs(dz),1)||!near(cutPosition(s,p),s.coordinate)||!(t.length>0))continue;
  result.push({u,a:Math.min(z,z+dz*t.length),b:Math.max(z,z+dz*t.length),radius:t.major??t.diameter/2,internal:t.internal});
 }
 return result;
}

export function sectionMeasurements(data,s,frontFrame){
 const view=data.views[s.id],parent=data.views[s.view];
 if(!view?.triangles?.length||s.review)return [];
 const frame=sectionFrame(s,view),{depth,width,sign,xy,station}=frame;
 const rows=bands(view.triangles,depth,sign),threads=threadBands(data,s,frame,frontFrame);
 if(!rows.length)return [];
 const centers=[];
 const addCenter=(u,point)=>{
  const match=centers.find(c=>near(c.u,u,.002));
  if(match&&point)match.point=point;
  else if(!match&&centers.length<80)centers.push({u,point});
 };
 for(const t of threads)addCenter(t.u);
 if(parent)for(const p of viewGeometry(parent).centers)if(near(cutPosition(s,p.center),s.coordinate,.001))addCenter(station(p.center),p.center);
 const result=[];
 const add=(axis,title,p,q,attrs={})=>{
  if(Math.abs(p[axis]-q[axis])<.001||result.length>=160)return;
  const kind=axis?'vertical':'horizontal',a=p.map(round),b=q.map(round);
  // A threaded spigot can also be the whole lower shoulder. Annotate
  // that span once, with the more informative thread-length label.
  if(attrs.shoulder&&result.some(r=>r.thread&&r.title==='おねじ長さ'&&r.kind===kind&&
   near(Math.min(r.a[axis],r.b[axis]),Math.min(a[axis],b[axis]))&&
   near(Math.max(r.a[axis],r.b[axis]),Math.max(a[axis],b[axis]))))return;
  const key=[kind,title,axis===depth?a[width]:null,...[a[axis],b[axis]].sort((a,b)=>a-b),attrs.diameterSymbol??false];
  if(!result.some(r=>r.key===key.join(':')))result.push({key:key.join(':'),title,kind,a,b,...attrs});
 };
 for(const t of threads){
  const u=t.u+t.radius;
  add(depth,t.internal?'ねじ加工深さ':'おねじ長さ',xy(u,t.a),xy(u,t.b),{note:t.internal?'ねじ深さ':'ねじ長さ',thread:true});
 }
 for(const {u,point} of centers){
  const bores=[];
  for(const row of rows){
   const v=voidAt(row.runs,u),check=voidAt(row.check,u);
   if(!v||!check||!near(check.radius,v.radius,.001))continue;
   const prev=bores.at(-1);
   if(prev&&near(prev.b,row.a)&&near(prev.radius,v.radius,.001))prev.b=row.b;
   else bores.push({...v,a:row.a,b:row.b});
   const wall=v.outer-v.right;
   if(near(check.outer,v.outer)&&wall>.05&&wall<2*v.radius&&
      !threads.some(t=>!t.internal&&near(t.u,u)&&t.a<row.mid&&t.b>row.mid))
    add(width,'壁厚',xy(v.right,row.mid),xy(v.outer,row.mid),{wall:true});
  }
  for(const [i,bore] of bores.entries()){
   const {left,right,a,b}=bore,full=near(a,rows[0].a)&&near(b,rows.at(-1).b);
   const threaded=threads.some(t=>t.internal&&near(t.u,u)&&t.a<b&&t.b>a);
   if(!threaded)add(width,'穴径',xy(left,b),xy(right,b),{diameterSymbol:true,parentCenter:point});
   if(!full){
    const atBottom=near(b,rows.at(-1).b);
    const bottom=atBottom&&i>0&&near(bores[i-1].b,a)&&bores[i-1].radius>bore.radius;
    add(depth,bottom?'底厚':near(a,rows[0].a)||atBottom?'穴深さ':'段の深さ',xy(left,a),xy(left,b),bottom?{bottom:true}:{});
   }
   if(i===bores.length-1&&b<rows.at(-1).b-.001){
    const beyond=rows.filter(r=>r.mid>b);
    if(beyond.length&&beyond.every(r=>r.runs.some(([l,h])=>l<u&&h>u)))
     add(depth,'底厚',xy(u,b),xy(u,rows.at(-1).b),{bottom:true});
   }
  }
 }
 // Measure external shoulder-to-shoulder distances only where a transverse
 // face actually leads to a change of width (ignore tangent rounding bands).
 const edges=[];
 for(const [i,r] of rows.entries()){
  if(!r.runs.length)continue;
  const edge=r.runs[0][0],last=edges.at(-1);
  if(!last||!near(edge,last.edge,.002))edges.push({edge,a:r.a,b:r.b,index:i});
  else last.b=r.b;
 }
 if(edges.length>1&&edges.length<=10){
  for(const [i,e] of edges.entries()){
   if(e.b-e.a<.25||near(e.a,rows[0].a)&&near(e.b,rows.at(-1).b))continue;
   if(i&&i<edges.length-1&&Math.abs(edges[i-1].edge-e.edge)<.05&&Math.abs(edges[i+1].edge-e.edge)<.05)continue;
   add(depth,'外側の段差',xy(e.edge,e.a),xy(e.edge,e.b),{shoulder:true});
  }
 }
 return result;
}
