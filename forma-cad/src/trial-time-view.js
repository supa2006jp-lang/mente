import {el,button,card,stack,row,note} from './design-controls.js';
import {subscribeKernelActivity} from './kernel-client.js';
import {costLevel,timeLabel,noteCompletion,speedTip,timeFor,timingRows} from './trial-times.js';
const origin={run:'実行',preview:'プレビュー',replay:'再計算',reuse:'確認済み形状を再利用'};
function label(t){return t.mode==='reuse'&&!t.ms?'再利用':timeLabel(t.ms);}
export function annotateTime(row,f){
 const t=timeFor(f);
 if(!t&&!row.dataset.cost)return;
 const text=row.querySelector('.row-label small');
 if(!text)return;
 if(!t){
  if(row.dataset.cost){delete row.dataset.cost;delete text.dataset.duration;text.removeAttribute('title');}
  return;
 }
 row.dataset.cost=costLevel(t.ms);text.dataset.duration=label(t);
 text.title=origin[t.mode]+'　'+label(t)+' ／ 待機 '+timeLabel(t.wait)+'　'+speedTip(t.type);
}
export function observeTimes(){
 subscribeKernelActivity(noteCompletion);
}
export function timePanel(scope){
 const {api,close}=scope,section=stack();
 const rows=timingRows(api.features());
 if(!rows.length)return note('計測済みの工程はありません。加工すると、履歴とここに時間が表示されます。');
 section.append(el('h4','加工にかかった時間　／　長い順'),
  el('small','実行時間にはCADの準備と通信も含みます。待機は別に表示します。橙は0.8秒以上、赤は3秒以上。再利用時は元の計測値です。'));
 const entries=stack();entries.classList.add('dd-duration-list');
 for(const entry of rows){
  const badge=el('span',label(entry),'dd-pill '+({low:'good',medium:'warn',high:'bad'})[costLevel(entry.ms)]);
  const title=el('strong',entry.index+'. '+entry.name,'dd-grow');
  const locate=button('履歴へ',()=>{
   close();const timeline=[...document.querySelectorAll('[data-history-feature]')].find(r=>r.dataset.historyFeature===entry.id);
   if(!timeline){api.notify('履歴のグループを展開して、工程 '+entry.index+' を確認してください。');return;}
   timeline.scrollIntoView({block:'center',inline:'nearest'});
   timeline.querySelector('button')?.focus({preventScroll:true});
   timeline.animate?.([{backgroundColor:'#f7cb5b'},{backgroundColor:'transparent'}],{duration:1800});
  });
  entries.append(card(row(title,badge,locate),el('small',origin[entry.mode]+'　／　待機 '+timeLabel(entry.wait)),el('p',speedTip(entry.type))));
 }
 section.append(entries);return section;
}
