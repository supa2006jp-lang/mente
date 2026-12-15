const preference='forma-cad-connected-rib-menu-v1';

const css=`
#print-support-dialog{scroll-padding:60px 0 84px;scrollbar-gutter:stable}
#print-support-dialog .rib-mode-bar{position:sticky;top:-18px;background:#f5fbff;z-index:12;padding:9px 0 8px;display:flex;gap:5px;border-bottom:1px solid #cfdee7;margin-bottom:8px}
#print-support-dialog .rib-mode-bar button{flex:1;display:flex;align-items:baseline;justify-content:center;gap:6px;padding:7px 5px;font-weight:650}
#print-support-dialog .rib-mode-bar span{font-size:11px;font-weight:400}
#print-support-dialog .rib-mode-bar [aria-pressed="true"]{background:#04677d;border-color:#04677d;color:white}
#print-support-dialog .rib-menu-footer{bottom:-18px;z-index:11;background:#f5fbff!important;margin:8px 0 0!important;padding:10px 0 14px;border-top:1px solid #c7dce7}
#print-support-dialog .rib-menu-footer [type=submit]{flex:1}
#print-support-dialog [data-id=support-advice]{flex:1 0 100%;min-width:0;box-sizing:border-box;padding:8px 10px;background:#fff5df;color:#6c3908;border-left:3px solid #c87515;border-radius:5px;font-size:13px;line-height:1.5}
#print-support-dialog [data-id=support-advice][data-type=changed]{background:#e4f4f1;border-color:#268477;color:#135546}
#print-support-dialog .advice-actions{display:flex;gap:5px;flex-wrap:wrap;margin-top:5px}
#print-support-dialog .advice-actions button{padding:6px 8px;font-size:12px}
#print-support-dialog button[data-id=advice-fix]{color:white;background:#036782;border-color:#036782}
#print-support-dialog form [aria-invalid=true]{outline:2px solid #c87515;outline-offset:1px}
@media(max-height:480px){#print-support-dialog .rib-menu-footer:has([data-id=support-advice]:not([hidden])){position:static!important}}
#print-support-dialog .rib-nav{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin:9px 0}
#print-support-dialog .rib-nav button{font-size:12px;padding:5px 2px}
#print-support-dialog[data-rib-menu=basic] form>:not(.rib-core):not(.precision-preview-controls),
#print-support-dialog[data-rib-menu=basic] .rib-fine,
#print-support-dialog[data-rib-menu=basic] [data-id=support-goals]>strong,
#print-support-dialog[data-rib-menu=basic] [data-id=support-goals]:has([data-id=goal-undo][hidden]) [data-id=goal-note],
#print-support-dialog[data-rib-menu=basic] [data-id=auto-adjust-options],
#print-support-dialog[data-rib-menu=basic] [data-id=auto-adjust-trials]{display:none!important}
#print-support-dialog .rib-start{display:grid;gap:10px;line-height:1.5;font-size:13px}
#print-support-dialog .rib-start>section{background:#fff;border:1px solid #cbdfe8;border-radius:9px;padding:11px 12px}
#print-support-dialog .rib-start h3{font-size:14px;display:flex;align-items:center;gap:7px;color:#15384d;margin:0 0 5px}
#print-support-dialog .rib-start h3 span{background:#d7f2f1;color:#045b65;font-size:12px;text-align:center;width:22px;line-height:22px;border-radius:50%}
#print-support-dialog .rib-start small{color:#47667a;font-size:12px;line-height:1.55}
#print-support-dialog .rib-start label{margin:7px 0;font-size:13px}
#print-support-dialog .rib-start label:has(input[type=checkbox]){cursor:pointer;display:flex;align-items:flex-start;line-height:1.55}
#print-support-dialog .rib-start input[type=checkbox]{flex:none;margin:3px 7px 0 0;accent-color:#036782}
#print-support-dialog .rib-start input[type=number],#print-support-dialog .rib-start select{background:#f7fafc;color:#18364c;border:1px solid #a2bcc9;padding:7px;border-radius:5px;min-width:0;margin-top:3px}
#print-support-dialog .rib-start [data-id=support-goals]{border:none!important;margin:0!important;padding:0!important}
#print-support-dialog [data-goal=balanced]{grid-column:1/-1;font-weight:650}
#print-support-dialog .rib-start [data-goal]{background:#eef6f9;border-color:#a8c5d3;font-size:13px}
#print-support-dialog .rib-start [data-id=rib-finishing]{padding-bottom:0!important}
#print-support-dialog .rib-start [data-fields=firstLayerNeck] small{grid-column:1/-1}
#print-support-dialog .rib-start [data-id=error]:empty,#print-support-dialog .rib-start [data-id=info]:empty{display:none}
#print-support-dialog .rib-start [data-id=error]:not(:empty){padding:7px 8px;background:#fff1e9;border-radius:5px;font-size:13px}
#print-support-dialog .rib-start summary{color:#125c76;font-weight:600;font-size:13px;cursor:pointer}
#print-support-dialog .rib-start [data-id=export-state]{font-size:13px;padding:7px 9px!important;margin:7px 0!important;border-color:#bfd9da!important}
#print-support-dialog .rib-start .rib-output{display:grid;gap:6px;margin-bottom:7px}
#print-support-dialog .rib-start [data-id=export3mf]:enabled{color:white;border-color:#04677d;background:#04677d}
#print-support-dialog .rib-start .rib-result{margin:5px 0;padding-left:9px;border-left:3px solid #c57b17;font-size:13px}
#print-support-dialog .rib-start .rib-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
#print-support-dialog .rib-start details{margin-top:8px}
#print-support-dialog .rib-start [data-id=info]{font-size:12px}
#print-support-dialog .rib-start [data-id=goal-undo]{margin-top:5px}
#print-support-dialog .rib-start .rib-notice{color:#93461c}
#print-support-dialog .rib-start [data-id=support-coupon] [data-id=coupon-settings]>div{gap:4px!important}
#print-support-dialog .rib-start [data-id=support-coupon] select{font-size:12px}
#print-support-dialog button:focus-visible,#print-support-dialog summary:focus-visible{outline:2px solid #00728d;outline-offset:2px}
@media(max-height:630px){#print-support-dialog .rib-mode-bar{position:static}#print-support-dialog .rib-menu-footer{bottom:-14px}}
`;

// Use the original controls in both layouts. Comment anchors restore the
// exact detailed order without cloning live fields or changing their values.
export function installSupportMenu(dialog,$){
 const form=dialog.querySelector('form'),label=id=>$(id).closest('label');
 const header=$('close').parentElement,footer=$('apply').parentElement;
 const style=document.createElement('style');
 style.textContent=css;dialog.append(style);
 const bar=document.createElement('div'),nav=document.createElement('div');
 bar.className='rib-mode-bar';
 bar.setAttribute('role','group');bar.setAttribute('aria-label','メニューの表示');
 bar.innerHTML='<button type="button" data-id="menu-basic">初級 <span>3ステップ</span></button>'+
  '<button type="button" data-id="menu-detail">詳細 <span>全ての設定</span></button>';
 nav.className='rib-nav';
 const start=document.createElement('div');
 start.className='rib-start';
 start.innerHTML='<section><h3><span>1</span>支える部品を選ぶ</h3>'+
  '<small>印刷する向きにしてから、オレンジ色の支えが必要な場所に付くか確認します。</small>'+
  '<div data-step="target"></div></section>'+
  '<section><h3><span>2</span>目的を選ぶ</h3>'+
  '<small>接地面が狭く、印刷後も外しやすくしたいときは「剥がれ防止＋取り外し」を選びます。</small>'+
  '<div data-step="purpose"></div></section>'+
  '<section><h3><span>3</span>仕上がりを確認する</h3>'+
  '<small>下の2つの値をスライサーの印刷設定に合わせます。</small>'+
  '<div class="rib-pair" data-step="layers"></div>'+
  '<div class="rib-result" role="status" data-id="menu-result"></div>'+
  '<small class="rib-notice" data-id="menu-notice"></small>'+
  '<div data-step="status"></div>'+
  '<details data-id="menu-report"><summary>計算結果を詳しく見る</summary></details>'+
  '<div data-step="export"></div>'+
  '<div class="rib-output" data-step="files"></div>'+
  '<small>「作成」で設計に追加します。印刷用の3MFは、Bambu Studioでプロジェクトとして開いてください。</small>'+
  '<div data-step="sample"></div></section>';
 header.after(bar,start,nav);
 footer.classList.add('rib-menu-footer');
 for(const el of [header,bar,start,footer])el.classList.add('rib-core');
 const shortcuts=[['対象と範囲','target'],['寸法と向き','wallPitch'],['補強・切り取り','rib-finishing'],
  ['薄皮と接触','wallRoof'],['試験片','support-coupon'],['3MF出力','export-state']];
 const scrollTo=el=>{
  for(let node=el;node&&node!==form;node=node.parentElement)if(node.tagName==='DETAILS')node.open=true;
  el.scrollIntoView({block:'start'});
 };
 for(const [title,id]of shortcuts){
  const button=document.createElement('button');
  button.type='button';button.textContent=title;
  button.onclick=()=>scrollTo($(id).closest('label')||$(id));
  nav.append(button);
 }
 const places=[];
 function use(key,...nodes){
  const slot=start.querySelector('[data-step="'+key+'"]')||$(key);
  for(const node of nodes){
   const pin=document.createComment('rib-menu');
   node.before(pin);places.push({node,pin,slot});
  }
 }
 const finishing=$('rib-finishing'),summary=finishing.querySelector('summary'),title=summary.textContent;
 for(const id of ['angleEnabled','nipperAccess','snapEnd','protectHinge','brimEars']){
  label(id).classList.add('rib-fine');
  finishing.querySelector('[data-fields="'+id+'"]').classList.add('rib-fine');
 }
 for(const id of ['firstLayerPitch','firstLayerReach','perforationLength','perforationLayers'])label(id).classList.add('rib-fine');
 use('target',label('target'),label('mode'),$('face-row'),label('followSurfaces'));
 use('purpose',$('support-goals'),finishing);
 use('layers',label('layerHeight'),label('lineWidth'));
 use('status',$('auto-adjust').closest('label').parentElement,$('preview-retry'),$('error'),$('support-failure'),$('support-clearance'));
 use('menu-report',$('info'));
 use('export',$('export-state'));
 use('files',$('review3mf'),$('export3mf'));
 use('sample',$('support-coupon'));
 const basic=$('menu-basic'),detail=$('menu-detail');
 let preferenceValue='basic',savedOpen=false,basicOpen=false;
 try{if(localStorage.getItem(preference)==='detail')preferenceValue='detail';}catch{}
 function layout(mode){
  if(dialog.dataset.ribMenu===mode)return;
  const simple=mode==='basic';
  if(simple){savedOpen=finishing.open;finishing.open=basicOpen;}
  else if(dialog.dataset.ribMenu==='basic'){basicOpen=finishing.open;finishing.open=savedOpen;}
  summary.textContent=simple?'接地と取り外しを調整':title;
  for(const {node,pin,slot}of places)if(simple)slot.append(node);else pin.after(node);
  dialog.dataset.ribMenu=mode;
  start.hidden=!simple;
  basic.setAttribute('aria-pressed',String(simple));
  detail.setAttribute('aria-pressed',String(!simple));
  dialog.scrollTop=0;
 }
 function choose(value){
  preferenceValue=value;layout(value);
  try{localStorage.setItem(preference,value);}catch{}
 }
 basic.onclick=()=>choose('basic');
 detail.onclick=()=>choose('detail');
 form.addEventListener('invalid',event=>{
  if(!event.target.getClientRects().length){layout('detail');scrollTo(event.target);}
 },true);
 function sync({walls,forceDetail,locked,analysis,overrides}){
  const advanced=!walls||forceDetail;
  // Refresh the basic summary while editing in the detailed layout too.
  if(advanced)layout('detail');
  else if(!dialog.dataset.ribMenu)layout(preferenceValue);
  basic.disabled=locked||advanced;detail.disabled=locked;
  basic.title=advanced?'柱型や一括配置、個別の編集を終えると初級に戻れます。':'';
  nav.hidden=!walls;
  const report=$('menu-report'),a=analysis,first=a?.firstLayer,perf=a?.finishing?.perforation;
  const items=[],notes=[];
  if(a){
   items.push('リブ '+a.count+'枚');
   if(first){
    items.push('連結帯 '+first.links.length+'本');
    if(!first.links.length)notes.push(first.reason);
   }
   if(perf){
    items.push(perf.cuts?'連動分割 '+perf.cuts.length+'か所':'ミシン目 '+perf.rows.length+'列');
    if(!perf.holes)notes.push('ミシン目が入りません。列の間隔を小さくしてください。');
    else if(perf.skipped)notes.push('強度を保つため分割を一部省略しました。');
   }
   if(a.skippedCeilings?.length)notes.push('支えを省いた面があります。計算結果を確認してください。');
   if(a.strength?.ribs?.some(row=>row.severity==='high'))notes.push('細くて高いリブがあります。「強度優先」も試してください。');
  }
  if(overrides)notes.push('「詳細」で指定した面ごとの設定を優先します。');
  if($('baseMode').value==='bed')notes.push('ベッドからだけ支える設定です。');
  $('menu-result').textContent=items.join(' ／ ');
  $('menu-result').hidden=!items.length;
  $('menu-notice').textContent=notes.filter(Boolean).join(' ');
  if(report.dataset.ready!==String(!!a)){
   report.dataset.ready=String(!!a);report.open=!a;
  }
  report.querySelector('summary').textContent=a?'計算結果を詳しく見る':'計算状況';
 }
 function reveal(key){
  const el=$(key);
  if(!el)return;
  if(dialog.dataset.ribMenu==='basic'&&(!start.contains(el)||el.closest('.rib-fine')))layout('detail');
  const focus=el.tagName==='DETAILS'?el.querySelector('summary'):el;
  for(let node=el;node&&node!==form;node=node.parentElement)if(node.tagName==='DETAILS')node.open=true;
  (el.closest('label')||focus).scrollIntoView({block:'center'});
  focus.focus({preventScroll:true});
 }
 return {sync,reveal,open(advanced){
  layout(advanced?'detail':preferenceValue);
  dialog.scrollTop=0;
 }};
}
