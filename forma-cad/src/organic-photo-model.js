import {alignPhotos} from './organic-photo-register.js';
import {Box3,DoubleSide,Vector3,Ray} from 'three';
import {sculptTree} from './sculpt-surface.js';
import {organicProfile} from './organic-profile.js';
import {attachLayers,attachLayer} from './organic-follow.js';
import {canDress,canRemodel} from './organic-wardrobe.js';
import {resizeOrganic} from './organic-proportions.js';
import {bindRoots} from './organic-edit.js';
import {photoPigments,photoViews} from './organic-photo-scan.js';
import {finishedRegions,inks} from './organic-regions.js';
import {polygon} from './organic-loop.js';

const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const snap=v=>Math.round(v*1000)/1000;
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
function bounds(mesh){
 const box=new Box3().setFromArray(mesh.vertices);
 return {lo:box.min.toArray(),span:box.getSize(new Vector3()).toArray(),center:box.getCenter(new Vector3()).toArray()};
}
function frameWidth(view,z){
 const i=clamp(Math.round((1-z)*(view.n-3)),1,view.n-2);
 const sample=view.rows.slice(Math.max(1,i-4),i+5).filter(Boolean).map(([x,y])=>y-x);
 return view.ratio*(sample.length?mean(sample):1);
}
function dimensions(views,height){
 if(!views.front)throw Error('正面の写真を選んでください。');
 if(!Number.isFinite(height)||height<18||height>400)throw Error('写真から作る高さは18〜400 mmです。');
 const front=[views.front,views.back].filter(Boolean);
 const width=mean(front.map(v=>v.ratio))*height;
 const depth=views.side?views.side.ratio*height:width*.76;
 if(Math.min(width,depth)<4||Math.max(width,depth)>1000)throw Error('全身が画面に大きく写った写真を選び直してください。');
 return {width:snap(width),depth:snap(depth),height};
}
export function photoLoft(views,height,detail,separate=true){
 const dims=dimensions(views,height);
 // Store the same 200 x 232 pad coordinates used for freehand editing.
 // outlineField independently applies dimensions in millimetres.
 const path=(v,sign=1)=>{
  const w=Math.min(174,v.ratio*206),h=w/v.ratio;
  return v.loop.map(([x,y])=>[snap(100+x*sign*w),snap(116+y*h)]);
 };
 const o={...dims,z:0,front:path(views.front),side:path(views.side||views.front),separate};
 if(views.back)o.back=path(views.back,-1);
 const parts=Object.values(views).flatMap(v=>v.parts||[]);
 if(parts.length)o.parts=parts;
 return {type:'organic',mode:'shape',targets:[],points:[],blobs:[],blend:1,detail,keep:false,outlines:o,floorZ:0,flatFeet:true};
}
// Fit an editable rig at several heights. Compare the photo with the
// projected model at the same station rather than the overall bounding box
// (a raised tail or a hand holding a sign should not set the face width).
export function fitAnimal(s,mesh,views,height,strength=85){
 dimensions(views,height);
 if(!canDress(s)||!canRemodel(s)||!mesh||s.kit||s.grasp||s.quickPose||!Number.isFinite(strength)||strength<0||strength>100)
  throw Error('調整前の動物か四足を選んでください。手の固定・分割・ポーズは先に解除します。');
 const {span,lo}=bounds(mesh),v=mesh.vertices,alpha=strength*.01;
 attachLayers(s,organicProfile(s));
 const [b,h]=s.blobs;
 function ratio(blob,j){
  const z=clamp((blob[2]-lo[2])/span[2],.08,.92);
  const ref=j?[views.side].filter(Boolean):[views.front,views.back].filter(Boolean);
  if(!ref.length)return 1;
  const target=mean(ref.map(r=>frameWidth(r,z)))*span[2];
  let min=Infinity,max=-Infinity;
  for(let i=0;i<v.length;i+=3)if(Math.abs(v[i+2]-blob[2])<span[2]*.046){
   min=Math.min(min,v[i+j]);max=Math.max(max,v[i+j]);
  }
  if(max-min<.1)return 1;
  return 1+alpha*(clamp(target/(max-min),.68,1.4)-1);
 }
 const ratios=[b,h].map(blob=>[ratio(blob,0),ratio(blob,1)]);
 for(const [j,[width,depth]] of ratios.entries()){
  const origin=j?h:b;
  for(const p of j?s.blobs.slice(1,5):[b,s.blobs[5]]){
   p[0]=origin[0]+(p[0]-origin[0])*width;p[1]=origin[1]+(p[1]-origin[1])*depth;
   p[3]*=width;p[4]*=depth;
  }
  if(!j)for(const branch of s.branches){
   if(branch.anchor?.kind!=='blobs')continue;
   for(const p of branch.points){
    p[0]=b[0]+(p[0]-b[0])*width;p[1]=b[1]+(p[1]-b[1])*depth;
   }
   const offset=branch.anchor.offset;
   if(offset){offset[0]*=width;offset[1]*=depth;}
  }
 }
 delete s.sizeLock;
 bindRoots(s);
 resizeTo(s,height/span[2]);
 return ratios;
}
function resizeTo(s,k){
 if(!Number.isFinite(k)||!(k>0&&k<=32))throw Error('仕上がり高さを確認してください。');
 while(k>4){resizeOrganic(s,4);k/=4;}
 while(k<.25){resizeOrganic(s,.25);k*=4;}
 if(Math.abs(k-1)>.00001)resizeOrganic(s,k);
}
const cameras={
 front:{a:0,b:1,n:-1,normal:[0,-1,0],right:[1,0,0]},
 side:{a:1,b:0,n:1,normal:[1,0,0],right:[0,1,0]},
 back:{a:0,b:1,n:1,normal:[0,1,0],right:[-1,0,0]}
};
function marker(p,tree,box){
 const {a,b,n,normal,right}=cameras[p.view],{center:c,span}=box;
 const cast=([x,z])=>{
  const o=new Vector3(...c);o.setComponent(a,c[a]+x*right[a]);o.setComponent(b,c[b]+n*(span[b]+1));o.z+=z;
  return tree.raycastFirst(new Ray(o,new Vector3(...normal).negate()),DoubleSide)?.point.toArray();
 };
 const pts=p.loop.map(([x,z])=>[x*span[a],z*span[2]]);
 const mid=[0,1].map(j=>mean(pts.map(t=>t[j])));
 const samples=[cast(mid),...pts.map(t=>cast(t.map((x,j)=>x*.78+mid[j]*.22)))].filter(Boolean);
 if(samples.length<Math.ceil(pts.length*.42))return;
 const l=samples.map(a=>a[b]*n),z=Math.max(...l);
 const origin=[...c];origin[a]+=mid[0]*right[a];origin[2]+=mid[1];origin[b]=n*z;
 const loop=pts.map(t=>t.map((x,j)=>snap(x-mid[j])));
 const name=photoViews[p.view]+'の模様';
 const depth=clamp(z-Math.min(...l)+Math.max(span[2]*.025,1.3),1.1,span[b]*.44);
 const r={kind:'lasso',name,ink:p.ink,loop,normal,right,center:origin.map(snap),depth:snap(depth),photoPatch:p.view};
 try{r.loop=polygon(r);}catch{return;}
 return r;
}
export function mapPhotos(s,mesh,views,count){
 const {colors,patches}=photoPigments(views,count);
 const palette=(s.inks||inks).map((v,i)=>colors[i]||v);
 const box=bounds(mesh),tree=sculptTree(mesh),info=organicProfile(s);
 const existing=(s.regions||[]).filter(r=>!r.photoPatch);
 const marks=[],taken=new Set(existing.map(r=>r.id));
 for(const p of patches){
  if(marks.length>=6||marks.length+existing.length>=12)break;
  const r=marker(p,tree,box);if(!r)continue;
  let id=1;while(taken.has(id))id++;taken.add(id);
  r.id=id;r.name+=' '+(marks.length+1);
  attachLayer(info,r);marks.push(r);
 }
 s.inks=palette;s.regions=[...marks,...existing];delete s.monochrome;
 finishedRegions(s);
 return {count:marks.length,palette,views:marks.map(r=>r.photoPatch)};
}
export async function reconstructPhotos(original,mesh,views,opts,preview,current=()=>true){
 const {mode,height,colors=4,strength}=opts,loft=mode==='loft';
 if(!['loft','animal'].includes(mode)||Object.keys(views).some(k=>!Object.hasOwn(photoViews,k)))throw Error('作成方法を選んでください。');
 views=alignPhotos(views);
 const marked=Object.values(views).reduce((sum,v)=>sum+v.parts.length,0);
 if(marked&&!loft)throw Error('部位の指定には「輪郭から新しく作る」を選択します。');
 const s=loft?photoLoft(views,height,original.detail||'normal'):structuredClone(original);
 if(!loft)fitAnimal(s,mesh,views,height,strength);
 const check=()=>{if(!current())throw Error('写真の処理を中止しました。');};
 check();
 let m,simplified=false;
 try{m=await preview(s);}
 catch(e){
  check();
  if(!loft||e.name==='AbortError')throw e;
  s.outlines.separate=false;simplified=true;m=await preview(s);
 }
 check();
 const mm=bounds(m).span[2];
 if(Math.abs(mm-height)>.07){resizeTo(s,height/mm);m=await preview(s);check();}
 const paint=colors?mapPhotos(s,m,views,colors):null;
 s.photoRecipe={mode,views:Object.keys(views),patches:paint?.count||0,simplified};
 const aligned=Object.entries(views).filter(([,v])=>v.matches.length||v.roll).map(([view,v])=>({view,roll:v.roll,points:v.matches.slice()}));
 if(aligned.length)s.photoRecipe.aligned=aligned;
 if(marked)s.photoRecipe.marked=marked;
 return {model:s,mesh:m,paint,span:bounds(m).span,simplified};
}
