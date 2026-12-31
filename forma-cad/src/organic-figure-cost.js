import {figurePlates} from './organic-figure-layout.js';
import {bambuLayerHeights} from './bambu-preview.js';
import {readPrintProfile} from './project-session.js';

export const printFaces={base:'底を下',back:'背中を下',front:'正面を下',left:'左側を下',right:'右側を下',top:'頭を下'};
const rotations={base:[1,2,3],back:[1,3,-2],front:[1,-3,2],left:[-3,2,1],right:[3,2,-1],top:[1,-2,-3]};
// Proper rotations only. Preserve winding, face ownership and the original
// assembly. XY packing subsequently uses the same code as the real export.
export function orientFigure(units,side='base'){
 if(!Object.hasOwn(rotations,side))throw Error('印刷の向きを選び直してください。');
 if(side==='base')return units;
 const axes=rotations[side];
 return units.map(u=>{
  const v=u.vertices,vertices=new Array(v.length);
  for(let i=0;i<v.length;i+=3)for(let k=0;k<3;k++)vertices[i+k]=Math.sign(axes[k])*v[i+Math.abs(axes[k])-1];
  return {...u,vertices};
 });
}
export const activeCount=bits=>(bits&1)+(bits>>1&1)+(bits>>2&1)+(bits>>3&1);
const infinity=1e9;
// Minimum switches for the painted colours, visiting each colour once
// per layer in the most favourable order. Carry the final extruder to
// the next layer. Never assume a single-colour stack always costs zero.
export function switchEstimate(masks){
 let cost=[0,0,0,0];
 for(const mask of masks){
  if(!mask)continue;
  const next=[infinity,infinity,infinity,infinity],n=activeCount(mask),prior=Math.min(...cost);
  for(let j=0;j<4;j++)if(mask&1<<j){
   next[j]=prior+n;
   for(let k=0;k<4;k++)if(mask&1<<k&&(n===1||j!==k))next[j]=Math.min(next[j],cost[k]+n-1);
  }
  cost=next;
 }
 return Math.min(...cost);
}
export function layerBands(masks){
 const groups=[];
 let peak=0,multi=0;
 for(let i=0;i<masks.length;i++){
  const n=activeCount(masks[i]);peak=Math.max(peak,n);
  if(n<2)continue;
  multi++;
  const row=groups.at(-1);
  if(row&&row.end===i&&row.n===n)row.end=i+1;
  else groups.push({start:i+1,end:i+1,n});
 }
 const hot=groups.sort((a,b)=>b.n-a.n||(b.end-b.start)-(a.end-a.start)||a.start-b.start).slice(0,4);
 return {peak,multi,hot};
}
export function layerNumber(z,{first,pitch}){
 return z<=first+1e-7?0:Math.ceil((z-first-1e-7)/pitch);
}
export function paintedSheet(sheet,palette,heights){
 let height=0;
 for(const u of sheet)for(let i=2;i<u.vertices.length;i+=3)height=Math.max(height,u.vertices[i]);
 const count=layerNumber(height,heights)+1,delta=palette.map(()=>new Int32Array(count+1)),area=palette.map(()=>0);
 const masks=new Uint8Array(count);
 let overhang=0,bedArea=0;
 for(const {vertices:v,triangles:t,colors} of sheet){
  if(colors?.length*3!==t.length)throw Error('印刷面の色を読み取れません。');
  for(let i=0;i<t.length;i+=3){
   const a=3*t[i],b=3*t[i+1],c=3*t[i+2];
   const low=Math.min(v[a+2],v[b+2],v[c+2]),high=Math.max(v[a+2],v[b+2],v[c+2]);
   const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2],p=v[c]-v[a],q=v[c+1]-v[a+1],r=v[c+2]-v[a+2];
   const normal=x*q-y*p,twice=Math.hypot(y*r-z*q,z*p-x*r,normal);
   if(!twice)continue;
   const slot=palette.indexOf(colors[i/3]);
   if(slot<0)throw Error('カラーパレットにない色があります。');
   area[slot]+=twice/2;
   if(normal<0&&high<=heights.first+.0001)bedArea-=normal/2;
   else if(normal<-.70710678*twice)overhang-=normal/2;
   // A vertical triangle starting exactly on a layer boundary belongs
   // to the next slab. Give horizontal skin at that boundary to its
   // material side only. Count tiny patches conservatively.
   const upper=layerNumber(high,heights);
   let lower=layerNumber(low,heights);
   if(Math.abs(low-heights.first-lower*heights.pitch)<1e-6&&(high-low>1e-6||normal<0))lower++;
   const start=Math.min(count-1,lower),end=Math.max(start,upper);
   delta[slot][start]++;delta[slot][end+1]--;
  }
 }
 delta.forEach((strip,k)=>{
  let n=0;
  for(let i=0;i<count;i++){n+=strip[i];if(n>0)masks[i]|=1<<k;}
 });
 return {masks,area,height,overhang,bedArea,count,changes:switchEstimate(masks),...layerBands(masks)};
}
function mergePlan(sheets,palette,total){
 const proposals=[];
 const area=palette.map((_,k)=>sheets.reduce((n,s)=>n+s.area[k],0));
 for(let a=0;a<palette.length;a++)for(let b=a+1;b<palette.length;b++){
  const [from,to]=area[a]<area[b]?[a,b]:[b,a];
  const changes=sheets.reduce((n,s)=>n+switchEstimate(s.masks.map(m=>m&1<<from?(m&~(1<<from))|1<<to:m)),0);
  if(changes>=total)continue;
  const d=[1,3,5].reduce((v,k)=>v+(parseInt(palette[a].slice(k,k+2),16)-parseInt(palette[b].slice(k,k+2),16))**2,0);
  proposals.push({from:palette[from],to:palette[to],changes,saved:total-changes,contrast:Math.sqrt(d),area:area[from]});
 }
 return proposals.sort((a,b)=>b.saved-a.saved||a.contrast-b.contrast);
}
export function reviewPrint(units,{profile,filamentOrder,colors}={},tell=()=>{}){
 const used=new Set(units.flatMap(u=>[...new Set(u.colors)]));
 const palette=[...new Set([...(filamentOrder||colors||[]),...used])].filter(c=>used.has(c));
 if(!palette.length||palette.length>4||palette.some(c=>!/^#[a-f0-9]{6}$/i.test(c)))throw Error('印刷色を1〜4色で指定してください。');
 const heights=bambuLayerHeights(readPrintProfile(profile)),choices=[],skipped=[];
 for(const [side,label] of Object.entries(printFaces)){
  tell('色替えを比較中　'+label);
  let sheets;
  try{sheets=figurePlates(orientFigure(units,side),palette.length>1);}
  catch(e){skipped.push({side,reason:e.message});continue;}
  const plates=sheets.map(sheet=>paintedSheet(sheet,palette,heights));
  const sum=key=>plates.reduce((n,q)=>n+q[key],0),changes=sum('changes');
  choices.push({side,plates,changes,multi:sum('multi'),overhang:sum('overhang'),bedArea:sum('bedArea'),merges:mergePlan(plates,palette,changes)});
 }
 if(!choices.length)throw Error(skipped[0]?.reason||'A1 miniに収まる向きがありません。');
 choices.sort((a,b)=>a.plates.length-b.plates.length||a.changes-b.changes||a.overhang-b.overhang||b.bedArea-a.bedArea);
 return {heights,palette,choices,skipped};
}
