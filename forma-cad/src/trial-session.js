import {KernelClient} from './kernel-client.js';
import {bodyAppearances,faceColorsByBody,bodyColorHex,bodyColorValue} from './body-appearance.js';
import {volumeColorRecords} from './volume-colors.js';
import {sectionBodyStyles} from './section-split.js';
import {colorChoiceRgb} from './color-choice.js';
import {assemblySource,partName} from './trial-core.js';
import {button,note,row,el} from './design-controls.js';

export function partStyles(features){
 const paint=bodyAppearances(features),split=sectionBodyStyles(features),faces=faceColorsByBody(features);
 const volumes=volumeColorRecords(features);
 const color=id=>bodyColorHex(bodyColorValue(paint.get(id),split.get(id)?.color));
 return {color,signature:{get:id=>{
  const regions=volumes.get(id)?.map(p=>[p.color,p.colors,p.painted]);
  return JSON.stringify([color(id),faces.get(id),regions]);
 }}};
}
export function trialSession(scope){
 const {api,alive,onLeave,view,status}=scope;
 const original=api.features(),{source,plan,moved,earlier}=assemblySource(original),documentId=api.documentId();
 const current=()=>alive()&&original===api.features()&&documentId===api.documentId();
 const client=new KernelClient();
 let serial=0,loading=null,parts=null;
 function check(ticket=serial){
  if(!current()||ticket!==serial)throw Error('操作を中止したか設計が変わりました。もう一度開いてください。');
 }
 function cancel(){serial++;loading=null;client.reset();}
 onLeave(cancel);
 scope.onSuspend?.(()=>{if(!client.pending.size)client.reset();});
 async function calculate(spec){
  const id=serial;
  check(id);
  const result=await client.request({features:source,spec},240000,p=>{
   if(current()&&id===serial&&p?.stage)status(p.stage+(p.total?'　'+p.current+' / '+p.total:''));
  });
  check(id);return result;
 }
 const style=partStyles(source);
 const name=(id,i)=>api.meshes().has(id)?api.bodyName(id):partName(source,id,i);
 async function load({mass=false,precise=false}={}){
  check();
  if(parts)return parts;
  if(!loading){
   loading=(async()=>{
    const id=serial;
    if(!api.meshes().size)throw Error('先にソリッドを作成するか、設計を開いてください。');
    status('組み立て位置の部品を読み込んでいます…');
    let items;
    try{items=(await calculate({type:'trialParts',...(mass?{mass:true}:precise?{precise:true}:{})})).parts;}
    catch(e){
     check(id);
     if(moved||mass||!/CAD形状データ|対象ボディ/.test(e.message))throw e;
     items=api.meshParts();view.append(note('CAD形状のない部品は表示メッシュを使います。精密な切り出しと干渉検査にはCAD形状が必要です。',true));
    }
    check(id);
    parts=items.map((p,i)=>({...p,name:name(p.id,i),tint:colorChoiceRgb(style.color(p.id)),color:style.color(p.id)}));
    status('');if(!parts.length)throw Error('組み立てる部品がありません。');
    return parts;
   })().catch(e=>{loading=null;throw e;});
  }
  return loading;
 }
 function explain(){
  if(moved)view.append(note('末尾の印刷配置を取り除いた組立位置で確認します。元の履歴は変更しません。'));
  if(earlier)view.append(note('印刷配置後に加工があります。後続の加工を残すため現在の座標を使います。組立位置を確認してください。',true));
 }
 return {source,plan,moved,current,check,calculate,load,style,name,client,cancel,explain};
}
export function legend(entries){
 const items=entries.map(([color,name])=>{
  const tag=el('span',name,'dd-key');tag.style.setProperty('--key',color);return tag;
 });
 return row(...items);
}
export function cancelControl(scope,session){
 const stop=button('計算を中止',()=>{session.cancel();scope.status('計算を中止しました。');});
 return stop;
}
