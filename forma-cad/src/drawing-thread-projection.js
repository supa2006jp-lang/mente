import {Vector3} from 'three';
import {drawingCurves} from './drawing-curves.js';

// Visibility is sampled on the drawing envelope, including the other parts
// in the assembly. Keep the strokes separate from selectable CAD edges.
function depthQuery(mesh,project,box){
 const [x,y,w,h]=box,cols=48;
 const cell=(n,start,span)=>Math.max(0,Math.min(cols-1,Math.floor((n-start)*cols/Math.max(span,1e-8))));
 const bins=Array.from({length:cols*cols},()=>[]);
 const points=[],{vertices:v,triangles:t}=mesh;
 for(let i=0;i<v.length;i+=3)points.push(project(new Vector3(v[i],v[i+1],v[i+2])));
 for(let i=0;i<t.length;i+=3){
  const a=points[t[i]],b=points[t[i+1]],c=points[t[i+2]];
  const bx=b[0]-a[0],by=b[1]-a[1],cx=c[0]-a[0],cy=c[1]-a[1],det=bx*cy-by*cx;
  if(Math.abs(det)<1e-11)continue;
  const tri=[a[0],a[1],a[2],cy/det,-cx/det,-by/det,bx/det,b[2]-a[2],c[2]-a[2]];
  const left=cell(Math.min(a[0],b[0],c[0]),x,w),right=cell(Math.max(a[0],b[0],c[0]),x,w);
  const top=cell(Math.min(a[1],b[1],c[1]),y,h),bottom=cell(Math.max(a[1],b[1],c[1]),y,h);
  for(let j=top;j<=bottom;j++)for(let k=left;k<=right;k++)bins[j*cols+k].push(tri);
 }
 return ([u,v,z])=>{
  for(const tri of bins[cell(v,y,h)*cols+cell(u,x,w)]){
   const dx=u-tri[0],dy=v-tri[1];
   const b=dx*tri[3]+dy*tri[4],c=dx*tri[5]+dy*tri[6];
   if(b>=-1e-6&&c>=-1e-6&&b+c<1.000001&&tri[2]+tri[7]*b+tri[8]*c>z+.025)return true;
  }
  return false;
 };
}

const tau=2*Math.PI;
const round=n=>Math.round(n*1e5)/1e5;
const xy=p=>round(p[0])+' '+round(p[1]);
const point2=p=>p.slice(0,2);
const close=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<.015;
const plus=(p,a,b=1)=>p.map((n,i)=>n+a[i]*b);

function hideBoreCircle(view,center,radius){
 for(const layer of ['visible','hidden']){
  for(const [index,p] of view[layer].entries()){
   if(!p.includes('A'))continue;
   const {arcs,lines}=drawingCurves([p]);
   if(!lines.length&&arcs.length&&arcs.every(a=>close(a.center,center)&&Math.abs(a.radius-radius)<1e-4)){
    const skip=view.threadReplaced??={visible:[],hidden:[]};
    skip[layer].push(index);
   }
  }
 }
}

function regionForBox(bounds,transform){
 const corners=Array.from({length:8},(_,i)=>transform(new Vector3(...[0,1,2].map(a=>bounds[(i>>a)&1][a]))));
 const x=corners.map(p=>p[0]),y=corners.map(p=>p[1]);
 return [Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)];
}

// For an unobstructed side view we can draw the thread profile without
// projecting a helical solid. Only replace straight, continuous tangents
// in the rendered path. The original edges remain available for dimensions.
function slantedOutline(view,t,p,a,cross,start,stop,layer){
 const {pitch,major,profile}=t;
 if(!profile?.length||stop-start<pitch*.65)return false;
 const sign=t.leftHand?-1:1;
 const dot=(q,u)=>(q[0]-p[0])*u[0]+(q[1]-p[1])*u[1];
 const sides=new Map(),eps=1e-4;
 for(const [i,original] of view.visible.entries()){
  const path=view.threadContours?.[i]??original;
  if(!path.includes('L'))continue;
  let last;
  for(const match of path.matchAll(/[MLACQZ][^MLACQZ]*/g)){
   const next=match[0].slice(1).trim().split(/[ ,]+/).slice(-2).map(Number);
   if(last&&match[0][0]==='L'){
    const u=dot(last,a),v=dot(next,a);
    if(Math.min(u,v)<=start+eps&&Math.max(u,v)>=stop-eps){
     const r=dot(last,cross),side=Math.sign(r);
     if(Math.abs(Math.abs(r)-major)<eps&&Math.abs(dot(next,cross)-r)<eps){
      if(sides.has(side))return false;
      sides.set(side,{i,path,startIndex:match.index,endIndex:match.index+match[0].length,reverse:u>v,next});
     }
    }
   }
   last=next;
  }
 }
 if(sides.size!==2)return false;
 const at=(z,r)=>xy(plus(plus(p,a,z),cross,r));
 const replacement=[];
 for(const [side,edge] of sides){
  const points=[at(start,side*major)];
  const first=start+pitch*(.5+sign*side*.25);
  for(let k=-1;k<=Math.ceil((stop-start)/pitch);k++){
   const center=first+pitch*k;
   for(let j=1;j<profile.length;j++){
    const [r,lo]=profile[j-1],[s,hi]=profile[j];
    if(hi<=lo||center+hi<=start||center+lo>=stop)continue;
    for(const z of [Math.max(start,center+lo),Math.min(stop,center+hi)]){
     const point=at(z,side*(r+(s-r)*(z-center-lo)/(hi-lo)));
     if(point!==points.at(-1))points.push(point);
    }
   }
  }
  points.push(at(stop,side*major));
  if(edge.reverse)points.reverse();
  points.push(xy(edge.next));
  replacement.push({...edge,value:'L '+points.join(' L ')+' '});
 }
 const paths=view.threadContours??={};
 for(const {i,path,startIndex,endIndex,value} of replacement.sort((a,b)=>b.startIndex-a.startIndex)){
  const current=paths[i]??path;
  paths[i]=current.slice(0,startIndex)+value+current.slice(endIndex);
 }
 // Crests on opposite tangents differ by half a pitch. Limit partial
 // runs to whole lines to avoid loose ends across the middle of the shaft.
 for(let k=0;k<Math.ceil((stop-start)/pitch);k++){
  const center=start+(k+.5)*pitch;
  for(const [r,dz] of [profile[1],profile.at(-1)]){
   const z=center+dz,lead=sign*pitch*.25;
   if(z-Math.abs(lead)<start||z+Math.abs(lead)>stop)continue;
   layer.thin+='M '+at(z-lead,-r)+' L '+at(z+lead,r)+' ';
   const other=z+lead-pitch*sign;
   if(other>=start&&other<=stop)layer.hidden+='M '+at(z-lead,-r)+' L '+at(other,r)+' ';
  }
 }
 return true;
}

export function projectThreadDetail(view,plan,projection,frame,mesh,section){
 if(!plan?.parts.length)return;
 const n=new Vector3(...projection.normal).normalize(),h=new Vector3(...projection.horizontal).normalize();
 const v=h.clone().cross(n),project=p=>[p.dot(h),p.dot(v),p.dot(n)];
 const axes=frame&&[frame.u,frame.v,frame.n].map(a=>new Vector3(...a));
 const map=p=>axes?new Vector3(...axes.map(a=>p.dot(a))):p;
 const [x,y,w,height]=view.viewBox,inside=p=>p[0]>=x-.001&&p[0]<=x+w+.001&&p[1]>=y-.001&&p[1]<=y+height+.001;
 const hidden=mesh&&plan.threads.length?depthQuery(mesh,project,view.viewBox):()=>false;
 const regions=[],spans=[],ink=[];
 for(const part of plan.parts)if(part.reason&&part.bounds){
  regions.push({bodyId:part.id,box:regionForBox(part.bounds,p=>project(map(p)))});
 }
 for(const t of plan.threads){
  const {bodyId,internal,mode,major,minor,length,pitch}=t;
  const origin=map(new Vector3(...t.origin)),axis=map(new Vector3(...t.axis)).normalize();
  const p=project(origin),a=project(axis),end=plus(p,a,length),axial=Math.abs(a[2])>1-1e-7;
  const near=axial?h.clone():n.clone().addScaledVector(axis,-a[2]).normalize();
  const tangent=axis.clone().cross(near),cross=project(tangent),out=project(near);
  const start=t.fromTop?0:t.tipChamfer,stop=length-(t.fromTop?t.tipChamfer:0);
  const polar=(z,angle,r=major)=>plus(plus(plus(p,a,z),out,r*Math.cos(angle)),cross,r*Math.sin(angle));
  const within=point=>!section||point[2]<=-section.keep*section.coordinate+.0001;
  const cut=point=>!within(point)||!inside(point);
  if(section&&Math.min(p[2],end[2])-major> -section.keep*section.coordinate+.0001)continue;
  const half=[0,1].map(i=>major*Math.sqrt(Math.max(0,1-a[i]*a[i])));
  regions.push({bodyId,box:[Math.min(p[0],end[0])-half[0],Math.min(p[1],end[1])-half[1],
   Math.max(p[0],end[0])+half[0],Math.max(p[1],end[1])+half[1]]});
  const centralCut=section&&Math.abs(a[2])<1e-6&&Math.abs(p[2]+section.keep*section.coordinate)<.001;
  let exposed=false;
  if(!axial&&!internal&&!section&&Math.abs(a[2])<1e-6){
   // Store visible intervals so clicking an occluding plate cannot label a
   // shaft behind it. A chamfer is excluded from the side selection.
   const visible=[];
   exposed=true;
   for(let j=0;j<32;j++){
    const z=start+(stop-start)*(j+.5)/32;
    const test=[-1.45,-.8,0,.8,1.45].map(angle=>!hidden(polar(z,angle)));
    if(test.some(Boolean))visible.push(j);
    exposed&&=test.every(Boolean);
   }
   if(visible.length)spans.push({thread:t,p:point2(p),axis:point2(a),side:point2(cross),start,stop,visible});
  }
  if(mode!=='slanted'&&mode!=='draft')continue;
  const layer={bodyId,mode,thin:'',bold:'',hidden:''};
  // Split the sampled helix at material boundaries. The SVG is for display
  // only. Dimensions, centres and hole tables still use the unaltered edges.
  const curve=(count,at,style='thin',classify=point=>hidden(point))=>{
   let prev=at(0),last='';
   for(let j=1;j<=count;j++){
    const next=at(j/count),mid=at((j-.5)/count);
    if(cut(mid)){last='';prev=next;continue;}
    const key=classify(mid)?'hidden':style;
    if(key!==last)layer[key]+='M '+xy(prev)+' ';
    layer[key]+='L '+xy(next)+' ';
    prev=next;last=key;
   }
  };
  if(axial){
   const z=a[2]>0?length:0,center=point2(p);
   const bore=view.holeMachining?.some(hole=>hole.thread?.bodyId===bodyId&&close(hole.center,center));
   const shaft=view.threadShafts?.some(shaft=>shaft.thread.bodyId===bodyId&&close(shaft.center,center));
   if(!(internal?bore:shaft)){
    const blocked=[0,1,2,3].every(i=>hidden(polar(z,i*Math.PI/2,.75*minor)));
    if(blocked||hidden(plus(p,a,z)))continue;
   }
   const arc=(r,fraction,style)=>curve(96,u=>polar(z,(u*fraction+.125)*tau,r),style,()=>false);
   if(mode==='draft'&&internal){
    hideBoreCircle(view,center,major);
    arc(major,.75,'thin');arc(minor,1,'bold');
   }else arc(minor,mode==='draft' ? .75 : 1,'thin');
  }else if(mode==='slanted'&&!centralCut){
   if(exposed&&slantedOutline(view,t,p,a,cross,start,stop,layer)){
    ink.push(layer);
    continue;
   }
   // One revolution advances exactly one pitch. Swapping handedness
   // reverses the projected slope in every orientation.
   const sign=t.leftHand?-1:1;
   const turns=(stop-start)/pitch;
   curve(Math.max(12,Math.ceil(turns*44)),u=>polar(start+(stop-start)*u,sign*tau*turns*u));
  }else{
   for(const side of [-1,1]){
    const edge=z=>polar(z,side*Math.PI/2,minor);
    curve(32,u=>edge(start+(stop-start)*u),internal?'bold':'thin',point=>{
     // Project at the outer tangent for visibility, not through the
     // material between the major and minor diameters.
     if(centralCut)return false;
     return hidden(plus(point,cross,side*(major-minor)));
    });
   }
   for(const z of [start,stop]){
    if(centralCut)
     curve(2,u=>plus(plus(p,a,z),cross,(u*2-1)*major),'bold',()=>false);
    else curve(48,u=>polar(z,Math.PI*(u-.5)),'bold');
   }
  }
  if(layer.thin||layer.bold||layer.hidden)ink.push(layer);
 }
 if(spans.length)view.threadSpans=spans;
 if(ink.length)view.threadInk=ink;
 if(regions.length)view.threadRegions=regions;
}
