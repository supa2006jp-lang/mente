import {checkLimits,lockedBends} from './organic-pose-bend.js';
import {pinKeys} from './organic-pose-pins.js';
import {requestPose} from './organic-kit-kinematics.js';
import {weightControls} from './organic-part-mass.js';

export function jointSignature(parts){
 const rows=parts.filter(p=>p.joint).map(p=>{
  const {kind,axis,facing,center}=p.joint.spec;
  return [p.key,p.joint.parent,kind,axis,facing,...center.map(n=>Math.round(n*100))];
 });
 return JSON.stringify(rows.sort((a,b)=>a[0].localeCompare(b[0])));
}
export function poseEntry(name,parts,pose){
 const label=String(name||'').trim();
 if(!label||label.length>32)throw Error('ポーズに32文字以内で名前を付けてください。');
 const angles=requestPose(pose.angles,parts),lower=pose.lower??0;
 if(!Number.isFinite(lower)||lower<0||lower>10000)throw Error('腰の高さを確認してください。');
 const axis=Number(pose.axis??0);
 if(![0,1,2].includes(axis))throw Error('ポーズを保存した関節の向きを確認してください。');
 const pinned=pinKeys(parts,pose.pinned);
 return {name:label,...(pinned.length?{pinned}:{}),signature:jointSignature(parts),angles,lower,lock:!!pose.lock,joint:pose.joint,axis};
}
export function restorePose(entry,parts,feet,limits){
 if(!entry||entry.signature!==jointSignature(parts))throw Error('関節の種類・向き・位置が異なります。');
 const p=poseEntry(entry.name,parts,entry);
 if(p.lock){
  if(!feet)throw Error('足裏を固定できる脚がありません。');
  Object.assign(p,feet.solve(p.angles,p.lower,lockedBends(parts,p.angles,limits)));
 }
 if(limits)checkLimits(parts,p.angles,limits);
 return p;
}

export function poseTools(layer,parts,{spec,metadata,feet,read,apply,preview,bodies,pages={}}){
 const el=s=>layer.querySelector(s),box=el('[data-pose-tools]'),text=el('[data-tools-note]');
 const name=el('[data-pose-name]'),list=el('[data-poses]'),take=el('[data-recall-pose]'),drop=el('[data-delete-pose]');
 const source=()=>Array.isArray(spec.jointPoses)?spec.jointPoses.slice(0,16):[];
 function update(){
  const p=source()[+list.value];
  take.disabled=!p||p.signature!==jointSignature(parts);drop.disabled=!p;list.disabled=!p;
  const message=el('[data-pose-summary]');
  message.textContent=!p?'名前を付けて保存すると、ここから呼び出せます。':take.disabled?'関節の種類・向き・位置が違うため、呼び出せません。':
   Object.keys(p.angles||{}).length+'関節を調整'+(p.lock?' ・ 足裏固定':'')+(p.pinned?.length?' ・ 部位固定 '+p.pinned.length+'か所':'')+(p.lower?' ・ 腰 −'+Number(p.lower).toFixed(2)+' mm':'');
 }
 function populate(i){
  list.replaceChildren();
  source().forEach((p,j)=>list.add(new Option(String(p?.name||'姿勢').slice(0,32),String(j))));
  if(i!=null)list.value=String(i);update();
 }
 function safe(fn){return ()=>{text.textContent='';try{fn();}catch(e){text.textContent=e.message;}};}
 function open(key){
  const visible=key&&box.hidden||key&&key!==box.dataset.page;
  pages[box.dataset.page]?.close?.();
  box.hidden=!visible;box.dataset.page=visible?key:'';
  for(const b of layer.querySelectorAll('[data-tools]'))b.setAttribute('aria-expanded',String(visible&&key===b.dataset.tools));
  for(const page of box.querySelectorAll('[data-pose-page]'))page.hidden=!visible||page.dataset.posePage!==key;
  text.textContent='';preview(spec.partWeights);
  if(!visible)return;
  box.scrollTop=0;pages[key]?.open?.();
  if(key==='store'){populate();name.focus();}
  if(key==='mass'){
   el('[data-current-balance]').hidden=false;
   el('[data-stability-now]').setAttribute('aria-expanded','true');
   weightControls(el('[data-pose-page=mass]'),bodies,spec.partWeights,input=>{
    metadata(s=>{if(input)s.partWeights=input;else delete s.partWeights;});
    layer.parentElement?.dispatchEvent(new Event('organic-weight-change'));
    text.textContent='重さを反映しました。作成・更新して保存すると次回も使えます。';
   },preview);
  }
 }
 for(const b of layer.querySelectorAll('[data-tools]'))b.onclick=safe(()=>open(b.dataset.tools));
 el('[data-hide-tools]').onclick=()=>open('');
 el('[data-store-pose]').onclick=safe(()=>{
  const item=poseEntry(name.value,parts,read()),items=source();
  if(items.length>=16)throw Error('ポーズは16個までです。不要なポーズを削除してください。');
  if(items.some(p=>p?.name===item.name))throw Error('同じ名前があります。別の名前を入力してください。');
  metadata(s=>{s.jointPoses=[...items,item];});
  name.value='';populate(items.length);
  text.textContent='「'+item.name+'」を記録しました。モデルを作成・更新して保存すると、開き直しても使えます。';
 });
 name.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter'){e.preventDefault();el('[data-store-pose]').click();}};
 list.onchange=update;
 take.onclick=safe(()=>{const row=restorePose(source()[+list.value],parts,feet,read().limits);apply(row);open('');});
 drop.onclick=safe(()=>{
  const items=source();items.splice(+list.value,1);
  metadata(s=>{s.jointPoses=items;});populate();text.textContent='一覧から削除しました。';
 });
 box.onkeydown=e=>e.stopPropagation();box.onclick=e=>e.stopPropagation();
 return {open,close:()=>open('')};
}
export const toolDrawer='<aside data-pose-tools hidden><button type="button" data-hide-tools>閉じる</button>'+
 '<div data-pose-page="store"><strong>ポーズ保存</strong><label>名前<input type="text" data-pose-name maxlength="32" placeholder="例　しっぽを立てた姿勢"></label>'+
 '<button type="button" data-store-pose>この姿勢を保存</button><hr><label>保存したポーズ<select data-poses></select></label>'+
 '<small data-pose-summary></small><button type="button" data-recall-pose>呼び出す</button> <button type="button" data-delete-pose>削除</button>'+
 '<p>全関節の曲げ・横振り・ひねり、腰の高さ・足裏固定・部位固定を記録します。呼び出しは姿勢の切り替えです。</p></div>'+
 '<div data-pose-page="range" hidden></div><div data-pose-page="snap" hidden></div>'+
 '<div data-pose-page="pins" hidden></div><div data-pose-page="load" hidden></div><div data-pose-page="movie" hidden></div>'+
 '<div data-pose-page="print" hidden></div><div data-pose-page="mass" hidden></div><p data-tools-note role="status"></p></aside>';
