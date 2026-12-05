import {BufferGeometry,Float32BufferAttribute} from 'three';
import {cadPosition,retainCadCoordinates} from './cad-coordinates.js';
import {splitPaintFace} from './four-color-brush.js';
import {qrTriangleColors,setQrTriangleColors} from './qr-code-display.js';

function fingerprint(g){
 const p=g.attributes.position,t=g.index,n=t?.count??p.count,bits=new Uint32Array(p.array.buffer,p.array.byteOffset,p.array.length);
 let hash=2166136261;
 for(let i=0;i<n;i++){const ix=3*(t?t.getX(i):i);for(let k=0;k<3;k++)hash=Math.imul(hash^bits[ix+k],16777619);}
 return n+':'+(hash>>>0).toString(16);
}

export function newBrushLevel(geometry,steps){return {source:fingerprint(geometry),steps};}

// Keep children of a CAD face contiguous so native picking and machining
// references still address the same face after the display tessellation changes.
export function nativeBrushLevel(source,level){
 if(!Array.isArray(level?.steps)||level.source!==fingerprint(source))return null;
 const positions=cadPosition(source),normals=source.attributes.normal;
 const part={vertices:Array.from(positions.array),triangles:source.index?Array.from(source.index.array):Array.from({length:positions.count},(_,i)=>i),
  ...(normals?{normals:Array.from(normals.array)}:{})};
 const roots=Array.from({length:part.triangles.length/3},(_,i)=>i),baseCount=roots.length,midpoints=new Map();
 for(const value of level.steps){
  const face=Math.floor(value/8),mask=value%8;
  if(!Number.isSafeInteger(value)||value<0||!mask||face>=roots.length)return null;
  for(const child of splitPaintFace(part,face,mask,midpoints))roots[child]=roots[face];
 }
 const order=roots.map((_,i)=>i).sort((a,b)=>roots[a]-roots[b]||a-b),offsets=new Uint32Array(baseCount+1),indices=[];
 for(const f of order){offsets[roots[f]+1]++;indices.push(part.triangles[3*f],part.triangles[3*f+1],part.triangles[3*f+2]);}
 for(let i=1;i<offsets.length;i++)offsets[i]+=offsets[i-1];
 const g=new BufferGeometry().setAttribute('position',new Float32BufferAttribute(part.vertices,3)).setIndex(indices);
 retainCadCoordinates(g,part.vertices);
 if(part.normals)g.setAttribute('normal',new Float32BufferAttribute(part.normals,3));else g.computeVertexNormals();
 function remap(group){const start=offsets[group.start/3]*3,end=offsets[(group.start+group.count)/3]*3;return {...group,start,count:end-start};}
 g.userData={...source.userData};if(Array.isArray(g.userData.faceGroups))g.userData.faceGroups=g.userData.faceGroups.map(remap);
 for(const group of source.groups){const r=remap(group);g.addGroup(r.start,r.count,r.materialIndex);}
 const qr=qrTriangleColors(source);if(qr)setQrTriangleColors(g,Uint8Array.from(order,f=>qr[roots[f]]));
 return {geometry:g,order};
}

export function replayBrushSurface(source,levels){
 let geometry=source;
 for(const level of levels??[]){
  const next=nativeBrushLevel(geometry,level);
  if(geometry!==source)geometry.dispose();
  if(!next)return source;
  geometry=next.geometry;
 }
 return geometry;
}
