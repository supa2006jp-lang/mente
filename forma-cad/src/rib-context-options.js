import {rememberedRibPitch,rememberRibPitch,validRibPitch} from './rib-pitch-preference.js';
export function addRibContextOptions(menu,onApply,{selectedCount=0,existing=null}={}){
 menu.setAttribute('role','dialog');menu.setAttribute('aria-label','選択したソリッドの補強リブ設定');menu.style.width='min(340px,calc(100vw - 16px))';
 const title=document.createElement('div');title.className='solid-face-menu-title';title.textContent='補強リブサポート';
 if(existing){
  const edit=document.createElement('button');edit.id='context-rib-edit';edit.type='button';edit.textContent='リブ設定を変更';edit.onclick=()=>onApply({mode:'edit'});
  const note=document.createElement('p');note.style.cssText='margin:0;padding:8px 10px;font-size:12px';note.textContent='元の補強工程を編集します。共有壁の場合は、その工程に含まれる部品も変更されます。';const remove=document.createElement('button');remove.id='context-rib-remove';remove.type='button';remove.textContent='補強だけ取り除く';remove.onclick=()=>onApply({mode:'remove'});menu.append(title,edit,remove,note);return edit;
 }
 let mode=null,modeLabel=null;
 if(selectedCount>=1&&selectedCount<=20){modeLabel=document.createElement('label');modeLabel.style.cssText='display:block;padding:8px 10px;font-size:13px';modeLabel.textContent='補強の方法';mode=document.createElement('select');mode.id='context-rib-placement';mode.style.cssText='display:block;width:100%;margin-top:6px';mode.add(new Option('自動配置して補強','minimum'));mode.add(new Option('その場で補強（位置を保持）','inPlace'));modeLabel.append(mode);}
 const label=document.createElement('label');label.style.cssText='display:block;padding:8px 10px;font-size:13px';label.textContent='横つなぎの高さ間隔の目安（mm）';
 const pitch=document.createElement('input');pitch.id='context-rib-pitch';pitch.type='number';pitch.min='8';pitch.max='50';pitch.step='any';pitch.required=true;pitch.value=String(rememberedRibPitch());pitch.style.cssText='display:block;width:100%;box-sizing:border-box;margin-top:6px;padding:7px;border:1px solid #84aabd;border-radius:5px;background:#fff;color:#173a4f';label.append(pitch);
 const hint=document.createElement('p');hint.id='context-rib-pitch-help';hint.style.cssText='margin:0;padding:0 10px 8px;font-size:12px;line-height:1.5';hint.textContent='8～50 mm。接続位置は形状・積層に合わせて調整します。実行した値を次回も使います。';pitch.setAttribute('aria-describedby',hint.id);
 const bed=document.createElement('label');bed.style.cssText='display:flex;align-items:center;gap:6px;padding:6px 10px 10px;font-size:13px';
 const first=document.createElement('input');first.type='checkbox';first.id='context-rib-first-layer';first.style.width='auto';bed.append(first,'第1層から本体とつなぐ');
 const error=document.createElement('p');error.id='context-rib-pitch-error';error.setAttribute('role','status');error.style.cssText='margin:0;padding:0 10px;color:#b42318;font-size:12px';
 const button=document.createElement('button');button.id='context-rib-minimum';button.type='button';button.textContent='補強リブサポート（リブ使用量最少）';
 const validate=()=>{const valid=validRibPitch(pitch.valueAsNumber);button.disabled=!valid;pitch.setAttribute('aria-invalid',String(!valid));error.textContent=valid?'':'高さ間隔を8～50 mmで入力してください。';return valid;};
 function apply(){if(!validate()){pitch.focus();return;}const ribPitch=pitch.valueAsNumber;rememberRibPitch(ribPitch);onApply({mode:mode?.value||'minimum',ribPitch,...(first.checked?{firstLayerLink:true}:{})});}
 if(mode)mode.onchange=()=>{button.textContent=mode.value==='inPlace'?'その場で補強':'補強リブサポート（リブ使用量最少）';};
 pitch.addEventListener('input',validate);pitch.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();e.stopPropagation();apply();}});button.onclick=apply;
 menu.append(title);if(modeLabel)menu.append(modeLabel);menu.append(label,hint,bed,error,button);validate();return pitch;
}
