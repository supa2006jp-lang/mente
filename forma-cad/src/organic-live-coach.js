import {canMount} from './organic-pedestal.js';
import {targetNames,targetRanges} from './organic-target-controls.js';
import {faceState} from './organic-face.js';
import {poseAvailable} from './organic-quick-pose.js';
import {hasPair} from './organic-part-tools.js';
import {canScale,simpleControls} from './organic-beginner.js';

const btn=k=>'[data-beginner="'+k+'"]';
const guide=(selector,note)=>({selector,note});
const pairTip=guide(btn('side-left'),'「正面で左」を押すと、反対側は変わりません。');
const aims={
 ears:['耳を大きくしたい','ears','ear-size','耳の大きさ'],
 tilt:['片耳を傾けたい','ears','ear-angle','耳の傾き'],
 head:['頭を大きくしたい','head','part-head','頭の大きさ'],
 belly:['おなかを丸くしたい','belly','part-belly','おなかの丸み'],
 eyes:['目の間隔を変えたい','eyes','face-gap','両目の間隔'],
 width:['太くしたい','','width','一番太い部分'],
 smile:['笑顔にしたい'],wave:['手や翼を上げたい'],size:['仕上がり寸法を決めたい'],
 base:['台座を付けたい'],brush:['表面を膨らませたい'],check:['印刷前に調べたい']
};
export function coachGoals(s){
 const names=targetNames(s);
 return Object.keys(aims).filter(k=>{
  if(k==='width')return simpleControls(s).some(a=>a[0]==='width');
  if(aims[k][1]&&!names[aims[k][1]])return false;
  if(k==='smile')return !!names.eyes;
  if(k==='tilt')return hasPair(s,'ears');
  if(k==='wave')return poseAvailable(s);
  if(k==='size')return canScale(s);
  if(k==='base')return canMount(s);
  return true;
 });
}
const value=(k,s)=>{
 const [,part,key]=aims[k];
 if(key){
  const rows=k==='width'?simpleControls(s):targetRanges(s,part,k==='tilt'?'left':'both');
  return rows.find(x=>x[0]===key)?.[2];
 }
 if(k==='wave')return s.quickPose?.name;
 if(k==='smile')return faceState(s).mouth?.q.corner;
 if(k==='base')return !!s.pedestal;
 if(k==='brush')return s.surface?.length||0;
};
export function coachStep(k,at,c){
 const {s,part,which,brush,page,pending,typed,check,marker}=c;
 const [title,id,field,name]=aims[k],now=value(k,s);
 const success=field?(['tilt','eyes'].includes(k)?now!==at.value:now>at.value):
  k==='wave'?now==='wave':k==='smile'?now>.8:k==='base'?now:
  k==='check'?!!check.report:k==='brush'?now>at.value&&s.surface.at(-1).brush==='inflate':
  k==='size'?marker!==at.marker&&c.size&&at.size&&c.size.some((v,i)=>Math.abs(v-at.size[i])>.01):false;
 if(success)return {done:true,note:k==='check'?'確認できました。結果の注意点を読みましょう。':'できました！　'+(field?name+'は '+now+(k==='tilt'?'°':k==='width'||k==='eyes'?' mm':'%')+' です。':'回して仕上がりを確認しましょう。')};
 if(pending)return guide('.og-question','形を置き換えるか選びます。取り消すと今の形で続けます。');
 const goal=['size','check','base'].includes(k)?3:2;
 if(page===1)return guide(btn('next'),'今の形を使います。「調整へ」を押してください。');
 if(page!==goal)return goal===3?guide(btn('next'),'「仕上げへ」を押します。'):guide(btn('back'),'「前へ」で調整に戻ります。');
 if(k==='size')return typed?guide(btn('scale'),'「反映」を押して指定した大きさにします。'):guide('[data-beginner-size]','希望する寸法を mm で入力します。例は 70 mm です。');
 if(k==='check')return check.status?guide('.og-diagnostic','確認しています。'):guide(btn('test'),'「印刷前の確認」で検査を開始します。');
 if(k==='base')return guide('[data-stand="shape"]','「台座」で円形か楕円形を選びます。輪郭と重心から大きさを計算します。');
 if(k==='brush'&&brush==='inflate')return guide('.og-view canvas','少しふっくらさせたい場所を短くなぞります。');
 if(k==='brush')return guide('[data-brush="inflate"]','プレビュー下の「膨らませる」を押します。');
 if(brush)return guide(btn('stop'),'「ブラシを終了」で部位の調整に戻ります。');
 if(k==='smile')return guide(btn('face-smile'),'表情の「笑顔」を押します。');
 if(k==='wave')return guide(btn('pose-wave'),'ポーズから手や翼を振るボタンを選びます。');
 if(part!==id)return guide('[data-beginner-part]','「調整する部分」から「'+(id?targetNames(s)[id]:'全体')+'」を選びます。');
 if(k==='tilt'&&which!=='left')return pairTip;
 if(k!=='tilt'&&which!=='both')return guide(btn('side-both'),'左右を一緒に変えるので「両方」を選びます。');
 return guide('[data-beginner-range="'+field+'"]','「'+name+'」を'+(['tilt','eyes'].includes(k)?'左右どちらかに':'右に')+'動かします。');
}
export function liveCoach(panel,ui){
 const box=document.createElement('aside');
 box.hidden=true;box.className='og-coach';panel.before(box);
 const button=(k,t)=>'<button type="button" data-beginner="coach-'+k+'">'+t+'</button>';
 let goal='',at={},open=false,lit,latest,scroll=true;
 const clear=()=>{lit?.classList.remove('og-next-guide');lit=null;};
 const close=()=>{goal='';open=false;clear();box.hidden=true;};
 function sync(c){
  if(!c){close();return;}
  latest=c;box.hidden=false;box.inert=c.busy;
  let html='';
  if(!open)html=button('open','操作ガイド　何をしたいですか？');
  else{
   const keys=coachGoals(c.s);
   if(!keys.includes(goal)||at.sample!==c.sample)goal='';
   const step=goal&&coachStep(goal,at,c);
   if(goal){
    html='<div><b>'+aims[goal][0]+'</b>'+button('pick','選び直す')+button('close','閉じる')+'</div>'+
     '<p role="status">'+(c.ready?step.note:'プレビューを更新しています。')+'</p>';
    const next=c.ready&&step.selector?ui.el(step.selector):null;
    if(next!==lit){
     clear();lit=next;
     lit?.classList.add('og-next-guide');
     scroll=true;
    }
    if(lit&&!lit.closest('.og-steps,.og-foot,.og-stage'))html+=button('show','操作する場所へ ↓');
   }else{
    clear();
    html='<div><b>今の形でやりたいこと</b>'+button('close','閉じる')+'</div><div class="og-coach-goals">'+keys.map(k=>button(k,aims[k][0])).join('')+'</div>';
   }
  }
  if(box.innerHTML!==html)box.innerHTML=html;
  if(scroll&&lit){
   scroll=false;
   const target=lit;
   requestAnimationFrame(()=>{
    if(lit!==target||!target.isConnected||!panel.contains(target))return;
    const a=target.getBoundingClientRect(),b=ui.el('.og-edit').getBoundingClientRect();
    if(a.bottom>b.bottom||a.top<box.getBoundingClientRect().bottom)target.scrollIntoView({block:'center',inline:'nearest'});
   });
  }
 }
 function click(k){
  if(!latest)return;
  if(k==='show'){lit?.scrollIntoView({block:'center',inline:'nearest'});return;}
  open=k!=='close';clear();goal=Object.hasOwn(aims,k)?k:'';
  if(goal)at={value:value(goal,latest.s),marker:latest.marker,size:latest.size,sample:latest.sample};
  ui.el('.og-edit').scrollTop=0;
  sync(latest);
 }
 return {sync,click,close};
}
