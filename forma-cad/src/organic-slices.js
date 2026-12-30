// Horizontal area at the middle of each deposited layer. Use half-open edges
// in Z and again in Y, so shared vertices, cap triangles and holes count once.
import {ShapeUtils,Vector2} from 'three';
import {finishedRegions,inks} from './organic-regions.js';

const bounds=()=>({min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]});
function include(box,p){
 for(let i=0;i<p.length;i++){
  const j=i%3;box.min[j]=Math.min(box.min[j],p[i]);box.max[j]=Math.max(box.max[j],p[i]);
 }
 return box;
}
function volumeTool(frame,depth,through,box){
 const {origin,normal,loop}=frame;
 let lo=-depth,hi=1;
 for(let mask=0;mask<8;mask++){
  const z=normal.reduce((n,v,i)=>n+v*((mask>>i&1?box.max:box.min)[i]-origin[i]),0);
  if(through)lo=Math.min(lo,z-1);hi=Math.max(hi,z+1);
 }
 const vertices=[...frame.ring(lo).flat(),...frame.ring(hi).flat()],triangles=[],n=loop.length;
 for(const [a,b,c] of ShapeUtils.triangulateShape(loop.map(p=>new Vector2(...p)),[]))
  triangles.push(a,b,c,a+n,b+n,c+n);
 for(let i=0;i<n;i++){
  const j=(i+1)%n;triangles.push(i,j,j+n,i,j+n,i+n);
 }
 return {vertices,triangles};
}
function spans(part,layer,model,ids){
 const {vertices:v,triangles:t,code,mask,buckets}=part;
 const {width,height,step,x0,y0}=model,z=layerZ(model,layer);
 const bin=buckets[Math.floor((layer-1)/model.bin)];
 if(!bin?.length)return;
 const rows=[];
 function line(x1,y1,x2,y2){
  if(y2<y1){line(x2,y2,x1,y1);return;}
  const yMin=Math.max(0,Math.ceil((y1-y0)/step)),yMax=Math.min(height,Math.ceil((y2-y0)/step));
  const ratio=(x2-x1)/(y2-y1);
  for(let j=yMin;j<yMax;j++)(rows[j]??=[]).push(x1+ratio*(y0+j*step-y1));
 }
 for(let i=0;i<bin.length;i++){
  const at=bin[i];let ax,ay;
  for(let k=0;k<3;k++){
   const a=t[at+k]*3,b=t[at+(k+1)%3]*3,za=v[a+2],zb=v[b+2];
   if((z<za)===(z<zb))continue;
   const d=(z-za)/(zb-za),x=v[a]+d*(v[b]-v[a]),y=v[a+1]+d*(v[b+1]-v[a+1]);
   if(ax==null){ax=x;ay=y;}else{line(ax,ay,x,y);break;}
  }
 }
 for(let j=0;j<rows.length;j++){
  const xs=rows[j];if(!xs)continue;
  xs.sort((a,b)=>a-b);
  for(let i=0;i+1<xs.length;i+=2){
   const start=j*width+Math.max(0,Math.ceil((xs[i]-x0)/step));
   const end=j*width+Math.min(width,Math.ceil((xs[i+1]-x0)/step));
   if(end<=start)continue;
   if(!mask)ids.fill(code,start,end);
   else for(let p=start;p<end;p++)if(ids[p])ids[p]=code;
  }
 }
}
export function layerZ(m,i){
 const h=m.layerHeight*(i-1);
 return m.box.min[2]+h+Math.min(m.layerHeight,m.size[2]-h)*.5;
}
function indexMesh(item,m){
 const {vertices,triangles}=item;
 const at=z=>Math.min(m.count-1,Math.max(0,Math.floor((z-m.box.min[2])/m.layerHeight)));
 const buckets=[];
 for(let i=0;i<triangles.length;i+=3){
  const a=vertices[3*triangles[i]+2],b=vertices[3*triangles[i+1]+2],c=vertices[3*triangles[i+2]+2];
  if(a===b&&b===c)continue;
  const first=Math.floor(at(Math.min(a,b,c))/m.bin),last=Math.floor(at(Math.max(a,b,c))/m.bin);
  for(let k=first;k<=last;k++)(buckets[k]??=[]).push(i);
 }
 return {...item,buckets};
}
export function sectionModel(s,mesh,{layerHeight=.2,nozzle=.4,proof,motion,plate=0}={}){
 if(![layerHeight,nozzle].every(Number.isFinite)||layerHeight<.04||layerHeight>1||nozzle<.1||nozzle>2)
  throw Error('積層ピッチとノズル径を確認してください。');
 const info=proof?.analysis?.organic,pages=info?.packing?.plates;
 const selected=pages?.[plate]?.placements.flatMap(p=>p.members);
 const outputs=proof?proof.outputs.filter(p=>!selected||selected.includes(p.id)):[mesh];
 if(!outputs.length||!outputs[0]?.vertices?.length)throw Error('先に立体のプレビューを表示してください。');
 const box=bounds();for(const q of outputs)include(box,q.vertices);
 const size=box.max.map((x,i)=>x-box.min[i]);
 const count=Math.ceil(size[2]/layerHeight-1e-8);
 if(count<1||count>6000||!size.every(x=>Number.isFinite(x)&&x>0))throw Error('検査できるのは6,000層までです。積層ピッチや寸法を確認してください。');
 const step=Math.max(...size.slice(0,2).map(v=>v/384),nozzle*.25,.065);
 const width=Math.ceil(size[0]/step)+4,height=Math.ceil(size[1]/step)+4;
 const items=[null],m={box,size,count,layerHeight,nozzle,width,height,step,items,parts:[],bin:Math.ceil(count/64),plate,
  exact:!!proof,plates:pages?.length||1,x0:box.min[0]-1.5*step,y0:box.min[1]-1.5*step};
 const add=(geometry,meta,mask=false)=>{
  const {vertices,triangles}=geometry,extent=include(bounds(),vertices),code=items.length;
  const z=(Math.max(box.min[2],extent.min[2])+Math.min(box.max[2],extent.max[2]))/2;
  items.push({...meta,z:meta.z??z,code});
  m.parts.push(indexMesh({vertices,triangles,code,mask},m));
 };
 const colors=s.inks||inks;
 for(const out of outputs){
  const row=info?.partNames?.find(p=>p.id===out.id),region=info?.regions?.find(p=>p.id===out.id);
  const color=out.materialColor?.color||region?.color||colors[0];
  const rid=out.id?.match(/-region-(\d+)$/)?.[1];
  const origin=rid&&s.regions?.find(r=>r.id===+rid);
  add(out,{color,name:row?.name||region?.name||'本体',ink:!!rid,region:rid,mirror:!!origin?.mirror,
   expected:out.shapeMetrics?.solids,section:row?.section||'A',id:out.id});
 }
 if(!proof&&!s.monochrome)for(const reg of finishedRegions(s,true,motion)){
  for(const [i,tool] of reg.tools.entries()){
   const name=reg.name+(reg.tools.length===1?'':i?' ②':' ①');
   add(volumeTool(tool,reg.depth,reg.through,box),{color:reg.color,name,region:reg.id,ink:true,z:tool.origin[2],section:'A'},true);
  }
 }
 return m;
}
export function layerAt(m,z){return Math.min(m.count,Math.max(1,Math.floor((z-m.box.min[2])/m.layerHeight)+1));}
export function readSection(m,i){
 if(!(Number.isSafeInteger(i)&&i>=1&&i<=m.count))throw Error('範囲内の層番号を指定してください。');
 const ids=new Uint16Array(m.width*m.height);
 for(const part of m.parts)spans(part,i,m,ids);
 return ids;
}
function root(a){
 while(a.parent){if(a.parent.parent)a.parent=a.parent.parent;a=a.parent;}
 return a;
}
function join(a,b){
 a=root(a);b=root(b);if(a===b)return a;
 if(a.first>b.first)[a,b]=[b,a];
 b.parent=a;a.last=Math.max(a.last,b.last);a.side||=b.side;if(a.first===b.first)a.below||=b.below;
 if(a.width<b.width){a.width=b.width;a.best=b.best;}
 return a;
}
// Follow islands through all layers, keeping only two grids. A small point
// tapering to a broad iris must not warn on every thin start or end contour.
function collect(m,i,current,previous,labels,old,queue,nodes){
 const W=m.width;
 for(let p=0;p<current.length;p++){
  const code=current[p];if(!code)continue;
  const item=m.items[code];
  if(previous[p]&&previous[p]!==code&&old[p])root(nodes[old[p]]).side=true;
  if(labels[p]||!item.ink)continue;
  let island={code,first:i,last:i,below:i===1,side:false,width:0,best:i};
  const id=nodes.push(island)-1;
  let head=0,tail=1,x0=W,y0=m.height,x1=0,y1=0;
  labels[p]=id;queue[0]=p;
  while(head<tail){
   const u=queue[head++],x=u%W,y=Math.floor(u/W);
   x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);
   if(old[u]&&previous[u]===code)island=join(island,nodes[old[u]]);
   else if(previous[u]){island.side=true;if(island.first===i)island.below=true;}
   for(let j=0;j<4;j++){
    const v=u+(j<2?j===0?-W:W:j===2?-1:1);
    if(current[v]===code){if(!labels[v]){labels[v]=id;queue[tail++]=v;}}
    else if(current[v])island.side=true;
   }
  }
  const width=m.step*Math.min(x1-x0+1,y1-y0+1,tail/Math.max(x1-x0+1,y1-y0+1));
  if(width>island.width){island.width=width;island.best=i;}
 }
}
export async function scanSections(m,{active=()=>true,progress=()=>{},yieldUI=()=>new Promise(r=>setTimeout(r,1))}={}){
 const n=m.width*m.height,nodes=[null],queue=new Uint32Array(n);
 let previous=new Uint16Array(n),old=new Uint32Array(n),labels=new Uint32Array(n),time=performance.now();
 for(let i=1;i<=m.count;i++){
  if(!active())return null;
  const current=readSection(m,i);labels.fill(0);
  collect(m,i,current,previous,labels,old,queue,nodes);
  previous=current;[old,labels]=[labels,old];
  if(performance.now()-time>25){
   progress(i,m.count);await yieldUI();time=performance.now();
  }
  if(nodes.length>300000)throw Error('小さな色領域が多すぎます。ピッチを変更して確認してください。');
 }
 const problems=[],marks=[];
 function warn(item,layer,kind,reason){
  if(problems.some(p=>p.code===item.code&&p.kind===kind))return;
  problems.push({kind,layer,name:item.name,code:item.code,reason});
 }
 for(const item of m.items.slice(1).filter(a=>a.ink)){
  const islands=nodes.filter(q=>q&&q.code===item.code&&!q.parent);
  const best=islands.slice().sort((a,b)=>b.width-a.width)[0];
  if(!best)warn(item,layerAt(m,item.z),'absent','色が断面に現れません');
  else{
   marks.push({label:item.name,layer:best.best,code:item.code});
   if(item.expected>islands.length)warn(item,best.best,'missing','一部の色が層に残りません');
   for(const a of islands){
    if(!a.side)warn(item,a.first,'loose','本体や他の色から離れています');
    else if(!a.below&&a.first>1)warn(item,a.first,'start','下の層に支えがない始まり');
    if(a.width<m.nozzle*.96)warn(item,a.best,'thin','細い部分　幅 約 '+a.width.toFixed(2)+' mm');
   }
  }
 }
 if(m.exact&&m.plates===1){
  const mirror=new Map();
  for(const item of m.items.slice(1))if(item.mirror){
   const a=mirror.get(item.region)||{item,count:0};a.count+=item.expected||0;mirror.set(item.region,a);
  }
  for(const {item,count} of mirror.values())if(count===1&&/目|眼|瞳|eye/i.test(item.name))
   warn(item,layerAt(m,item.z),'pair','左右の目が1つです。欠けやつながりを確認');
 }
 progress(m.count,m.count);return {problems,marks};
}
