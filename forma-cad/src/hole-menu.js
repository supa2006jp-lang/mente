// Controls shared with the extrusion history editor use the same local axes.
const number=(id,label,value,min,max=10000)=>`<label>${label}<input type="number" id="${id}" min="${min}" max="${max}" step="any" value="${value}"></label>`;
function slot(prefix){
 return `<div class="hw-grid" id="${prefix}-slot-options" hidden>
  ${number(prefix+'-slot-travel','中心間 (mm)',10,.1)}
  ${number(prefix+'-slot-angle','角度 (°)',0,-360,360)}
  <small class="hw-full">両端の円の中心間を指定します。全長は穴径＋中心間、0°は面のU方向です。</small>
 </div>`;
}
function relief(prefix){
 return `<label class="hw-inline">サポート軽減<select aria-describedby="${prefix}-print-tip" id="${prefix}-print-mode">
  <option value="off">なし</option><option value="tear">横穴を涙滴形に</option><option value="bridge">下向き座ぐりを橋渡し</option>
 </select></label>
 <div id="${prefix}-print-options" class="hw-grid" hidden>
  <label>印刷時の上方向<select id="${prefix}-print-up">${['Z','-Z','X','-X','Y','-Y'].map(v=>'<option value="'+v+'">'+(v.startsWith('-')?v:'+'+v)+'</option>').join('')}</select></label>
  ${number(prefix+'-layer','積層高さ (mm)',.2,.05,1)}
  <small class="hw-full" id="${prefix}-print-tip"></small>
 </div>`;
}
function mount(tag,html){
 const node=document.createElement(tag);
 node.className='hole-work';
 node.innerHTML=html;
 return node;
}

export function mountHoleMenu(form){
 const pos=mount('section',`
 <div class="hw-bar">
  <button type="button" id="hole-pick-existing" aria-pressed="false" aria-controls="hole-existing-options">既存の穴を変更</button>
  <button type="button" id="hole-section-toggle" aria-pressed="false" aria-controls="hole-section">◩ 断面</button>
 </div>
 <div id="hole-existing-options" hidden>
  <label>画面の穴をクリック、または履歴から選択<select id="hole-existing"></select></label>
  <label class="hw-check" id="hole-edit-group-row" hidden><input type="checkbox" id="hole-edit-group"><span id="hole-group-title"></span></label>
  <small id="hole-edit-note-main" role="status"></small>
 </div>
 <div class="hw-bar">
  <button type="button" id="hole-edge-toggle" aria-controls="hole-edge-options" aria-expanded="false">端から指定</button>
  <label class="hw-check"><input type="checkbox" id="hole-multi">複数穴</label>
  <output id="hole-count" aria-live="polite">0点</output>
 </div>
 <small id="hole-drag-hint" hidden>中心マークをドラッグして移動。緑の目印で中央・中点・穴の中心線に吸着。Alt で一時解除。</small>
 <div id="hole-edge-options" hidden>
  <div class="hw-grid">
   <label>基準 1<select id="hole-edge-u" aria-label="基準辺1"></select></label>
   ${number('hole-position-u','距離 1 (mm)',10,0,100000)}
   <label>基準 2<select id="hole-edge-v" aria-label="基準辺2"></select></label>
   ${number('hole-position-v','距離 2 (mm)',10,0,100000)}
  </div>
  <div class="hw-bar"><button type="button" id="hole-position-center">面の中央</button><button type="button" id="hole-corners">この距離で四隅</button></div>
  <small>面のU・V方向が基準です。水色の線で距離を確認できます。</small>
 </div>
 <div id="hole-points" hidden>
  <div id="hole-point-list" aria-label="穴の中心一覧"></div>
  <small>クリックで追加。番号を選ぶと位置を調整できます。</small>
  <button type="button" id="hole-clear-points">すべての点を消す</button>
 </div>
 <output id="hole-wall-report" aria-live="polite" hidden></output>
 `);
 form.querySelector('#hole-position').after(pos);
 const extra=mount('section',`
 <div id="hole-floor-box" class="hw-grid">
  <label class="hw-check hw-full"><input type="checkbox" id="hole-by-floor">底厚を指定して深さを決める</label>
  <label class="hw-inline hw-full" id="hole-floor-row" hidden>残す底厚 (mm)<input type="number" id="hole-floor" value="2" min=".1" max="10000" step="any"></label>
  <output class="hw-full" id="hole-floor-result"></output>
 </div>
 <details id="hole-chamfer-tools"><summary>入口・出口の面取り <span id="hole-chamfer-summary"></span></summary>
  <label class="hw-inline">面取りする側<select id="hole-chamfer-mode"><option value="off">なし</option><option value="entry">入口</option><option value="exit">出口</option><option value="both">両側</option></select></label>
  <div class="hw-grid" id="hole-chamfer-dims" hidden>
   ${number('hole-entry-c','入口 C (mm)',.3,.01,1000)}
   ${number('hole-exit-c','出口 C (mm)',.3,.01,1000)}
   <small class="hw-full">45°で縁を落とします。出口には平らな裏面のある貫通穴が必要です。</small>
  </div>
 </details>
 <details id="hole-shape-tools"><summary>長穴・インサート <span id="hole-shape-summary"></span></summary>
  <label class="hw-inline">形状<select id="hole-shape"><option value="round">丸穴</option><option value="slot">長穴</option><option value="insert">熱圧入インサート</option></select></label>
  ${slot('hole')}
  <div class="hw-grid" id="hole-insert-options" hidden>
   ${number('hole-insert-outer','外径 (mm)',4.6,.1)}
   ${number('hole-insert-length','長さ (mm)',5,.1)}
   ${number('hole-insert-fit','しめしろ・直径 (mm)',.3,-100)}
   ${number('hole-insert-extra','底の余裕 (mm)',.5,0)}
   <small class="hw-full">下穴径は外径からしめしろを引いた値です。初期値は例です。製品の推奨下穴に合わせてください。</small>
  </div>
  <output id="hole-shape-result"></output>
 </details>
 <details id="hole-fastener-tools"><summary>相手部品・ボルト確認 <span id="hole-fastener-summary"></span></summary>
  <label class="hw-check"><input type="checkbox" id="hole-partner" aria-describedby="hole-partner-note">相手部品も加工する</label>
  <small id="hole-partner-note" hidden>相手部品の加工には丸穴を選び、涙滴形をオフにしてください。</small>
  <label class="hw-check"><input type="checkbox" id="hole-bolt-preview">ボルトを仮表示する</label>
  <div id="hole-fastener-options" hidden>
   <label class="hw-inline">呼び径<select id="hole-bolt-size"></select></label>
   <div id="hole-partner-options" hidden>
    <label>加工先<select id="hole-partner-body"><option value="">自動（奥の最初の部品）</option></select></label>
    <label class="hw-inline">固定方法<select id="hole-mate-kind"><option value="thread">めねじ</option><option value="nut">六角ナット埋め込み</option><option value="insert">インサートナット</option><option value="pass">通し穴</option></select></label>
    <div id="hole-mate-thread" class="hw-grid">
     ${number('hole-thread-depth','ねじ深さ (mm)','',.1)}
     ${number('hole-thread-clearance','自動プルの逃がし (mm)','',.001,2)}
     <small class="hw-full">空欄は自動。右ねじ・並目です。逃がし量は正の値で指定します。</small>
    </div>
    <div id="hole-mate-nut" class="hw-grid" hidden>
     ${number('hole-nut-across','二面幅 (mm)',5.5,.1)}
     ${number('hole-nut-height','厚さ (mm)',2.4,.1)}
     ${number('hole-nut-clearance','片側すき間 (mm)',.2,0)}
     ${number('hole-nut-sink','沈み (mm)',0,0)}
     ${number('hole-nut-angle','角度 (°)',0,-360,360)}
     <button type="button" id="hole-nut-default">参考寸法に戻す</button>
     <small class="hw-full">相手の裏側に六角形のくぼみを作ります。二面幅は平らな面同士の距離です。実物の寸法を確認してください。</small>
    </div>
    <div id="hole-mate-insert" class="hw-grid" hidden>
     ${number('hole-mate-outer','外径 (mm)',4.6,.1)}
     ${number('hole-mate-length','長さ (mm)',5,.1)}
     ${number('hole-mate-fit','しめしろ・直径 (mm)',.3,-100)}
     ${number('hole-mate-extra','底の余裕 (mm)',.5,0)}
     <small class="hw-full">相手の手前側に止まり穴を作ります。初期値はM3の例です。製品指定の下穴寸法に合わせてください。</small>
    </div>
    <small id="hole-mate-pass" hidden>手前と同じ穴径で相手も貫通します。</small>
    <small>手前の穴は自動で貫通します。</small>
   </div>
   <label class="hw-inline" id="hole-length-row">ボルト長 (mm)<input type="number" id="hole-bolt-length" min=".1" max="10000" step="any" placeholder="自動"></label>
   <output id="hole-bolt-result" aria-live="polite"></output>
   <label class="hw-check"><input type="checkbox" id="hole-choose-length">市販ボルト長から自動提案</label>
   <div id="hole-stock-box" hidden>
    <div id="hole-length-choices"></div>
    <label>手持ちの長さで絞る (mm)<input type="text" id="hole-stock" placeholder="例　8, 10, 12, 15, 20" maxlength="350"></label>
    <small>空欄は代表的な長さからの候補です。流通状況や必要なねじの掛かりを確認してください。</small>
   </div>
   <label class="hw-check"><input type="checkbox" id="hole-check-tool">工具の干渉を確認</label>
   <div id="hole-tool-options" class="hw-grid" hidden>
    <label class="hw-inline hw-full">工具<select id="hole-tool-type"><option value="auto">自動</option><option value="key">六角レンチ</option><option value="driver">ドライバー</option></select></label>
    ${number('hole-tool-diameter','外径 (mm)','',.1)}
    ${number('hole-tool-length','差し込み長 (mm)',40,.1)}
    <small class="hw-full">外径の空欄は概算。直線で差し込む空間を確認します。柄を回す範囲は含みません。</small>
    <output class="hw-full" id="hole-tool-result"></output>
   </div>
   <small>キャップは首下、皿ねじは全長です。頭と軸の外形による目安で、仮のボルトは出力されません。</small>
  </div>
 </details>
 <details id="hole-printer-tools"><summary>3D印刷補正・サポート軽減 <span id="hole-print-summary"></span></summary>
  <strong id="hole-profile-label"></strong>
  <label class="hw-inline">印刷時の上方向<select id="hole-build-up">${['Z','-Z','X','-X','Y','-Y'].map(v=>'<option value="'+v+'">'+(v.startsWith('-')?v:'+'+v)+'</option>').join('')}</select></label>
  <label class="hw-check"><input type="checkbox" id="hole-compensate">直径を補正して記憶</label>
  <small id="hole-profile-note"></small>
  <div id="hole-allowances" class="hw-grid" hidden>
   ${number('hole-allow-shaft','軸穴径に加算 (mm)',0,-5,5)}
   ${number('hole-allow-seat','頭の径に加算 (mm)',0,-5,5)}
   <small class="hw-full">正の値で広く、負の値で狭くします。このブラウザーで記憶し、履歴には補正後の値を保存します。</small>
  </div>
  <output id="hole-allow-result"></output>
  ${relief('hole')}
  ${number('hole-wall-limit','薄いと警告する肉厚 (mm)',1.2,0,100)}
  <small>肉厚は面の輪郭と穴付近の断面からの概算です。警告の基準は素材や印刷条件に合わせて調整してください。</small>
 </details>`);
 form.querySelector('#hole-error').before(extra);
 const alert=document.createElement('small');
 alert.id='hole-alert';
 alert.setAttribute('role','status');
 form.querySelector('#hole-error').before(alert);
 const footer=form.querySelector('#hole-apply').parentElement;
 footer.classList.add('hw-footer');
 return {pos,extra};
}

export function syncModifiers(prefix,mode,byId){
 const el=id=>byId(prefix+'-'+id);
 const enabled=mode!=='insert'&&mode!=='slot';
 el('slot-options').hidden=mode!=='slot';
 el('print-mode').disabled=!enabled;
 const shape=enabled?el('print-mode').value:'off';
 el('print-options').hidden=shape==='off';
 el('layer').closest('label').hidden=shape!=='bridge';
 el('print-tip').textContent=shape==='tear'?'横向きの穴の上側を45°の屋根にします。造形時の上方向を指定してください。':'入口を下にして印刷します。奥の2層を窓、正方形の順に絞ります。スライサーと積層高さをそろえてください。';
}

export function modifierValues(prefix,mode,byId){
 const el=id=>byId(prefix+'-'+id),type=el('print-mode').value;
 if(mode==='slot')return {holeSlot:{travel:el('slot-travel').valueAsNumber,angle:el('slot-angle').valueAsNumber}};
 if(mode==='insert'||type==='off')return {};
 return {holePrint:{type,up:el('print-up').value,...(type==='bridge'?{layer:el('layer').valueAsNumber}:{})}};
}

// The actual hole dimensions are authoritative when editing history. Do
// not apply the printer correction a second time on load or replay.
export function installHoleHistory(parent,byId,onChange){
 const block=mount('div',`<details><summary>長穴・印刷形状 <span id="hole-edit-shape-label"></span></summary>
  <label class="hw-check"><input id="hole-edit-slot" type="checkbox">長穴</label>
  ${slot('hole-edit')}${relief('hole-edit')}
  <small id="hole-edit-note"></small>
 </details>`);
 parent.append(block);
 const el=id=>byId('hole-edit-'+id);
 const mode=()=>el('slot').checked?'slot':'round';
 const sync=()=>{
  syncModifiers('hole-edit',mode(),byId);
  el('shape-label').textContent=el('slot').checked?'長穴':el('print-mode').value==='tear'?'涙滴形':el('print-mode').value==='bridge'?'橋渡し':'';
 };
 block.addEventListener('input',()=>{sync();onChange();});
 return {
  load(f){
   el('slot').checked=!!f.holeSlot;
   el('slot-travel').value=f.holeSlot?.travel??10;
   el('slot-angle').value=f.holeSlot?.angle??0;
   el('print-mode').value=f.holePrint?.type??'off';
   el('print-up').value=f.holePrint?.up??'Z';
   el('layer').value=f.holePrint?.layer??.2;
   el('note').textContent=[f.holeInsert?'インサート下穴の直径と深さは実寸で調整します。':'',f.holeAllowance?'直径は印刷補正済みです。':'',
    f.holeMate||f.holeNut||f.holeBatch?.role==='bore'?'相手部品も変更するには「穴あけ」で「既存の穴を変更」を選びます。':'',
    f.holeFloor!==undefined?'底厚を指定し直すときは「穴あけ」で「既存の穴を変更」を選びます。':''].join('');
   block.querySelector('details').open=!!(f.holeSlot||f.holePrint||f.holeInsert||f.holeAllowance||f.holeMate||f.holeNut||f.holeFloor!==undefined);
   sync();
  },
  apply(f,source){
   Object.assign(f,modifierValues('hole-edit',mode(),byId));
   for(const key of ['holeBatch','holeMate','holeNut','holeChamfer','holeThrough','holeSetup'])if(source[key])f[key]=structuredClone(source[key]);
   if(source.holeFloor!==undefined&&source.depth===f.depth&&!f.throughAll)f.holeFloor=source.holeFloor;
   if(!f.throughAll&&(source.throughAll||source.depth!==f.depth)){
    delete f.holeThrough;
    if(f.holeChamfer?.exit){
     if(f.holeChamfer.entry)f.holeChamfer={entry:f.holeChamfer.entry,exit:0};
     else delete f.holeChamfer;
    }
   }
   if(source.holeAllowance&&f.diameter===source.diameter&&f.counterboreDiameter===source.counterboreDiameter&&f.countersinkDiameter===source.countersinkDiameter&&f.counterboreDepth===source.counterboreDepth&&f.countersinkAngle===source.countersinkAngle)f.holeAllowance={...source.holeAllowance};
   if(source.holeInsert&&!f.counterbore&&!f.countersink&&!f.holeSlot&&!f.holePrint&&!f.throughAll){
    f.holeInsert={...source.holeInsert,fit:source.holeInsert.outer-f.diameter+(f.holeAllowance?.shaft||0),extra:Math.abs(f.depth)-source.holeInsert.length};
   }
  }
 };
}
