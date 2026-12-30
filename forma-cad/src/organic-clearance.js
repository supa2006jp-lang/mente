import {Vector3} from 'three';
import {button,group,select,textField,expander,note,safe} from './organic-fields.js';
import {mirrorRow,mirrorVector} from './organic-shapes.js';
import {organicProfile,numberIn} from './organic-profile.js';

const v=p=>new Vector3(...p);
const sideChoices=[['X','左右（X）'],['Y','前後（Y）'],['Z','上下（Z）']];
const label=(s,i)=>s.branches?.[i]?.name||('枝 '+(i+1));
function pairs(s){
 const out=[],list=s.branches||[];
 for(const [i,b] of list.entries()){
  const name=label(s,i);
  if(s.blobs?.length)out.push([i+'-body',name+' と 胴']);
  if(b.mirror??s.symmetric)out.push([i+'-mirror',name+' の左右']);
  for(let j=i+1;j<list.length;j++)out.push([i+'-'+j,name+' と '+label(s,j)]);
 }
 const def=out.findIndex(([k,n])=>/脚|足/.test(n)&&!k.endsWith('body'));
 if(def>0)out.unshift(...out.splice(def,1));
 return [...out,['manual','位置と範囲を指定（指など）']];
}
export function gapHandles(s,t,view){
 if(!t.gapGuide||t.panel!=='base'&&!(t.route==='existing'&&t.panel==='surface'))return;
 const copy={...s,separations:[]};
 let boxes;
 try{addGap(copy,t);boxes=gapPlan(copy);}catch{return;}
 for(const {center,normal,along,mm,length,depth} of boxes){
  const c=v(center),x=v(along),n=v(normal),y=n.clone().cross(x);
  const point=(a,b,d)=>c.clone().addScaledVector(x,a*length*.5).addScaledVector(y,b*depth*.5).addScaledVector(n,d*mm*.5).toArray();
  for(const d of [-1,1])view.boundary([point(1,1,d),point(1,-1,d),point(-1,-1,d),point(-1,1,d),point(1,1,d)],0xde4672);
  view.indicate([center]);
 }
}
function labelFor(s,g){return pairs(s).find(([id])=>id===g.pair)?.[1]||'枝を選び直してください';}
function at(path,u){
 const x=(path.length-1)*u,i=Math.floor(x);
 return path[i].map((a,k)=>a+((path[i+1]||path[i])[k]-a)*(x-i));
}
// One finite oriented slot, deliberately ending before the common root.
// The same frame is used by the preview mesh and by the final solid cut.
function branchGap(s,g,tracks){
 const [a,b]=g.pair.split('-'),track=tracks.find(t=>t.key==='arm'+a)?.path;
 const u=numberIn(g.start,5,95,'根元を残す割合')/100;
 const other=b==='body'?null:tracks.find(t=>t.key==='arm'+(b==='mirror'?a+'m':b))?.path;
 if(!track||b!=='body'&&!other)throw Error('すき間の対象の枝がありません。設定を削除して選び直してください。');
 const row=t=>{
  const p=at(track,t);
  if(other)return [p,at(other,t)];
  const anchor=s.branches[+a].anchor,body=s.blobs[anchor?.kind==='blobs'?anchor.i:0];
  if(!body)throw Error('胴に使う楕円体を選び直してください。');
  const dx=p[0]-body[0],dy=p[1]-body[1],h=Math.max(.1,Math.hypot(dx,dy));
  const edge=Math.sqrt(Math.max(.01,1-((p[2]-body[2])*2/body[5])**2))/Math.hypot(dx/h/body[3],dy/h/body[4]);
  return [p,[body[0],body[1],p[2],edge]];
 };
 const seam=([p,q])=>{
  const cross=v(p).sub(v(q)),dist=cross.length();
  const mid=v(p).lerp(v(q),.5);
  const x=Math.min(dist*.45,Math.abs(q[3]-p[3])*.25);
  return mid.addScaledVector(cross.normalize(),x*Math.sign(q[3]-p[3]));
 };
 const p0=row(u),p1=row(1),start=seam(p0),end=seam(p1),along=end.clone().sub(start);
 const [p,q]=row((1+u)/2),normal=v(p).sub(v(q));
 const len=along.length(),span=Math.max(...track.map(p=>p[3]),...(other||[]).map(p=>p[3]));
 if(!other&&Math.abs(p1[0][2]-p0[0][2])<Math.abs(p1[0][0]-p0[0][0])*.35&&normal.length()>span+q[3]/2)
  throw Error('この腕は胴から外へ伸びています。腕を下げるか、すき間の位置を指定してください。');
 along.normalize();normal.addScaledVector(along,-normal.dot(along));
 if(len<.05||normal.length()<.05)throw Error('重なる部分の方向を自動で決められません。「位置と範囲を指定」を選んでください。');
 normal.normalize();
 if(g.mm>=Math.min(p[3],q[3])*.68)throw Error('枝の太さに対してすき間が広すぎます。');
 const extra=span*.77+g.mm,center=start.clone().lerp(end,.5).addScaledVector(along,extra/2);
 const box={center:center.toArray(),normal:normal.toArray(),along:along.toArray(),mm:g.mm,length:len+extra,depth:span*1.6+g.mm};
 if(b!=='mirror'&&(s.branches[a].mirror??s.symmetric)&&(b==='body'||(s.branches[b].mirror??s.symmetric)))
  return [box,{...box,center:mirrorRow(s,box.center),normal:mirrorVector(s,v(box.normal)).toArray(),along:mirrorVector(s,v(box.along)).toArray()}];
 return [box];
}
export function gapPlan(s){
 const gaps=s.separations??[];
 if(!Array.isArray(gaps)||gaps.length>12)throw Error('すき間は12か所まで作れます。');
 if(!gaps.length)return [];
 const choices=pairs(s);let tracks;
 return gaps.flatMap(g=>{
  if(!choices.some(([id])=>id===g?.pair))throw Error('すき間の対象を選び直してください。');
  numberIn(g.mm,.1,20,'最小すき間（mm）');
  if(g.pair!=='manual')return branchGap(s,g,tracks??=organicProfile(s).tracks);
  if(!sideChoices.some(([a])=>a===g.axis)||!Array.isArray(g.center)||g.center.length!==3||g.center.some(q=>!Number.isFinite(q)||Math.abs(q)>20000))throw Error('すき間の中心と向きを確認してください。');
  const i='XYZ'.indexOf(g.axis),axis=n=>new Vector3().setComponent(n,1).toArray();
  return [{center:g.center,normal:axis(i),along:axis((i+1)%3),mm:g.mm,
   length:numberIn(g.length,.1,5000,'範囲'),depth:numberIn(g.depth,.1,5000,'範囲')}];
 });
}
function selection(s,t){
 const a=pairs(s);
 return a.some(([k])=>k===t.gapPair)?t.gapPair:a[0][0];
}
export function gapPanel(s,t){
 const pair=selection(s,t),manual=pair==='manual',idx='XYZ'.indexOf(t.gapAxis);
 const width=(name,j,x)=>textField(name,'XYZ'[(idx+j)%3]+' の範囲（mm）',x);
 return expander(t,'gap','くっつき防止',select('gapPair','離したい部分',pair,pairs(s))+
  textField('gapMm','最小すき間（mm）',t.gapMm,'min="0.1" max="20"')+
  (manual?select('gapAxis','離す方向',t.gapAxis,sideChoices)+
    group(button('gapPick','中心を立体上で選ぶ',t.brush==='gapPick'))+
    group([0,1,2].map(i=>textField('gapC'+i,'中心 '+'XYZ'[i],t['gapC'+i])).join(''))+
    group(width('gapLength',1,t.gapLength)+width('gapDepth',2,t.gapDepth)):
    textField('gapStart','根元を残す割合（%）',t.gapStart,'min="5" max="95"'))+
  note('指定した範囲から材料を削ります。根元を残し、必要な部分まで切れていないかプレビューで確認します。')+
  group(button('gapGuide',t.gapGuide?'範囲を隠す':'削る範囲を見る',!!t.gapGuide)+button('gapApply','すき間を作る'))+(s.separations||[]).map((g,i)=>group(
   '<span>'+safe(labelFor(s,g))+'　'+safe(g.mm)+' mm</span>'+button('gapDelete'+i,'解除'))).join(''));
}
export function addGap(s,t){
 const pair=selection(s,t);
 const g={pair,mm:t.gapMm,...(pair==='manual'?{axis:t.gapAxis,center:[t.gapC0,t.gapC1,t.gapC2],length:t.gapLength,depth:t.gapDepth}:{start:t.gapStart})};
 const rows=s.separations??=[];
 const index=rows.findIndex(q=>q.pair===pair&&(pair!=='manual'||q.axis===g.axis&&q.center.every((x,i)=>x===g.center[i])));
 rows[index<0?rows.length:index]=g;
 gapPlan(s);
}
export const gapDefaults=()=>({gapGuide:false,gapPair:'',gapStart:38,gapMm:.6,gapAxis:'X',gapC0:0,gapC1:0,gapC2:5,gapLength:10,gapDepth:12});
