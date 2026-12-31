import {scaleHome} from './organic-posture.js';
import {quickPose,scaleNeutral} from './organic-quick-pose.js';
import {organicProfile,numberIn} from './organic-profile.js';
import {bindRoots,currentRow} from './organic-edit.js';
import {identity,poses} from './organic-pose-bank.js';
import {attachLayers} from './organic-follow.js';
import {dollGuides} from './organic-doll.js';
import {joints} from './organic-joints.js';
import {articulationPlan,dimensions} from './organic-articulation-plan.js';
import {button,expander,group,note,range,textField,toggle} from './organic-fields.js';

const curves=s=>[s.points||[],s.blobs||[],...(s.branches||[]).map(b=>b.points)];
const layers=s=>[...s.pillow?[s.pillow]:[],...s.regions||[],...s.motifs||[],...s.cuts||[],...s.surface||[],...s.maskStack||[],...s.guards||[]];
const xyz=(p,k)=>p?.map((v,i)=>i<3?v*k:v);
const sizes=(obj,keys,k)=>{for(const key of keys.split(' '))if(Number.isFinite(obj?.[key]))obj[key]*=k;};
function sizeLayer(r,k){
 sizes(r,'width height depth size radius radiusY corner wallTarget fade spacing blend edge faceH faceShift',k);
 if(r.flow)sizes(r,'reach',k);
 for(const key of ['delta','diameters'])if(r[key])r[key]=xyz(r[key],k);
 if(r.widths)r.widths=r.widths.map(w=>w*k);
 if(r.loop)r.loop=r.loop.map(p=>xyz(p,k));
 if(r.flow)r.flow=r.flow.map(path=>path.map(p=>xyz(p,k)));
}
function editable(s){
 return !s.equations&&!s.targets?.length&&s.mode==='shape'&&(s.meshSource||s.pillow||s.outlines||curves(s).some(a=>a.length));
}
function usable(s){
 if(!editable(s))throw Error('点や楕円体、輪郭から作った形を選んでください。');
 if(s.locks?.length)throw Error('固定した点があります。「移動」で固定を外してから調整してください。');
}
function check(s){
 organicProfile(s);
 try{articulationPlan(s);}catch(e){throw Error(e.message+' 倍率や関節位置を調整してください。');}
}
// Scale in world millimetres. Never scale axes, image pixels, fit presets,
// ratios, nozzle size, or the contact midplane of two mirrored branches twice.
export function resizeOrganic(s,factor,keep=true){
 usable(s);
 const k=numberIn(factor,.25,4,'倍率'),rig=identity(s);
 if(k===1)return;
 if(s.meshSource){
  s.meshSource.vertices=s.meshSource.vertices.map(v=>v*k);
  if(s.meshSource.master)s.meshSource.master.scale=(s.meshSource.master.scale||1)*k;
 }
 scaleNeutral(s.quickPose,k);scaleHome(s,k);
 for(const rows of curves(s))for(const p of rows)for(let j=0;j<p.length;j++)p[j]*=k;
 for(const b of s.branches||[])for(const a of [b.anchor,b.endAnchor])if(a?.offset)a.offset=xyz(a.offset,k);
 sizes(s,'floorZ blend',k);sizes(s.plane,'offset',k);sizes(s.outlines,'width height depth z',k);
 for(const r of layers(s)){
  sizeLayer(r,k);
  for(const key of ['center','pivot'])if(r[key])r[key]=xyz(r[key],k);
  if(r.path)r.path=r.path.map(p=>xyz(p,k));
  for(const p of r.pins||[])if(p){p.o=xyz(p.o,k);p.r=xyz(p.r,k);}
 }
 for(const p of poses(s))if(p.rig===rig){
  p.rows=p.rows.map(rows=>rows.map(a=>xyz(a,k)));p.ends=p.ends.map(ends=>ends.map(a=>a?xyz(a,k):null));
  sizes(p,'floor',k);p.rig=identity(s);
 }
 for(const g of s.separations||[])if(g.pair==='manual'){
  g.center=xyz(g.center,k);sizes(g,'length depth',k);
 }
 for(const j of joints(s))j.center=xyz(j.center,k);
 for(const j of s.articulations||[]){
  const d=dimensions(j);
  j.center=xyz(j.center,k);
  if(!keep){j.diameter=d.diameter*k;j.wall=d.wall*k;sizes(j,'adjust reach',k);}
  // Span is the width of the cut through the limb, never a socket diameter.
  if(j.span)j.span=j.span.map(v=>v*k);
 }
 bindRoots(s);check(s);
}
const names={head:'頭の大きさ',shoulder:'肩幅',trunk:'胴の長さ',arms:'腕の長さ',legs:'脚の長さ',belly:'お腹のふくらみ'};
function anatomy(s){
 const b=s.blobs||[],a=s.branches||[];
 const doll=!!dollGuides(s).length||s.figureGuide==='stance'&&!!s.quickPose;
 const cub=!doll&&b.length>=6&&(s.figureGuide==='cub'||a[0]?.name==='右脚'&&a[1]?.name==='左脚'&&a[2]?.name==='腕');
 const ids=re=>a.flatMap((r,i)=>re.test(r.name||'')?[i]:[]);
 const arms=doll?[0]:ids(/腕|うで|arm|翼/i),legs=doll?[1]:ids(/脚|足|あし|leg/i);
 return {doll,cub,arms,legs,head:!!b[1],shoulder:!!arms.length,belly:!!b[0],trunk:!!b[0],faces:cub?[1,2,3,4]:[1]};
}
function ratio(s,key){
 const value=s.proportions?.[key];
 return Number.isFinite(value)&&value>=60&&value<=150?value:100;
}
const stretch=(p,origin,k,axes=[0,1,2])=>{for(const j of axes)p[j]=origin[j]+(p[j]-origin[j])*k;};
function adjustRows(s,rig,key,k,onlyPositions=false){
 const {arms,legs,doll,faces,cub}=rig;
 const b=s.blobs,a=s.branches||[],torso=b[doll?2:0],stomach=b[doll?3:0];
 const size=(p,...keys)=>{if(!onlyPositions)for(const i of keys)p[i]*=k;};
 const stamp=a.map(q=>q.points[0].slice(0,3));
 const moveHead=fn=>{for(const i of faces)if(b[i])fn(b[i]);};
 if(key==='head'){
  const pivot=b[1].slice(0,3);pivot[2]-=b[1][5]*.5;
  moveHead(p=>{stretch(p,pivot,k);size(p,3,4,5);});
 }else if(key==='belly')size(stomach,3,4);
 else if(key==='trunk'){
  const origin=b[0].slice(0,3);
  if(!doll)origin[2]-=b[0][5]*.25;
  const old=(doll?b[4]:b[1])?.[2];
  if(doll){
   for(const i of [2,3,4])stretch(b[i],origin,k,[2]);
   size(stomach,5);size(torso,5);b[1][2]+=b[4][2]-old;
  }else{
   stretch(torso,origin,k,[2]);size(torso,5);
   if(b[1])moveHead(p=>{p[2]+=(old-origin[2])*(k-1);});
   for(const i of arms)if(a[i].anchor?.offset)a[i].anchor.offset[2]*=k;
  }
 }else if(key==='shoulder'){
  size(torso,3);
  for(const i of arms){
   const q=a[i],root=q.points[0],dx=(root[0]-torso[0])*(k-1);
   if(q.anchor){q.anchor.offset??=[0,0,0];q.anchor.offset[0]+=dx;}
   else for(const p of q.points)p[0]+=dx;
  }
 }else if(key==='arms'){
  for(const i of arms){
   const rows=a[i].points,from=doll?1:0;
   for(const p of rows.slice(from+1))stretch(p,rows[from],k);
  }
 }else if(key==='legs'){
  const rise=Math.max(...legs.map(i=>a[i].points[0][2]-a[i].points.at(-1)[2]))*(k-1);
  // Extend up from the ankle. Keep both foot tips at their old height.
  b.forEach((p,i)=>{if(!doll||i!==5&&i!==6)p[2]+=rise;});
  for(const i of legs){
   const path=a[i].points,dz=path[0][2]-path.at(-1)[2];
   for(const [j,p] of path.entries())p[2]+=rise*(Math.abs(dz)>.001?(p[2]-path.at(-1)[2])/dz:1-j/(path.length-1));
   stamp[i][2]+=rise;
  }
 }
 // Carry child branches with their root, before binding the next child.
 for(const [i,q] of a.entries())if(q.anchor){
  const root=currentRow(s,q.anchor);
  if(!root)continue;
  const delta=stamp[i].map((x,j)=>root[j]+(q.anchor.offset?.[j]??0)-x);
  for(const p of q.points)for(let j=0;j<3;j++)p[j]+=delta[j];
 }
 bindRoots(s);
}
export function proportion(s,key,value){
 usable(s);
 if(s.limbRatios?.[key]){
  delete s.limbRatios[key];if(!Object.keys(s.limbRatios).length)delete s.limbRatios;
 }
 if(s.quickPose&&['legs','arms','shoulder','trunk'].includes(key)){
  const {name}=s.quickPose;
  quickPose(s,'stand');proportion(s,key,value);quickPose(s,name);return;
 }
 const rig=anatomy(s);
 if(!Object.hasOwn(names,key)||!(Array.isArray(rig[key])?rig[key].length:rig[key]))throw Error('この体型に対応する点や枝がありません。');
 const k=numberIn(value,60,150,'体型（%）')/ratio(s,key);
 if(k===1)return;
 attachLayers(s,organicProfile(s));
 const old=dollGuides(s);
 for(const p of poses(s))if(p.rig===identity(s)){
  const other=structuredClone({points:s.points,blobs:s.blobs,branches:s.branches});
  curves(other).forEach((rows,i)=>rows.forEach((pt,j)=>pt.splice(0,3,...p.rows[i][j])));
  other.branches?.forEach((q,i)=>['anchor','endAnchor'].forEach((v,j)=>{if(q[v])q[v].offset=p.ends[i][j]||[0,0,0];}));
  adjustRows(other,rig,key,k,true);
  p.rows=curves(other).map(rows=>rows.map(r=>r.slice(0,3)));
  p.ends=(other.branches||[]).map(q=>[q.anchor?.offset||null,q.endAnchor?.offset||null]);
 }
 adjustRows(s,rig,key,k);
 const next=dollGuides(s);
 for(const j of s.articulations||[]){
  const i=old.findIndex(o=>o.kind===j.kind&&(o.center[0]===0||Math.sign(o.center[0])===Math.sign(j.center[0])));
  if(i>=0){
   j.center=j.center.map((v,m)=>v+next[i].center[m]-old[i].center[m]);
   if(j.span&&old[i].span&&j.span.every((v,n)=>Math.abs(v-old[i].span[n])<.01))j.span=next[i].span;
  }
 }
 if(key==='head')for(const r of layers(s)){
  if(r.pins?.some(p=>p&&rig.faces.some(i=>p.key==='blob'+i)))sizeLayer(r,k);
 }
 s.proportions={...s.proportions,[key]:value};
 check(s);
}
export function proportionsPanel(s,t){
 if(!editable(s))return '';
 const a=anatomy(s),dims=dollGuides(s).length||a.cub||a.head;
 const sliders=dims?Object.entries(names).filter(([k])=>Array.isArray(a[k])?a[k].length:a[k])
  .map(([k,label])=>range('body-'+k,label,ratio(s,k),k==='legs'||k==='trunk'?80:70,130,1,' %')).join(''):'';
 const height=a.head?s.blobs[1][2]+s.blobs[1][5]/2-(s.floorZ??Math.min(...curves(s).flat().map(p=>p[2]-(p[5]??p[3])/2))):0;
 const hint=height>0?'縦の目安 約 '+(height/s.blobs[1][5]).toFixed(1)+' 頭身。':'';
 return (sliders?expander(t,'shape','体型と頭身',note(hint+(a.doll||a.cub?'':'1番の楕円体を胴、2番を頭として調整します。'))+sliders+group(button('bodyReset','体型を100%に戻す')),a.doll||a.cub):'')+
  expander(t,'resize','全体を拡大・縮小',textField('bodyScale','現在の大きさに対する倍率（%）',t.bodyScale??100,'min="25" max="400"')+
   toggle('bodyKeep','球・受け口・すき間・根元の寸法を固定',t.bodyKeep!==false)+
   note('中心位置は形に合わせて移動します。角ピンは常に同じ寸法です。')+group(button('bodyResize','倍率を適用')));
}
export function resetProportions(s){
 for(const k of Object.keys(names))if(s.limbRatios?.[k]||ratio(s,k)!==100)proportion(s,k,100);
}
