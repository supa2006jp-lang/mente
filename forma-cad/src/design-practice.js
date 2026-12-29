import {el,button,row,card,note,heading} from './design-controls.js';

const lessons={
 extrusion:['長方形を押し出す','スケッチの内側を選び、厚さ 6 mm のプレートを作ります。'],
 hole:['プレートに穴をあける','上面をクリックして直径 8 mm の穴をあけます。'],
 fillet:['角を丸くする','フィレットで角を半径 2 mm に丸めます。']
};
function lessonUrl(kind){
 const url=new URL(location.href);
 url.hash='';url.search='';url.searchParams.set('practice',kind);
 return url.href;
}
function start(kind){
 const a=el('a');a.href=lessonUrl(kind);a.target='_blank';a.rel='noopener';document.body.append(a);a.click();a.remove();
}
export function practiceStep(kind,s){
 if(s.complete)return ['完了','操作を確認できました。元のタブに戻るか、このまま練習を続けられます。'];
 if(s.undone)return ['やり直す','「やり直す」で加工を再び表示します。','#redo'];
 if(s.made)return ['元に戻す','加工を確認できたら「元に戻す」を押します。','#undo'];
 if(s.extra)return ['やり直し','別の操作が入りました。「元に戻す」で練習用の形に戻してください。','#undo'];
 if(kind==='hole'){
  if(!s.hole)return ['穴あけを選ぶ','上の「穴あけ」を押してください。','#cut-tool'];
  if(!s.placed)return ['上面をクリック','丸印を目安に、プレートの中央をクリックします。','point'];
  if(s.diameter!==8)return ['穴径を入力','直径の欄に 8 と入力してください。','#hole-diameter'];
  return ['穴をあける','プレビューを確認して「穴を開ける」を押します。','#hole-apply'];
 }
 if(kind==='fillet'){
  if(!s.fillet)return ['フィレットを選ぶ','辺を選ばず「フィレット」を押してください。','#direct-fillet'];
  if(s.radius!==2)return ['半径を入力','半径の欄に 2 と入力してください。','#cad-radius'];
  return ['丸みを確認','全体の丸みをプレビューで確認し、「実行」を押します。','#cad-apply'];
 }
 if(!s.extrusion&&!s.region)return ['長方形の内側を選ぶ','丸印を目安に、長方形の中をクリックします。','point'];
 if(!s.extrusion)return ['押し出しを選ぶ','上の「押し出し」を押してください。','#solid-tool'];
 if(s.depth!==6)return ['厚さを入力','押し出す距離に 6 と入力します。','#viewport-depth'];
 return ['押し出しを確定','距離の横にある確定ボタンを押します。','#extrude-distance button[type=submit]'];
}
function showPractice(kind,api){
 const panel=el('section',null,'design-practice'),caption=el('small','操作練習　／　'+lessons[kind][0]),title=el('strong'),text=el('p');
 panel.id='design-practice';panel.setAttribute('aria-label','操作練習');title.setAttribute('aria-live','polite');
 const mark=el('div','＋','design-aim');mark.hidden=true;mark.setAttribute('aria-hidden','true');
 const host=document.getElementById('canvas-host');
 const finish=button('案内を閉じる',()=>dispose());
 const back=button('元のタブに戻る',()=>{window.close();api.notify('元のタブに切り替えてください。');});
 panel.append(caption,title,text,row(finish,back));
 host.append(mark);document.body.append(panel);
 let last=null,done=false,made=false,undone=false,focus=null;
 function clear(){focus?.removeAttribute('data-practice-focus');focus=null;mark.hidden=true;}
 function dispose(){
  clearInterval(timer);clear();panel.remove();mark.remove();
  window.removeEventListener('forma-design-replaced',dispose);
 }
 function tick(){
  const s=api.practiceState(),isStock=s.features.length===1&&s.features[0].id==='practice-stock';
  const added=s.features.filter(f=>f.id!=='practice-stock');
  const valid=added.some(f=>kind==='fillet'?f.spec?.type==='fillet'&&f.spec.radius===2:
   kind==='hole'?f.operation==='cut'&&Math.abs((f.diameter??f.radius*2)-8)<.001:
   f.kind==='extrusion'&&Math.abs(f.depth-6)<.001);
  if(valid){made=true;if(undone)done=true;}
  else if(isStock&&made&&s.redo)undone=true;
  const step=practiceStep(kind,{...s,extra:!!added.length&&!valid,made,undone,complete:done});
  const selector=step[2],control=selector&&selector!=='point'?document.querySelector(selector):null;
  if(last!==step[0]||focus!==control){
   clear();last=step[0];focus=control;
   title.textContent=step[0];text.textContent=step[1];panel.dataset.step=step[0];
   if(focus){
    focus.dataset.practiceFocus='true';
    if(focus.offsetWidth)focus.scrollIntoView({block:'nearest',inline:'nearest'});
    else text.textContent+=' ボタンを非表示にしている場合は「全コマンド」から選べます。';
   }
  }
  if(selector==='point'){
   mark.hidden=false;mark.style.left=s.point.x+'px';mark.style.top=s.point.y+'px';
  }
 }
 const timer=setInterval(tick,220);tick();
 window.addEventListener('forma-design-replaced',dispose);
}
export function installPractice({api,register}){
 register('practice','操作練習',({view})=>{
  view.append(heading('実際に操作してみる','専用の練習モデルを別のタブで開きます。青い枠と丸印を頼りに操作してください。'));
  for(const [kind,[title,description]] of Object.entries(lessons)){
   const launch=button('別タブで練習',()=>start(kind),'primary');
   launch.setAttribute('aria-label',title+'を別タブで練習');
   view.append(card(row(el('h4',title,'dd-grow'),launch),el('p',description)));
  }
  view.append(note('練習中は自動保存を休止します。練習モデルを残したい場合は「名前を付けて保存」を使ってください。'));
 });
 const requested=new URL(location.href).searchParams.get('practice');
 if(Object.hasOwn(lessons,requested)){
  document.title='練習用 ｜ FORMA CAD';
  api.practiceStart(requested).then(()=>showPractice(requested,api)).catch(error=>api.notify(error.message));
 }
}
