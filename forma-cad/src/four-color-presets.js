import {isColorChoice} from './color-choice.js';

const prefix='forma-cad-filament-palette-v1/';
export function filamentPresetStore(storage){
 return {
  names(){
   const names=[];
   for(let i=0;i<storage.length;i++){const key=storage.key(i);if(key?.startsWith(prefix))names.push(key.slice(prefix.length));}
   return names.sort((a,b)=>a.localeCompare(b,'ja'));
  },
  save(name,colors){
   if(!name.trim())throw Error('パレットの名前を入力してください。');
   storage.setItem(prefix+name.trim(),JSON.stringify(colors));
  },
  read(name){
   const colors=JSON.parse(storage.getItem(prefix+name));
   if(!Array.isArray(colors)||colors.length<1||colors.length>4||!colors.every(isColorChoice))throw Error('保存したパレットを読み込めませんでした。');
   return colors;
  },
  remove(name){storage.removeItem(prefix+name);}
 };
}

export function createFilamentPresetControls({read,apply,onSave}){
 const element=document.createElement('div');element.className='four-color-presets';
 element.innerHTML='<label>保存名<input type="text" id="four-color-preset-name" placeholder="例　カカポ用"></label>'+
  '<button type="button" id="four-color-preset-save">この色順で保存</button>'+
  '<label>保存したパレット<select id="four-color-preset-list"></select></label>'+
  '<button type="button" id="four-color-preset-load">呼び出す</button><button type="button" id="four-color-preset-delete">削除</button>'+
  '<small role="status" aria-live="polite"></small>';
 const get=id=>element.querySelector('#four-color-preset-'+id);
 const name=get('name'),list=get('list'),save=get('save'),load=get('load'),remove=get('delete'),status=element.querySelector('small');
 const store=()=>filamentPresetStore(window.localStorage);
 function sync(){
  const key=name.value.trim();
  save.disabled=!key;save.textContent=key&&[...list.options].some(o=>o.value===key)?'同名で更新':'この色順で保存';
  load.disabled=remove.disabled=!list.value;
 }
 function refresh(preferred=list.value){
  try{
   const names=store().names();
   list.replaceChildren(new Option('選択してください',''),...names.map(n=>new Option(n,n)));
   list.value=names.includes(preferred)?preferred:'';
  }catch{status.textContent='このブラウザーの保存領域を開けませんでした。';}
  sync();
 }
 save.onclick=()=>{
  const key=name.value.trim();
  try{const colors=read();store().save(key,colors);refresh(key);onSave();status.textContent='「'+key+'」をこのブラウザーに保存しました。';}
  catch{status.textContent='パレットをこのブラウザーに保存できませんでした。';}
 };
 load.onclick=()=>{
  const key=list.value;if(!key)return;
  try{apply(store().read(key));name.value=key;sync();status.textContent='「'+key+'」の色順を呼び出しました。';}
  catch(error){status.textContent=error.message;}
 };
 remove.onclick=()=>{
  const key=list.value;if(!key)return;
  try{store().remove(key);refresh('');if(name.value===key)name.value='';sync();status.textContent='「'+key+'」を削除しました。';}
  catch{status.textContent='パレットを削除できませんでした。';}
 };
 name.oninput=list.onchange=sync;
 list.onfocus=()=>refresh();
 name.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229){e.preventDefault();e.stopPropagation();save.click();}};
 return {element,refresh};
}
