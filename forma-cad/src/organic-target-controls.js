import {hangingEars} from './organic-wardrobe.js';
import {organicProfile} from './organic-profile.js';
import {baseAt,hitPart} from './organic-parts.js';
import {earAxes,hasEars,bird} from './organic-animals.js';
import {attachLayer,attachLayers,followed} from './organic-follow.js';
import {changeFace,faceState} from './organic-face.js';
import {side} from './organic-shapes.js';
import {splitAllowed,partIndex,sideIndex,sideRatio} from './organic-side-edit.js';
import {unpair} from './organic-unpair.js';
import {proportion} from './organic-proportions.js';

const rnd=x=>Math.round(x*100)/100;
const mm=(id,title,value,min,max)=>[id,title,rnd(value),Math.min(rnd(value),rnd(min)),Math.max(rnd(value),rnd(max)),.01,'mm'];
const percent=(id,title,x,min=80,max=120)=>[id,title,Math.round(x),min,max,1,'%'];
const figure=s=>['stance','cub'].includes(s.figureGuide)&&s.blobs?.length>=5;
const enabled=s=>s.mode==='shape'&&!s.targets?.length&&!s.locks?.length&&!s.equations;
export function targetNames(s){
 if(!enabled(s))return {};
 const f=faceState(s),names={};
 if(figure(s)){
  Object.assign(names,{head:'頭',belly:'おなか'});
  if(hasEars(s))names.ears='両耳';
  if(s.branches?.length>=2){
   names.arms=bird(s)?'翼':'腕';names.legs='脚';
  }
  if(s.figureGuide==='cub'&&s.blobs[5])names.tail='しっぽ';
 }
 if(f.eyes.length){
  names.eyes='目';if(f.nose)names.nose=bird(s)?'くちばし':'鼻';
  names.mouth='口';
 }
 return names;
}
export function hitTarget(s,hit,motion){
 if(!enabled(s)||!hit)return '';
 const item=hitPart(s.monochrome?{...s,monochrome:false}:s,hit,motion);
 const [type,index]=item?.key.split('.')||[],i=Number(index),part=s[type]?.[i];
 const names=targetNames(s),name=part?.name||'';
 if(part){
  if(names.eyes&&(part.motif==='eye'||/目|瞳|eye/i.test(name)))return 'eyes';
  if(names.nose&&(['nose','beak'].includes(part.motif)||/鼻|くちばし/.test(name)))return 'nose';
  if(names.ears&&/耳/.test(name))return 'ears';
  if(names.mouth&&part.faceMouth)return 'mouth';
  if(names.belly&&/おなか|胸/.test(name))return 'belly';
  if(names.legs&&/脚|足/.test(name))return 'legs';
  if(names.arms&&/腕|翼/.test(name))return 'arms';
  if(names.tail&&/しっぽ/.test(name))return 'tail';
  if(type==='branches'&&!figure(s))return 'branch-'+i;
 }
 const b=baseAt(s,hit);
 if(figure(s)){
  if(b?.kind==='blobs'){
   if(b.i===1)return 'head';
   if(s.figureGuide==='stance')return b.i>=5?'legs':'belly';
   if(b.i===5)return 'tail';
   if(b.i===3||b.i===4)return names.ears?'ears':'head';
   return b.i===0?'belly':'head';
  }
  const [x,,z]=hit.point;
  if(names.ears&&z>s.blobs[1][2]+s.blobs[1][5]*.26&&Math.abs(x)>s.blobs[1][3]*.25)return 'ears';
  return z>s.blobs[1][2]-s.blobs[1][5]*.45?'head':'belly';
 }
 return b?b.kind+'-'+b.i:'';
}
export function targetRanges(s,id,which='both'){
 if(!id||!enabled(s))return [];
 const {eyes,nose,mouth}=faceState(s),a=eyes.find(q=>partIndex(q.center[0])===sideIndex(which))||eyes[0],size=a?.q.size||a?.q.width;
 const ratio=(key,title)=>percent('part-'+key,title,['legs','arms'].includes(key)?sideRatio(s,key,sideIndex(which)):(s.proportions?.[key]??100),60,150);
 if(id==='eyes'&&a){
  const div=which==='both'?1:2,gap=Math.abs(side(s,a.center))*2;
  return [mm('face-size','目の大きさ',size,Math.max(.5,size*.58),size*1.5),
   mm('face-gap',which==='both'?'両目の間隔':'中心からの距離',gap/div,Math.max(size*1.1,gap*.65)/div,gap*1.3/div),
   mm('face-height','目の高さ調整',a.q.faceShift??0,-size*.72,size*.72),
   percent('face-opening','まぶたの開き',(a.q.opening??1)*100,0,130)];
 }
 if(id==='mouth'&&a)return [percent('face-corner','口角',(mouth?.q.corner??0)*100,-100,100)];
 if(id==='nose'&&nose)return [percent('face-reach',bird(s)?'くちばしの長さ':'鼻の出っ張り',(nose.q.reach??1)*100,25,220)];
 if(figure(s)){
  if(id==='head')return [ratio('head','頭の大きさ')];
  if(id==='belly')return [ratio('belly','おなかの丸み'),ratio('trunk','胴の長さ')];
  if(id==='arms')return [ratio('arms',bird(s)?'翼の長さ':'腕の長さ'),...which==='both'?[ratio('shoulder','肩幅')]:[]];
  if(id==='legs')return [ratio('legs','脚の長さ')];
  if(id==='ears'&&hasEars(s)){
   const e={...s.ears,...s.ears?.[which==='left'?'left':'right']};
   return [percent('ear-length','耳の長さ',e.length??100,75,140),percent('ear-size','耳の大きさ',e.size??100,75,130),
    percent('ear-rise','耳の高さ',e.rise??100,80,125),
    ['ear-angle','耳の傾き',e.angle??0,-32,38,1,'°']];
  }
  if(id==='tail'&&s.blobs?.[5])return [percent('tail-size','しっぽの太さ',s.tailSize??100,70,140)];
 }
 const [kind,idx]=id.split('-'),p=kind==='branch'?s.branches?.[+idx]?.points.at(-1):s[kind]?.[+idx];
 if(!['blobs','points','branch'].includes(kind)||!p)return [];
 return p.slice(3).map((v,j)=>mm('direct-'+id+'-'+(j+3),kind==='blobs'?['幅','奥行き','高さ'][j]:'選んだ部分の太さ',v,Math.max(.2,v*.5),v*1.8));
}

function changeEars(s,prop,value,which){
 const e=s.ears??={};
 const patch=r=>r.earPatch||/耳/.test(r.name||'');
 attachLayers(s,organicProfile(s));
 if(which!=='both'){
  const keys=(s.regions||[]).flatMap((r,i)=>r.mirror&&patch(r)?['regions.'+i]:[]);
  if(keys.length)unpair(s,{partKeys:keys});
 }
 const orig=organicProfile(s);
 const paint=(s.regions||[]).filter(patch).map(r=>[r,followed(orig,r)]);
 const sign=hangingEars(s)?-1:1,changed=new Map();
 for(const [i,name] of [[3,'right'],[4,'left']]){
  if(which!=='both'&&which!==name)continue;
  const b=s.blobs[i],old=earAxes(s,i),prior=e[name]?.[prop]??e[prop]??(prop==='angle'?0:100);
  const k=prop==='size'?value/prior:1,length=prop==='length'?value/prior:1;
  const oldLength=(e[name]?.length??e.length??100)/100;
  const oldSize=(e[name]?.size??e.size??100)/100;
  const span=b[5]/(oldSize*oldLength);
  (e[name]??={})[prop]=value;
  const axes=earAxes(s,i);
  if(prop==='rise')b[2]+=(value-prior)*.004*s.blobs[1][5];
  // Use the same neutral length at both ends of an edit. Size, tilt and
  // length can be undone in any order without accumulating positional drift.
  if(prop==='angle'||prop==='length'){
   const anchor=t=>span*(.27+.38*(t-1))*sign;
   for(const j of [0,2])b[j]+=axes[2][j]*anchor(oldLength*length)-old[2][j]*anchor(oldLength);
  }
  if(prop==='size')for(let j=3;j<6;j++)b[j]*=k;
  if(prop==='length')b[5]*=length;
  changed.set(i,{k,length,angle:Math.atan2(axes[2][0],axes[2][2])-Math.atan2(old[2][0],old[2][2])});
 }
 if(which==='both'){
  e[prop]=value;
  for(const name of ['left','right']){
   delete e[name][prop];if(!Object.keys(e[name]).length)delete e[name];
  }
 }
 const info=organicProfile(s);
 for(const [r,q] of paint){
  const i=q.center[0]<0?4:3;if(!changed.has(i))continue;
  const {k,length,angle}=changed.get(i),b=s.blobs[i],off=q.center.map((x,j)=>x-orig.ellipsoids[i][j]);
  const c=Math.cos(angle),a=Math.sin(angle);
  r.center=[b[0]+k*(off[0]*c+off[2]*a),b[1]+k*off[1],b[2]+k*(-off[0]*a+off[2]*c)];
  r.right=earAxes(s,i)[0];
  for(const f of ['width','height','depth'])if(r[f]!=null)r[f]*=k;
  if(r.height!=null)r.height*=length;
  if(r.loop)r.loop=r.loop.map(([x,y])=>[x*k,y*k*length]);
  attachLayer(info,r);
 }
}
function adjustEye(s,mesh,field,v,which){
 let scope='both';
 if(which!=='both'){
  const eyes=faceState(s).eyes,keys=eyes.filter(a=>a.p.mirror).map(a=>a.key);
  if(keys.length)unpair(s,{partKeys:keys});
  const eye=faceState(s).eyes.find(e=>partIndex(e.center[0])===sideIndex(which));
  if(!eye)throw Error('選んだ側に目が見つかりません。');
  scope=eye.key;
 }
 return changeFace(s,mesh,field,v,scope);
}
function lengthen(s,id,value,which){
 if(which==='both'){
  if(s.limbRatios){delete s.limbRatios[id];if(!Object.keys(s.limbRatios).length)delete s.limbRatios;}
  return proportion(s,id,value);
 }
 const pair=[sideRatio(s,id,0),sideRatio(s,id,1)];
 pair[sideIndex(which)]=value;
 if(pair[0]===pair[1])return lengthen(s,id,value,'both');
 (s.limbRatios??={})[id]=pair;organicProfile(s);
}
export function changeTarget(s,mesh,id,key,value,which='both'){
 if(which!=='both'&&(!['left','right'].includes(which)||!splitAllowed(s,id)))throw Error('この部分は左右一緒に調整してください。');
 const range=targetRanges(s,id,which).find(r=>r[0]===key);
 if(!range||!Number.isFinite(value)||value<range[3]||value>range[4])throw Error('選んだ部分の範囲内で指定してください。');
 const [kind,field,index,axis]=key.split('-');
 if(kind==='face')return adjustEye(s,mesh,field,range[6]==='%'?value/100:field==='gap'&&which!=='both'?value*2:value,which);
 if(kind==='part')return ['arms','legs'].includes(field)?lengthen(s,field,value,which):proportion(s,field,value);
 if(kind==='ear')changeEars(s,field,value,which);
 if(kind==='tail'){
  const k=value/(s.tailSize??100);s.tailSize=value;
  for(let i=3;i<6;i++)s.blobs[5][i]*=k;
  for(const b of s.branches||[])if(b.anchor?.kind==='blobs'&&b.anchor.i===5)for(const row of b.points)row[3]*=k;
 }
 if(kind==='direct'){
  const p=field==='branch'?s.branches[+index].points.at(-1):s[field][+index];
  p[+axis]=value;
 }
 organicProfile(s);
}
