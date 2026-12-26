import {Vector3} from 'three';
import {drawingIsometricProjection,drawingProjections} from './drawing-view-preferences.js';

// Project to a small coverage mask. Scanline differences union the projected
// triangles in bounded memory, without a boolean operation or hidden line removal.
export function progressOutline(mesh,name,size=288){
 const {horizontal,normal}=name==='iso'?drawingIsometricProjection:drawingProjections[name];
 const x=new Vector3(...horizontal).normalize(),y=x.clone().cross(new Vector3(...normal)).normalize();
 const {vertices,triangles}=mesh,points=new Float32Array(vertices.length/3*2);
 let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
 for(let i=0,j=0;i<vertices.length;i+=3,j+=2){
  const a=vertices[i],b=vertices[i+1],c=vertices[i+2];
  const u=a*x.x+b*x.y+c*x.z,v=a*y.x+b*y.y+c*y.z;
  left=Math.min(left,u);top=Math.min(top,v);right=Math.max(right,u);bottom=Math.max(bottom,v);
  points[j]=u;points[j+1]=v;
 }
 const scale=(size-4)/Math.max(right-left,bottom-top);
 if(!Number.isFinite(scale)||scale<=0)return null;
 const ox=(size-scale*(right+left))/2,oy=(size-scale*(bottom+top))/2;
 for(let k=0;k<points.length;k+=2){points[k]=ox+points[k]*scale;points[k+1]=oy+points[k+1]*scale;}
 const sums=new Int32Array(size*size);
 for(let k=0;k<triangles.length;k+=3){
  let a=triangles[k]*2,b=triangles[k+1]*2,c=triangles[k+2]*2;
  if(points[b+1]<points[a+1])[a,b]=[b,a];
  if(points[c+1]<points[b+1])[b,c]=[c,b];
  if(points[b+1]<points[a+1])[a,b]=[b,a];
  const start=points[a+1],end=points[c+1];
  for(let j=Math.ceil(start);j<end;j++){
   const u=points[a]+(j-start)*(points[c]-points[a])/(end-start);
   const p=j<points[b+1]?a:b,q=p===a?b:c;
   const v=points[p]+(j-points[p+1])*(points[q]-points[p])/(points[q+1]-points[p+1]);
   sums[j*size+Math.ceil(Math.min(u,v))]++;sums[j*size+Math.ceil(Math.max(u,v))]--;
  }
 }
 const mask=new Uint8Array(sums.length);
 for(let i=0,n=0;i<sums.length;i++){n+=sums[i];mask[i]=n>0?1:0;}
 return {name,mask,size};
}

export function progressView(view,name,hidden){
 // Keep large exact projections in the worker until the final result.
 const paths=hidden?view.hidden:view.visible;
 let chars=0;
 if(paths.length>4000||paths.some(path=>(chars+=path.length)>220000))return null;
 return {name,viewBox:view.viewBox,paths,hidden};
}

// Temporary canvases never enter the SVG/PDF sheet or its selection layer.
export function showProgressView(host,part){
 if(!part||!drawingProjections[part.name]&&part.name!=='iso')return;
 const {name,mask,size,paths,viewBox,hidden}=part;
 let grid=host.querySelector('[data-progress-sheet]');
 if(!grid){
  grid=document.createElement('div');grid.setAttribute('data-progress-sheet','');
  grid.setAttribute('aria-label','計算中の仮表示');host.replaceChildren(grid);
 }
 let tile=grid.querySelector('[data-progress-view="'+name+'"]');
 if(!tile){
  tile=document.createElement('figure');tile.dataset.progressView=name;
  const canvas=document.createElement('canvas');canvas.width=canvas.height=480;
  tile.append(canvas,document.createElement('figcaption'));grid.append(tile);
 }
 const canvas=tile.firstChild,ctx=canvas.getContext('2d');
 const title=name==='iso'?'斜め図':drawingProjections[name].title+'図';
 if(!ctx)return;
 ctx.save();
 try{
  if(mask){
   const temp=document.createElement('canvas');temp.width=temp.height=size;
   const target=temp.getContext('2d'),image=target.createImageData(size,size);
   for(let i=0;i<mask.length;i++)if(mask[i]){
    const inside=mask[i-1]&&mask[i+1]&&mask[i-size]&&mask[i+size];
    image.data.set(inside?[199,228,235,255]:[28,93,113,255],i*4);
   }
   target.putImageData(image,0,0);ctx.drawImage(temp,12,12,456,456);
   tile.lastChild.textContent=title+' ・ 外形（仮表示）';
  }else if(paths&&(!hidden||tile.dataset.visible)){
   const [x,y,w,h]=viewBox,scale=450/Math.max(w,h);
   if(!hidden){ctx.clearRect(0,0,480,480);tile.dataset.visible='true';}
   ctx.translate(240,240);ctx.scale(scale,scale);ctx.translate(-x-w/2,-y-h/2);
   ctx.lineWidth=(hidden?1.2:2.1)/scale;ctx.strokeStyle=hidden?'#608291':'#183c50';
   if(hidden)ctx.setLineDash([5/scale,4/scale]);
   for(const d of paths)ctx.stroke(new Path2D(d));
   tile.lastChild.textContent=title+(hidden?' ・ 隠れ線まで計算済み':' ・ 輪郭を計算済み');
  }
 }finally{ctx.restore();}
}
