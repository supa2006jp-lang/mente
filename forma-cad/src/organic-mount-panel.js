import {tuningFields,collectTuning} from './organic-joint-fit-panel.js';
import {maskChoices} from './organic-mask-bank.js';
import {safe} from './organic-fields.js';
import {masks} from './organic-mounts.js';
import {motionNames} from './organic-kit-joints.js';
import {hasEars} from './organic-animals.js';

const options=(items,active)=>Object.entries(items).map(([k,name])=>'<option value="'+k+'"'+(k===active?' selected':'')+'>'+safe(name)+'</option>').join('');
export function mountFields(s,k){
 const manual=s.articulations?.length;
 const faces='<div data-mask-fields><label class="od-inline">顔の表情<select data-kit-mood>'+options(maskChoices(s,masks),k.mood||'smile')+'</select></label>'+
  '<small>目と口を彫った前面を同じ軸で交換します。個別の目・鼻は外れます。自作の顔は分割前に「顔・体型」で保存します。表情の彫り込みは「分割した部品を確認」で見られます。</small></div>';
 const moving=manual?'<p>手動で設定した球体関節 '+manual+'か所を使います。着せ替えを変えたら軸の位置を確認してください。</p>':
  hasEars(s)?'<h4>可動と着せ替え</h4><label class="od-inline">球体関節<select data-kit-moving>'+
  options({off:'なし',...motionNames(s)},k.moving||'off')+'</select></label>'+
  '<div data-ball-options><label class="od-inline">受け口の直径調整 (mm)<input type="number" data-kit-tune min="-0.12" max="0.03" step="0.01" value="'+(Number(k.adjust)||0)+'"></label>'+
  (s.quad?'<small data-flex-about>全身14関節は脚を長くして球受けを収めます。しっぽは球でつなぎます。四足で立つ姿勢専用です。</small>':'')+
  '<small>付け根の位置を自動調整します。動かす部位では通常の姿勢に代わり可動用の形になります。マイナスで締め、プラスで緩めます。実物では試し刷りをしてください。</small>'+tuningFields+'</div>':'';
 return faces+moving;
}
export function updateMountFields(el,root,chosen,s){
 el('[data-mask-fields]').hidden=!chosen.has('face');
 const opts=el('[data-ball-options]');
 if(opts)opts.hidden=el('[data-kit-moving]').value==='off';
 const full=el('[data-kit-moving]')?.value==='full';
 const about=el('[data-flex-about]'),tail=el('[data-kit-part][value=tail]');
 if(about)about.hidden=!full;
 if(tail){if(full)tail.checked=false;tail.disabled=full;tail.closest('label').hidden=full;}
 for(const input of root.querySelectorAll('[data-kit-ink]')){
  const n=s.regions.find(r=>r.id===+input.value)?.name||'';
  const used=chosen.has('face')&&/目|瞳|鼻|口|頬|ほっぺ|くちばし/.test(n)||chosen.has('shirt')&&/胸|おなか|腹/.test(n);
  if(used)input.checked=false;
  input.disabled=used;input.closest('label').hidden=used;
 }
}
export function readMountFields(el,k,old){
 const moving=el('[data-kit-moving]')?.value;
 if(moving&&moving!=='off'){
  k.moving=moving;
  k.adjust=el('[data-kit-tune]').valueAsNumber;collectTuning(el,k);
 }
 if(k.parts.includes('face'))k.mood=el('[data-kit-mood]').value;
 if(!old||old.version===2||k.moving||k.parts.some(t=>['face','pack','shirt'].includes(t)))k.version=2;
}
