// Work only on a small roll-aligned ellipse inside the animal. Never keep the
// reference image or source pixels in an organic spec or an exported kit.
const d2=(a,b)=>a.reduce((n,x,i)=>n+(x-b[i])**2,0);
const rgb=a=>'#'+a.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
const mean=rows=>[0,1,2].map(k=>rows.reduce((n,p)=>n+p[k],0)/rows.length);
const light=c=>c[0]*.3+c[1]*.58+c[2]*.12;
export function nearest(p,inks){
 let at=0,best=Infinity;
 for(let i=0;i<inks.length;i++){const d=d2(p,inks[i]);if(d<best){best=d;at=i;}}
 return at;
}
export function cluster(rows,count,limit){
 const centers=[mean(rows)];let groups;
 for(;;){
  for(let k=0;k<9;k++){
   groups=centers.map(()=>[]);
   for(const r of rows)groups[nearest(r,centers)].push(r);
   groups.forEach((g,i)=>{if(g.length)centers[i]=mean(g);});
  }
  if(centers.length===count)break;
  const far=rows.map(p=>[p,d2(p,centers[nearest(p,centers)])]).sort((a,b)=>b[1]-a[1]);
  // A few isolated pixels should not consume an entire filament slot.
  const [next,err]=far[Math.floor(rows.length*.013)];
  if(err<limit*limit)break;
  centers.push(next);
 }
 const sorted=centers.map((p,i)=>[p,groups[i].length]).sort((a,b)=>b[1]-a[1]);
 const inks=[];
 for(const [p,n] of sorted)if(n&&inks.every(q=>d2(p,q)>limit**2*.5))inks.push(p);
 return inks;
}
const turn=([a,b],[c,d],[x,y])=>(c-a)*(y-b)-(d-b)*(x-a);
// The outer envelope is traced on the image grid. Split diagonal contacts
// by following the rightmost branch at a shared vertex. Preserve concavities.
export function outline(group,n,maxSides=22,tolerance=2.6){
 const edges=new Map(),set=new Set(group);
 const edge=(a,b)=>{if(!edges.has(a))edges.set(a,[]);edges.get(a).push(b);};
 const w=n+1;
 for(const i of group){
  const p=i+Math.floor(i/n);
  if(!set.has(i-n))edge(p,p+1);
  if(!set.has(i+1))edge(p+1,p+1+w);
  if(!set.has(i+n))edge(p+1+w,p+w);
  if(!set.has(i-1))edge(p+w,p);
 }
 const xy=k=>[k%w,Math.floor(k/w)];
 const loops=[];
 while(edges.size){
  let at=edges.keys().next().value,points=[];
  while(edges.has(at)){
   const links=edges.get(at);
   if(links.length>1&&points.length)links.sort((a,b)=>turn(points.at(-1),xy(at),xy(a))-turn(points.at(-1),xy(at),xy(b)));
   const next=links.pop();if(!links.length)edges.delete(at);
   points.push(xy(at));at=next;
   if(at===points[0][1]*w+points[0][0])break;
  }
  if(points.length>2)loops.push(points);
 }
 let p=loops.sort((a,b)=>b.length-a.length)[0];
 if(!p)return [];
 // A smoothed polygon with at most 22 sides keeps later CAD cuts economical.
 for(let j=0;j<3;j++)p=p.map(([x,y],i)=>[x,y].map((v,k)=>(v*2+p.at(i-1)[k]+p[(i+1)%p.length][k])/4));
 while(p.length>6){
  let index=-1,cost=Infinity;
  for(let i=0;i<p.length;i++){
   const d=Math.abs(turn(p.at(i-1),p[i],p[(i+1)%p.length]));
   if(d<cost){cost=d;index=i;}
  }
  if(cost>tolerance&&p.length<=maxSides)break;
  p.splice(index,1);
 }
 return p.map(([x,y])=>[x/n-.5,.5-y/n]);
}
export function coatScan(image,marks,{count=4,contrast=55,torso=false}={}){
 const {width,height,data}=image;
 if(!Number.isInteger(count)||count<2||count>4||!Number.isFinite(contrast)||contrast<24||contrast>128)throw Error('色数と模様の強さを確認してください。');
 if(!Array.isArray(marks)||marks.length<2||marks.some(p=>!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)))throw Error('写真の左端と右端に印を付けてください。');
 const [l,r,a,b]=marks;
 if(r[0]<=l[0]+9)throw Error('左右の端を画面の左から順に押してください。');
 const first=b?a:l,last=b?b:r,ang=Math.atan2(last[1]-first[1],last[0]-first[0]),cs=Math.cos(ang),sn=Math.sin(ang);
 const span=(r[0]-l[0])*cs+(r[1]-l[1])*sn;
 if(span<12)throw Error('もう少し大きく写った写真か、正面の写真を使ってください。');
 const center=l.map((x,j)=>(x+r[j])/2),h=span*(torso?1.05:.83);
 const project=([x,z])=>[center[0]+span*x*cs+h*z*sn,center[1]+span*x*sn-h*z*cs];
 const landmarks=torso?[]:marks.slice(2,5);
 const n=56,rows=[],cells=Array(n*n),radius=Math.max(1,span/n*.35);
 for(let i=0;i<cells.length;i++){
  const x=(i%n+.5)/n-.5,z=.5-(Math.floor(i/n)+.5)/n;
  if(Math.hypot(x,z)>.464)continue;
  const point=project([x,z]),samples=[];
  for(const dx of [-radius,0,radius])for(const dy of [-radius,0,radius]){
   const a=Math.floor(point[0]+dx),b=Math.floor(point[1]+dy);
   if(a<0||b<0||a>=width||b>=height)continue;
   const j=4*(a+b*width);
   if(data[j+3]>160)samples.push([data[j],data[j+1],data[j+2]]);
  }
  if(!samples.length)continue;
  // Landmark pixels belong to the existing face features. Including them
  // in either pass can connect a pupil to a dark fur patch next to it.
  if(landmarks.some(m=>d2(point,m)<(.06*span)**2))continue;
  const p=mean(samples);cells[i]=p;rows.push(p);
 }
 if(rows.length<400)throw Error('顔の中央を写真の中に収めてください。');
 const tones=cluster(rows,count,contrast);
 // Index 1 stays dark for the pupils, 2 light for the whites. If the photo
 // is nearly monochrome keep the existing facial accents in free slots.
 const [base,...rest]=tones;rest.sort((a,b)=>light(a)-light(b));
 const inks=[rgb(base),null,null,null],codes=[0];
 for(let i=0;i<rest.length;i++){
  const c=rest[i],slot=i===0&&light(c)<135?1:i===rest.length-1&&light(c)>152?2:3;
  const k=inks[slot]?inks.indexOf(null):slot;inks[k]=rgb(c);codes[tones.indexOf(c)]=k;
 }
 let bins=Array.from(cells,p=>p?nearest(p,tones):-1);
 for(let pass=0;pass<2;pass++)bins=bins.map((c,i)=>{
  if(c===-1)return c;
  const freq=tones.map(()=>0);
  for(const dx of [-1,0,1])for(const dy of [-n,0,n]){
   const k=bins[i+dx+dy];if(k>=0)freq[k]++;
  }
  return freq[c]===Math.max(...freq)?c:freq.indexOf(Math.max(...freq));
 });
 const patches=[];
 for(let i=0;i<bins.length;i++){
  const k=bins[i];if(k<=0)continue;
  const group=[i];bins[i]=-1;
  for(const j of group)for(const v of [j-1,j+1,j-n,j+n])if(bins[v]===k){bins[v]=-1;group.push(v);}
  if(group.length<32)continue;
  const loop=outline(group,n);
  if(loop.length<3)continue;
  if(group.length<118&&landmarks.some(m=>d2(project(mean2(loop)),m)<(.077*span)**2))continue;
  patches.push({loop,ink:codes[k],area:group.length});
 }
 return {inks,torso,project,tones:tones.length,patches:patches.sort((a,b)=>b.area-a.area).slice(0,7)};
}
function mean2(p){return [0,1].map(k=>p.reduce((a,b)=>a+b[k],0)/p.length);}
