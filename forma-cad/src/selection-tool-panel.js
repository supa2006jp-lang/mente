import {selectionScope} from './selection-locks.js';
import {relatedTools} from './selection-related-tools.js';
import {repairPlan,confirmRepair,showRepair} from './selection-repair.js';
import {currentSelection} from './selection-session.js';
import {openManual} from './manual-launcher.js';
import {hitShape,matchingTable,mirrorSelection,filterMatchingEdges,tangentChain,centreFor} from './selection-derived.js';
import {orientedFaces,surfaceOf} from './selection-surfaces.js';
import {saveSelectionGroup,savedSelectionGroups,deleteSelectionGroup,selectionGroupRevision} from './selection-group-store.js';

const count=(kind,n)=>n+(kind==='edge'?'本':'面');
const typeText={edge:'辺',face:'面'};
const label={plane:'平面',surface:'曲面',line:'直線',circle:'円周',arc:'円弧',curve:'曲線'};
const mm=n=>Number(n.toFixed(3)).toString();
const button=(text,action)=>{
 const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=action;return b;
};
const row=()=>{
 const r=document.createElement('div');r.className='pick-row';return r;
};
function describe(kind,hit){
 const s=hitShape(kind,hit);
 if(!s)return typeText[kind];
 const value=s.type==='circle'?'φ'+mm(s.measure*2):s.type==='arc'?'R'+mm(s.measure):mm(s.measure);
 return label[s.type]+' '+value+(kind==='face'?' mm²':' mm');
}
export function resolveSelectionGroup(group,api){
 const map=new Map(),hits=[];
 for(const entry of group.items){
  const mesh=api.meshes.get(entry.bodyId);
  if(!mesh)throw Error('保存した部品がありません。現在の選択を保ちます。');
  if(!mesh.visible||!api.allowed(entry.bodyId))throw Error('部品の非表示または選択ロックを解除してください。');
  if(!map.has(mesh))map.set(mesh,matchingTable(mesh,group.kind));
  const hit=map.get(mesh)(entry.shape);
  if(!hit)throw Error('形状が変わり、一致しない箇所があります。現在の選択を保ちます。');
  hits.push(hit);
 }
 return hits;
}

export function installSelectionPanel(api,ui,{session,overlay,updateMode,setScope}){
 const {panel,launch}=ui;
 const root=document.createElement('div');
 root.innerHTML=`<div class="pick-row pick-main">
 <button type="button" id="selection-continuous">連続選択</button>
 <button type="button" id="selection-brush">なぞって選択</button></div>
 <div class="pick-row pick-main">
 <button type="button" id="selection-box-mode">四角で選択</button>
 <button type="button" id="selection-lasso">投げ縄で選択</button></div>
 <div class="pick-row"><button type="button" id="selection-scope-lock" hidden>この部品だけ選ぶ</button>
 <label><input type="checkbox" id="selection-thin">細い面に目印</label></div>
 <p data-start-shape>部品・面・辺を1つ選ぶと、形でまとめて選べます。</p>
 <div data-message hidden role="status"></div>
 <details id="selection-list"><summary data-summary>選択中の一覧</summary>
 <div class="pick-list" data-rows></div><div class="pick-row">
 <button type="button" data-clear>すべて解除</button></div></details>
 <details id="selection-more"><summary>形でまとめて選ぶ</summary><div></div>
 <button type="button" id="selection-scope-help">投げ縄・穴の縁・等間隔の使い方</button></details>
 <details id="selection-related"><summary>向き・つながりで選択</summary>
 <div class="pick-more" data-related-list></div>
 <label data-keep-option class="pick-check"><input type="checkbox" id="selection-keep-face">基準の面も残す</label>
 <p data-related-info></p></details>
 <details id="selection-same" data-same-options><summary>同じ寸法の辺を絞り込む</summary>
 <div class="pick-row"><label><input type="checkbox" data-same="height">同じ高さ</label>
 <label><input type="checkbox" data-same="direction">同じ向き</label>
 <label><input type="checkbox" data-same="face">同じ面上</label></div>
 <button type="button" id="selection-match"></button>
 <p>同じ部品内で絞ります。高さは直線の中点、円や円弧の中心の Z 座標です。</p></details>
 <details id="selection-mirror"><summary>対称位置も選択</summary>
 <div class="pick-row"><label>方向<select id="selection-mirror-axis">
 <option value="0">X・左右</option><option value="1">Y・前後</option><option value="2">Z・上下</option></select></label>
 <label><input type="checkbox" id="selection-mirror-centre" checked>部品の中央</label></div>
 <label>対称面の位置（mm）<input type="number" step="any" id="selection-mirror-position" disabled></label>
 <p data-mirror-help></p>
 <label class="pick-check"><input type="checkbox" id="selection-auto-mirror">クリックするたびに対称側も選択</label>
 <div class="pick-row"><button type="button" id="selection-mirror-add">今の選択に対称側を追加</button></div></details>
 <details id="selection-groups"><summary>選択グループ</summary>
 <div class="pick-row" data-save><input id="selection-group-name" aria-label="選択グループ名" placeholder="例　ふたの四隅" autocomplete="off">
 <button type="button" id="selection-group-save">保存</button></div>
 <div class="pick-list" data-groups></div><div data-repair hidden></div>
 <p>面または辺を選んで名前を付けます。図面を保存すると、次回も同じ形状を呼び出せます。</p></details>
 <details id="selection-preferences"><summary>範囲選択と手ぶれ防止</summary>
 <label>面・辺の範囲選択<select id="selection-range-scope">
 <option value="classic">標準（従来どおり）</option><option value="visible">見える部分だけ</option><option value="through">裏側も含む</option></select></label>
 <p>左から右は枠に収まるもの、右から左は枠に触れたものも選択します。</p>
 <label class="pick-check"><input type="checkbox" id="selection-steady" checked>面と辺の境目でのちらつきを抑える</label>
 </details>`;
 panel.querySelector('header').after(root);
 const help=button('まとめて選ぶ方法',()=>{panel.hidePopover();openManual('selectionTools',launch);});
 help.id='selection-tools-help';help.setAttribute('aria-haspopup','dialog');
 panel.querySelector('[data-close]').before(help);
 const q=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)];
 const lock=q('#selection-scope-lock'),thin=q('#selection-thin');
 thin.onchange=()=>{
  api.render();
  if(!thin.checked)return;
  panel.hidePopover();
  if(!['auto','face'].includes(api.getMode()))api.notify('細い面の番号は「自動」か「面」で表示します。');
 };
 const scope=q('#selection-range-scope'),steady=q('#selection-steady'),related=q('#selection-related');
 const axis=q('#selection-mirror-axis'),mid=q('#selection-mirror-centre'),position=q('#selection-mirror-position'),automatic=q('#selection-auto-mirror');
 const message=q('[data-message]'),name=q('#selection-group-name'),list=q('#selection-list');
 let selected={kind:'empty',hits:[]},rev,stamp,preview=false,loading=false,groupRevision=-1;
 const prefs='forma.selection.options.v1';
 try{
  const p=JSON.parse(localStorage.getItem(prefs)||'{}');
  steady.checked=p.steady!==false;
  if(['visible','through'].includes(p.scope))scope.value=p.scope;
 }catch{}
 scope.onchange=steady.onchange=()=>{
  try{localStorage.setItem(prefs,JSON.stringify({steady:steady.checked,scope:scope.value}));}catch{}
 };
 const pickable=()=>selected.kind==='edge'||selected.kind==='face';
 function tell(text='',error=false){
  message.textContent=text;message.hidden=!text;message.toggleAttribute('data-error',error);
  if(text){panel.scrollTop=0;ui.position();}
 }
 function fail(error){tell(error.message||String(error),true);}
 function hidePreview(){if(preview){overlay.clear();preview=false;}}
 function showPreview(kind,hits,focus=false){
  if(!hits?.length||!api.ready())return;
  overlay.show(kind,hits,false,focus);preview=true;
 }
 function hover(b,kind,get,focus=false){
  b.onpointerenter=b.onfocus=()=>{
   if(b.disabled||!panel.matches(':popover-open'))return;
   try{showPreview(kind,get(),focus);}catch{hidePreview();}
  };
  b.onpointerleave=b.onblur=hidePreview;
 }
 function unlocked(){
  if(loading||rev!==api.getFeatures()||!api.ready()||session.active)throw Error('実行中の操作を終え、選択し直してください。');
 }
 async function apply(kind,hits,stay=false){
  try{
   unlocked();
   if(hits.some(h=>!api.allowed((h.mesh||h.object).userData.bodyId)))throw Error('対象の部品を表示し、選択ロックを解除してください。');
   loading=true;hidePreview();api.closeCandidates();
   await api.restore(hits.length?kind:'empty',hits);
   if(stay)sync(true);
   else panel.hidePopover();
  }catch(e){fail(e);}
  finally{loading=false;}
 }
 const more=q('#selection-more'),shapeTools=relatedTools(api,more,{button,hover,apply,fail});
 q('#selection-scope-help').onclick=()=>{panel.hidePopover();openManual('selectionScope',launch);};
 more.ontoggle=()=>shapeTools.populate(selected);
 function populateList(){
  const rows=q('[data-rows]'),{kind,hits}=selected;
  rows.replaceChildren();
  if(!pickable()||!list.open)return;
  let i=0;
  const more=button('続きを表示',()=>{
   more.remove();const end=Math.min(i+50,hits.length);
   for(;i<end;i++){
    const index=i,h=hits[index],mesh=h.mesh||h.object,body=api.bodyName(mesh.userData.bodyId);
    const text=(i+1)+'　'+describe(kind,h)+' ・ '+body;
    const b=button(text,()=>showPreview(kind,[h],true));
    b.title=text;hover(b,kind,()=>[h],true);
    const remove=button('解除',()=>void apply(kind,hits.filter((_,n)=>n!==index),true));
    hover(remove,kind,()=>[h],true);
    remove.setAttribute('aria-label',(i+1)+'番を解除');
    const r=row();r.append(b,remove);rows.append(r);
   }
   if(i<hits.length)rows.append(more);
  });
  more.click();
 }
 function offerRepair(group,error){
  fail(error);
  const container=q('[data-repair]');
  container.hidden=true;container.replaceChildren();
  try{
   unlocked();
   const plan=repairPlan(group,api);
   if(!plan.missing.length)return;
   showRepair(plan,container,selected,{button,hover,preview:showPreview,hidePreview,confirm:hits=>{
    try{
     unlocked();confirmRepair(plan,api,hits);populateGroups();
     api.notify('選択グループを更新しました。図面を保存すると次回も使えます。');
     void apply(group.kind,hits);
    }catch(e){fail(e);}
   }});
  }catch(e){fail(e);}
 }
 function populateGroups(){
  q('[data-repair]').hidden=true;q('[data-repair]').replaceChildren();
  groupRevision=selectionGroupRevision();
  const groups=savedSelectionGroups(),items=q('[data-groups]');
  items.replaceChildren();q('[data-save]').hidden=!pickable();
  q('#selection-groups summary').textContent='選択グループ'+(groups.length?'　'+groups.length+'件':'');
  for(const group of groups){
   const r=row(),get=()=>resolveSelectionGroup(group,api);
   const b=button(group.name+'（'+typeText[group.kind]+count(group.kind,group.items.length)+'）',()=>{
    try{unlocked();void apply(group.kind,get());}catch(e){offerRepair(group,e);}
   });
   b.title='呼び出す　'+group.name;b.dataset.group=group.id;hover(b,group.kind,get,true);
   const remove=button('削除',()=>{
    if(!r.hasAttribute('data-confirm')){
     r.dataset.confirm='';remove.textContent='削除する';
     const cancel=button('戻る',()=>populateGroups());r.append(cancel);return;
    }
    deleteSelectionGroup(group.id);populateGroups();tell('グループを削除しました。');
   });
   remove.setAttribute('aria-label',group.name+'を削除');r.append(b,remove);items.append(r);
  }
 }
 function save(){
  try{
   unlocked();
   if(!pickable())throw Error('面または辺を選んでください。');
   const {kind,hits}=selected;
   saveSelectionGroup(name.value,kind,hits.map(h=>({bodyId:(h.object||h.mesh).userData.bodyId,shape:hitShape(kind,h)})));
   name.value='';populateGroups();tell('登録しました。図面を保存すると次回も呼び出せます。');
  }catch(e){fail(e);}
 }
 function populateRelated(){
  const items=q('[data-related-list]'),{hits,kind}=selected,source=hits[0];
  items.replaceChildren();
  if(!related.open||!pickable()||hits.length!==1)return;
  q('[data-keep-option]').hidden=kind!=='face';
  const keep=q('#selection-keep-face').checked;
  function choice(id,label,result){
   if(!result.length)return;
   const next=keep&&kind==='face'?[source,...result]:result;
   const b=button(label+'（'+count(kind,next.length)+'）',()=>void apply(kind,next));
   b.dataset.relatedPick=id;hover(b,kind,()=>next);items.append(b);
  }
  if(kind==='face'){
   for(const [id,text] of [['parallel','平行'],['perpendicular','垂直'],['opposite','反対向き']]){
    choice(id,text,orientedFaces(source,id));
   }
   q('[data-related-info]').textContent=items.childElementCount?'同じ部品内の平らな面が対象です。平行には反対向きも含みます。':'該当する平面がありません。';
  }else{
   const chain=tangentChain(source.mesh,source);
   if(chain.length>1)choice('tangent','接線でつながる辺',chain);
   q('[data-related-info]').textContent=chain.length>1?'直線と円弧をたどり、角や分岐で止まります。':'滑らかにつながる次の辺がありません。';
  }
 }
 function populateSame(){
  const section=q('#selection-same');
  if(!section.open||section.hidden)return;
  const h=selected.hits[0],b=q('#selection-match');
  const opts=Object.fromEntries(all('[data-same]').map(el=>[el.dataset.same,el.checked]));
  const next=filterMatchingEdges(h,opts);
  b.textContent=next.length>1?'同じ'+(h.arc?'半径':h.circle?'直径':'長さ')+'の辺を選択（'+next.length+'本）':'ほかに一致する辺がありません';
  b.disabled=next.length<2;b.onclick=()=>void apply('edge',next);
  hover(b,'edge',()=>next);
 }
 function mirror(kind,hits){
  if(!mid.checked&&(position.value===''||!Number.isFinite(position.valueAsNumber)))throw Error('対称面の位置を入力してください。');
  return mirrorSelection(kind,hits,Number(axis.value),mid.checked?null:position.valueAsNumber);
 }
 function updateMirror(){
  const h=pickable()&&selected.hits[0],mesh=h&&(h.mesh||h.object);
  position.disabled=mid.checked;
  if(mid.checked)position.value=mesh?mm(centreFor(mesh,Number(axis.value))):'';
  q('[data-mirror-help]').textContent=mid.checked?'部品ごとに中心を計算します。同じ部品内にある対応箇所を選びます。':'選んだ軸の座標を基準に、同じ部品内を探します。';
  const b=q('#selection-mirror-add');b.disabled=!h;
  b.onclick=()=>{
   try{
    const result=mirror(selected.kind,selected.hits);
    if(result.hits.length<=selected.hits.length)throw Error('未選択の対称箇所がありません。方向と位置を確認してください。');
    if(result.missing)api.notify('一致する対称箇所だけ追加しました。対応なし '+result.missing+' 件');
    void apply(selected.kind,result.hits);
   }catch(e){fail(e);}
  };
  hover(b,selected.kind,()=>mirror(selected.kind,selected.hits).hits.slice(selected.hits.length));
 }
 function mirrorFlag(enabled){
  automatic.checked=!!enabled;launch.toggleAttribute('data-mirroring',automatic.checked);
  if(!enabled)tell();updateMode();
 }
 function sync(force=false){
  if(!panel.matches(':popover-open'))return;
  const s=api.getState(),token=[s.edges,s.edges.length,s.edges.at(-1),s.faces,s.faces.length,s.bodies,s.bodies.size,s.point];
  if(!force&&rev===api.getFeatures()&&stamp&&stamp.every((v,i)=>v===token[i])&&groupRevision===selectionGroupRevision())return;
  stamp=token;rev=api.getFeatures();hidePreview();tell();selected=currentSelection(api);
  const {hits,kind}=selected,one=pickable()&&hits.length===1;
  q('[data-start-shape]').hidden=kind!=='empty';
  list.hidden=!pickable();q('[data-summary]').textContent=pickable()?'選択中の一覧　'+typeText[kind]+' '+count(kind,hits.length):'選択中の一覧';
  related.hidden=!one||kind==='face'&&surfaceOf(hits[0])?.curved||kind==='edge'&&(!!hits[0].circle||!!hits[0].curve?.closed);
  related.querySelector('summary').textContent=kind==='edge'?'接線でつながる辺':'平行・垂直・反対向きの面';
  q('#selection-same').hidden=!one||kind!=='edge'||!!hits[0].curve;
  const ids=new Set(hits.map(h=>kind==='body'?h:(h.object||h.mesh)?.userData.bodyId));
  const target=ids.size===1?[...ids][0]:null;
  lock.hidden=!selectionScope()&&!target;
  lock.textContent=selectionScope()?'部品の固定を解除':'この部品だけ選ぶ';
  lock.onclick=()=>{
   try{
    unlocked();
    if(!selectionScope()&&(!target||!api.allowed(target)))throw Error('対象を選び直してください。');
    setScope(selectionScope()?null:target);panel.hidePopover();
   }catch(e){fail(e);}
  };
  shapeTools.populate(selected);
  populateList();populateGroups();populateRelated();populateSame();updateMirror();
  if(pickable()||q('[data-groups]').childElementCount)panel.setAttribute('data-inspecting','');
  ui.position();
 }
 list.ontoggle=populateList;related.ontoggle=populateRelated;q('#selection-keep-face').onchange=populateRelated;
 q('#selection-same').ontoggle=populateSame;
 for(const b of all('[data-same]'))b.onchange=populateSame;
 for(const b of [mid,axis])b.onchange=updateMirror;
 automatic.onchange=()=>{
  try{
   unlocked();
   if(automatic.checked&&!mid.checked&&!Number.isFinite(position.valueAsNumber))throw Error('対称面の位置を入力してください。');
   mirrorFlag(automatic.checked);
   if(automatic.checked)tell('閉じて面か辺を選択してください。Esc で対称選択を終了します。');
  }catch(e){mirrorFlag(false);fail(e);}
 };
 q('#selection-continuous').onclick=()=>{panel.hidePopover();session.start(false);};
 q('#selection-brush').onclick=()=>{panel.hidePopover();session.start(true);};
 q('#selection-box-mode').onclick=()=>{panel.hidePopover();session.start('box',scope.value);};
 q('#selection-lasso').onclick=()=>{panel.hidePopover();session.start('lasso',scope.value);};
 q('[data-clear]').onclick=()=>void apply('empty',[],true);
 q('#selection-group-save').onclick=save;
 name.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();e.stopPropagation();save();}};
 panel.addEventListener('toggle',()=>{
  if(panel.matches(':popover-open'))sync(true);else{shapeTools.clear();hidePreview();panel.removeAttribute('data-inspecting');}
 });
 root.addEventListener('toggle',()=>{hidePreview();if(panel.matches(':popover-open'))ui.position();},true);
 return {sync,mirror,mirrorFlag,hidePreview,get automatic(){return automatic.checked;},
  get thin(){return thin.checked;},clearThin(){thin.checked=false;},get steady(){return steady.checked;},get rangeScope(){return scope.value;}};
}
