import {readReferenceImages} from './design-data.mjs';
export async function fileImage(file){
 if(!/^image\/(png|jpeg|webp)$/.test(file.type)||file.size>20_000_000)throw Error('PNG・JPEG・WebPの20MB以下の画像を選んでください。');
 const url=URL.createObjectURL(file);
 try{
  const img=new Image();img.src=url;await img.decode();
  if(img.width*img.height>40_000_000)throw Error('画像が大きすぎます。解像度を下げてください。');
  const ratio=Math.min(1,1600/Math.max(img.width,img.height)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.width*ratio));canvas.height=Math.max(1,Math.round(img.height*ratio));
  const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
  const image={id:crypto.randomUUID(),name:file.name.slice(0,120)||'貼り付け画像.jpg',description:'',dataUrl:canvas.toDataURL('image/jpeg',.85)};readReferenceImages([image]);return image;
 }finally{URL.revokeObjectURL(url);}
}
