// Bundle both dependencies together so the SVG plugin extends this jsPDF instance.
import {jsPDF} from 'jspdf';
import 'svg2pdf.js';

// jsPDF image plugins return binary strings. Compress the original bytes
// without changing samples, the alpha mask, or any page drawing commands.
async function deflate(input){
 const bytes=new Uint8Array(input.length);
 for(let i=0;i<input.length;i++)bytes[i]=input.charCodeAt(i);
 const compressed=new Response(bytes).body.pipeThrough(new CompressionStream('deflate'));
 const data=new Uint8Array(await new Response(compressed).arrayBuffer());
 let result='';
 for(let i=0;i<data.length;i+=8192)result+=String.fromCharCode(...data.subarray(i,i+8192));
 return result;
}

async function compressImage(image){
 const {data,sMask}=image;
 if(image.filter||image.decodeParameters||typeof data!=='string'||
    (sMask!==undefined&&typeof sMask!=='string'))return;
 // The soft mask uses the same filter. Commit both streams together or
 // leave the original, uncompressed image intact.
 const color=await deflate(data);
 const mask=sMask===undefined?undefined:await deflate(sMask);
 if(color.length+(mask?.length??0)>=data.length+(sMask?.length??0))return;
 image.data=color;
 if(sMask!==undefined)image.sMask=mask;
 image.filter='FlateDecode';
 image.predictor=1;
}

export function createDrawingPDF(width,height,orientation){
 const pdf=new jsPDF({orientation,unit:'mm',format:[width,height]});
 const images=[],readPNG=pdf.processPNG;
 let compress=typeof CompressionStream==='function'&&typeof Response==='function';
 // svg2pdf resolves images via the instance's PNG plugin. Keep references
 // only for new images, then finish one page before preparing the next.
 if(compress&&readPNG)pdf.processPNG=function(...args){
  const image=readPNG.apply(this,args);
  if(compress&&image)images.push(image);
  return image;
 };
 return {pdf,async finishPage(){
  try{
   for(const image of images)await compressImage(image);
  }catch{
   // Native compression is optional. Plain PDF image streams remain valid.
   compress=false;
  }finally{images.length=0;}
 }};
}
