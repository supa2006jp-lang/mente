const turn=([a,b],[c,d],[x,y])=>(c-a)*(y-b)-(d-b)*(x-a);
export function footprint(points){
 const sorted=points.slice().sort((p,q)=>p[0]-q[0]||p[1]-q[1]);
 const unique=sorted.filter((p,i)=>!i||Math.hypot(p[0]-sorted[i-1][0],p[1]-sorted[i-1][1])>1e-6);
 if(unique.length<3)return unique;
 const half=vertices=>{
  const h=[];
  for(const p of vertices){
   while(h.length>1&&turn(h.at(-2),h.at(-1),p)<=1e-8)h.pop();
   h.push(p);
  }
  h.pop();return h;
 };
 return [...half(unique),...half(unique.reverse())];
}
export function balanceReport(parts,{up='+Z',density=1.24,weights=new Map(),load=0,at}={}){
 if(!parts.length||!/^[-+][XYZ]$/.test(up)||!Number.isFinite(density)||density<=0||!Number.isFinite(load)||load<0||
   load>0&&(!Array.isArray(at)||at.length!==3||!at.every(Number.isFinite)))throw Error('対象の部品、重さ、荷重点の位置を確認してください。');
 const k='XYZ'.indexOf(up[1]),u=(k+1)%3,v=(k+2)%3,sign=up[0]==='-'?-1:1;
 const center=[0,0,0],summary=[];
 let bottom=Infinity,total=0;
 for(const p of parts){
  const v=p.vertices,w=weights.get(p.id)??p.volume*density/1000;
  if(!p.center?.every(Number.isFinite)||!(w>0)||!Number.isFinite(w))throw Error('部品ごとの重さを確認してください。');
  total+=w;for(let j=0;j<3;j++)center[j]+=p.center[j]*w;
  summary.push({id:p.id,mass:w});
  for(let i=k;i<v.length;i+=3)bottom=Math.min(bottom,sign*v[i]);
 }
 if(load>0){total+=load;for(let j=0;j<3;j++)center[j]+=at[j]*load;}
 for(let j=0;j<3;j++)center[j]/=total;
 const points=[],contacts=[];
 // Only points on the common floor support the model. A floating part
 // contributes mass but must never enlarge the support polygon.
 for(const part of parts){
  const a=part.vertices,n=points.length;
  for(let i=0;i<a.length;i+=3)if(a[i+k]*sign<=bottom+.0001)points.push([a[i+u],a[i+v]]);
  if(points.length>n)contacts.push(part.id);
 }
 const polygon=footprint(points),projection=[...center];projection[k]=bottom*sign;
 const lift=p=>{const q=[...projection];q[u]=p[0];q[v]=p[1];return q;};
 const height=center[k]*sign-bottom;
 const result={contacts,center,projection,height,total,summary,polygon:polygon.map(lift),stable:false};
 if(polygon.length<3||height<=0)return {...result,reason:polygon.length<3?'面で支えられていません。':'重心が床以下です。荷重点を確認してください。'};
 let margin=Infinity,outward;
 for(let i=0;i<polygon.length;i++){
  const a=polygon[i],b=polygon[(i+1)%polygon.length],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
  const d=turn(a,b,[center[u],center[v]])/len;
  if(d<margin){
   margin=d;outward=[0,0,0];outward[u]=dy/len;outward[v]=-dx/len;
  }
 }
 const angle=Math.atan2(Math.max(0,margin),height)*180/Math.PI;
 const direction=outward.map((x,i)=>Math.abs(x)<.01?'':(x>0?'+':'−')+'XYZ'[i]).filter(Boolean).join('、');
 return {...result,margin,outward,angle,direction,stable:margin>1e-6};
}
