import {indexedSculptMesh} from './sculpt-mesh.js';
import {inspectSculptSurface} from './sculpt-safety.js';

const slots=['hat','prop'];
const validated=new WeakSet();
function validateSource(mesh){
 if(!mesh||typeof mesh!=='object'||!Array.isArray(mesh.vertices)||mesh.vertices.length>288000||!Array.isArray(mesh.triangles)||mesh.triangles.length>96000)
  throw Error('1個の閉じた部品を使います。大きな部品は32,000面以下に簡略化してください。');
 if(validated.has(mesh))return;
 const n=mesh.vertices.length;
 if(!n||n%3||mesh.triangles.length<12||mesh.triangles.length%3||
   !mesh.vertices.every(x=>Number.isFinite(x)&&Math.abs(x)<1.001)||!mesh.triangles.every(i=>Number.isInteger(i)&&i>=0&&3*i<n))
  throw Error('登録した部品の形状を読み取れません。元の部品から登録し直してください。');
 const check=inspectSculptSurface(mesh);
 if(!check.ok||check.checked.shells.length!==1)throw Error('外形がつながった閉じた部品を1点選んでください。');
 validated.add(mesh);
}
// Store an independent copy, in local coordinates: no document IDs, file
// handles, or implicit dependency on the design it was originally drawn in.
export function captureAccessory(positions,indices,label){
 if(!positions?.length||positions.length>288000||indices?.length>96000)throw Error('装着する部品が見つからないか、面が多すぎます。');
 const vertices=Array.from(positions),triangles=indices?.length?Array.from(indices):Array.from({length:vertices.length/3},(_,i)=>i);
 const lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x);
 vertices.forEach((v,i)=>{const k=i%3;lo[k]=Math.min(lo[k],v);hi[k]=Math.max(hi[k],v);});
 const span=hi.map((v,j)=>v-lo[j]),longest=Math.max(...span);
 if(!Number.isFinite(longest)||Math.min(...span)<1e-4)throw Error('厚みのある部品を選んでください。');
 const geo=indexedSculptMesh({vertices:vertices.map((v,i)=>(v-(hi[i%3]+lo[i%3])/2)/longest),triangles});
 const asset={...geo,label:String(label||'マイパーツ').trim().slice(0,40)||'マイパーツ'};
 validateSource(asset);
 return asset;
}
export function dressWith(s,asset,slot,percent=100,turn=0){
 validateSource(asset);
 if(!slots.includes(slot)||!Number.isFinite(percent)||percent<60||percent>145||!Number.isFinite(turn)||Math.abs(turn)>180)
  throw Error('大きさは60〜145%、向きは±180°で選んでください。');
 if(slot==='prop')delete s.grasp;
 (s.outfit??={})[slot]='own';
 (s.own??={})[slot]={asset:structuredClone(asset),percent,turn};
}
export function removeOwn(s,slot){
 if(!s.own||!slots.includes(slot))return;
 delete s.own[slot];if(!Object.keys(s.own).length)delete s.own;
}
// Both supported rotations leave the mounting plane and the distance
// to the attachment axis invariant. Search the source just once per side.
const mounts=new WeakMap();
function mountPoint(asset,hat){
 const cached=mounts.get(asset)||{};
 const slot=hat?'bottom':'rear';
 if(cached[slot])return cached[slot];
 const v=asset.vertices,t=asset.triangles;
 let mount,score=Infinity,end=Infinity;
 for(let i=0;i<v.length;i+=3)end=Math.min(end,hat?v[i+2]:-v[i+1]);
 function sample(i,j=i,l=i,n=1){
  const at=k=>(v[i+k]+(n>1?v[j+k]:0)+(n>2?v[l+k]:0))/n;
  const x=at(0),y=at(1),z=at(2);
  const dist=Math.hypot(x,hat?y:z)+((hat?z:-y)-end)*1.5;
  if(dist<score){mount=[x,y,z];score=dist;}
 }
 for(let i=0;i<v.length;i+=3)sample(i);
 for(let i=0;i<t.length;i+=3){
  const j=t[i]*3,l=t[i+1]*3,m=t[i+2]*3;
  sample(j,l,m,2);sample(l,m,j,2);sample(m,j,l,2);sample(j,l,m,3);
 }
 cached[slot]={mount,end};mounts.set(asset,cached);return cached[slot];
}
function placed(item,scale,base,hat){
 const {asset,percent,turn}=item;
 validateSource(asset);
 if(typeof asset.label!=='string'||asset.label.length>40||!Number.isFinite(percent)||percent<60||percent>145||!Number.isFinite(turn)||Math.abs(turn)>180)
  throw Error('登録した部品の情報を確認してください。');
 const {mount,end}=mountPoint(asset,hat),v=asset.vertices,vertices=new Array(v.length),contact=[];
 const k=scale*percent*.01,a=turn*Math.PI/180,c=Math.cos(a),sn=Math.sin(a);
 function transform(out,i,X,Y,Z){
  out[i]=base[0]+(X*c-(hat?Y:Z)*sn)*k;
  out[i+1]=base[1]+(hat?X*sn+Y*c:Y+end)*k;
  out[i+2]=base[2]+(hat?Z-end:X*sn+Z*c)*k;
 }
 for(let i=0;i<v.length;i+=3)transform(vertices,i,v[i],v[i+1],v[i+2]);
 transform(contact,0,...mount);
 return {mesh:{vertices,triangles:asset.triangles},contact};
}
export function addAccessories(s,info,{rod,oval,crown,crownScale,u}){
 for(const slot of slots){
  if(s.outfit?.[slot]!=='own')continue;
  const item=s.own?.[slot];
  if(!item)throw Error('自作パーツを選び直してください。');
  const hat=slot==='hat',hand=info.heldAt;
  if(!hat&&!hand)throw Error('持たせる手を選び直してください。');
  const p=hat?crown.slice():hand.slice(0,3);
  const q=hat?[p[0],p[1],p[2]+u]:[p[0],p[1]-hand[3]*.52,p[2]];
  const {mesh,contact}=placed(item,hat?32*crownScale:22*u,q,hat);
  (info.accessories??=[]).push(mesh);
  rod(p,contact,9.7*u,8.5*u,.65*u);
  oval(contact,8.4*u,8.4*u,8.4*u,0,.6*u);
 }
 if(info.accessories)info.sourceBlend=.6*u;
}
