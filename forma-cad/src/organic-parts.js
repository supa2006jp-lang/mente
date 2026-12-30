import {Quaternion,Vector3} from 'three';
import {organicProfile} from './organic-profile.js';
import {brushNames} from './organic-brush.js';
import {attachLayer,followed} from './organic-follow.js';
import {mirrorRow,mirrorVector} from './organic-shapes.js';
import {bindRoots,anchored,fixed} from './organic-edit.js';
import {colorRegions} from './organic-regions.js';
import {motifs,tangent} from './organic-motif.js';
import {sculptTree} from './sculpt-surface.js';

const xyz=p=>new Vector3(...p);
const mean=rows=>rows.reduce((s,p)=>s.add(xyz(p)),new Vector3()).divideScalar(rows.length);
const families={motifs:'形',surface:'加工',cuts:'くぼみ',regions:'色',branches:'枝'};
export const partKey=(k,i)=>k+'.'+i;
export function partRows(s){
 const info=organicProfile(s);
 return Object.keys(families).flatMap(k=>(s[k]||[]).map((p,i)=>{
  const q=k==='branches'?p:followed(info,p);
  const fallback=k==='motifs'?(p.motif==='cheek'?'頬':motifs[p.motif]):k==='surface'?brushNames[p.brush]:families[k]+' '+(i+1);
  const name=typeof p.name==='string'&&p.name.trim()||fallback;
  const center=q.center||mean(q.path||q.points).toArray();
  const normal=q.normal||q.path?.[Math.floor(q.path.length/2)]?.slice(3);
  return {k,i,key:partKey(k,i),p,q,center,normal,name,label:(q.detached||q.orphan?'要修復　':p.hidden?'非表示　':'')+families[k]+' ・ '+name};
 }));
}
export function choosePart(s,t,key,add=false,flip=false){
 const list=partRows(s),a=list.find(r=>r.key===key);
 if(!a)return false;
 const matching=list.filter(r=>r.key===key||(a.p.bundle?r.p.bundle===a.p.bundle:
  !!a.p.name&&!a.p.solo&&!r.p.solo&&!r.p.bundle&&r.name===a.name&&r.k!==a.k));
 let keys=add?[...t.partKeys||[]]:[];
 if(add&&keys.includes(key))keys=keys.filter(k=>!matching.some(a=>a.key===k));
 else keys=[...new Set([...keys,...matching.map(r=>r.key)])];
 t.partKeys=keys;t.picked=keys.includes(key)?key:keys[0]||'';t.flipPick=flip;
 t.partTitle=a.p.bundleName||a.name;
 if(a.k==='regions')t.regionIndex=a.i;
 if(a.k==='surface'||a.k==='cuts')t.layer=a.k+a.i;
 return true;
}
export function chosen(s,t){
 const list=partRows(s);
 return (t.partKeys||[]).map(k=>list.find(a=>a.key===k)).filter(Boolean);
}
export function newBundle(s){
 const id=Math.max(0,...partRows(s).map(e=>Number.isSafeInteger(e.p.bundle)?e.p.bundle:0),s.partSerial||0)+1;
 if(!Number.isSafeInteger(id))throw Error('グループ番号を確認してください。');
 return s.partSerial=id;
}
export function groupParts(s,t,unlink=false){
 const list=chosen(s,t);
 if(list.length<(unlink?1:2))throw Error('一緒に動かしたい部位を2つ以上選んでください。');
 const name=String(t.partTitle||'グループ').trim().slice(0,40)||'グループ';
 const id=unlink?null:newBundle(s);
 for(const {p} of list){
  if(unlink){delete p.bundle;delete p.bundleName;p.solo=true;}
  else{delete p.solo;p.bundle=id;p.bundleName=name;}
 }
}
function pathDistance(p,rows,scale){
 let best=Infinity;
 for(let i=0;i<rows.length;i++){
  const a=xyz(rows[i]),v=xyz(rows[i+1]||rows[i]).sub(a);
  const t=Math.min(1,Math.max(0,p.clone().sub(a).dot(v)/(v.lengthSq()||1)));
  const r=scale||.5*(rows[i][3]*(1-t)+(rows[i+1]||rows[i])[3]*t);
  best=Math.min(best,p.distanceTo(a.addScaledVector(v,t))/r);
 }
 return best;
}
// When there is no applied feature at the cursor, the underlying head,
// torso or centreline can still be edited through its original handle.
export function baseAt(s,hit){
 const pos=xyz(hit.point);
 let chosen=null,best=Infinity;
 function offer(kind,i,d,depth){
  if(d<=Math.max(1.4,depth*.32,(s.blend??4)*.5)&&d<best){chosen={kind,i};best=d;}
 }
 for(const [i,row] of (s.blobs||[]).entries()){
  const r=xyz(row.slice(3)).multiplyScalar(.5),q=pos.clone().sub(xyz(row)).divide(r),len=q.length();
  if(len>.001)offer('blobs',i,Math.abs(len-1)*q.normalize().multiply(r).length(),Math.min(r.x,r.y,r.z));
 }
 if(!s.equations)for(let i=1;i<s.points?.length;i++){
  const a=s.points[i-1],b=s.points[i],v=xyz(b).sub(xyz(a)),q=pos.clone().sub(xyz(a));
  const t=Math.max(0,Math.min(1,q.dot(v)/(v.lengthSq()||1))),r=(a[3]*(1-t)+b[3]*t)*.5;
  offer('points',t<.5?i-1:i,Math.abs(q.addScaledVector(v,-t).length()-r),r);
 }
 return chosen;
}
// Test clipped ink first, then the visible stamp or brush. Geometric points
// in mirrored copies are reflected back before editing the canonical item.
export function hitPart(s,hit,motion){
 const list=partRows(s),p=xyz(hit.point);
 const regions=colorRegions(s,true,motion);
 for(const cell of regions.reverse()){
  const i=cell.tools.findIndex(a=>a.contains(...hit.point));
  if(i!==-1)return {key:list.find(r=>r.k==='regions'&&r.p.id===cell.id).key,flip:i===1};
 }
 let winner=null,best=Infinity;
 for(const {k,q,key} of list){
  if(q.hidden||q.detached||k==='regions')continue;
  for(const flip of [false,true]){
   if(flip&&!(q.mirror??(k==='branches'&&s.symmetric)))continue;
   const at=flip?xyz(mirrorRow(s,hit.point)):p;
   let rank=0,d=0;
   if(k==='motifs'){
    const frame=tangent(q.normal,q.right),off=at.clone().sub(xyz(q.center)).divideScalar(q.size);
    const h=off.dot(frame.n);
    if(h<-.24||h>(q.motif==='ear'?1.7:q.motif==='beak'?1:.55))continue;
    d=Math.hypot(off.dot(frame.u),off.dot(frame.v))/.59;
   }else if(k==='cuts'){
    d=Math.hypot(...q.center.map((v,i)=>2*(at.getComponent(i)-v)/q.diameters[i]))/1.35;
   }else if(k==='surface'){
    d=pathDistance(at,q.path,Math.max(.5,q.radius*.85));
    rank=['refine','rebuild'].includes(q.brush)?2:0;
   }else{d=pathDistance(at,q.points)/1.35;rank=3;}
   if(d<=1&&d+rank<=best){winner={key,flip};best=d+rank;}
  }
 }
 return winner;
}

export function basisFor(list,normal){
 if(!list.length)throw Error('立体上か一覧で、編集する部位を選んでください。');
 const anchor=list.find(a=>a.k==='motifs')||list.find(a=>a.k==='regions');
 const origin=anchor?xyz(anchor.center):mean(list.map(a=>a.center));
 const n=normal||anchor?.normal||list.find(a=>a.normal)?.normal||[0,-1,0];
 return {origin,...tangent(n,anchor?.q.right)};
}
export function transformItem(q,from,to,rotation,k){
 const pt=a=>xyz(a).sub(from).multiplyScalar(k).applyQuaternion(rotation).add(to).toArray();
 const dir=a=>xyz(a).applyQuaternion(rotation).toArray();
 const obj=structuredClone(q);
 for(const key of ['pins','orphan','detached','reproject'])delete obj[key];
 for(const key of ['center','pivot'])if(q[key])obj[key]=pt(q[key]);
 for(const key of ['normal','right'])if(q[key])obj[key]=dir(q[key]);
 if(q.delta)obj.delta=dir(q.delta).map(v=>v*k);
 if(q.path)obj.path=q.path.map(row=>[...pt(row),...dir(row.slice(3))]);
 if(q.basis)obj.basis=q.basis.map(dir);
 if(q.points)obj.points=q.points.map(row=>[...pt(row),row[3]*k]);
 if(q.flow)obj.flow=q.flow.map(l=>l.map(row=>row.map(v=>v*k)));
 if(q.reach!=null&&q.flow)obj.reach=q.reach*k;
 if(q.loop)obj.loop=q.loop.map(row=>row.map(v=>v*k));
 if(q.diameters)obj.diameters=q.diameters.map(v=>v*k);
 for(const key of ['size','width','height','depth','radius','edge','spacing','blend','fade'])if(q[key]!=null)obj[key]=q[key]*k;
 if(q.kind&&!q.right&&q.normal)obj.right=dir(tangent(q.normal).u.toArray());
 if(q.frameRight)obj.frameRight=dir(q.frameRight);
 return obj;
}
export function positionParts(s,t,{offset=[0,0,0],factor=1,roll=0,hit=null,reconnect=false,normal}={}){
 const items=chosen(s,t),{origin,n}=basisFor(items,normal);
 if(!Number.isFinite(factor)||factor<.1||factor>5||!Number.isFinite(roll)||!offset.every(Number.isFinite))throw Error('移動量、回転角度、倍率（10〜500%）を確認してください。');
 const dir=a=>t.flipPick?mirrorVector(s,xyz(a)):xyz(a);
 const target=hit?xyz(t.flipPick?mirrorRow(s,hit.point):hit.point):origin.clone().add(dir(offset));
 const axis=hit?dir(hit.normal).normalize():n;
 const turn=new Quaternion().setFromUnitVectors(n,axis);
 turn.premultiply(new Quaternion().setFromAxisAngle(axis,(t.flipPick?-1:1)*roll*Math.PI/180));
 const moved=items.map(a=>transformItem(a.q,origin,target,turn,factor));
 // Compute all transforms before changing any parent. Then rebind against
 // the new tracks exactly once, even when both a branch and its ink move.
 for(const [i,{k,p,i:index}] of items.entries()){
  if(k==='branches'){
   if(reconnect)throw Error('枝は「線と枝」の接続先を使ってください。');
   if(p.points.some((_,i)=>!anchored(s,{kind:'branch'+index,i})&&fixed(s,{kind:'branch'+index,i})))throw Error('枝に固定点があります。固定を外してください。');
   if(moved[i].anchor)moved[i].points[0]=p.points[0];
   if(moved[i].endAnchor)moved[i].points[moved[i].points.length-1]=p.points.at(-1);
  }else if(reconnect){delete moved[i].hidden;moved[i].follow=true;}
  s[k][index]=moved[i];
 }
 bindRoots(s);
 const info=organicProfile(s);
 for(const [i,a] of items.entries())if(a.k!=='branches')attachLayer(info,moved[i]);
 organicProfile(s);colorRegions(s,true);
}
export function nearestHit(mesh,point){
 if(!mesh)throw Error('プレビューを確認してから操作してください。');
 const p=xyz(point),tree=sculptTree(mesh),r=tree.closestPointToPoint(p,{});
 if(!r)throw Error('近くに表面がありません。');
 const a=tree.geometry.index.array,v=mesh.vertices,i=r.faceIndex*3;
 const vertex=j=>new Vector3().fromArray(v,a[i+j]*3);
 const n=vertex(1).sub(vertex(0)).cross(vertex(2).sub(vertex(0))).normalize();
 return {point:r.point.toArray(),normal:n.toArray(),distance:r.distance};
}
