import {button,row,field,input,card,el,heading,select,stack,note} from './design-controls.js';
import {designId} from './design-revisions.js';
import {savedProduction,setProduction} from './production-records.js';
import {readGuards} from './workshop-settings.js';
import {trialSession} from './trial-session.js';
import {orbitStage} from './trial-view.js';
import {boxCenter,rounded,partBounds} from './trial-core.js';
import {axes,vector,measure,targetSelect,volumeMarker,numbers} from './workshop-ui.js';

export async function render(scope){
 const {api,view,status,run}=scope,s=trialSession(scope);
 view.append(heading('加工禁止領域','部品の上をクリックして保護する範囲を決めます。削る量や追加する量を確定前に確認できます。'));
 const list=stack();
 const parts=api.meshes().size?await s.load():[];s.check();s.explain();
 const target=targetSelect(parts,api),center=vector('中心 mm',[0,0,0]);
 const size=vector('幅 mm',[10,10,10],.001),radius=measure('直径 mm',10,.001),height=measure('長さ mm',10,.001);
 const shape=select([['box','直方体'],...axes.map(a=>[a,a+' 軸の円柱'])]);
 const circular=row(field('直径 mm',radius),field('長さ mm',height));
 const mode=select([['both','削り・追加の両方'],['cut','削るときだけ']]);
 const label=input('text','',{maxLength:80,placeholder:'例　ヒンジの軸穴'});
 const hint=el('small');
 let editing;
 const stage=parts.length?orbitStage(scope,{height:235,fitProjection:true,onPick:(id,p)=>{target.value=id;center.write(p);paint();}}):null;
 function item(){
  const k=axes.indexOf(shape.value),dims=k<0?size.read():numbers([radius,height]);
  return {id:editing||'preview',target:target.value,label:label.value.trim()||'保護 '+(savedProduction().guards?.length+1||1),
   center:center.read(),size:k<0?dims:axes.map((_,i)=>i===k?dims[1]:dims[0]),shape:shape.value,mode:mode.value,enabled:true};
 }
 function paint(fit=false){
  size.pane.hidden=shape.value!=='box';circular.hidden=!size.pane.hidden;
  if(!stage)return;
  const p=parts.find(o=>o.id===target.value);if(!p)return;
  let marks=[];hint.textContent='';
  if([...center.controls,...(size.pane.hidden?[radius,height]:size.controls)].every(c=>c.value&&c.checkValidity())){
   const v=item(),b=partBounds(p);
   marks=[volumeMarker(v)];
   if(v.center.some((x,k)=>x+v.size[k]/2<b.min[k]||x-v.size[k]/2>b.max[k]))hint.textContent='選んだ部品から離れています。位置を確認してください。';
  }
  stage.show([{...p,tint:0x387e99,outline:true},...marks],{fit});
 }
 const save=button('領域を登録',()=>run(save,async()=>{
  const rows=savedProduction().guards||[],v=item();v.id=editing||designId();
  setProduction({guards:readGuards([...rows.filter(r=>r.id!==editing),v])});
  status('「'+v.label+'」を登録しました。設計ファイルにも保存してください。');editing=null;label.value='';refresh();paint();
 }),'primary');
 function refresh(){
  save.textContent=editing?'領域を更新':'領域を登録';
  list.replaceChildren(el('h4','登録した領域'));
  const all=savedProduction().guards||[];
  if(!all.length)list.append(note('登録した領域は設計ファイルに保存できます。'));
  for(const v of all){
   const p=parts.find(p=>p.id===v.target);
   const enabled=input('checkbox','',{checked:v.enabled});
   enabled.onchange=()=>{setProduction({guards:all.map(r=>r.id===v.id?{...v,enabled:enabled.checked}:r)});refresh();};
   const edit=button('位置を確認・編集',()=>{
    editing=v.id;label.value=v.label;target.value=v.target;center.write(v.center);shape.value=v.shape;mode.value=v.mode;size.write(v.size);
    const k=axes.indexOf(v.shape);if(k>=0){radius.value=v.size[(k+1)%3];height.value=v.size[k];}
    refresh();paint(true);stage.pane.scrollIntoView({block:'center'});
   });
   edit.disabled=!p;
   const remove=button('削除',()=>{
    setProduction({guards:all.filter(r=>r.id!==v.id)});
    if(editing===v.id)editing=null;refresh();status('「'+v.label+'」を削除しました。');
   });
   list.append(card(row(field(v.label,enabled),edit,remove),el('small',(p?.name||'対象の部品がありません')+'　'+(v.shape==='box'?'直方体':v.shape+' 軸円柱')+'　中心 '+v.center.map(x=>rounded(x)).join(', ')+' mm')));
  }
 }
 const reset=()=>{center.write(boxCenter(parts.find(p=>p.id===target.value)));paint(true);};
 if(stage){
  target.onchange=reset;shape.onchange=()=>paint();
  for(const c of [...center.controls,...size.controls,radius,height])c.oninput=()=>paint();
  view.append(row(field('保護する部品',target),field('名称',label)),stage.pane,
   card(row(field('形',shape),field('警告',mode)),center.pane,size.pane,circular,hint,
   row(save,button('新しい領域',()=>{editing=null;label.value='';refresh();reset();}))));
  reset();
 }else view.append(note('領域を登録するには部品を作成してください。'));
 view.append(list,el('small','組立状態の座標に固定します。部品を移動した後は位置を見直してください。照合できない操作では変更の確認を求めます。'));refresh();
}
