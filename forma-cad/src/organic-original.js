import {deflateSync,inflateSync} from 'three/addons/libs/fflate.module.js';
import {Vector3,BufferGeometry,BufferAttribute} from 'three';
import {MeshBVH} from 'three-mesh-bvh';

export const validInk=c=>typeof c==='string'&&/^#[\da-f]{6}$/i.test(c);
const broken=()=>{throw Error('元の高精細データを復元できません。読み込み直すか、CADソリッドで仕上げてください。');};
function base64(bytes){
 let binary='';
 for(let i=0;i<bytes.length;i+=16384)binary+=String.fromCharCode(...bytes.subarray(i,i+16384));
 return btoa(binary);
}
// Keep one immutable, lossless copy in the native feature. Editing, history
// and previews share the string. Only finalisation has to expand the archive.
export function packOriginal(vertices,triangles,colors){
 const v=vertices.length,t=triangles.length;
 const data=new Uint8Array(v*8+t*4+(colors?t/3*4:0));
 new Float64Array(data.buffer,0,v).set(vertices);
 new Uint32Array(data.buffer,8*v,t).set(triangles);
 if(colors){
  const inks=new Uint32Array(data.buffer,8*v+4*t,t/3);
  for(let i=0;i<inks.length;i++)inks[i]=parseInt(colors[i].slice(1),16);
 }
 return {v,t,colored:!!colors,bytes:base64(deflateSync(data,{level:2})),scale:1};
}
export function unpackOriginal(master,paint=true){
 const {v,t,colored,bytes,scale=1}=master;
 if(!Number.isInteger(v)||v%3||v<12||v>2700000||!Number.isInteger(t)||t%3||t<12||t>900000||
  typeof bytes!=='string'||bytes.length>39000000||!Number.isFinite(scale)||scale<=0)broken();
 const length=v*8+t*4+(colored?t/3*4:0);
 let data;
 try{
  const s=atob(bytes),compressed=new Uint8Array(s.length);
  for(let i=0;i<s.length;i++)compressed[i]=s.charCodeAt(i);
  data=inflateSync(compressed,{out:new Uint8Array(length+1)});
 }catch{broken();}
 if(data.length!==length)broken();
 const vertices=new Float64Array(data.buffer,0,v),triangles=new Uint32Array(data.buffer,8*v,t);
 if(scale!==1)for(let i=0;i<v;i++)vertices[i]*=scale;
 if(vertices.some(n=>!Number.isFinite(n)||Math.abs(n)>50000)||triangles.some(i=>i>=v/3))broken();
 let colors;
 if(colored&&paint){
  const names=new Map();
  colors=Array.from(new Uint32Array(data.buffer,8*v+4*t,t/3),n=>{
   if(n>0xffffff)broken();
   if(!names.has(n))names.set(n,'#'+n.toString(16).padStart(6,'0'));
   return names.get(n);
  });
 }
 return {vertices,triangles,colors};
}
// Indirect indexing keeps paint IDs in the original triangle order.
export function lookupTree(source){
 const geo=new BufferGeometry();
 geo.setAttribute('position',new BufferAttribute(Float64Array.from(source.vertices),3));
 geo.setIndex(new BufferAttribute(Uint32Array.from(source.triangles),1));
 const tree=new MeshBVH(geo,{indirect:true}),hit={};
 return {nearest(p){return tree.closestPointToPoint(p,hit);},dispose:()=>geo.dispose()};
}
export function transferPigments(source,out,override){
 if(!source.colors?.length&&!override)return;
 const lookup=source.colors?.length?lookupTree(source):null;
 const t=out.triangles,v=out.vertices,p=new Vector3(),a=new Vector3();
 const colors=[];
 try{
  for(let i=0;i<t.length;i+=3){
   p.fromArray(v,t[i]*3).add(a.fromArray(v,t[i+1]*3)).add(a.fromArray(v,t[i+2]*3)).multiplyScalar(1/3);
   const hit=lookup?.nearest(p);
   colors.push(override?.(p,hit,i/3)||source.colors?.[hit?.faceIndex]||'#398987');
  }
 }finally{lookup?.dispose();}
 return colors;
}
export function originalAvailable(s){
 return !!s.meshSource?.master&&!s.pillow&&!s.equations&&!s.tailStand&&!s.fur&&!s.targets?.length&&!s.points?.length&&!s.blobs?.length&&!s.branches?.length&&!s.outlines&&!s.cuts?.length&&!s.motifs?.length&&s.floorZ==null&&
  !s.kit&&!s.joint&&!s.articulations?.length&&!s.pedestal&&!s.fittings&&!s.regions?.length&&!s.gaps?.length&&!s.grasp&&!s.proofSingle&&!s.outfit&&!s.monochrome&&!s.printPack&&!s.relief;
}
