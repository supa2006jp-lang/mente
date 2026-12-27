import {firstUse} from './command-startup.js';
import {createLinkedPlacementPreview} from './linked-placement-preview.js';
import {liveLinkedCopies,readLinkedCopy,withLinkedSnapshots} from './linked-copies.js';
export function installLinkedCopies(api){
 const button=(text,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;return b;};
 const open=firstUse(()=>{
  const d=document.createElement('dialog');d.id='linked-copies-dialog';
  d.innerHTML=`<h2>連動コピー</h2><p>元部品の寸法や形状を変えるとコピーも更新されます。移動量・回転はコピーごとに保持します。単独で加工する場合は「連動解除」を使ってください。</p>
  <div data-list></div><hr><h3 data-mode>新しい連動コピー</h3><label>元部品<select data-source aria-label="元部品"></select></label>
  <fieldset><legend>元部品からの移動量（mm）</legend><div data-translation></div></fieldset>
  <fieldset><legend>元部品の中心まわりの回転（度・X→Y→Z）</legend><div data-rotation></div></fieldset>
  <label data-count-label>コピー数<input data-count type="number" min="1" max="30" step="1" value="1"></label>
  <p data-hint></p><p data-status role="status"></p><footer><button data-apply>連動コピーを作成</button><button data-new>新規作成に戻る</button><button data-close>閉じる</button></footer>`;
  const style=document.createElement('style');style.textContent='#linked-copies-dialog{box-sizing:border-box;width:min(680px,94vw);max-height:90vh;overflow:auto;background:#14222f;color:#e4f1f4;padding:20px;border:1px solid #59869a;border-radius:12px}#linked-copies-dialog p{font-size:13px;line-height:1.6}#linked-copies-dialog fieldset{margin:10px 0}#linked-copies-dialog [data-translation],#linked-copies-dialog [data-rotation]{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}#linked-copies-dialog input,#linked-copies-dialog select{width:100%;min-width:0;box-sizing:border-box}#linked-copies-dialog [data-count]{width:90px;margin-left:12px}#linked-copies-dialog [data-list]>div{padding:8px 0;border-bottom:1px solid #426176;display:flex;gap:6px;flex-wrap:wrap;align-items:center}#linked-copies-dialog [data-list] strong{flex:1 1 100%;overflow-wrap:anywhere}#linked-copies-dialog footer{position:sticky;bottom:-20px;background:#14222f;padding:12px 0;display:flex;gap:8px;flex-wrap:wrap}';document.head.append(style);document.body.append(d);
  const q=s=>d.querySelector(s);
  for(const type of ['translation','rotation'])for(const [i,axis]of ['X','Y','Z'].entries()){const label=document.createElement('label');label.textContent=axis;const input=document.createElement('input');input.type='number';input.step='any';input.value='0';input.dataset[type]=i;input.dataset.unit=type==='rotation'?'angle':'length';input.min=type==='rotation'?'-360000':'-10000';input.max=type==='rotation'?'360000':'10000';input.setAttribute('aria-label',(type==='translation'?'移動':'回転')+axis);label.append(input);q('[data-'+type+']').append(label);}
  let editId=null,pivot=[0,0,0],busy=false,epoch=0;
  const placement=createLinkedPlacementPreview(d,({translation,rotation})=>{fill('translation',translation.map(v=>Number(v.toFixed(6))));fill('rotation',rotation.map(v=>Number(v.toFixed(6))));});
  function showPlacement(){try{placement.update({features:api.features(),spec:{type:'linkedCopy',id:editId||'preview-copy',target:q('[data-source]').value,translation:value('translation'),rotation:value('rotation'),pivot},count:editId?1:Number(q('[data-count]').value)});placement.start();}catch{}}
  d.addEventListener('input',()=>{if(!busy)showPlacement();});
  const value=type=>[0,1,2].map(i=>{const input=q('input[data-'+type+'="'+i+'"]');if(input.value.trim()==='')throw Error('配置の数値を入力してください。');return Number(input.value);});
  const fill=(type,values)=>values.forEach((v,i)=>q('input[data-'+type+'="'+i+'"]').value=String(v));
  function lock(state){busy=state;placement.setEnabled(!state);for(const el of d.querySelectorAll('button,input,select'))el.disabled=state;q('[data-close]').disabled=false;q('[data-source]').disabled=state||!!editId;q('[data-count]').disabled=state||!!editId;}
  function drawList(){q('[data-list]').replaceChildren();const bodies=api.bodies();for(const [id,spec]of liveLinkedCopies(api.features())){const row=document.createElement('div'),label=document.createElement('strong');row.dataset.copyId=id;label.textContent=(bodies.find(b=>b.id===id)?.name||id)+' ← '+(bodies.find(b=>b.id===spec.target)?.name||spec.target);row.append(label,button('配置を編集',()=>configure(id)),button('元部品を選択',()=>{d.close();api.select(spec.target);}),button('連動解除',()=>void detach(id)));q('[data-list]').append(row);}}
  function configure(id=null){
   if(busy)return;editId=id;const bodies=api.bodies(),spec=id?liveLinkedCopies(api.features()).get(id):null;
   if(id&&!spec){q('[data-status]').textContent='このコピーはすでに解除・削除されています。';editId=null;}
   q('[data-source]').replaceChildren(...bodies.filter(b=>b.id!==editId).map(b=>new Option(b.name,b.id)));
   q('[data-source]').value=spec?.target||api.selected()[0]||bodies[0]?.id||'';
   if(!q('[data-source]').value&&bodies.length)q('[data-source]').value=bodies[0].id;
   const body=bodies.find(b=>b.id===q('[data-source]').value);pivot=spec?.pivot||body?.center||[0,0,0];
   fill('translation',spec?.translation||[(body?.size[0]||10)+5,0,0]);fill('rotation',spec?.rotation||[0,0,0]);q('[data-count]').value='1';
   q('[data-mode]').textContent=editId?'コピーの配置を編集':'新しい連動コピー';q('[data-apply]').textContent=editId?'配置を適用':'連動コピーを作成';q('[data-new]').hidden=!editId;q('[data-count-label]').hidden=!!editId;
   q('[data-hint]').textContent=editId?'回転中心は作成時の中心を保持します。元部品の形状は変えません。':'複数作成では、移動量が1倍、2倍、3倍…になります。回転角度は全コピー共通です。';q('[data-status]').textContent='';drawList();lock(false);q('[data-apply]').disabled=!body;showPlacement();
  }
  q('[data-source]').onchange=()=>{const b=api.bodies().find(b=>b.id===q('[data-source]').value);pivot=b?.center||[0,0,0];fill('translation',[(b?.size[0]||10)+5,0,0]);showPlacement();};
  async function transact(work,success){
   if(busy)return;if(!api.ready()){q('[data-status]').textContent='編集中の操作を終了してから実行してください。';return;}
   const source=api.features(),token=++epoch,current=()=>token===epoch&&d.open&&source===api.features()&&api.ready();lock(true);q('[data-status]').textContent='形状を計算しています…';
   try{const next=await work(source,current);if(!current())return;api.commit(next);api.fit?.();drawList();q('[data-status]').textContent=success+' 「戻す」で取り消せます。';api.notify(success);}
   catch(e){if(d.open&&token===epoch)q('[data-status]').textContent=e.message;}
   finally{if(token===epoch){lock(false);if(d.open&&source!==api.features()&&!q('[data-status]').textContent.includes('取り消せます'))q('[data-status]').textContent='モデルが変更されたため処理を中止しました。開き直してください。';}}
  }
  q('[data-apply]').onclick=()=>void transact(async(source,current)=>{
   const target=q('[data-source]').value,translation=value('translation'),rotation=value('rotation'),count=editId?1:Number(q('[data-count]').value);
   if(!Number.isInteger(count)||count<1||count>30||source.length+(editId?0:count)>150)throw Error('コピー数は1〜30個、工程の合計は150までです。');
   let next=source;for(let i=0;i<count;i++){const id=editId||crypto.randomUUID(),spec=readLinkedCopy({type:'linkedCopy',id,target,translation:translation.map(v=>v*(i+1)),rotation,pivot}),result=await api.run(next,spec);if(!current())return source;
    if(editId){const old=next.find(f=>f.spec?.type==='linkedCopy'&&f.spec.id===editId);if(!old)throw Error('配置を編集するコピーが見つかりません。');next=next.map(f=>f===old?{...f,spec,...result}:f);}
    else{const master=api.bodies().find(b=>b.id===target)?.name||'部品';next=[...next,{kind:'cadop',id,name:master.slice(0,65)+' コピー'+(count>1?' '+(i+1):'')+'（連動）',spec,...result}];}
   }return next;
  },editId?'配置を更新しました。':'連動コピーを作成しました。');
  async function detach(id){await transact(async(source)=>{const result=await api.run(source,{type:'snapshotLinkedCopies',targets:[id]});return withLinkedSnapshots(source,result.outputs,{detach:[id]});},'現在の形を保って連動を解除しました。');if(editId===id&&!busy)configure();}
  q('[data-new]').onclick=()=>configure();q('[data-close]').onclick=()=>d.close();d.addEventListener('close',()=>{placement.stop();epoch++;busy=false;});d.addEventListener('keydown',e=>e.stopPropagation());
  return function open(id=null){if(d.open)return;if(!api.ready()){api.notify('編集中の操作を終了してから開いてください。');return;}configure(id);d.showModal();placement.start();};
 });
 const launch=button('連動コピー',()=>open());launch.id='linked-copies-open';(document.querySelector('#workspace-support')||document.querySelector('header')).append(launch);
 return {open};
}
