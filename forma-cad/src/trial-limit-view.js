import {el,field,button,stack,row,card,select,input,heading,note} from './design-controls.js';
import {savedLimits,limitKinds,updateLimits} from './trial-limits.js';
import {rounded} from './trial-core.js';
import {designId} from './design-revisions.js';
import {trialSession} from './trial-session.js';
import {orbitStage} from './trial-view.js';

const describe={ok:'範囲内',missing:'要確認',above:'上限超過',below:'下限未満'};
const mm=n=>rounded(n,4)+' mm';
const range=r=>r.min===r.max?mm(r.min):r.min==null?mm(r.max)+' 以下':r.max==null?mm(r.min)+' 以上':rounded(r.min)+' ～ '+mm(r.max);
export function renderLimits(scope,monitor){
 const {view,api,onLeave,close,run,status}=scope,session=trialSession(scope);
 const readings=stack(),editor=stack(),add=button('監視する寸法を追加',()=>edit(),'primary');
 const dims=Object.keys(JSON.parse(api.dimensions()));
 if(!dims.length&&!api.meshes().size)add.disabled=true;
 view.append(heading('重要寸法の監視','登録した場所を再測定します。寸法の編集時は、範囲を外れる値や測れなくなる位置を確定前にお知らせします。'),
  row(add,button('今すぐ再検査',monitor.refresh),button('加工禁止領域',()=>scope.open('workshop',{tool:'guards'}))),editor,readings);
 session.explain();
 function display({readings:rows,busy}){
  readings.replaceChildren();
  if(busy){readings.append(note('変更後の寸法を確認しています…'));return;}
  if(!rows.length){
   readings.append(note('例えば、壁厚を2 mm以上に保つには「指定位置の壁厚」を選び、面をクリックして最小値に 2 と入力します。'));return;
  }
  for(const r of rows){
   const badge=el('span',describe[r.state],'dd-pill '+(r.state==='ok'?'good':r.state==='missing'?'warn':'bad'));
   const heading=el('strong',r.label,'dd-grow'),link=button('対象を表示',()=>{close();api.selectBodies([r.target,r.other].filter(Boolean));});
   link.hidden=!r.target||!api.meshes().has(r.target);
   const remove=button('削除',()=>{
    const previous=savedLimits();updateLimits(previous.filter(v=>v.id!==r.id));end();
    const undo=button('削除を戻す',()=>{if(!savedLimits().some(v=>v.id===r.id))updateLimits([...savedLimits(),r]);undo.remove();});
    editor.replaceChildren(undo);status('「'+r.label+'」の監視を解除しました。');
   });
   const entry=card(row(heading,badge),row(el('b',Number.isFinite(r.value)?mm(r.value):'測定不可'),el('small',limitKinds[r.kind]+'　許容値 '+range(r))),
    row(link,button('編集',()=>edit(r)),remove));
   if(r.error)entry.append(note(r.error,true));
   readings.append(entry);
  }
 }
 onLeave(monitor.subscribe(display));
 let stage,turn=0,resumeSetup=null;
 scope.onSuspend?.(()=>{if(session.client.pending.size){turn++;session.cancel();}});
 scope.onResume?.(()=>{if(resumeSetup)run(null,resumeSetup);});
 function end(){
  turn++;resumeSetup=null;stage?.dispose();stage=null;editor.replaceChildren();add.hidden=false;
 }
 function edit(rule){
  end();add.hidden=true;
  const ids=[...api.meshes().keys()],chosen=api.ids()[0]||ids[0];
  const options=ids.map(id=>[id,api.bodyName(id)]);
  const kind=select(Object.entries(limitKinds).filter(([id])=>id==='named'?dims.length:id==='gap'?ids.length>1:ids.length),rule?.kind||(ids.length?'wall':'named'));
  const target=select(options,rule?.target||chosen),other=select(options,rule?.other||ids.find(id=>id!==target.value));
  const named=select(dims.map(n=>[n,n]),rule?.key);
  const label=input('text',rule?.label||'',{maxLength:80,placeholder:'例　ふたの右側の壁'});
  const min=input('number',rule?.min??'',{step:'any',placeholder:'制限なし'}),max=input('number',rule?.max??'',{step:'any',placeholder:'制限なし'});
  const kinds=field('監視項目',kind),who=field('対象',target),second=field('相手',other),dimension=field('寸法名',named);
  const pick=stack(),message=el('small'),hole=select([]);hole.setAttribute('aria-label','測定する穴');
  let point=rule?.anchor,normal=rule?.normal,bores=[],hasEdited=!!rule,measurement=0;
  const invalidate=()=>{measurement++;status('');};
  for(const ctrl of [min,max])ctrl.oninput=()=>{hasEdited=true;invalidate();};
  other.onchange=invalidate;
  function limits(v,force=false){
   if(!hasEdited||force){
    min.value=v==null?'':rounded(v,5);max.value=v==null?'':rounded(v,5);
   }
  }
  function describePoint(){message.textContent=point?'測定位置　'+point.map(v=>rounded(v)).join(' , ')+' mm':'プレビュー上で壁厚を測る面をクリックしてください。';}
  function record(){
   return {id:rule?.id||designId(),label:label.value.trim()||
    (kind.value==='named'?named.value:(api.bodyName(target.value)||'部品')+'・'+limitKinds[kind.value]),
    kind:kind.value,target:target.value,other:other.value,key:named.value,anchor:point,normal,bore:bores[hole.selectedIndex],
    min:min.value===''?null:min.valueAsNumber,max:max.value===''?null:max.valueAsNumber};
  }
  const save=button(rule?'監視を更新':'監視を開始',()=>run(save,async()=>{
   const item=record();
   if(item.kind==='wall'&&!point)throw Error('壁の位置をクリックしてください。');
   if(item.kind==='diameter'&&!item.bore)throw Error('測定する穴を選択してください。');
   if(min.validity.badInput||max.validity.badInput)throw Error('数値を確認してください。');
   const current=savedLimits();
   updateLimits(rule?current.map(r=>item.id===r.id?item:r):[...current,item]);end();
   status('監視条件を登録しました。設計ファイルにも保存されます。');
  }),'primary');
  const measure=button('今の寸法を取得',()=>run(measure,async()=>{
   const id=turn,request=++measurement,item=record();
   if(item.kind==='wall'&&!point||item.kind==='diameter'&&!item.bore)throw Error('測定位置を選んでください。');
   const {readings:[r]}=await session.calculate({type:'trialMeasure',rules:[item],values:JSON.parse(api.dimensions())});
   if(id!==turn||request!==measurement)return;
   if(r.error)throw Error(r.error);hasEdited=true;limits(r.value,true);status('現在の値は '+mm(r.value)+' です。片側だけ制限するときは反対側を空欄にします。');
  }));
  const editorCard=card(row(kinds,who,second,dimension),pick,field('メモ',label),
   row(field('最小 mm',min),field('最大 mm',max)),el('small','片側のみ指定できます。同じ数値を両方に入れると、その寸法を維持します。'),
   row(measure,save,button('キャンセル',end)));
  editor.replaceChildren(editorCard);
  async function setup(change=false){
   const id=++turn,is=k=>k===kind.value;
   resumeSetup=()=>setup(false);
   if(change){point=normal=undefined;hasEdited=false;limits(null);}
   status('');stage?.dispose();stage=null;pick.replaceChildren();
   second.hidden=!is('gap');dimension.hidden=!is('named');who.hidden=is('named');
   if(is('gap')&&other.value===target.value)other.value=ids.find(v=>v!==target.value);
   if(is('wall')){
    if(!hasEdited)min.value='2';
    const all=await session.load();if(id!==turn)return;
    const part=all.find(p=>p.id===target.value);if(!part)throw Error('組立位置にある元の部品を選択してください。');
    stage=orbitStage(scope,{height:220,onPick:(partId,p,n)=>{invalidate();point=p;normal=n;describePoint();}});
    describePoint();pick.append(stage.pane,message,el('small','指定した一点から面に垂直に測ります。別の壁も確認するときは場所ごとに追加します。'));
    stage.show([part]);
   }
   if(is('diameter')){
    status('円筒面を探しています…');bores=[];hole.replaceChildren();
    const answer=await session.calculate({type:'trialBores',target:target.value});
    if(id!==turn)return;
    bores=answer.bores;
    for(const [i,b] of bores.entries())hole.add(new Option('Ø'+rounded(b.diameter)+'　中心 '+b.center.map(x=>rounded(x)).join(' , ')+' mm',i));
    const index=bores.findIndex(b=>rule?.bore&&b.center.every((x,k)=>Math.abs(x-rule.bore.center[k])<1e-4));
    if(index>=0)hole.selectedIndex=index;
    else if(rule?.bore&&!change&&bores.length){hole.selectedIndex=-1;pick.append(note('元の穴が見つかりません。測定する穴を選び直してください。',true));}
    if(!bores.length){pick.append(note('円筒形の穴が見つかりません。',true));status('');return;}
    hole.onchange=()=>{invalidate();limits(bores[hole.selectedIndex].diameter,true);};
    if(hole.selectedIndex>=0)limits(bores[hole.selectedIndex].diameter);pick.append(field('測定する穴',hole));status('');
   }
   if(is('gap')&&!hasEdited){min.value=String(api.profile().clearance);max.value='';}
   if(is('named')&&!hasEdited)limits(JSON.parse(api.dimensions())[named.value]);
   if(id===turn)resumeSetup=null;
  }
  for(const c of [kind,target,named])c.onchange=()=>run(null,()=>setup(true));
  run(null,()=>setup());editor.scrollIntoView({block:'nearest'});
 }
}
