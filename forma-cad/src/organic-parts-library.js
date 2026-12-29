import {Matrix4,Quaternion,Vector3} from 'three';
import {attachLayer} from './organic-follow.js';
import {motifs,tangent} from './organic-motif.js';
import {organicProfile} from './organic-profile.js';
import {colorRegions} from './organic-regions.js';
import {basisFor,chosen,newBundle,partKey,transformItem} from './organic-parts.js';

const shelf='forma.organic.pieces.v1';
const allowed=['cuts','surface','regions','motifs','branches'];
const rotation=({u,v,n})=>new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(u,v,n));
const array=a=>a instanceof Vector3?a.toArray():a;
const vec=p=>new Vector3(...p);
export function library(storage){
 try{
  const a=JSON.parse(storage.getItem(shelf)||'[]');
  return (Array.isArray(a)?a:[]).filter(b=>typeof b?.name==='string'&&Array.isArray(b.items)&&b.items.length&&b.items.length<=64&&
    b.items.every(o=>allowed.includes(o?.k)&&o.data&&typeof o.data==='object')).slice(0,24);
 }catch{return [];}
}
export function forgetPiece(storage,i){
 const list=library(storage);
 if(!list[i])throw Error('登録したパーツを選んでください。');
 list.splice(i,1);storage.setItem(shelf,JSON.stringify(list));
}
export function savePiece(storage,s,t){
 const name=String(t.partTitle||'').trim().slice(0,40),list=library(storage);
 if(!name)throw Error('登録するパーツに名前を付けてください。');
 if(list.some(e=>e.name===name))throw Error('別の名前で登録してください。');
 if(list.length>=24)throw Error('自作パーツは24件までです。');
 const items=chosen(s,t);
 if(items.length>64)throw Error('一度に登録できるのは64項目までです。');
 const frame=basisFor(items),inverse=rotation(frame).invert(),origin=new Vector3();
 const stored=items.map(({k,q})=>{
  const data=transformItem(q,frame.origin,origin,inverse,1);
  for(const name of ['bundle','bundleName','pins','maskEnd','maskInverse','anchor','endAnchor','orphan','hidden','id','mirror'])delete data[name];
  return {k,data};
 });
 const json=JSON.stringify([{name,items:stored},...list]);
 if(json.length>1300000)throw Error('自作パーツが大きすぎます。加工の数を減らしてください。');
 storage.setItem(shelf,json);
}
function makeDefault(key,size,ink){
 const name=motifs[key],n=[0,0,1],u=[1,0,0],center=[0,0,0];
 const items=[{k:'motifs',data:{motif:key,center,normal:n,right:u,size,name}}];
 if(ink){
  const dims={eye:[.72,.68,.11],nose:[1.03,.86,.16],ear:[.62,1.04,.23],beak:[1,.92,.15],paw:[1,.98,.09]}[key];
  const ear=key==='ear';
  const data={kind:'oval',center:ear?[0,-.18*size,.79*size]:center,normal:ear?[0,-1,0]:n,right:u,
   ink,name:ear?'耳の内側':name+'の色',width:size*dims[0],height:size*dims[1],depth:size*dims[2]};
  items.push({k:'regions',data});
 }
 return {name,items};
}
export function placePiece(s,t,hit,custom=null){
 const ink=t.pieceInk??0,mirror=!!t.brushMirror;
 if(!Number.isInteger(ink)||ink<0||ink>3)throw Error('使う色を選び直してください。');
 if(!custom&&!Object.hasOwn(motifs,t.piece))throw Error('パーツを選び直してください。');
 if(!custom&&(!Number.isFinite(t.pieceSize)||t.pieceSize<2||t.pieceSize>150))throw Error('幅は 2〜150 mm で入力してください。');
 const item=custom||makeDefault(t.piece,t.pieceSize,ink);
 const factor=custom?t.pieceScale/100:1;
 if(!Number.isFinite(factor)||factor<.1||factor>5)throw Error('倍率は10〜500%で指定してください。');
 const dest=tangent(hit.normal),turn=rotation(dest);
 if(!Number.isFinite(t.pieceRoll))throw Error('向きの角度を入力してください。');
 turn.premultiply(new Quaternion().setFromAxisAngle(dest.n,t.pieceRoll*Math.PI/180));
 const id=newBundle(s),keys=[],added=[];
 for(const {k,data} of item.items){
  if(!allowed.includes(k))throw Error('登録内容を読み取れません。');
  const p=transformItem(data,new Vector3(),vec(array(hit.point)),turn,factor);
  Object.assign(p,{bundle:id,bundleName:item.name,mirror});
  if(k==='regions'){
   const serial=Math.max(0,s.regionSerial||0,...(s.regions||[]).map(r=>r.id))+1;
   p.id=serial;s.regionSerial=serial;
  }
  if(k!=='branches'){p.follow=t.follow!==false;added.push(p);}
  const row=s[k]??=[];keys.push(partKey(k,row.length));row.push(p);
 }
 const info=organicProfile(s);
 for(const p of added)attachLayer(info,p);
 organicProfile(s);colorRegions(s,true);
 t.partKeys=keys;t.picked=keys[0];t.flipPick=false;t.partTitle=item.name;
}
