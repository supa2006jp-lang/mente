import {Vector3} from 'three';
import {resizeSelection} from './organic-track.js';
import {currentRow,rowsOf,partner,keyOf,changeRow,fixed,bindRoots,structural,isBranch,limit,rounded,firstHandle,anchored} from './organic-edit.js';
import {onAxis,mirrorRow} from './organic-shapes.js';
import {organicProfile} from './organic-profile.js';
const xyz=p=>new Vector3(...p);
const distance=(a,b)=>xyz(a).distanceTo(xyz(b));
const fmt=v=>Math.round(v*100)/100;
export function initialize(){
 return {patchTurn:0,patchScale:100,patchDelta:[0,0,0],patchAll:false,patchDepth:8,patchFade:3,
  partKeys:[],partTitle:'',pieceDelta:[0,0,0],pieceFactor:100,pieceTurn:0,piece:'eye',pieceSize:7,pieceInk:0,pieceRoll:0,pieceScale:100,customPiece:0,
  adaptive:true,warnThin:true,warnMm:1.2,positive:'sphere',negative:'cylinder',moldAxis:'normal',formSize:14,formHeight:16,
  rootWidth:10,tipWidth:6,puffDepth:12,softJoin:2,pierce:false,moldShift:0,formSpan:10,roundnessPct:34,useInk:false,formInk:'#ce7547',alignClay:true,steady:48,editAxis:0,fineRadius:6,fineEdge:.8,showLocalMesh:true,
  brushMirror:false,follow:true,ik:false,ikPole:'auto',layer:'',guardMargin:1.2,
  spacing:3,reliefDepth:.65,invert:false,localScale:120,scaleAxis:'all',scaleDepth:4,
  regionMode:'oval',regionInk:1,regionWidth:8,regionHeight:6,regionDepth:2,regionThrough:false,regionIndex:0,
  brush:'',radius:8,power:65,autoDetail:true,edge:.8,pullMode:'screen',
  guardKind:'ball',guardRadius:6,guardAxis:'auto',guardIndex:0,cut:[9,8,6],roundCut:1,cutIndex:0,
  poseAxis:'Y',poseAngle:30,poseSide:'tip',carryBlobs:true,copyAxis:'Z',copyAngle:35,
  panel:'base',snap:0,carry:false,soft:0,axis:false,group:[],multi:false,ink:'new',compare:false,inspect:'none',angle:45,wall:1.2,from:0,to:2,diameter:9,length:23,body:'',file:0};
}
export function selection(tool,h){
 const all=[h,...tool.group].filter(Boolean);
 return [...new Map(all.map(x=>[keyOf(x),x])).values()];
}
export function toggleLocks(s,chosen){
 const locks=new Set(s.locks||[]),release=chosen.every(h=>fixed(s,h));
 for(const h of chosen){
  if(anchored(s,h))continue;
  const mate=partner(s,h);
  for(const i of new Set([h.i,mate]))if(i>=0){
   const k=h.kind+'.'+i;if(release)locks.delete(k);else locks.add(k);
  }
 }
 s.locks=[...locks];
}
export function deform(s,original,h,next,tool){
 const row=currentRow(original,h);
 if(fixed(original,h))return;
 const shift=xyz(next).sub(xyz(row));
 if(next.slice(3).some((v,i)=>v!==row[i+3])){
  resizeSelection(s,original,h,next[3],tool.group);return;
 }
 // Re-evaluate even at zero displacement so dragging back to the start
 // also restores the other selected points and any child branches.
 const weights=new Map();
 for(const c of selection(tool,h)){
  if(!currentRow(original,c)||fixed(original,c))continue;
  const a=rowsOf(original,c.kind);
  weights.set(keyOf(c),{c,w:1});
  if(!tool.soft)continue;
  for(const sign of [-1,1]){
   let r=0;
   for(let i=c.i+sign;i>=0&&i<a.length;i+=sign){
    const q={kind:c.kind,i};
    if(fixed(original,q))break;
    r+=distance(a[i],a[i-sign]);if(r>=tool.soft)break;
    const t=1-r/tool.soft,w=t*t*(3-2*t);
    if((weights.get(keyOf(q))?.w||0)<w)weights.set(keyOf(q),{c:q,w});
   }
  }
 }
 const touched=new Set();
 for(const {c,w} of [...weights.values()].sort((a,b)=>b.w-a.w)){
  if(touched.has(keyOf(c)))continue;
  const v=currentRow(original,c);
  const mate=partner(original,c);
  changeRow(s,c,[...xyz(v).addScaledVector(shift,w).toArray(),...v.slice(3)]);
  if(mate>=0)touched.add(c.kind+'.'+mate);
 }
 if(tool.carry){
  // Apply the actual displacement once, in parent order. Mirrored anchors
  // may have moved in the opposite direction. Explicit selections win.
  (s.branches||[]).forEach((b,i)=>{
   if(!b.anchor)return;
   const delta=xyz(currentRow(s,b.anchor)).sub(xyz(currentRow(original,b.anchor)));
   const kind='branch'+i;
   for(let j=1;j<b.points.length;j++){
    const c={kind,i:j};
    if(fixed(s,c)||weights.has(keyOf(c)))continue;
    const v=original.branches[i].points[j];
    changeRow(s,c,[...xyz(v).add(delta).toArray(),v[3]]);
   }
  });
 }
 bindRoots(s);
}
export function smoothTrack(s,kind,amount=.55){
 const a=rowsOf(s,kind);
 if(kind==='blobs'||!a||a.length<3)throw Error('3点以上の中心線を選んでください。');
 const copy=structuredClone(a);
 for(let i=1;i<a.length-1;i++){
  const h={kind,i},j=partner(s,h);
  if(j>=0&&j<i||fixed(s,h))continue;
  const v=xyz(copy[i]),p=xyz(copy[i-1]),q=xyz(copy[i+1]);
  const k=p.distanceTo(v)/(p.distanceTo(v)+q.distanceTo(v)||1);
  v.lerp(p.lerp(q,k),amount);
  changeRow(s,h,[...v.toArray(),copy[i][3]]);
 }
}
export function readings(s,h){
 if(!h||!currentRow(s,h))return '';
 const a=rowsOf(s,h.kind),p=a[h.i];
 if(h.kind==='blobs')return p.slice(3).map(fmt).join(' × ')+' mm';
 let length=0;
 for(let i=1;i<a.length;i++)length+=distance(a[i-1],a[i]);
 const parts=['折れ線長 '+fmt(length)+' mm'];
 const prev=a[h.i-1],next=a[h.i+1];
 if(prev&&next){
  const u=xyz(p).sub(xyz(prev)),v=xyz(next).sub(xyz(p));
  parts.push('曲げ '+fmt(u.angleTo(v)*180/Math.PI)+'°');
 }else{
  const v=xyz(p).sub(xyz(next||prev));parts.push('仰角 '+fmt(Math.atan2(v.z,Math.hypot(v.x,v.y))*180/Math.PI)+'°');
 }
 parts.push('径 '+fmt(p[3])+' mm');
 return parts.join('  ·  ');
}
function validateNew(s){
 organicProfile(s);bindRoots(s);
}
export function clearDetails(s){
 for(const key of ['pointSections','blobShapes','outlines','surface','cuts','guards','direct','regions','inks','referencePictures','motifs','maskStack','maskInverse','partSerial','poseBank','articulations','printPack','figureGuide','bendViews','separations','proportions','expressions'])delete s[key];
}
export function redraw(s,trace,tool,h){
 const kind=h&&isBranch(h.kind)?h.kind:'points';
 const a=rowsOf(s,kind);
 if(tool.ink==='new'){
  clearDetails(s);delete s.equations;s.points=trace;s.blobs=[];s.branches=[];s.locks=[];
  delete s.joint;delete s.floorZ;
  return {kind:'points',i:trace.length-1};
 }
 if(tool.ink==='drawBranch'){
  const p=currentRow(s,h);
  if(!p||trace.length<2)throw Error('根元になる点を選び、そこからドラッグしてください。');
  if(!(tool.diameter>=.5&&tool.diameter<=500))throw Error('枝の根元の直径を 0.5〜500 mm で指定してください。');
  const b=s.branches??=[];
  if(b.length>=8)throw Error('枝は8本までです。');
  const lengths=[0];
  for(let i=1;i<trace.length;i++)lengths.push(lengths.at(-1)+distance(trace[i],trace[i-1]));
  if(lengths.at(-1)<.01)throw Error('少し長く描いてください。');
  const points=trace.map((q,i)=>[...q.slice(0,3).map((v,k)=>rounded(v+p[k]-trace[0][k])),rounded(tool.diameter*(1-.38*lengths[i]/lengths.at(-1)))]);
  b.push({points,anchor:{kind:h.kind,i:h.i}});s.autoBlend??=true;
  validateNew(s);return {kind:'branch'+(b.length-1),i:points.length-1};
 }
 if(!a?.length||trace.length<2)throw Error('描き足す中心線を選んでください。');
 const paired=s.symmetric&&kind==='points';
 const start=tool.ink==='patch'?Math.min(tool.from,tool.to):h?.i===0?0:a.length-1;
 const end=tool.ink==='patch'?Math.max(tool.from,tool.to):start;
 if(!a[start]||!a[end]||tool.ink==='patch'&&start===end)throw Error('描き直す区間の始点と終点を選んでください。');
 if(start===0&&end===0&&anchored(s,{kind,i:0}))throw Error('枝の根元からは描き足せません。先端から伸ばしてください。');
 if(start===end&&anchored(s,{kind,i:end}))throw Error('接続した端からは描き足せません。接続を解除してください。');
 if(tool.ink==='patch'&&paired&&start<(a.length-1)/2&&end>(a.length-1)/2)throw Error('対称面をまたぐ描き直しは左右対称を一度オフにしてください。');
 const mate=paired&&a.some(p=>!onAxis(s,p));
 const out=[];
 function fit(lo,hi){
  const p=a[lo],q=a[hi],u=xyz(p).sub(xyz(trace[0])),v=lo===hi?u.clone():xyz(q).sub(xyz(trace.at(-1)));
  const len=trace.length-1;
  for(let i=1;i<=len;i++){
   const t=i/len;
   if(lo!==hi&&i===len)break;
   out.push([...xyz(trace[i]).add(u.clone().lerp(v,t)).toArray().map(rounded),rounded(p[3]*(1-t)+q[3]*t)]);
  }
 }
 fit(start,end);
 if(out.length>0&&distance(a[start],out[0])<.011)out.shift();
 if(start!==end&&out.length>0&&distance(a[end],out.at(-1))<.011)out.pop();
 const pairs=mate?2:1;
 if(a.length+pairs*(out.length-Math.max(0,end-start-1))>32)throw Error('32点を超えます。短い区間で描き直してください。');
 const range=(lo,hi,pts)=>{
  if(lo===hi){
   if(!lo)a.unshift(...pts.slice().reverse());else a.push(...pts);
   return;
  }
  for(let i=lo+1;i<hi;i++)if(fixed(s,{kind,i}))throw Error('区間内の点の固定を解除してください。');
  a.splice(lo+1,hi-lo-1,...pts);
 };
 structural(s,()=>{
  const steps=[[start,end,out]];
  if(mate)steps.push([a.length-1-end,a.length-1-start,out.map(p=>mirrorRow(s,p)).reverse()]);
  for(const step of steps.sort((x,y)=>y[0]-x[0]))range(...step);
 });
 validateNew(s);
 return {kind,i:out.length?a.indexOf(out.at(-1)):Math.min(start,a.length-1)};
}
export function branch(s,tool,point,normal,anchor=null,external=''){
 if(!(tool.diameter>=.5&&tool.diameter<=500&&tool.length>=1&&tool.length<=2000))throw Error('枝の径は0.5〜500、長さは1〜2000 mmで指定してください。');
 const r=tool.diameter,l=tool.length;
 const root=xyz(point),v=xyz(normal).normalize();
 if(!v.length())throw Error('生やす方向を選んでください。');
 const make=(d,size)=>[...root.clone().addScaledVector(v,d).toArray().map(rounded),rounded(size)];
 const pts=[make(anchor?0:-r*.18,r),make(l*.4,r*.92),make(l,r*.62)];
 if(external){
  clearDetails(s);delete s.equations;delete s.floorZ;delete s.joint;delete s.section;
  s.points=pts;s.blobs=[];s.targets=[external];s.locks=['points.0'];s.symmetric=false;
  s.branches=[];s.keep=false;s.autoBlend=true;
  return {kind:'points',i:2};
 }
 if(anchor&&!currentRow(s,anchor))throw Error('枝の根元になる点を選んでください。');
 const b=s.branches??=[];
 if(b.length>=8)throw Error('枝は8本までです。');
 b.push({points:pts,...(anchor?{anchor:{kind:anchor.kind,i:anchor.i}}:{})});
 s.autoBlend??=true;
 bindRoots(s);
 return {kind:'branch'+(b.length-1),i:2};
}
export function removeBranch(s,kind){
 if(!isBranch(kind))return;
 if(s.branches.some(b=>b.anchor?.kind===kind||b.endAnchor?.kind===kind))throw Error('子の枝が付いています。先に子の枝を削除してください。');
 structural(s,()=>s.branches.splice(+kind.slice(6),1));
 return firstHandle(s);
}
const shelf='forma.organic.templates.v1';
export function presets(storage){
 try{
  const list=JSON.parse(storage.getItem(shelf)||'[]');
  if(!Array.isArray(list))return [];
  return list.slice(0,24).filter(entry=>typeof entry?.name==='string'&&entry.shape?.mode==='shape');
 }catch{return [];}
}
export function template(s){
 if(s.targets?.length&&!s.points?.length&&!s.equations&&!s.blobs?.length&&!s.outlines)
  throw Error('既存の部品を使った表面の加工は「作成」後に「名前を付けて保存」で保管できます。');
 const x=structuredClone(s);
 x.type='organic';x.mode='shape';x.targets=[];x.keep=false;delete x.id;
 delete x.joint;
 validateNew(x);
 return x;
}
export function saveTemplate(storage,name,s){
 name=name.trim().slice(0,40);
 if(!name)throw Error('名前を入力してください。');
 const list=presets(storage);
 if(list.some(x=>x.name===name))throw Error('同じ名前があります。別の名前で保存してください。');
 if(list.length>=24)throw Error('保存できる形は24件までです。');
 list.unshift({name,shape:template(s)});
 storage.setItem(shelf,JSON.stringify(list));
}
export function deleteTemplate(storage,i){
 const list=presets(storage);list.splice(i,1);storage.setItem(shelf,JSON.stringify(list));
}
