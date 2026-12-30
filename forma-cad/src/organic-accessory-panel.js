import {cadPosition} from './cad-coordinates.js';
import {captureAccessory,dressWith} from './organic-accessory.js';
import {organicProfile} from './organic-profile.js';
import {setOption} from './organic-wardrobe.js';

function library(action,id,asset){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('forma-organic-accessories',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('items',{keyPath:'id'});
  req.onerror=req.onblocked=()=>reject(Error('このブラウザにパーツを保存できません。'));
  req.onsuccess=()=>{
   const db=req.result;
   try{
    const txn=db.transaction('items',action==='list'?'readonly':'readwrite'),store=txn.objectStore('items');
    const op=action==='list'?store.getAll():action==='delete'?store.delete(id):store.put({id,asset});
    txn.oncomplete=()=>resolve(op.result);
    txn.onabort=()=>reject(Error('端末の空き容量と保存の設定を確認してください。'));
   }catch(e){reject(e);}
   finally{db.close();}
  };
 });
}
export function accessoryFields(s,{esc}){
 const row=slot=>{
  const part=s.own?.[slot];if(!part)return '';
  return '<div class="od-choices"><button type="button" data-access="use:'+slot+'">'+(slot==='hat'?'頭':'手')+'　'+esc(part.asset.label)+' ・ '+part.percent+'%</button>'+
   '<button type="button" data-access="remove:'+slot+'">外す</button></div>';
 };
 return '<section class="od-product"><h4>自作パーツ</h4>'+row('hat')+row('prop')+
  '<small>今のデザインにあるソリッドか、以前登録した部品を選びます。作品にはコピーを取り込みます。</small>'+
  '<label class="od-inline">使う部品<select data-accessory></select></label>'+
  '<div data-acc-edit><label class="od-inline">登録名<input type="text" autocomplete="off" maxlength="40" data-acc-name></label>'+
  '<div class="od-choices"><button type="button" data-access="save">この端末に登録</button>'+
  '<button type="button" data-access="delete">登録を削除</button></div>'+
  '<div class="od-choices"><label>付ける場所<select data-acc-slot><option value="hat">頭の上</option><option value="right">正面から右手側</option><option value="left">正面から左手側</option></select></label></div>'+
  '<div class="od-duo"><label>大きさ（%）<input type="number" data-val="accScale" min="60" max="145" step="5" value="100"></label>'+
  '<label>回転（°）<input type="number" data-val="accTurn" min="-180" max="180" step="5" value="0"></label></div>'+
  '<div class="od-choices"><button type="button" class="od-apply" data-access="wear">この形を装着</button></div></div>'+
  '<small data-acc-note></small><small>上がZ方向の部品を使います。頭には底側、手には後ろ側が付きます。角は丸まり、細い突起は省かれることがあります。取り外す場合は「組み立て」で分割します。</small></section>';
}
export function accessoryPanel(body,prefs,ui,feedback){
 const el=k=>body.querySelector(k),select=el('[data-accessory]'),edit=el('[data-acc-edit]'),label=el('[data-acc-name]'),note=el('[data-acc-note]');
 const slot=el('[data-acc-slot]'),size=el('[data-val=accScale]'),angle=el('[data-val=accTurn]');
 const options=new Map();
 function add(id,text,entry){
  options.set(id,entry);select.add(new Option(text,id));
 }
 const s=ui.read().s;
 for(const [id,piece] of Object.entries(s.own||{}))if(['prop','hat'].includes(id))add('on:'+id,'装着中 ・ '+piece.asset.label,{...piece,slot:id});
 for(const source of ui.bodies)add('body:'+source.id,'ソリッド ・ '+(source.name||source.id),{source});
 function fill(){
  const v=options.get(select.value);
  edit.hidden=!v;select.disabled=!v;
  if(!v){note.textContent='先に1個のソリッドを作ってからここを開くと登録できます。';return;}
  label.value=v.asset?.label||v.source?.name||'マイパーツ';note.textContent='';
  el('[data-access=delete]').hidden=!v.id;
  size.value=v.percent||100;angle.value=v.turn||0;
  slot.value=v.slot==='prop'?(s.outfit.hand||'right'):v.slot||prefs.attachTo||'hat';
 }
 function source(){
  const v=options.get(select.value);if(!v)throw Error('元の部品を選んでください。');
  const name=label.value.trim().slice(0,40)||'マイパーツ';
  if(v.asset)return {...v.asset,label:name};
  const geo=ui.source(v.source.id);
  return captureAccessory(cadPosition(geo)?.array,geo?.index?.array,name);
 }
 select.onchange=fill;slot.onchange=()=>{prefs.attachTo=slot.value;};fill();
 library('list').then(rows=>{
  if(!select.isConnected)return;
  const empty=!options.size;
  for(const r of rows)if(!options.has('saved:'+r.id))add('saved:'+r.id,'登録済み ・ '+r.asset.label,r);
  if(empty)fill();
 }).catch(()=>{note.textContent='このブラウザの登録一覧を開けません。今のデザインから使えます。';});
 for(const b of body.querySelectorAll('[data-access]'))b.onclick=async e=>{
  e.stopPropagation();if(ui.unavailable())return;
  const [op,k]=b.dataset.access.split(':');feedback('');
  try{
   if(op==='use'){select.value='on:'+k;fill();edit.scrollIntoView({block:'nearest'});return;}
   if(op==='remove'){
    ui.operation(a=>{setOption(a,k,'none');if(a.kit?.parts?.includes(k)){
     a.kit.parts=a.kit.parts.filter(p=>p!==k);if(a.kit.fits)delete a.kit.fits[k];
     if(!a.kit.parts.length&&!a.kit.inlays.length)delete a.kit;
    }},true);return;
   }
   if(op==='wear'){
    const a=source(),onHand=slot.value!=='hat';
    ui.operation(model=>{
     if(onHand)setOption(model,'hand',slot.value);
     dressWith(model,a,onHand?'prop':'hat',size.valueAsNumber,angle.valueAsNumber);
     organicProfile(model);
    },true);
    return;
   }
   const key=select.value,choice=options.get(key);
   if(op==='delete'&&choice?.id){
    if(!confirm('「'+choice.asset.label+'」を登録一覧から外しますか？ 装着済みの作品は変わりません。'))return;
    await library('delete',choice.id);if(!select.isConnected)return;
    options.delete(key);for(const opt of Array.from(select.options))if(opt.value===key)opt.remove();
    fill();return;
   }
   if(op==='save'){
    b.disabled=true;
    const id=crypto.randomUUID(),asset=source();await library('save',id,asset);
    if(!select.isConnected)return;
    add('saved:'+id,'登録済み ・ '+asset.label,{id,asset});
    select.value='saved:'+id;el('[data-access=delete]').hidden=false;
    note.textContent='登録しました。同じブラウザで別の作品にも使えます。';
   }
  }catch(e){feedback(e.message);}
  finally{b.disabled=false;}
 };
}
