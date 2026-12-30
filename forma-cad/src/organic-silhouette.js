// Orthographic silhouettes in tracing-pad coordinates. A scan line can
// have many intervals (ears, fingers, through holes).
export function rasterLoop(mask,w,h,points){
 if(!points?.length)return;
 const ys=points.map(p=>p[1]);
 for(let j=Math.max(0,Math.ceil(Math.min(...ys)-.5));j<Math.min(h,Math.max(...ys)-.5);j++){
  const y=j+.5,xs=[];
  for(let i=0;i<points.length;i++){
   const a=points.at(i-1),b=points[i];
   if((a[1]>y)!==(b[1]>y))xs.push(a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]));
  }
  xs.sort((a,b)=>a-b);
  for(let i=1;i<xs.length;i+=2){
   const a=Math.max(0,Math.ceil(xs[i-1]-.5)),b=Math.min(w,Math.ceil(xs[i]-.5));
   if(a<b)mask.fill(1,j*w+a,j*w+b);
  }
 }
}
export function projectSilhouette(mesh,cal,scale=2){
 const {i,x0,z0,sx,sz}=cal,{vertices:v,triangles:t}=mesh;
 const w=200*scale,h=232*scale,mask=new Uint8Array(w*h),points=[];
 for(let j=0;j<v.length;j+=3)points.push([(v[j+i]-x0)*scale/sx,(232-(v[j+2]-z0)/sz)*scale]);
 for(let j=0;j<t.length;j+=3)rasterLoop(mask,w,h,[points[t[j]],points[t[j+1]],points[t[j+2]]]);
 return mask;
}
// Estimate a plain background, then remove only similar pixels connected
// to the image border. Inside holes that need precision can be hand-traced.
export function subjectMask(p,w,h,threshold=42){
 const border=[];
 for(let x=0;x<w;x++)border.push(x,x+w*(h-1));
 for(let y=1;y<h-1;y++)border.push(y*w,y*w+w-1);
 const bg=[0,1,2].map(k=>border.map(i=>p[i*4+k]).sort((a,b)=>a-b)[border.length>>1]);
 const m=new Uint8Array(w*h).fill(1),todo=[];
 function visit(j){
  if(!m[j])return;
  const i=j*4;
  if(Math.hypot(p[i]-bg[0],p[i+1]-bg[1],p[i+2]-bg[2])>threshold*1.732)return;
  m[j]=0;todo.push(j);
 }
 border.forEach(visit);
 while(todo.length){
  const j=todo.pop();
  if(j%w)visit(j-1);if(j%w!==w-1)visit(j+1);
  if(j>=w)visit(j-w);if(j<m.length-w)visit(j+w);
 }
 return m;
}
export function silhouetteDelta(shape,target){
 const data=new Uint8ClampedArray(shape.length*4);
 let excess=0,missing=0,common=0;
 for(let i=0;i<shape.length;i++){
  if(shape[i]===target[i]){common+=shape[i];continue;}
  if(shape[i]){excess++;data.set([224,48,30,178],i*4);}
  else{missing++;data.set([9,114,245,185],i*4);}
 }
 return {excess,missing,common,data};
}
const source=async(photo,threshold,w,h)=>{
 const img=new Image();img.src=photo.src;await img.decode();
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const ctx=c.getContext('2d',{willReadFrequently:true}),f=Math.min(w/img.naturalWidth,h/img.naturalHeight);
 const ww=Math.round(f*img.naturalWidth),hh=Math.round(f*img.naturalHeight);
 ctx.drawImage(img,0,0,ww,hh);
 const p=ctx.getImageData(0,0,ww,hh),m=subjectMask(p.data,ww,hh,threshold);
 const out=new Uint8Array(w*h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const a=Math.floor(ww/2+(x+.5-w/2-photo.x*2)*100/photo.zoom);
  const b=Math.floor(hh/2+(y+.5-h/2-photo.y*2)*100/photo.zoom);
  if(a>=0&&a<ww&&b>=0&&b<hh)out[y*w+x]=m[b*ww+a];
 }
 return out;
};
export async function showDifference(layer,element,mesh,cal,photo,trace,threshold,valid,ready){
 const w=400,h=464;
 try{
  let mask;
  if(trace?.length>=3){
   mask=new Uint8Array(w*h);rasterLoop(mask,w,h,trace.map(([x,y])=>[2*x,2*(232-y)]));
  }else if(photo)mask=await source(photo,threshold,w,h);
  if(!valid())return;
  if(!mask?.some(Boolean))throw Error('輪郭を区別できません。下絵の輪郭を手でなぞってください。');
  const shape=projectSilhouette(mesh,cal);
  const {excess,missing,common,data}=silhouetteDelta(shape,mask);
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  canvas.getContext('2d').putImageData(new ImageData(data,w,h),0,0);
  const overlay=document.createElementNS(layer.namespaceURI,'image');
  overlay.setAttribute('width','200');overlay.setAttribute('height','232');overlay.setAttribute('href',canvas.toDataURL());
  overlay.dataset.shapeDiff='true';layer.append(overlay);ready?.({shape,target:mask,mesh,cal,w,h});
  if(element){
   const ratio=n=>(100*n/(missing+common)).toFixed(1)+'%';
   element.textContent=(trace?'なぞった輪郭':'写真の背景から推定')+'　赤・出すぎ '+ratio(excess)+'　青・不足 '+ratio(missing)+'（枠内の輪郭面積比）';
  }
 }catch(e){if(valid()&&element)element.textContent=e.message||'輪郭を読み取れませんでした。';}
}
