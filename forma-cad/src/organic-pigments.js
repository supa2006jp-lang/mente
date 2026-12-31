import {BufferGeometry,Float32BufferAttribute} from 'three';
import {facePaintReference} from './body-face-paint.js';
import {transferPigments,validInk} from './organic-original.js';
import {pairedField} from './organic-clay-forms.js';

export function sourceColors(source,mesh){
 if(!source?.colors?.length||source.keepColors===false)return;
 return mesh.triangles.length===source.triangles.length?source.colors.slice():transferPigments(source,mesh);
}
export function formColors(previous,colors,output,s,run,inks){
 if(inks)return transferPigments({...previous,colors},output,(_p,_hit,i)=>inks[i]);
 const layers=run.filter(f=>validInk(f.ink)&&!f.subtract).reverse().map(f=>[pairedField(s,f),f.ink]);
 if(!colors&&!layers.length)return;
 return transferPigments({...previous,colors},output,layers.length?p=>{
  for(const [field,color] of layers)
   if(field.distance(p.x,p.y,p.z)<=(output.pitch||0)*.55+field.blend*.5)return color;
 }:null);
}

// Native CAD and editable print meshes use the same persistent face paints.
// Reorder only free-standing triangle meshes, never indexed OCCT face groups.
export function paintResult(output,colors,sort=false){
 if(!colors?.length)return {};
 const {vertices,triangles}=output;
 if(colors.length!==triangles.length/3)throw Error('色を割り当てる面の数が一致しません。');
 const freq=new Map(),ranges=new Map();
 let base=colors[0];
 for(const shade of colors){
  if(!validInk(shade))throw Error('色の形式を確認してください。');
  freq.set(shade,(freq.get(shade)||0)+1);
  if(freq.get(shade)>freq.get(base))base=shade;
 }
 if(freq.size>512)throw Error('色数が512色を超えました。色を減らしてから読み込んでください。');
 output.materialColor={color:base,painted:true};
 if(freq.size===1)return {};
 if(sort){
  const order=new Array(triangles.length),offsets=new Map();
  let n=0;
  for(const [shade,count] of freq){
   ranges.set(shade,[{start:n,count:count*3}]);offsets.set(shade,n);n+=count*3;
  }
  for(let i=0;i<colors.length;i++){
   const c=colors[i],j=offsets.get(c);
   order[j]=triangles[3*i];order[j+1]=triangles[3*i+1];order[j+2]=triangles[3*i+2];offsets.set(c,j+3);
  }
  output.triangles=order;
 }else{
  for(let i=0;i<colors.length;i++){
   const color=colors[i];
   if(color===base)continue;
   if(!ranges.has(color))ranges.set(color,[]);
   const list=ranges.get(color);
   if(colors[i-1]===color)list.at(-1).count+=3;
   else list.push({start:3*i,count:3});
  }
 }
 const g=new BufferGeometry().setAttribute('position',new Float32BufferAttribute(vertices,3)).setIndex(Array.from(output.triangles));
 try{
  const entries=[];
  for(const [color,spans] of ranges)if(color!==base){
   const ref=facePaintReference(g,spans);
   if(!ref)throw Error('色の位置を特定できません。');
   entries.push({...ref,color});
  }
  return {bodyFaceColors:{[output.id]:entries}};
 }finally{g.dispose();}
}
