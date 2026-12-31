import {planeOf,onAxis,mirrorRow,onPlane,side,slide,mirrorMatch} from './organic-shapes.js';
// All edits are baked into ordinary world-space point and ellipsoid rows.
// The kernel, saved features and MCP clients can use these rows unchanged.
export const rounded=x=>Math.round(x*1000)/1000;
export const limit=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
export function firstHandle(s){
 return s.points.length?{kind:'points',i:Math.floor((s.points.length-1)/2)}:s.blobs.length?{kind:'blobs',i:0}:null;
}
export const keyOf=h=>h?h.kind+'.'+h.i:'';
export const isBranch=k=>/^branch[0-7]$/.test(k);
export function rowsOf(s,k){
 if(k==='points'||k==='blobs')return s[k];
 if(isBranch(k))return s.branches?.[+k.slice(6)]?.points;
}
export function kinds(s){return ['points','blobs',...(s.branches||[]).map((_,i)=>'branch'+i)];}
export function currentRow(s,h){return h&&rowsOf(s,h.kind)?.[h.i];}
export const ends=['anchor','endAnchor'];
export function anchored(s,h){
 if(!h||!isBranch(h.kind))return false;
 const b=s.branches[+h.kind.slice(6)];
 return h.i===0?b.anchor:h.i===b.points.length-1&&b.endAnchor;
}
export function bindRoots(s){
 for(const b of s.branches||[]){
  for(const key of ends){
   const a=currentRow(s,b[key]);
   if(a)b.points.at(key==='anchor'?0:-1).splice(0,3,...a.slice(0,3).map((x,j)=>x+(b[key].offset?.[j]??0)));
  }
 }
}
const centered=(s,pts)=>pts.every(p=>onAxis(s,p));
function matching(s,blobs,i){
 const row=blobs[i];
 return onAxis(s,row)?i:blobs.findIndex(b=>mirrorMatch(s,b,row));
}
export function partner(s,{kind,i}){
 if(!s.symmetric||isBranch(kind))return -1;
 if(kind==='blobs')return matching(s,s.blobs,i);
 return centered(s,s.points)?i:s.points.length-1-i;
}
export function fixed(s,h){
 if(!h)return false;
 const mate=partner(s,h);
 return !!anchored(s,h)||!!s.locks?.some(k=>k===keyOf(h)||mate>=0&&k===h.kind+'.'+mate);
}
// Keep stable row references through insertions and deletions.
export function structural(s,fn){
 const locks=new Set(),links=[],sections=new Map();
 for(const kind of kinds(s))rowsOf(s,kind).forEach((p,i)=>{
  const key=kind+'.'+i;
  if(s.locks?.includes(key))locks.add(p);
  if(s.pointSections?.[key])sections.set(p,s.pointSections[key]);
 });
 for(const b of s.branches||[])for(const end of ends)if(b[end]){
  const a=b[end],parent=isBranch(a.kind)?s.branches[+a.kind.slice(6)]:null;
  links.push([b,currentRow(s,a),parent,end]);
 }
 const arms=[...s.branches||[]],blobs=[...s.blobs||[]];
 const result=fn();
 if(s.blobShapes){
  const kinds=s.blobs.map(p=>s.blobShapes[blobs.indexOf(p)]||'sphere');
  if(kinds.length)s.blobShapes=kinds;else delete s.blobShapes;
 }
 // A branch number may be reused. Rebind the slot to the two original
 // branches, or drop it when one of those parts was explicitly removed.
 if(s.separations?.length){
  s.separations=s.separations.flatMap(g=>{
   if(g.pair==='manual')return [g];
   const pair=g.pair.split('-').map(k=>/^\d+$/.test(k)?(s.branches||[]).indexOf(arms[+k]):k);
   if(pair.includes(-1)||pair[1]==='body'&&!s.blobs?.length)return [];
   return [{...g,pair:pair.join('-')}];
  });
  if(!s.separations.length)delete s.separations;
 }
 // Preserve the identity of a painted limb after an unrelated deletion.
 for(const layer of [...s.surface||[],...s.cuts||[],...s.regions||[],...s.motifs||[],...(s.maskStack||[]).filter(p=>p.path)]){
  for(const p of layer.pins||[]){
   const parts=p&&/^(arm|blob)(\d+)(m?)$/.exec(p.key);
   if(!parts)continue;
   const arm=parts[1]==='arm',source=(arm?arms:blobs)[+parts[2]];
   const i=((arm?s.branches:s.blobs)||[]).indexOf(source);
   if(i<0){
    layer.hidden=true;layer.orphan=true;layer.follow=false;delete layer.pins;
    break;
   }
   p.key=parts[1]+i+parts[3];
  }
 }
 for(const [b,p,parent,end] of links)if(s.branches.includes(b)){
  const kind=parent?'branch'+s.branches.indexOf(parent):b[end].kind;
  const i=rowsOf(s,kind)?.indexOf(p)??-1;
  if(i<0)throw Error('この点から枝が出ています。先に子の枝を削除してください。');
  b[end]={...b[end],kind,i};
 }
 if(sections.size){
  delete s.pointSections;
  for(const kind of kinds(s))rowsOf(s,kind).forEach((p,i)=>{
   if(sections.has(p))(s.pointSections??={})[kind+'.'+i]=sections.get(p);
  });
 }
 if(locks.size){
  s.locks=[];
  for(const kind of kinds(s))rowsOf(s,kind).forEach((p,i)=>{if(locks.has(p))s.locks.push(kind+'.'+i);});
 }
 return result;
}
export function symmetry(s,selected,enabled){
 if(!enabled){s.symmetric=false;return;}
 planeOf(s);
 const pts=s.points.map(p=>p.slice()),blobs=s.blobs.map(b=>b.slice());
 if(!centered(s,pts)){
  const last=pts.length-1,fromRight=selected?.kind==='points'&&selected.i>last/2;
  const sign=Math.sign(side(s,pts[fromRight?last:0]))||(fromRight?1:-1);
  for(let i=0;i<=last/2;i++){
   const j=fromRight?last-i:i,p=pts[j],d=side(s,p);
   pts[j]=i*2===last?onPlane(s,p):slide(s,p,sign*Math.max(.05,Math.abs(d))-d);
   pts[last-j]=mirrorRow(s,pts[j]);
   if(s.pointSections){
    const local=s.pointSections['points.'+j],other='points.'+(last-j);
    if(local)s.pointSections[other]={...local};else delete s.pointSections[other];
   }
  }
 }
 const shapes=s.blobShapes&&blobs.map((_,i)=>s.blobShapes[i]||'sphere');
 for(let i=0;i<s.blobs.length;i++)if(matching(s,blobs,i)<0){
  blobs.push(mirrorRow(s,blobs[i]));if(shapes)shapes.push(shapes[i]);
 }
 if(blobs.length>20)throw Error('左右の楕円体が合計20個を超えます。数を減らしてください。');
 if(pts.some((p,i)=>s.locks?.includes('points.'+i)&&p.some((v,j)=>Math.abs(v-s.points[i][j])>1e-5)))throw Error('対称移動する点の固定を解除してください。');
 if(shapes)s.blobShapes=shapes;
 s.points=pts;s.blobs=blobs;s.symmetric=true;bindRoots(s);
}
export function changeRow(s,h,next){
 if(fixed(s,h))return;
 const list=rowsOf(s,h.kind),mate=partner(s,h);
 let row=next.map((v,k)=>Number.isFinite(v)?rounded(k<3?limit(v,-10000,10000):limit(v,.2,2000)):v);
 if(mate===h.i)row=onPlane(s,row);
 else if(mate>=0&&Math.abs(side(s,row))<.025)row=slide(s,row,(side(s,list[h.i])<0?-.025:.025)-side(s,row));
 list[h.i]=row;
 if(mate>=0&&mate!==h.i)list[mate]=mirrorRow(s,row);
 bindRoots(s);
}
export function resized(row,diameter){
 const next=row.slice();
 if(row.length===4)next[3]=limit(diameter,.2,2000);
 else{
  const r=row.slice(3),k=limit(diameter/row[3],.2/Math.min(...r),2000/Math.max(...r));
  for(let i=3;i<6;i++)next[i]*=k;
 }
 return next;
}
export function insertAt(s,index,point,kind="points"){
 return structural(s,()=>{
 if(isBranch(kind)){
  const branch=rowsOf(s,kind);
  if(index===branch.length&&anchored(s,{kind,i:index-1})||!index&&anchored(s,{kind,i:0}))throw Error('接続した端の内側に点を追加してください。');
  if(branch.length>=32)throw Error("枝の制御点は32点までです。");
  branch.splice(index,0,point.map(rounded));return {kind,i:index};
 }
 const pts=s.points,other=pts.length-index,p=point.map(rounded);
 const paired=s.symmetric&&!centered(s,pts);
 const atCenter=paired&&index===other&&Math.abs(side(s,p))<.02;
 const both=paired&&!atCenter;
 if(pts.length+(both?2:1)>32)throw Error('制御点は左右を合わせて32点までです。');
 if(s.symmetric&&!both)p.splice(0,3,...onPlane(s,p).slice(0,3));
 let i=index;
 if(both&&index===other){
  const reverse=Math.sign(side(s,p))!==Math.sign(side(s,pts[index-1]));
  pts.splice(index,0,...(reverse?[mirrorRow(s,p),p]:[p,mirrorRow(s,p)]));if(reverse)i++;
 }else{
  pts.splice(index,0,p);
  if(both){
   pts.splice(other+(other>index?1:0),0,mirrorRow(s,p));
   if(other<index)i++;
  }
 }
 return {kind:'points',i};
 });
}
export function extend(s,start=false,kind='points'){
 const pts=rowsOf(s,kind);if(isBranch(kind))start=false;
 if(!pts.length){
  s.points=[[-10,0,8,12],[10,0,8,12]];return {kind:'points',i:1};
 }
 const a=pts[start?0:pts.length-1],b=pts[start?1:pts.length-2];
 const v=a.slice(0,3).map((x,i)=>x-b[i]),len=Math.hypot(...v)||1;
 return insertAt(s,start?0:pts.length,[...v.map((x,i)=>a[i]+x*limit(len,4,20)/len),a[3]],kind);
}
export function addBlob(s,selection){
 const p=currentRow(s,selection)||s.points.at(-1)||s.blobs.at(-1)||[0,0,8,14];
 const d=Math.max(p[3],2),x=rounded(p[0]+(selection?.kind==='blobs'?d*.4:0));
 const b=[x,p[1],p[2],d,d,d];
 const pair=s.symmetric&&!onAxis(s,b);
 if(s.blobs.length+(pair?2:1)>20)throw Error('楕円体は合計20個までです。');
 const i=s.blobs.length;
 s.blobs.push(b);if(pair)s.blobs.push(mirrorRow(s,b));
 return {kind:'blobs',i};
}
export function erase(s,h){
 if(!currentRow(s,h))return h;
 if(fixed(s,h))throw Error('固定を解除してから削除してください。');
 return structural(s,()=>{
 const a=rowsOf(s,h.kind),indices=[...new Set([h.i,partner(s,h)])].filter(i=>i>=0).sort((a,b)=>b-a);
 const left=a.length-indices.length;
 if(isBranch(h.kind)&&left<2)throw Error('枝全体を消すには「枝を削除」を使ってください。');
 if((h.kind==='points'&&left<2)||(h.kind==='blobs'&&!left&&!s.points.length&&!s.equations&&!s.outlines&&!s.targets?.length))
  throw Error(h.kind==='points'?'中心線には2点以上必要です。':'最後の楕円体は残してください。');
 for(const i of indices)a.splice(i,1);
 return a.length?{kind:h.kind,i:Math.min(a.length-1,h.i)}:firstHandle(s);
 });
}
// Projection on the actual sampled curve. Retain the interpolated z and diameter.
export function hitSpan(path,screen,count,x,y){
 let best=null;
 for(let i=1;i<screen.length;i++){
  const [a,b]=screen[i-1],dx=screen[i][0]-a,dy=screen[i][1]-b;
  const t=limit(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1),0,1);
  const distance=Math.hypot(x-a-t*dx,y-b-t*dy);
  if(!best||distance<best.distance){
   const k=(i-1+t)*(count-1)/(screen.length-1);
   best={distance,index:limit(Math.floor(k)+1,1,count-1),row:path[i-1].map((v,j)=>v+(path[i][j]-v)*t)};
  }
 }
 return best;
}
// Allocate the limited number of nodes to the largest deviations first.
export function strokePoints(rows,diameter,tolerance,mirror,s={}){
 let input=[];
 for(const r of rows){
  const v=r.slice(0,3).map(rounded);
  if(!input.length||Math.hypot(...v.map((x,j)=>x-input.at(-1)[j]))>Math.max(.02,tolerance*.32))input.push(v);
 }
 if(input.length<2)throw Error('少し長い線を描いてください。');
 if(mirror){
  // One side of the stroke is the source. If drawn across the plane,
  // keep the half that reaches furthest and start it on the centre axis.
  const far=input.reduce((p,v)=>Math.abs(side(s,v))>Math.abs(side(s,p))?v:p);
  const sign=Math.sign(side(s,far));
  if(!sign||Math.abs(side(s,far))<.06)throw Error('中央の線から左右どちらかへ描いてください。');
  input=input.filter(v=>side(s,v)*sign>.025);
  if(!input.length)throw Error('中央から外側へ描いてください。');
  if(Math.abs(side(s,input[0]))>Math.abs(side(s,input.at(-1))))input.reverse();
  if(Math.abs(side(s,input[0]))<tolerance&&input.length>1)input[0]=onPlane(s,input[0]);
  else input.unshift(onPlane(s,input[0]));
 }
 const keep=[0,input.length-1];
 while(keep.length<(mirror?16:32)){
  let score=tolerance,where=-1,id=-1;
  for(let k=1;k<keep.length;k++){
   const a=input[keep[k-1]],b=input[keep[k]],d=b.map((x,j)=>x-a[j]);
   const len=d.reduce((n,v)=>n+v*v,0)||1;
   for(let j=keep[k-1]+1;j<keep[k];j++){
    const v=input[j].map((x,i)=>x-a[i]),t=limit(v.reduce((n,x,i)=>n+x*d[i],0)/len,0,1);
    const dist=Math.hypot(...v.map((x,i)=>x-d[i]*t));
    if(dist>score){score=dist;where=k;id=j;}
   }
  }
  if(where<0)break;
  keep.splice(where,0,id);
 }
 const result=keep.map(i=>[...input[i],diameter]);
 if(Math.hypot(...result[0].slice(0,3).map((x,i)=>x-result.at(-1)[i]))<.01&&result.length<3)
  throw Error('線の始点と終点を離してください。');
 return mirror?[...result.slice(1).reverse().map(p=>mirrorRow(s,p)),...result]:result;
}
