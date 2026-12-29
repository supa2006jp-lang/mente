import {versions,activeRevision,revisionLabel,designId} from './design-revisions.js';
import {heading,field,button,row,card,note,select,el,stack} from './design-controls.js';
import {assemblySource,partName} from './trial-core.js';
import {trialSession,legend} from './trial-session.js';
import {orbitStage} from './trial-view.js';
import {applyProduction} from './production-apply.js';

export async function render(scope){
 const {api,view,run,status,detail}=scope,s=trialSession(scope);
 view.append(heading('部品を以前の版に戻す','ほかの部品は現在のままです。保存した時の形と位置を1つの工程として追加します。'));
 const entries=await versions.list();s.check();
 if(!entries.length||!api.meshes().size){
  view.append(note('現在の設計と、戻したい部品を含む保存済みの版が必要です。'),button('設計の版管理',()=>scope.open('history')));return;
 }
 const items=await s.load();s.check();s.explain();
 const caption=v=>revisionLabel(v.number)+'　'+v.name+'　'+(v.comment||new Date(v.time).toLocaleString('ja-JP'));
 const revision=select(entries.map(v=>[v.id,caption(v)]),detail.id||activeRevision()?.id);
 const target=select(items.map(p=>[p.id,p.name]),api.ids()[0]);
 const prior=select([]),action=stack(),info=el('small');
 const stage=orbitStage(scope,{height:235,fitProjection:true,onPick:id=>{if(items.some(p=>p.id===id)){target.value=id;match();}}});
 let old=[],previous,ticket=0;
 const show=()=>{
  if(previous)ticket++;action.replaceChildren();
  const choice=old.find(p=>p.id===prior.value);
  const now=items.map(p=>({...p,outline:true,tint:p.id===target.value?0xc36b18:0x7896a8,opacity:p.id===target.value?.45:.18}));
  if(choice)now.push({...choice,tint:0x118779,outline:true,pickable:false});
  stage.show(now);
  if(!choice)return;
  const mismatched=target.value!==prior.value||entries.find(v=>v.id===revision.value)?.project!==activeRevision()?.project;
  if(mismatched)action.append(note('別の部品または設計が選ばれています。位置と形を比較してから適用してください。',true));
  const apply=button('この部品だけ比較して戻す',()=>run(apply,async()=>{
   const at=ticket,entry=entries.find(v=>v.id===revision.value);
   if(!entry||!previous)return;
   const name=revisionLabel(entry.number)+' から復元　'+s.name(target.value);
   const spec={type:'restoreShape',oldId:prior.value,target:target.value,previous,revision:entry.id,id:designId()};
   const data=await s.calculate(spec);
   if(at!==ticket)return;
   await applyProduction(scope,s,name,spec,()=>at===ticket,{data,operation:spec});
  }),'primary');
  action.append(row(apply));
 };
 function match(){
  prior.value=old.some(p=>p.id===target.value)?target.value:'';
  show();
 }
 async function load(){
  const at=++ticket;
  prior.replaceChildren();previous=null;old=[];action.replaceChildren();info.textContent='';
  stage.show(items);status('保存した版を読み込んでいます…');
  const file=await versions.read(revision.value);s.check();
  if(!file)throw Error('保存した版が見つかりません。');
  const archive=assemblySource(await api.readRevision(file));s.check();
  if(at!==ticket)return;
  const data=await s.calculate({type:'trialParts',archive:archive.source});
  if(at!==ticket)return;
  previous=archive.source;old=data.parts;
  prior.add(new Option('部品を指定してください',''));
  old.forEach((p,i)=>prior.add(new Option(partName(previous,p.id,i),p.id)));
  if(archive.earlier)info.textContent='保存した版は印刷配置後にも加工があります。復元位置を必ず確認してください。';
  match();status(prior.value?'同じ部品IDを選択しました。':'戻したい部品を選んでください。');
 }
 revision.onchange=()=>run(null,load);
 target.onchange=match;prior.onchange=show;
 view.append(card(field('戻す版',revision),row(field('現在の部品',target),field('保存した部品',prior)),info),
  stage.pane,legend([['#c36b18','現在'],['#118779','復元する形'],['#7896a8','残す部品']]),action,
  el('small','復元先の部品番号は維持します。以前の加工履歴は取り込まず、保存した形状を使います。面ごとの色と接合位置は反映後に確認してください。'));
 await load();
}
