import {storeMask} from './organic-mask-bank.js';
import {unpair} from './organic-unpair.js';
import {orderedEyes,expressionPanel,expressionOf,blendExpression} from './organic-expressions.js';
import {DoubleSide,Ray,Vector3} from 'three';
import {sculptTree} from './sculpt-surface.js';
import {partRows,newBundle} from './organic-parts.js';
import {attachLayer} from './organic-follow.js';
import {organicProfile} from './organic-profile.js';
import {side,planeOf,mirrorRow} from './organic-shapes.js';
import {colorRegions} from './organic-regions.js';
import {block,button,group,note,range,select,toggle} from './organic-fields.js';

const v=p=>new Vector3(...p);
const settings={smile:[.24,-.24,.32,0],sleep:[0,.16,.04,0],angry:[.61,0,-.23,.43],neutral:[1,0,0,0],wink:[0,-.21,.26,0]};
const label={smile:'笑顔',sleep:'眠り顔',angry:'怒り顔',neutral:'ふつう',wink:'片目を閉じる'};
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const rnd=x=>Math.round(x*100)/100;
const number=(x,name,min,max)=>{if(!Number.isFinite(x)||x<min||x>max)throw Error(name+'を確認してください。');return x;};
export function frontSurface(mesh){
 if(!mesh)throw Error('計算完了後に顔を調整してください。');
 const tree=sculptTree(mesh);
 const bounds=tree.geometry.boundingBox;
 const lo=bounds.min.toArray(),hi=bounds.max.toArray();
 const cast=(x,z)=>{
  const hit=tree.raycastFirst(new Ray(new Vector3(x,lo[1]-1,z),new Vector3(0,1,0)),DoubleSide);
  if(!hit)return null;
  return hit.point.toArray();
 };
 return {cast,lo,hi};
}
const inkId=s=>(s.regionSerial=Math.max(0,Number.isSafeInteger(s.regionSerial)?s.regionSerial:0,...s.regions.map(r=>r.id))+1);
function add(s,k,p){
 (s[k]??=[]).push(p);
 attachLayer(organicProfile(s),p);return p;
}
function positivePlane(s){
 const {n,offset}=planeOf(s);
 if(Math.abs(n[0])<.9999)throw Error('顔の自動配置は「変形」の対称面を YZ にしてから使ってください。');
 return offset/n[0];
}
// Start from a real intersection on the front of the skin. This also works
// on a blank ellipsoid or a shape built from two reference outlines.
export function makeFace(s,mesh,hit){
 const {lo,hi,cast}=frontSurface(mesh),x=positivePlane(s);
 const z=hit?.point?.[2]??(lo[2]+(hi[2]-lo[2])*.68);
 if(!cast(x,z))throw Error('顔の中央を、正面から見て対称面にかかる場所にしてください。');
 const span=Math.min(hi[0]-x,x-lo[0],(hi[2]-lo[2])*.55);
 let half=Math.abs((hit?.point?.[0]??x)-x)||span*.37;
 while(half>.5&&!cast(x+half,z))half*=.86;
 if(half<.6||!cast(x+half,z))throw Error('もう少し広い位置に目を置いてください。');
 const width=half*.57;
 const info=faceState(s);
 for(const eye of [true,false]){
  if(eye?info.eyes.length:info.nose)continue;
  const size=width*(eye?1:1.22),center=cast(x+(eye?half:0),z-(eye?0:width*.83));
  if(!center)throw Error('鼻が届くように、目の位置を高くしてください。');
  const name=eye?'両目':'鼻',bundle=newBundle(s);
  const common={name,bundle,bundleName:name,center,normal:[0,-1,0],right:[1,0,0],mirror:eye};
  add(s,'motifs',{...common,motif:eye?'eye':'nose',size});
  s.regions??=[];
  add(s,'regions',{...common,kind:'oval',width:size,height:size*(eye?.94:.73),depth:size*.43,ink:1,id:inkId(s)});
 }
 colorRegions(s);
}
export function faceState(s){
 const rows=partRows(s).filter(a=>!a.p.hidden&&!a.q.detached);
 const shape=k=>rows.filter(a=>a.k==='motifs'&&a.q.motif===k);
 const eyes=shape('eye');
 if(!eyes.length)eyes.push(...rows.filter(a=>a.k==='regions'&&(a.q.kind==='oval'||a.q.faceH)&&/目|瞳|eye/i.test(a.name)));
 return {rows,eyes,nose:shape('nose')[0]||shape('beak')[0],cheek:shape('cheek')[0],mouth:rows.find(a=>a.p.faceMouth)};
}
function applyRow(s,a,values){
 const p={...a.q,...values};delete p.pins;
 Object.assign(a.p,p);attachLayer(organicProfile(s),a.p);
}
function companion(state,a){
 return a.k==='regions'?a:state.rows.find(r=>r.k==='regions'&&a.p.bundle&&r.p.bundle===a.p.bundle);
}
function arch(width,rise,thickness,tilt=0){
 const line=[],back=[];
 for(let i=0;i<=16;i++){
  const u=(i-8)/8,x=u*width/2,y=width*(rise*(u*u-.5)+tilt*u);
  const d=thickness*(.5-.14*u*u);
  line.push([x,y-d]);back.unshift([x,y+d]);
 }
 return line.concat(back);
}
function eyeControls(s,a,state,params,mesh){
 const ink=companion(state,a),old=a.q;
 const size0=old.size||old.width,sz=params.size??size0;
 const opening=params.opening??old.opening??1,tilt=params.tilt??old.tilt??0,bow=params.bow??old.bow??0;
 const center=[...a.center],up=params.height??old.faceShift??0;
 center[2]+=up-(old.faceShift||0);
 if(params.gap!=null)center[0]=positivePlane(s)+Math.sign(side(s,a.center)*planeOf(s).n[0]||1)*params.gap/2;
 if((params.gap!=null||params.height!=null)&&mesh){
  const {cast}=frontSurface(mesh),at=cast(center[0],center[2]);
  if(!at)throw Error('目の中心が顔から外れます。高さか間隔を小さくしてください。');
  const here=cast(a.center[0],a.center[2]);
  // On a curved head a straight sideways translation can leave the eye in
  // space. Preserve its inset on the skin when crossing a curved surface.
  if(here&&Math.abs(at[1]-a.center[1])>sz*.24)
   center[1]=at[1]+Math.max(-sz*.08,Math.min(sz*.16,a.center[1]-here[1]));
 }
 const diff=v(center).sub(v(a.center)),data={center,opening,bow,tilt,faceShift:up};
 if(a.k!=='regions')applyRow(s,a,{...data,size:sz});
 if(!ink)return;
 const r=ink.q,w=r.width*sz/size0,baseH=(r.faceH??r.height)*sz/size0;
 const height=Math.max(.35,baseH*Math.max(.19,opening));
 const d={...data,center:v(ink.center).add(diff).toArray(),width:w,height,faceH:baseH};
 if(opening<.28||bow||tilt){
  const sign=(center[0]-positivePlane(s))*(r.right?.[0]??1)<0?-1:1;
  d.kind='lasso';d.loop=Array.from({length:36},(_,i)=>{
   const t=i*Math.PI/18,u=Math.cos(t);
   return [w*.5*u,w*(bow*(u*u-.5)+sign*tilt*.5*u)+height*.5*Math.sin(t)];
  });
 }else{d.kind='oval';d.loop=undefined;}
 applyRow(s,ink,d);
}
function mouth(s,mesh,state,corner,corners){
 const a=state.eyes[0],eyeWidth=a.q.size??a.q.width;
 const {cast}=frontSurface(mesh),cx=positivePlane(s);
 const z=state.nose?state.nose.center[2]-.57*state.nose.q.size-1.05:a.center[2]-eyeWidth*1.78;
 const width=Math.max(eyeWidth*1.64,Math.abs(a.center[0]-cx)*1.04);
 const h=Math.max(.86,width*.105),loop=arch(width,corner*.32,h,corners?(corners[1]-corners[0])*.08:0);
 const center=state.mouth?.center||cast(cx,z);
 if(!center)throw Error('口を置く面が見つかりません。目と鼻の高さを調整してください。');
 const y=loop.map(([x,z])=>cast(center[0]+x,center[2]+z)?.[1]).filter(Number.isFinite);
 if(y.length<loop.length)throw Error('口角が輪郭からはみ出します。目の大きさや位置を調整してください。');
 const data={kind:'lasso',faceMouth:true,corner,corners,loop,center,normal:[0,-1,0],right:[1,0,0],depth:Math.max(.9,Math.max(...y)-center[1]+1)};
 if(state.mouth)applyRow(s,state.mouth,data);
 else{
  s.regions??=[];
  add(s,'regions',{...data,name:'口',ink:companion(state,a)?.q.ink||1,id:inkId(s)});
 }
}
export function changeFace(s,mesh,k,value,scope='both'){
 const state=faceState(s),{eyes,nose,cheek}=state,preset=settings[k];
 if(!eyes.length)throw Error('先に「目と鼻を付ける」か「パーツ」で目を追加してください。');
 const targets=scope==='both'?eyes:eyes.filter(a=>a.key===scope);
 if(!targets.length)throw Error('調整する目を選び直してください。');
 if(preset){
  if(k==='wink'&&(targets.length!==1||targets[0].p.mirror))throw Error('「部位」で両側を残して連動を解除し、片側を選んでください。');
  for(const a of targets)eyeControls(s,a,state,{opening:preset[0],bow:preset[1],tilt:preset[3]});
  if(k!=='wink')mouth(s,mesh,state,preset[2]/.34);
 }else if(k==='corner')mouth(s,mesh,state,number(value,'口角',-1,1));
 else if(k==='puff'){
  const amount=number(value,'頬のふくらみ',0,2);
  if(cheek&&!amount)s.motifs.splice(cheek.i,1);
  else if(amount){
   const a=eyes[0],cx=positivePlane(s),w=a.q.size??a.q.width;
   const c=cheek?.center||frontSurface(mesh).cast(cx+(a.center[0]-cx)*1.36,a.center[2]-w*.88);
   if(!c)throw Error('頬が届くように目の間隔を狭めてください。');
   const data={size:w*(.55+amount*.82),puff:amount};
   if(cheek)applyRow(s,cheek,data);
   else add(s,'motifs',{...data,name:'頬',motif:'cheek',center:c,mirror:true,normal:[0,-1,0],right:[1,0,0]});
  }
 }else if(k==='reach'){
  if(!nose)throw Error('「パーツ」から鼻を先に追加してください。');
  applyRow(s,nose,{reach:number(value,'鼻の出っ張り',.25,2.5)});
 }else{
  const limits={opening:[0,1.3],gap:[.2,2000],size:[.5,600],height:[-300,300],tilt:[-.6,.6],bow:[-.35,.35]};
  if(!Object.hasOwn(limits,k))throw Error('顔の項目を選び直してください。');
  for(const a of targets)eyeControls(s,a,state,{[k]:number(value,'目の設定',...limits[k])},mesh);
 }
 organicProfile(s);colorRegions(s);
}
const choices=['smile','sleep','angry','neutral'].map(k=>[k,label[k],settings[k]]);
export function mixFace(s,mesh,keyA,keyB,percent){
 const a=expressionOf(s,choices,keyA),b=expressionOf(s,choices,keyB);
 const state=faceState(s),targets=orderedEyes(state);
 const mixed=blendExpression(a,b,percent/100,targets.length);
 for(const [i,target] of targets.entries()){
  const [opening,bow,tilt]=mixed.eyes[i];
  eyeControls(s,target,state,{opening,bow,tilt},mesh);
 }
 if(mixed.mouth!=null)mouth(s,mesh,state,mixed.mouth);
 else if(state.mouth)s.regions.splice(state.mouth.i,1);
 if(mixed.puff||state.cheek?.q.puff)changeFace(s,mesh,'puff',mixed.puff);
 organicProfile(s);colorRegions(s);
}
export function facePanel(s,t){
 const {eyes,nose,cheek,mouth}=faceState(s);
 if(!eyes.length)return block('顔の位置',note('正面に向けた頭に、左右の目と鼻を付けます。「目の位置を指定」で片方の黒目の中心を押すと、その高さと間隔を使います。')+
  group(button('autoFace','目と鼻を付ける')+button('seedFace',t.seedFace?'指定を中止':'目の位置を指定',!!t.seedFace)));
 const selected=eyes.find(a=>a.key===t.eyeSide),a=selected||eyes[0],q=a.q;
 if(!selected)t.eyeSide='both';
 const size=q.size??q.width,width=Math.abs(side(s,a.center))*2;
 const slider=(k,n,value,min,max,step=.1,unit=' mm')=>range('face-'+k,n,rnd(value),Math.min(min,value),Math.max(max,value),step,unit);
 const percent=(k,n,value,min=-100,max=100)=>slider(k,n,Math.round(value*100),min,max,1,' %');
 return block('表情', (eyes.length>1?select('eyeSide','調整する目',selected?.key||'both',[['both','両目'],...eyes.map(e=>[e.key,e.name+' ・ X '+rnd(e.center[0])])]):'')+
  group(Object.entries(label).filter(([k])=>k!=='wink'||selected&&!selected.p.mirror).map(([k,n])=>button('mood-'+k,n)).join(''))+
  note('まぶたと口角は個別に微調整できます。目の形に色が付いていれば一緒に変わります。'))+
  expressionPanel(s,t,choices)+block('目のバランス',slider('gap','左右の間隔',width,Math.max(.3,size*.8),Math.max(size*4,width*1.32))+
   slider('height','高さの調整',q.faceShift||0,-size,size)+slider('size','大きさ',size,Math.max(.5,size*.4),size*1.8)+
   percent('opening','まぶたの開き',q.opening??1,0,130)+percent('tilt','目尻の傾き',q.tilt||0,-60,60)+percent('bow','まぶたの丸み',q.bow||0,-35,35)+
   (q.mirror?group(button('singleEye','両目を分けて片方ずつ編集')):''))+
  block('鼻・頬・口',(nose?percent('reach','鼻の出っ張り',nose.q.reach??1,25,250):group(button('autoFace','鼻を追加')))+
   percent('puff','頬のふくらみ',cheek?.q.puff||0,0,200)+percent('corner','口角',mouth?.q.corner||0)+
   (mouth?group(button('removeMouth','口を外す')):'')+note('口は目と同じ色で作ります。1つ前の表情には「元に戻す」で戻れます。'));
}

// Face handles operate in millimetres in the same front projection used
// for casting the original eye, nose and mouth onto the skin.
export const detailNames={brow:'眉毛',lid:'まぶた',corner:'口角',puff:'ほっぺ'};
const halfOf=(rows,cx,sign)=>rows.find(a=>(a.center[0]-cx)*sign>0)||rows.find(a=>a.q.mirror);
const feature=(state,name)=>state.rows.filter(p=>p.k==='motifs'&&p.q.motif===name);
export function faceKnobs(s){
 const state=faceState(s),cx=positivePlane(s);
 if(!state.eyes.length)throw Error('「目と鼻を付ける」で目を作ってから調整してください。');
 if(s.kit?.parts?.includes('face'))throw Error('交換式の顔を外すと、顔の細部を本体に作れます。');
 const a=state.eyes[0],w=a.q.size||a.q.width;
 const lip=state.mouth,z=lip?.center[2]??(state.nose?state.nose.center[2]-.57*state.nose.q.size-1.05:a.center[2]-w*1.78);
 const width=lip?.q.loop?.[0]?Math.abs(lip.q.loop[0][0])*2:Math.max(w*1.64,Math.abs(a.center[0]-cx)*1.04);
 const span=Math.abs(a.center[0]-cx),hz=a.center[2];
 const knobs=[];
 for(const sign of [-1,1]){
  const p=halfOf(state.eyes,cx,sign)||a,ex=Math.abs(p.center[0]-cx);
  const brow=halfOf(feature(state,'brow'),cx,sign),cheek=halfOf(feature(state,'cheek'),cx,sign);
  const corner=lip?.q.corners?.[sign<0?0:1]??lip?.q.corner??0;
  const put=(k,x,y,v,t=0)=>knobs.push({k,sign,p:[cx+sign*x,p.center[1],y],v,t});
  put('brow',ex,brow?.center[2]??p.center[2]+w*1.37,brow?.q.lift??1.37,brow?.q.tilt??0);
  put('lid',ex,p.center[2]+(p.q.opening??1)*w*.3,p.q.opening??1);
  put('corner',width*.5,z+corner*width*.16,corner);
  put('puff',ex*1.42+(cheek?.q.puff||0)*w*.25,cheek?.center[2]??p.center[2]-w*.92,cheek?.q.puff||0);
 }
 return {knobs,center:[cx,a.center[1],hz-.35*w],width:w,span:Math.max(w*5.4,span*3.4)};
}
function browAt(s,cast,sign,lift,tilt,mirror){
 const cx=positivePlane(s),state=faceState(s),eye=halfOf(state.eyes,cx,sign)||state.eyes[0];
 const w=eye.q.size||eye.q.width,x=cx+sign*Math.abs(eye.center[0]-cx),z=eye.center[2]+w*lift;
 const at=cast(x,z);
 if(!at)throw Error('眉毛を顔の内側に戻してください。');
 const size=1.37*w,loop=arch(size,-.1,Math.max(.9,size*.19),tilt*sign*.5);
 const ys=loop.map(([u,d])=>cast(x+u,z+d)?.[1]);
 if(!ys.every(Number.isFinite))throw Error('眉毛がはみ出します。少し下げてください。');
 const prior=halfOf(feature(state,'brow'),cx,sign);
 const ink=halfOf(state.rows.filter(r=>r.k==='regions'&&r.q.faceBrow),cx,sign);
 const bundle=prior?.p.bundle||newBundle(s);
 const common={name:'眉毛',bundle,bundleName:'眉毛',center:at,right:[1,0,0],normal:[0,-1,0],mirror,flipX:false};
 const raised={...common,motif:'brow',size,tilt,lift,bow:-.1};
 const pigment={...common,faceBrow:true,kind:'lasso',loop,depth:Math.max(1.5,Math.max(...ys)-at[1]+1)};
 if(prior)applyRow(s,prior,raised);else add(s,'motifs',raised);
 if(ink)applyRow(s,ink,pigment);
 else{ s.regions??=[];add(s,'regions',{...pigment,ink:1,id:inkId(s)}); }
}
function puffAt(s,cast,sign,puff){
 const state=faceState(s),cx=positivePlane(s),cheek=halfOf(feature(state,'cheek'),cx,sign);
 if(!puff){if(cheek)s.motifs.splice(cheek.i,1);return;}
 const eye=halfOf(state.eyes,cx,sign)||state.eyes[0],w=eye.q.size||eye.q.width;
 const c=cheek?.center||cast(cx+sign*Math.abs(eye.center[0]-cx)*1.36,eye.center[2]-w*.88);
 if(!c)throw Error('頬が届くように目の間隔を狭めてください。');
 const data={size:w*(.55+puff*.82),puff};
 if(cheek)applyRow(s,cheek,data);
 else add(s,'motifs',{...data,name:'頬',motif:'cheek',center:c,mirror:false,normal:[0,-1,0],right:[1,0,0]});
}
export function dragFace(s,mesh,knob,delta,single=false){
 const {k,sign,v,t}=knob,cx=positivePlane(s);
 let state=faceState(s);
 const eye=halfOf(state.eyes,cx,sign)||state.eyes[0];
 const w=eye.q.size||eye.q.width,dx=delta[0]*sign/w,dz=delta[1]/w;
 if(![dx,dz].every(Number.isFinite)||![-1,1].includes(sign))throw Error('顔の調整量を確認してください。');
 if(single&&k!=='corner'){
  const pair=k==='lid'?eye:halfOf(feature(state,k==='puff'?'cheek':'brow'),cx,sign);
  if(pair?.p.mirror){
   unpair(s,{partKeys:[pair.key]});state=faceState(s);
  }
 }
 const targets=single?[sign]:[-1,1];
 if(k==='lid'){
  const selected=halfOf(state.eyes,cx,sign);
  if(single&&!selected)throw Error('この側に目が見つかりません。');
  return changeFace(s,mesh,'opening',rnd(clamp(v+dz*1.22,0,1.3)),single?selected.key:'both');
 }
 if(k==='puff'){
  const puff=rnd(clamp(v+dx*1.35+dz*.35,0,2));
  if(!single&&(!state.cheek||state.cheek.p.mirror))return changeFace(s,mesh,'puff',puff);
  const {cast}=frontSurface(mesh);
  for(const side of targets)puffAt(s,cast,side,puff);
 }else if(k==='corner'){
  const value=rnd(clamp(v+dz*1.75,-1,1));
  const corners=faceKnobs(s).knobs.filter(n=>n.k==='corner').map(n=>!single||n.sign===sign?value:n.v);
  const avg=(corners[0]+corners[1])/2;
  mouth(s,mesh,state,avg,single?corners:undefined);
  const m=faceState(s).mouth,size=2*Math.abs(m.q.loop[0][0]);
  const old=feature(state,'lip')[0];
  if(old||s.monochrome){
   const p={motif:'lip',name:'口元の立体',size,center:m.center,bow:avg*.32,bows:single?corners.map(v=>v*.32):undefined,normal:[0,-1,0],right:[1,0,0]};
   if(old)applyRow(s,old,p);else add(s,'motifs',p);
  }
 }else if(k==='brow'){
  const tilt=rnd(clamp(t+dx*.7,-.54,.54)),lift=rnd(clamp(v+dz,.91,2.3));
  const {cast}=frontSurface(mesh);
  if(!single&&!feature(state,'brow').some(r=>!r.p.mirror))browAt(s,cast,1,lift,tilt,true);
  else for(const side of targets)browAt(s,cast,side,lift,tilt,false);
 }else throw Error('顔の調整位置を選び直してください。');
 organicProfile(s);colorRegions(s);
}

export function snapshotFace(s,name){
 const state=faceState(s),cx=positivePlane(s),rows=faceKnobs(s).knobs;
 const sides=[-1,1].map(sign=>{
  const item=k=>rows.find(n=>n.k===k&&n.sign===sign);
  const r=halfOf(state.eyes,cx,sign)?.q;
  if(!r)throw Error('両側に目を配置してください。');
  const brow=item('brow'),lid=item('lid');
  return {lid:lid.v,curve:r.bow??0,slant:r.tilt??0,corner:item('corner').v,puff:item('puff').v,
   lift:halfOf(feature(state,'brow'),cx,sign)?brow.v:null,tilt:brow.t};
 });
 return storeMask(s,name,sides);
}
