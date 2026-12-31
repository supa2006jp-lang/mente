import {gradients,entryIcon} from './organic-start-icons.js';

export const ways={
 basics:['ゼロから作る','球・立方体・円柱、または空の状態から','基本形を選ぶ'],
 clay:['粘土のように作る','球をつまんで伸ばす、盛る、削る','土台を選ぶ'],
 ink:['線を描いて作る','線に太さを付ける・輪郭を膨らませる','線を描く'],
 photo:['写真から作る','正面の写真から輪郭を読み取る','写真を選ぶ'],
 samples:['作例から作る','こぐま・人形・グリップなどをアレンジ','形を選ぶ'],
 solid:['既存のソリッドから作る','デザイン内の部品・STL・3MFから','部品を選ぶ']
};
export const knownWay=k=>Object.hasOwn(ways,k);
const button=(k,t,attr='')=>'<button type="button" data-start="'+k+'" '+attr+'>'+t+'</button>';
export const entryButton=button('menu','作り方','title="作り方を選ぶ画面へ戻ります。編集中の形は残ります。"');
export function startMenu(dialog,ui){
 const {el}=ui,body=el('.og-body'),bar=el('.og-work'),original=bar.parentElement;
 const home=document.createElement('div');home.className='og-home';home.hidden=true;
 home.innerHTML='<div class="og-home-inner"><div class="og-home-head"><div><h2 tabindex="-1">どうやって作りますか？</h2>'+
  '<p>形を用意して、手を加え、仕上がりを確認したら「作成」で確定します。</p></div>'+
  button('return','今の形に戻る','hidden')+'</div><div class="og-home-resume"></div>'+
  '<div class="og-home-options" role="group" aria-label="有機造形の作り方">'+
  Object.entries(ways).map(([k,[title,note]])=>button(k,entryIcon(k)+'<span><strong>'+title+'</strong><small>'+
   (k==='solid'&&!ui.bodies.length?'STL・3MFを開く、または部品を用意':note)+'</small></span>'+
   (k==='clay'?'<em>初めての方に</em>':'')+'<i aria-hidden="true">→</i>','class="og-home-way"')).join('')+
  '</div><div class="og-home-question" role="group" aria-label="作り方の確認" hidden></div>'+
  '<div class="og-home-other"><span>操作を練習するなら上の「<span data-practice-name></span>」へ</span>'+
  button('file','STL・3MF を開く')+button('full','通常編集を開く →','title="すべての造形ツールを使います"')+'</div></div>';
 dialog.insertAdjacentHTML('afterbegin',gradients);
 body.before(home);
 const question=el('.og-home-question'),group=el('.og-home-options');
 let pending='',first=false,last=null;
 const visible=()=>!home.hidden;
 function clear(){
  pending='';question.hidden=true;question.replaceChildren();group.hidden=false;
 }
 function open(initial=false){
  if(visible())return;
  first=initial;last=document.activeElement;
  clear();
  el('[data-start=return]').hidden=initial;
  el('[data-start=full]').textContent=!initial&&ui.hasModel()?'今の形を通常編集で開く →':'通常編集を開く →';
  home.hidden=false;dialog.classList.add('og-at-home');
  el('.og-home-resume').append(bar);
  home.scrollTop=0;
  el('.og-home-head h2').focus({preventScroll:true});
 }
 function leave(){
  if(!visible())return;
  clear();home.hidden=true;dialog.classList.remove('og-at-home');
  original.prepend(bar);
 }
 function resume(){
  leave();
  if(last?.isConnected&&last!==document.body)last.focus({preventScroll:true});
  else el('[data-start=menu]').focus({preventScroll:true});
 }
 function cancel(){
  if(!visible())return false;
  if(!question.hidden){choose('cancel');return true;}
  if(first)return false;
  resume();return true;
 }
 function ask(key,text,actions){
  pending=key;
  question.innerHTML='<h3 tabindex="-1">'+ways[key][0]+'</h3><p>'+text+'</p><div>'+actions+button('cancel','作り方を選び直す')+'</div>';
  group.hidden=true;question.hidden=false;
  question.querySelector('h3').focus();home.scrollTop=0;
 }
 function choose(k){
  if(!visible())return;
  if(k==='cancel'){
   const prev=pending;clear();if(prev)el('[data-start="'+prev+'"]').focus();return;
  }
  if(k==='file')return ui.file(first);
  if(k==='return')return resume();
  if(k==='full'){leave();return ui.full(first);}
  if(k==='continue-clay'){leave();return ui.continueClay();}
  const confirmed=k==='replace';
  if(confirmed)k=pending;
  if(!knownWay(k))return;
  if(k==='solid'&&!ui.bodies.length){
   return ask(k,'今のデザインに加工できるソリッドがありません。先にスケッチを押し出すか、基本形を作成してから、もう一度ここを開きます。',button('file','STL・3MF を開く')+button('basics','基本形から始める')+button('exit','デザインに戻る'));
  }
  if(!first&&!confirmed&&ui.hasModel()&&(k==='clay'||ui.shouldConfirm())){
   const clay=k==='clay';
   const explanation=clay?'今の形をそのまま粘土のように加工できます。球から始めると、編集中の形が替わります。':
    '新しく始めると編集中の形が替わります。「ひとつ戻す」で切り替え前に戻せます。';
   return ask(k,explanation,(clay?button('continue-clay','今の形を加工する'):'')+button('replace',clay?'球から始める':'新しく始める'));
  }
  leave();ui.start(k,first);
 }
 return {visible,open,leave,choose,cancel};
}
