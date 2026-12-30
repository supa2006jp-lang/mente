import {cluster,nearest,outline} from './organic-coat-scan.js';

export const photoViews={front:'正面',side:'右側面',back:'背面'};
const median=a=>a.sort((x,y)=>x-y)[a.length>>1];
function groups(map,w,skip=0){
 const rows=[],seen=new Uint8Array(map.length);
 for(let i=0;i<map.length;i++){
  const k=map[i];
  if(k<=skip||seen[i])continue;
  const ids=[i];seen[i]=1;
  for(const j of ids){
   for(const v of [j-w,j+w,j-1,j+1])if(map[v]===k&&!seen[v]&&Math.abs(v%w-j%w)<=1){
    ids.push(v);seen[v]=1;
   }
  }
  rows.push({ids,k});
 }
 return rows.sort((p,q)=>q.ids.length-p.ids.length);
}
function smooth(map,w,h,keep){
 const out=map.slice();
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
  const i=x+y*w;
  if(keep&&!keep[i])continue;
  const count=[0,0,0,0,0];
  for(const u of [-1,0,1])for(const v of [-w,0,w])count[map[i+u+v]]++;
  const max=Math.max(...count);
  if(count[map[i]]<max)out[i]=count.indexOf(max);
 }
 return out;
}
function range(a,w){
 let x=w,y=Infinity,X=0,Y=0;
 for(const i of a){const u=i%w,v=(i/w)|0;x=Math.min(x,u);X=Math.max(X,u);y=Math.min(y,v);Y=Math.max(Y,v);}
 return {x,y,w:X+1-x,h:Y+1-y};
}
// A bounded, local segmentation. Infer the background from all four borders;
// flood from the exterior so a white belly on a white background survives.
export function scanPhoto(image,threshold=55,flip=false,edit=null){
 const {width:w,height:h,data:a}=image;
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<16||h<16||w>320||h>320||a.length!==4*w*h||
    !Number.isFinite(threshold)||threshold<8||threshold>180)throw Error('写真と輪郭の感度を確認してください。');
 const edges=[],queue=[],fg=new Uint8Array(w*h).fill(1);
 for(let j=0;j<w*h;j++)if(j<w||j>=w*(h-1)||j%w===0||j%w===w-1)edges.push(j);
 const bg=[0,1,2,3].map(k=>median(edges.map(j=>a[j*4+k])));
 const rgb=j=>[a[4*j],a[4*j+1],a[4*j+2]];
 function visit(j){
  if(!fg[j])return;
  const alpha=a[j*4+3];
  if(alpha<92||bg[3]>128&&Math.hypot(a[4*j]-bg[0],a[4*j+1]-bg[1],a[4*j+2]-bg[2])<threshold){
   queue.push(j);fg[j]=0;
  }
 }
 edges.forEach(visit);
 for(const i of queue)for(const j of [i-w,i+w,i-1,i+1])if(Math.abs(i%w-j%w)<=1)visit(j);
 const filtered=smooth(fg,w,h);
 if(edit?.matte){
  if(edit.matte.length!==w*h)throw Error('背景マスクの大きさを確認してください。');
  for(let i=0;i<w*h;i++)if(edit.matte[i])filtered[i]=edit.matte[i]>0&&a[i*4+3]>12?1:0;
 }
 const main=groups(filtered,w)[0]?.ids;
 if(!main||main.length<w*h*.015||main.length>w*h*.937)throw Error('背景と輪郭を分けられません。単色の背景で全身が写った写真か、透過PNGを選んでください。');
 const box=range(main,w);
 if(Math.min(box.w,box.h)<10)throw Error('全身がもっと大きく写った写真を選んでください。');
 const n=84,mask=new Uint8Array(n*n),pixels=new Array(n*n);
 const chosen=new Uint8Array(w*h);
 for(const j of main)chosen[j]=1;
 for(let i=0;i<n*n;i++){
  const x=i%n,y=(i/n)|0;
  if(!x||!y||x===n-1||y===n-1)continue;
  const dx=flip?n-1-x:x;
  const p=box.x+Math.floor((dx-.5)/(n-2)*box.w)+w*(box.y+Math.floor((y-.5)/(n-2)*box.h));
  if(chosen[p]){mask[i]=1;pixels[i]=rgb(p);}
 }
 const cleaned=groups(mask,n)[0]?.ids;
 if(!cleaned||cleaned.length<90)throw Error('輪郭のつながりを確認できません。別の写真をお試しください。');
 mask.fill(0);
 for(const j of cleaned)mask[j]=1;
 const loop=outline(cleaned,n,128,.17);
 if(loop.length<5)throw Error('輪郭を読み取れませんでした。');
 const rows=[];
 for(let y=0;y<n;y++){
  let l=n,r=-1;for(let x=0;x<n;x++)if(mask[y*n+x]){l=Math.min(l,x);r=x;}
  rows.push(r<l?null:[(l-1)/(n-2)-.5,r/(n-2)-.5]);
 }
 return {n,mask,box,loop,rows,pixels,ratio:box.w/box.h,flip,chosen,
  anchors:edit?.anchors||{},parts:edit?.parts||[],
  clipped:box.x===0||box.y===0||box.x+box.w===w||box.y+box.h===h};
}
const hex=a=>'#'+a.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
const light=a=>a[0]*.27+a[1]*.65+a[2]*.08;
// A single palette is fitted across all cameras. Ignore rim pixels, where
// resampling blends the subject with its background.
export function photoPigments(views,max=4){
 if(!Number.isInteger(max)||max<1||max>4)throw Error('色数は1〜4色です。');
 const rows=[],sets=[];
 for(const [id,v] of Object.entries(views)){
  const {n,mask,pixels}=v;
  const ids=[];
  for(let i=0;i<mask.length;i++)if(mask[i]&&mask[i-1]&&mask[i+1]&&mask[i-n]&&mask[i+n]){
   rows.push(pixels[i]);ids.push(i);
  }
  sets.push({v,ids,id});
 }
 if(rows.length<70)throw Error('写真の中央にある色を読み取れません。');
 const tones=cluster(rows,max,53);
 const [base,...other]=tones;
 const colors=[hex(base),null,null,null],code=[0];
 other.sort((a,b)=>light(a)-light(b));
 for(const [i,c] of other.entries()){
  const k=i===0&&light(c)<148?1:i===other.length-1&&light(c)>160?2:3;
  const slot=!colors[k]?k:colors.indexOf(null);
  colors[slot]=hex(c);code[tones.indexOf(c)]=slot;
 }
 const patches=[];
 for(const {v,ids,id} of sets){
  const {n,mask,pixels}=v;
  let a=new Uint8Array(mask.length);
  for(const i of ids)a[i]=code[nearest(pixels[i],tones)];
  for(let pass=0;pass<2;pass++)a=smooth(a,n,n,mask);
  const found=[];
  for(const g of groups(a,n)){
   if(g.ids.length<Math.max(24,ids.length*.009)||found.length===6)break;
   const loop=outline(g.ids,n,18,4);
   if(loop.length>2)found.push({ink:g.k,loop,view:id,area:g.ids.length/ids.length});
  }
  patches.push(...found.map((item,i)=>({...item,rank:i})));
 }
 return {colors,patches:patches.sort((a,b)=>a.rank-b.rank||b.area-a.area),toneCount:tones.length};
}
