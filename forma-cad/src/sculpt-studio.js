import {transferSculptMask,readSculptMask} from './sculpt-mask.js';
import {inspectSculptSurface} from './sculpt-safety.js';
import {pairSculptVertices,rememberSculptSymmetry} from './sculpt-symmetry.js';

export function readSculptLayers(value){
 if(value===undefined)return undefined;
 if(!Array.isArray(value)||!value.length||value.length>20)throw Error('レイヤーは1〜20個です。');
 const ids=new Set();return value.map(v=>{if(!v||typeof v.id!=='string'||!v.id||v.id.length>80||ids.has(v.id)||typeof v.name!=='string'||!v.name.trim()||v.name.length>80||typeof v.visible!=='boolean'||!Number.isFinite(v.strength)||v.strength<0||v.strength>2)throw Error('レイヤー設定が不正です。');ids.add(v.id);return {id:v.id,name:v.name.trim(),visible:v.visible,strength:v.strength};});
}
export const isSculptStructural=brush=>brush==='remesh'||brush.startsWith('mask')||brush.startsWith('unmask')||brush.startsWith('region_')||brush.startsWith('symmetrize_');
export function sculptLayerWeight(stroke,layers){if(isSculptStructural(stroke.brush)||!stroke.layer)return 1;const layer=layers?.find(l=>l.id===stroke.layer);if(!layer)throw Error('操作のレイヤーが見つかりません。');return layer.visible?layer.strength:0;}
export function carrySculptRegions(source,target){
 if(!source.regions?.length)return target;
 const same=source.vertices.length===target.vertices.length&&source.triangles.length===target.triangles.length&&source.triangles.every((n,i)=>n===target.triangles[i]);
 const regions=source.regions.map(r=>({...r,weights:same?[...r.weights]:transferSculptMask({...source,mask:r.weights},target)}));return {...target,regions};
}
export function sculptRegionOperation(mesh,s){
 let regions=(mesh.regions||[]).map(r=>({...r,weights:[...r.weights]})),mask=readSculptMask(mesh),found=regions.find(r=>r.id===s.regionId);
 if(s.brush==='region_save'){if(!mask.some(Boolean))throw Error('保存したい範囲に保護を塗ってください。');if(!found&&regions.length>=20)throw Error('名前付き範囲は20個までです。');const r={id:s.regionId,name:s.regionName,weights:mask};regions=found?regions.map(v=>v.id===r.id?r:v):[...regions,r];}
 else{if(!found)throw Error('名前付き範囲が見つかりません。');if(s.brush==='region_select')mask=found.weights.map(w=>1-w);else if(s.brush==='region_delete')regions=regions.filter(r=>r!==found);}
 return {...mesh,regions,mask,safetyScale:1,maxDisplacement:0};
}
export function safeSculptPositions(mesh,next,{pairs=null,axis=-1,offset=0}={}){
 const v=mesh.vertices,t=mesh.triangles;
 const normal=(coords,a,b,c)=>{const u=[0,1,2].map(k=>coords[b*3+k]-coords[a*3+k]),w=[0,1,2].map(k=>coords[c*3+k]-coords[a*3+k]);return [u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];};
 for(let scale=1;scale>=1/128;scale/=2){const vertices=next.map((n,i)=>Math.fround(v[i]+(n-v[i])*scale));if(pairs)pairSculptVertices(vertices,pairs,axis,offset,{average:true});let valid=true;for(let i=0;i<t.length;i+=3){const ids=t.slice(i,i+3),b=normal(vertices,...ids),bb=Math.hypot(...b);if(bb<1e-10){valid=false;break;}}const result={...mesh,vertices,safetyScale:scale,maxDisplacement:Math.max(...vertices.map((n,i)=>Math.abs(n-v[i])))};if(!valid||!inspectSculptSurface(result).ok)continue;if(pairs)rememberSculptSymmetry(result,axis,offset,pairs);return result;}
 throw Error('面の交差を避けて変形できません。移動量や角度を小さくしてください。');
}
export function transformSculptSelection(mesh,s,symmetric){
 const mask=readSculptMask(mesh),axis='XYZ'.indexOf(s.symmetry),{pivot,translation,rotation,scale}=s.transform,next=[...mesh.vertices],power=s.strength;
 let count=0;for(let i=0;i<mask.length;i++){const w=(1-mask[i])*power;if(w<=0)continue;count++;let p=mesh.vertices.slice(i*3,i*3+3),mirror=axis>=0&&p[axis]<s.offset;if(mirror)p[axis]=2*s.offset-p[axis];p=p.map((n,k)=>(n-pivot[k])*scale[k]);for(let a=2;a>=0;a--){const j=(a+1)%3,k=(a+2)%3,c=Math.cos(rotation[a]*Math.PI/180),sn=Math.sin(rotation[a]*Math.PI/180),x=p[j],y=p[k];p[j]=x*c-y*sn;p[k]=x*sn+y*c;}p=p.map((n,k)=>n+pivot[k]+translation[k]);if(mirror)p[axis]=2*s.offset-p[axis];for(let k=0;k<3;k++)next[i*3+k]+=(p[k]-mesh.vertices[i*3+k])*w;}
 if(!count)throw Error('全体が保護されています。動かしたい範囲の保護を解除してください。');return safeSculptPositions({...mesh,mask},next,{pairs:symmetric?.matched?symmetric.pairs:null,axis,offset:s.offset});
}
