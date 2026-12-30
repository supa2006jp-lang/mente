import {massProperties} from './organic-analysis.js';

// A point support can predict roll and pitch, never yaw. All volumes use
// a common density; no slicer-specific shell/infill model is assumed.
function combine(center,volume,point,add){
 const total=volume+add;
 return total>0?{center:center.map((x,i)=>(x*volume+point[i]*add)/total),volume:total}:{center,volume};
}
function hang(weight,loop,contact){
 const {x,y,z,r,outer,thick}=loop;
 const ring=Math.PI*(outer*outer-r*r)*thick;
 let mass=combine(weight.center,weight.volume,[x,y,z],ring);
 if(contact){
  const h=contact.height;
  mass=combine(mass.center,mass.volume,[x,y,contact.bottom+h/2],Math.PI*contact.radius**2*h);
 }
 const [u,v,w]=mass.center,drop=Math.max(.001,z+r-w);
 return {center:mass.center,roll:Math.atan2(u-x,drop)*180/Math.PI,pitch:Math.atan2(v-y,drop)*180/Math.PI,
  tilt:Math.atan2(Math.hypot(u-x,v-y),drop)*180/Math.PI};
}
// Project an XY point vertically onto the top skin. A support neck, when
// required, terminates below the bore and has the ring's Y thickness.
function topAt(mesh,x,y){
 const {vertices:v,triangles:t}=mesh;
 let top=-Infinity,bottom=Infinity;
 for(let i=0;i<t.length;i+=3){
  const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3;
  const ax=v[a],ay=v[a+1],bx=v[b]-ax,by=v[b+1]-ay,cx=v[c]-ax,cy=v[c+1]-ay;
  const d=bx*cy-by*cx;
  if(Math.abs(d)<1e-10)continue;
  const u=((x-ax)*cy-(y-ay)*cx)/d,w=((y-ay)*bx-(x-ax)*by)/d;
  if(u< -1e-7||w< -1e-7||u+w>1.0000001)continue;
  const z=(1-u-w)*v[a+2]+u*v[b+2]+w*v[c+2];
  top=Math.max(z,top);bottom=Math.min(z,bottom);
 }
 return top-bottom>1.5?top:null;
}
export function hangPlan(mesh,p,base,balanced){
 let weight=massProperties(mesh);
 const bottom=weight.z;
 if(base)weight=combine(weight.center,weight.volume,[base.x,base.y,base.z+base.thickness/2],
   Math.PI*base.rx*base.ry*(base.thickness-base.overlap));
 if(p.magnet){
  const {x,y,z,r,depth}=p.magnet;
  weight=combine(weight.center,weight.volume,[x,y+depth/2,z],-Math.PI*r*r*depth);
 }
 const loop=p.loop,original=hang(weight,loop),top=loop.z-loop.r-.35;
 let best=original,choice=loop,score=best.tilt;
 const radius=Math.min(loop.thick*.46,loop.outer*.5);
 const [cx,cy]=weight.center;
 for(const [i,j] of [[0,0],[0,1],[0,-1],[1,0],[-1,0],[0,2],[0,-2],[2,0],[-2,0]]){
  const x=cx+i*radius,y=cy+j*radius,h=topAt(mesh,x,y);
  if(h==null||top-h>Math.max(loop.outer*3,(top-bottom)*.25))continue;
  if([[1,0],[-1,0],[0,1],[0,-1]].some(([u,v])=>{
   const at=topAt(mesh,x+u*radius*.72,y+v*radius*.72);
   return at==null||at<h-1.1;
  }))continue;
  const stem=top-h>loop.outer-loop.r-.95?{radius,bottom:h-1.3,height:top-h+1.37}:null;
  const candidate={...loop,x,y,...(stem?{stem}:{})};
  const next=hang(weight,candidate,stem),rank=next.tilt+(stem?.height||0)*.03;
  if(rank<score){score=rank;best=next;choice=candidate;}
 }
 if(balanced)p.loop=choice;
 return {original,best,active:balanced?best:original,possible:choice!==loop};
}

// Dimensions of the assembled piece, even when a removable base is shown
// beside the model for printing. Width/depth refer to the main shell.
export function finishedHeight(dims,info){
 if(!dims)return;
 const base=info?.pedestal;
 const dz=base?base.floor-base.z:0;
 return (info?.fittings?.height??dims[2])+dz;
}
export function setTotalHeight(s,height,body,info){
 const variable=body?.[2],fixed=finishedHeight(body,info)-variable;
 if(!Number.isFinite(height)||!Number.isFinite(fixed)||height<fixed+variable*.25||height>fixed+variable*4)
  throw Error('台座とリングの厚みを残せる範囲で高さを指定してください。');
 s.sizeLock={axis:2,mm:height,complete:true};
}
