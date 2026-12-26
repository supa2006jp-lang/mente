// Common SVG path reader for cut windows and DXF. Circular arcs stay analytic.
// Noncircular curves are subdivided to a chord error in drawing coordinates.
const length={M:2,L:2,H:1,V:1,A:7,C:6,S:4,Q:4,T:2,Z:0};
export const tau=Math.PI*2;
export const wrap=a=>((a%tau)+tau)%tau;
export const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export const polar=(c,r,a)=>[c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r];
export const atVector=(v,t)=>v.center?polar(v.center,v.radius,v.start+t*v.delta):mix(v.a,v.b,t);
export function subVector(v,l,h){
 const a=atVector(v,l),b=atVector(v,h);
 return v.center?{...v,a,b,start:v.start+l*v.delta,delta:v.delta*(h-l)}:{a,b};
}
export function vectorPath(v){
 const pt=p=>p.map(n=>+n.toFixed(7)).join(' ');
 return 'M '+pt(v.a)+(v.center?' A '+v.radius+' '+v.radius+' 0 '+ +(Math.abs(v.delta)>Math.PI)+' '+ +(v.delta>0)+' ':' L ')+pt(v.b);
}
function arc(a,b,[rx,ry,deg,large,sweep],tol,emit){
 rx=Math.abs(rx);ry=Math.abs(ry);
 if(!rx||!ry){emit({a,b});return;}
 if(distance(a,b)<1e-10)return;
 const phi=deg*Math.PI/180,c=Math.cos(phi),s=Math.sin(phi);
 const dx=(a[0]-b[0])/2,dy=(a[1]-b[1])/2;
 let x=(c*dx+s*dy)/rx,y=(c*dy-s*dx)/ry;
 const correction=Math.max(1,Math.hypot(x,y));
 x/=correction;y/=correction;rx*=correction;ry*=correction;
 const k=(large===sweep?-1:1)*Math.sqrt(Math.max(0,1/(x*x+y*y)-1));
 const ox=y*k,oy=-x*k;
 const center=[(a[0]+b[0])/2+c*rx*ox-s*ry*oy,(a[1]+b[1])/2+s*rx*ox+c*ry*oy];
 const begin=Math.atan2(y-oy,x-ox),end=Math.atan2(-y-oy,-x-ox);
 const delta=sweep?wrap(end-begin):-wrap(begin-end);
 if(Math.abs(rx-ry)<1e-7){emit({a,b,center,radius:rx,start:begin+phi,delta});return;}
 const count=Math.min(4096,Math.max(4,Math.ceil(Math.abs(delta)/Math.sqrt(8*tol/Math.max(rx,ry)))));
 for(let i=1;i<=count;i++){
  const t=begin+delta*i/count,u=rx*Math.cos(t),v=ry*Math.sin(t);
  const q=i===count?b:[center[0]+u*c-v*s,center[1]+u*s+v*c];
  emit({a,b:q});a=q;
 }
}
function bezier(points,tol,emit,depth=0){
 const a=points[0],b=points.at(-1);
 if(depth>=12||points.slice(1,-1).every((p,i)=>distance(p,mix(a,b,(i+1)/(points.length-1)))<=tol)){
  emit({a,b});return;
 }
 const left=[a],right=[b];
 while(points.length>1){
  points=points.slice(1).map((v,i)=>mix(points[i],v,.5));
  left.push(points[0]);right.unshift(points.at(-1));
 }
 bezier(left,tol,emit,depth+1);bezier(right,tol,emit,depth+1);
}
export function pathVectors(path,emit,tol=.01){
 const tokens=path.match(/[a-zA-Z]|[-+]?(?:\d*\.?\d+|\d+\.)(?:[eE][+-]?\d+)?/g)??[];
 let i=0,command,p=[0,0],start,prior,control;
 const reflect=()=>p.map((n,j)=>2*n-control[j]);
 while(i<tokens.length){
  if(/^[a-zA-Z]$/.test(tokens[i]))command=tokens[i++];
  const kind=command?.toUpperCase(),n=length[kind];
  if(n===undefined||i+n>tokens.length)throw Error('輪郭のパスを読み取れません。');
  const v=tokens.slice(i,i+n).map(Number);i+=n;
  if(!v.every(Number.isFinite))throw Error('輪郭の座標を確認してください。');
  const rel=kind!==command,at=j=>[v[j]+(rel?p[0]:0),v[j+1]+(rel?p[1]:0)];
  const q=kind==='Z'?start:kind==='H'?[v[0]+(rel?p[0]:0),p[1]]:kind==='V'?[p[0],v[0]+(rel?p[1]:0)]:at(n-2);
  if(kind==='M'){start=q;command=rel?'l':'L';}
  else if(kind==='A')arc(p,q,v,tol,emit);
  else if(kind==='C'||kind==='S'){
   const first=kind==='C'?at(0):['S','C'].includes(prior)?reflect():p;
   control=at(n-4);bezier([p,first,control,q],tol,emit);
  }else if(kind==='Q'||kind==='T'){
   control=kind==='Q'?at(0):['Q','T'].includes(prior)?reflect():p;
   bezier([p,control,q],tol,emit);
  }else if(q&&distance(p,q)>1e-9)emit({a:p,b:q});
  if(kind==='Z')command=undefined;
  p=q;prior=kind;
 }
}
// Split an arc or line only at true intersections, never at pixels or at
// the bounding box of a circular cut.
export function clipVector(v,mask,inside=true){
 const ts=[0,1],arc=!!v.center;
 const add=t=>{if(t>1e-8&&t<1-1e-8)ts.push(t);};
 const angle=t=>add(wrap(Math.sign(v.delta)*(t-v.start))/Math.abs(v.delta));
 if(mask.radius!==undefined){
  const {center:c,radius:r}=mask;
  if(arc){
   const d=distance(v.center,c),R=v.radius;
   const cos=(d*d+R*R-r*r)/(2*d*R);
   if(Math.abs(cos)<=1){
    const a=Math.atan2(c[1]-v.center[1],c[0]-v.center[0]),b=Math.acos(cos);
    angle(a+b);angle(a-b);
   }
  }else{
   const x=v.a[0]-c[0],y=v.a[1]-c[1],dx=v.b[0]-v.a[0],dy=v.b[1]-v.a[1];
   const a=dx*dx+dy*dy,b=x*dx+y*dy,h=b*b-a*(x*x+y*y-r*r);
   if(h>=0){add((-b-Math.sqrt(h))/a);add((-b+Math.sqrt(h))/a);}
  }
 }else{
  const {axis:i,at}=mask;
  if(arc){
   const x=(at-v.center[i])/v.radius;
   if(Math.abs(x)<=1){angle(i*Math.PI/2+Math.acos(x));angle(i*Math.PI/2-Math.acos(x));}
  }else add((at-v.a[i])/(v.b[i]-v.a[i]));
 }
 ts.sort((a,b)=>a-b);
 const out=[];
 for(let j=1;j<ts.length;j++){
  const l=ts[j-1],h=ts[j];if(h-l<1e-8)continue;
  if(inWindow(mask,atVector(v,(l+h)/2))===inside)out.push(ts.length===2?v:subVector(v,l,h));
 }
 return out;
}
export const inWindow=(m,p)=>m.radius!==undefined?distance(p,m.center)<=m.radius+1e-7:(p[m.axis]-m.at)*m.sign>=-1e-7;
export function croppedPath(d,mask,inside=true){
 if(!d||!mask)return d;
 const out=[];
 pathVectors(d,v=>{for(const part of clipVector(v,mask,inside))out.push(vectorPath(part));},.003);
 return out.join(' ');
}
