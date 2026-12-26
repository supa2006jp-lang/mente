import {viewGeometry} from './drawing-production-cuts.js';

const dot=(u,v)=>u[0]*v[0]+u[1]*v[1],diff=(u,v)=>[u[0]-v[0],u[1]-v[1]];
const norm=p=>Math.hypot(...p),dist=(p,q)=>norm(diff(p,q));
const mid=(a,b)=>a.map((n,i)=>(n+b[i])/2);
const unit=p=>p.map(x=>x/norm(p));
const near=(p,q)=>dist(p,q)<.002;
const short=n=>Number(n.toFixed(3));
const cache=new WeakMap();

// Projection splits straight edges at tangencies and occlusions. Merge only
// touching intervals on the same infinite line; never bridge an actual gap.
export function drawingStraightEdges(lines){
 const groups=new Map();
 for(const line of lines){
  const {a,b}=line;
  if(dist(a,b)<.0001)continue;
  let u=unit(diff(b,a));
  if(u[0]<-.00001||Math.abs(u[0])<=.00001&&u[1]<0)u=u.map(x=>-x);
  const v=[-u[1],u[0]],offset=dot(v,a);
  const key=[...u.map(n=>Math.round(n*1e5)),Math.round(offset*1e4)].join('/');
  if(!groups.has(key))groups.set(key,[]);
  const x=dot(a,u),y=dot(b,u);
  groups.get(key).push(x<y?{a,b,x,y,u}:{a:b,b:a,x:y,y:x,u});
 }
 const result=[];
 for(const group of groups.values()){
  group.sort((a,b)=>a.x-b.x);
  let last;
  for(const row of group){
   if(last&&last.y+.0001>=row.x){
    if(row.y>last.y){last.y=row.y;last.b=row.b;}
   }else{last=row;result.push(row);}
  }
 }
 return result;
}

function flats(lines,arcs){
 const pairs=[];
 const circles=[...new Map(arcs.map(a=>[[...a.center,a.radius].map(short).join(),a])).values()];
 for(const [i,line] of lines.entries()){
  const a=mid(line.a,line.b),length=line.y-line.x;
  for(let j=0;j<i;j++){
   const other=lines[j],b=mid(other.a,other.b),width=dist(a,b);
   if(width<.25||length<width*.09||Math.abs(length-other.y+other.x)>.005||
      Math.abs(dot(line.u,other.u))<.999999||Math.abs(dot(diff(a,b),line.u))>.003)continue;
   const center=mid(a,b),radius=dist(line.a,center);
   // Flat ends must be chords of a real circular rim, or sides of the same
   // closed regular polygon. Parallel edges of an ordinary box do not count.
   const rim=circles.some(c=>near(center,c.center)&&Math.abs(c.radius-radius)<.003);
   const sides=Math.round(Math.PI/Math.atan(length/width));
   if(!rim){
    if(sides<6||sides>16||sides%2||Math.abs(Math.tan(Math.PI/sides)*width-length)>.004)continue;
    const onRim=lines.filter(l=>Math.abs(l.y-l.x-length)<.004&&[l.a,l.b].every(p=>Math.abs(dist(p,center)-radius)<.004));
    if(onRim.length<sides||!onRim.every(l=>[l.a,l.b].every(p=>onRim.some(m=>l!==m&&(near(m.a,p)||near(m.b,p))))))continue;
   }
   if(pairs.some(p=>near(p.center,center)&&Math.abs(p.width-width)<.003))continue;
   const axis=Math.abs(a[1]-b[1])<.001?0:Math.abs(a[0]-b[0])<.001?1:-1;
   const end=axis<0?line.a:line.a[1-axis]<line.b[1-axis]?line.a:line.b;
   const second=dist(end,other.a)<dist(end,other.b)?other.a:other.b;
   pairs.push({center,width,radius,a:end,b:second,kind:['horizontal','vertical'][axis]??'aligned'});
  }
 }
 // A filleted lip often leaves a second, inset chord. Use the actual
 // wrench faces when the inset follows the change in the rim radius.
 return pairs.filter(p=>!pairs.some(q=>q.width>p.width&&near(q.center,p.center)&&
  Math.abs((q.width-p.width)/2-(q.radius-p.radius))<.002&&
  Math.abs(dot(unit(diff(q.b,q.a)),unit(diff(p.b,p.a))))>.99999));
}

function finishing(lines,arcs){
 const at=p=>lines.flatMap(l=>near(p,l.a)?[l.b]:near(p,l.b)?[l.a]:[]);
 const result=[];
 for(const line of lines){
  const {a,b,u}=line,leg=dist(a,b)/Math.SQRT2;
  if(leg<.025)continue;
  const adjacent=(p,sign)=>at(p).filter(other=>dist(p,other)>.02&&Math.abs(dot(unit(diff(other,p)),u)-sign*Math.SQRT1_2)<.001);
  // Neighbours continue on opposite sides, on mutually perpendicular planes.
  const matches=adjacent(a,-1).some(p=>adjacent(b,1).some(q=>
   Math.abs(dot(unit(diff(p,a)),unit(diff(q,b))))<.001&&leg<Math.max(dist(p,a),dist(q,b))*.65));
  if(matches)result.push({anchor:mid(a,b),text:'C'+short(leg),size:short(leg)});
 }
 for(const arc of arcs){
  if(arc.large||arc.radius<.025)continue;
  const radial=p=>unit(diff(p,arc.center));
  const tangent=p=>at(p).some(other=>Math.abs(dot(radial(p),unit(diff(p,other))))<.005);
  if(!tangent(arc.a)||!tangent(arc.b))continue;
  const dir=diff(mid(arc.a,arc.b),arc.center);
  if(norm(dir)<1e-6)continue;
  const anchor=arc.center.map((x,k)=>x+unit(dir)[k]*arc.radius);
  result.push({anchor,text:'R'+short(arc.radius),size:short(arc.radius),center:arc.center,radius:arc.radius});
 }
 return result;
}

export function productionDetails(shape){
 if(cache.has(shape))return cache.get(shape);
 const {lines,arcs}=viewGeometry(shape);
 const edges=drawingStraightEdges(lines).filter(l=>l.y-l.x>.015);
 // Keep the pair searches local even on extremely dense imported drawings.
 const straight=edges.length<=550?edges:edges.sort((a,b)=>b.y-b.x-a.y+a.x).slice(0,550);
 const result={flats:flats(straight,arcs.slice(0,800)),finish:finishing(straight,arcs.slice(0,800))};
 cache.set(shape,result);return result;
}
