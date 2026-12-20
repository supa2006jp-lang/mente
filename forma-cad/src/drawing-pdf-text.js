function createLabel(value,size,font,fill){
 const density=300/25.4,canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 try{
  ctx.font=font;
  const width=ctx.measureText(value).width+1,height=size*1.8;
  canvas.width=Math.ceil(width*density);canvas.height=Math.ceil(height*density);
  ctx.scale(density,density);ctx.font=font;
  ctx.fillStyle=fill;
  ctx.fillText(value,.2,size*1.2);
  return {width,height,href:canvas.toDataURL('image/png')};
 }finally{
  canvas.width=canvas.height=0;
 }
}
function rasterizeText(text,labels){
 const value=text.textContent;
 if(!value.trim())return;
 const size=Number(text.getAttribute('font-size'))||3.5,bold=text.getAttribute('font-weight')==='bold';
 const font=(bold?'bold ':'')+size+'px '+(text.closest('[font-family]')?.getAttribute('font-family')||'sans-serif');
 const fill=text.closest('[fill]')?.getAttribute('fill')||'#111';
 // Reuse common title-block labels within this export only. Do not hold
 // large annotations or a growing set of unique labels across many pages.
 const key=labels&&JSON.stringify([value,font,fill]);
 let label=labels?.get(key);
 if(!label){
  label=createLabel(value,size,font,fill);
  if(labels&&labels.size<64&&label.href.length<=16384)labels.set(key,label);
 }
 const {width,height,href}=label;
 let x=Number(text.getAttribute('x')),y=Number(text.getAttribute('y'))-size*1.2;
 const anchor=text.getAttribute('text-anchor');
 if(anchor==='middle')x-=width/2;
 else if(anchor==='end')x-=width;
 const image=document.createElementNS('http://www.w3.org/2000/svg','image');
 for(const [k,v] of Object.entries({x,y,width,height,'aria-label':value,href}))image.setAttribute(k,v);
 text.replaceWith(image);
}
export function prepareDrawingComment(svg){
 for(const text of svg.querySelectorAll('[data-comment] text'))rasterizeText(text);
}
// Preserve linework and regular numeric dimensions as vectors.
export function prepareJapanesePDF(svg,labels){
 for(const text of svg.querySelectorAll('text'))if(text.closest('[data-comment]')||/[^\x00-\xff]/.test(text.textContent))rasterizeText(text,labels);
}
