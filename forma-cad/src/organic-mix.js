import {organicProfile,organicPreset} from './organic-profile.js';
import {hasEars,bird} from './organic-animals.js';
import {canDress,canRemodel,setOption,contourKeys} from './organic-wardrobe.js';
import {proportion} from './organic-proportions.js';
import {attachLayers,attachLayer,followed} from './organic-follow.js';
import {poseAvailable,quickPose} from './organic-quick-pose.js';
import {colorRegions} from './organic-regions.js';
import {bindRoots} from './organic-edit.js';

const rigWidth=s=>s.blobs[1][3]*100/(s.proportions?.head||100);
const ratio=(s,k)=>s.proportions?.[k]??100;
const ratioKeys=['trunk','arms','legs','belly','shoulder'];
const earType=s=>s.outfit?.ear||({dog:'lop',rabbit:'long',cat:'cat'}[s.animal]||'round');
const trim=x=>Math.min(150,Math.max(60,x));
function requireFigure(s){
 if(!canDress(s)||!canRemodel(s))throw Error('動物を選び、分割・関節・固定を設定する前にお試しください。');
}
const factors={
 head:[.8,1.17,1.34],belly:[.85,1.18,1.12],trunk:[1.13,1, .86],
 shoulder:[.95,1.05,1],arms:[1.2,.95,.82],legs:[1.28,.92,.76]
};
const mix=(a,b,t)=>a+(b-a)*t;
export const styleName=n=>n<0?'すらり':n===0?'元の比率':n<=65?'ぬいぐるみ風':'二頭身風';
function styleFactor(n,k){
 const [lean,soft,small]=factors[k];
 return n<=0?mix(1,lean,-n/100):n<=50?mix(1,soft,n/50):mix(soft,small,(n-50)/50);
}
// Store the independent pre-slider proportions. When other controls have
// changed, rebase just that channel. The extreme settings must not ratchet.
export function stylize(s,n,keepHead=false){
 if(!Number.isInteger(n)||Math.abs(n)>100||!(canDress(s)||s.figureGuide==='stance')||!canRemodel(s))throw Error('動物か人形を選び、固定・分割・関節の前に体型を変えてください。');
 const old=s.stylization?.amount??0;
 const orig={},next={},side=structuredClone(s.limbRatios||{});
 const keys=keepHead?ratioKeys:['head',...ratioKeys];
 for(const k of keys){
  const prior=ratio(s,k),base=s.stylization?.from?.[k];
  orig[k]=Number.isFinite(base)&&Math.abs(trim(base*styleFactor(old,k))-prior)<.00001?base:prior/styleFactor(old,k);
  next[k]=trim(orig[k]*styleFactor(n,k));
  if(side[k])side[k]=side[k].map(x=>trim(x*next[k]/prior));
 }
 const pose=s.quickPose?.name;
 if(pose)quickPose(s,'stand');
 // Head scaling pivots at the chin, trunk scaling at the hips. Undo the
 // previous transform in reverse order, or their pivots drift on retuning.
 if(old)for(const k of [...keys].reverse()){
  const value=trim(orig[k]);
  if(Math.abs(ratio(s,k)-value)>1e-8)proportion(s,k,value);
 }
 for(const k of keys)if(Math.abs(next[k]-ratio(s,k))>1e-8)proportion(s,k,next[k]);
 if(Object.keys(side).length)s.limbRatios=side;
 if(pose)quickPose(s,pose);
 if(n)s.stylization={amount:n,from:orig};else delete s.stylization;
 organicProfile(s);
}
const earLayer=p=>p.earPatch||/耳/.test(p.name||'');
const faceLayer=p=>['eye','nose','cheek','beak'].includes(p.motif)||p.faceMouth||!!p.faceH||
 /黒目|瞳|鼻先|くちばし|口元|ほっぺ/.test(p.name||'');
function transplant(s,donor,ears){
 const src=organicProfile(donor),dst=organicProfile(s);
 const local=s.blobs[1],origin=donor.blobs[1],k=local[3]/origin[3];
 const copyCoords=p=>p.map((v,j)=>j<3?local[j]+(v-origin[j])*k:v*k);
 const pick=ears?earLayer:faceLayer;
 const bundles=new Map(),used=new Set([...(s.regions||[]),...(s.motifs||[])].filter(p=>!pick(p)).map(p=>p.bundle).filter(Number.isFinite));
 for(const list of ['motifs','regions']){
  const srcLayers=(donor[list]||[]).filter(pick);
  const out=(s[list]||[]).filter(p=>!pick(p));
  const taken=new Set(out.map(p=>p.id));
  for(const original of srcLayers){
   const q=structuredClone(followed(src,original));if(q.detached)continue;
   delete q.pins;q.center=copyCoords(q.center);
   for(const key of ['width','height','depth','size','radius','blend','faceH','faceShift'])
    if(Number.isFinite(q[key]))q[key]*=k;
   if(q.loop)q.loop=q.loop.map(row=>row.map(v=>v*k));
   if(list==='regions'){
    if(taken.has(q.id))q.id=Math.max(0,...taken)+1;
    taken.add(q.id);
   }
   if(q.bundle){
    if(!bundles.has(q.bundle)){
     const id=used.has(q.bundle)?Math.max(...used)+1:q.bundle;
     bundles.set(q.bundle,id);used.add(id);
    }
    q.bundle=bundles.get(q.bundle);
   }
   attachLayer(dst,q);out.push(q);
  }
  s[list]=out;
 }
 s.partSerial=Math.max(s.partSerial||0,...used);
}
function copyEars(s,from){
 if(!hasEars(s)||!hasEars(from))throw Error('耳のある動物同士で組み合わせてください。');
 const a=from.blobs[1],b=s.blobs[1],k=b[3]/a[3];
 for(const i of [3,4])s.blobs[i]=from.blobs[i].map((v,j)=>j<3?b[j]+(v-a[j])*k:v*k);
 if(from.ears)s.ears=structuredClone(from.ears);else delete s.ears;
 setOption(s,'ear',earType(from));
 transplant(s,from,true);
}
export function replaceEars(s,name){
 requireFigure(s);attachLayers(s,organicProfile(s));
 const map={original:s.animal||'cub',round:'cub',lop:'dog',cat:'cat',long:'rabbit'};
 if(!Object.hasOwn(map,name))throw Error('耳の種類を選んでください。');
 copyEars(s,organicPreset(map[name]));setOption(s,'ear',name);
 colorRegions(s);
}
function copyFace(s,from){
 if(bird(s)!==bird(from))throw Error('くちばしのある顔は鳥どうしで組み合わせます。');
 if(ratio(s,'head')!==ratio(from,'head'))proportion(s,'head',ratio(from,'head'));
 const a=from.blobs[1],b=s.blobs[1],k=b[3]/a[3];
 b[4]=a[4]*k;b[5]=a[5]*k;
 const ids=bird(s)?[2,3,4]:[2];
 for(const i of ids)s.blobs[i]=from.blobs[i].map((v,j)=>j<3?b[j]+(v-a[j])*k:v*k);
 for(const key of contourKeys)setOption(s,key,from.outfit?.[key]||0);
 transplant(s,from,false);
}
function copyBody(s,from){
 const pose=from.quickPose?.name??'stand';
 if(!poseAvailable(s))throw Error('作例の腕と脚の構成を保ったまま、体を取り込んでください。');
 quickPose(s,'stand');
 for(const k of ratioKeys)if(ratio(s,k)!==ratio(from,k))proportion(s,k,ratio(from,k));
 const k=rigWidth(s)/rigWidth(from);
 for(let i=3;i<6;i++)s.blobs[0][i]=from.blobs[0][i]*k;
 if(from.limbRatios)s.limbRatios=structuredClone(from.limbRatios);else delete s.limbRatios;
 for(const key of ['tail','wings'])setOption(s,key,from.outfit?.[key]||(key==='tail'?'original':'none'));
 bindRoots(s);quickPose(s,pose);
}
export function composeFigure(s,{body,face,ears}){
 requireFigure(s);
 const source=[body,face,ears].filter(Boolean);
 if(!source.length||!source.every(canDress))throw Error('保存した動物の案から、使いたい部分を選びます。');
 attachLayers(s,organicProfile(s));
 if(body)copyBody(s,body);
 if(face)copyFace(s,face);
 if(ears)copyEars(s,ears);
 if(body||face)delete s.stylization;
 organicProfile(s);colorRegions(s);
}
