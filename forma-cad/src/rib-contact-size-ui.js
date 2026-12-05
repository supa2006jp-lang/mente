import {contactProfileKey,rememberedContactSize,rememberContactSize} from './rib-contact-preference.js';
export function ribContactSizeUI(dialog,{getProfile=()=>null}={}){
 const form=dialog.querySelector('form'),panel=document.createElement('fieldset');panel.dataset.ribContactSize='';
 panel.innerHTML='<legend>本体に付く接触部</legend><label>幅（mm）<input name="contactWidth" type="number" min=".3" max="3" step="any"></label><label>厚さ（mm）<input name="contactHeight" type="number" min=".1" max="3" step="any"></label><p data-contact-actual role="status"></p><small>空欄は印刷条件から自動。入力値は材料・ノズル径・積層ピッチごとに記憶します。保存モデル・個別接続の設定を優先します。</small>';
 form.querySelector('[data-status]').before(panel);const fields=form.elements,read=()=>Object.fromEntries(['contactWidth','contactHeight'].map(k=>[k,fields[k].value===''?null:fields[k].valueAsNumber]));
 let activeKey=null;
 const write=p=>{for(const k of ['contactWidth','contactHeight'])fields[k].value=p[k]??'';};
 form.addEventListener('input',e=>{const profile=getProfile(),key=contactProfileKey(profile);if(['contactWidth','contactHeight'].includes(e.target.name)){activeKey=key;rememberContactSize(profile,read());}else if(['material','nozzleDiameter','layerHeight'].includes(e.target.name)&&key!==activeKey){activeKey=key;write(rememberedContactSize(profile));}});
 return {panel,read,write,begin(profile,saved=false){activeKey=contactProfileKey(profile);if(!saved)write(rememberedContactSize(profile));},report(p){
  const width=p.removal==='plain'?p.tabWidth:p.neckWidth,height=p.tabHeight;
  fields.contactWidth.placeholder=Number(width.toFixed(3))+'（自動）';fields.contactHeight.placeholder=Number(height.toFixed(3))+'（自動）';
  panel.querySelector('[data-contact-actual]').textContent='接触部の実寸：'+Number(width.toFixed(3))+' × '+Number(height.toFixed(3))+' mm'+(Math.abs(height/p.layerHeight-Math.round(height/p.layerHeight))>.05?' ／ 厚さが積層ピッチの整数倍ではありません':'');
 }};
}
