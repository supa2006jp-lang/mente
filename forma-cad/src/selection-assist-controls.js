import {selectionToolStyle} from './selection-tool-style.js';
const css=`
#selection-assist-open {font:inherit;white-space:nowrap;line-height:1.2;border:1px solid #567383;background:#243948;color:#e5f5fb;border-radius:5px;min-height:27px;padding:3px 7px}
#selection-assist-open[aria-expanded=true],#selection-assist-open:hover {background:#146780;color:white}
#selection-assist-panel {position:fixed;inset:auto;margin:0;box-sizing:border-box;width:min(316px,calc(100vw - 16px));background:#f8fcff;color:#153b51;border:1px solid #93b9cd;border-radius:11px;padding:13px;box-shadow:0 8px 36px #082f4940;font-size:14px;line-height:1.5;max-height:calc(100vh - 16px);overflow:auto}
#selection-assist-panel:not(:popover-open){display:none}
#selection-assist-panel header,#selection-assist-panel .pick-action,#selection-assist-panel label {display:flex;align-items:center;justify-content:space-between;gap:6px;background:none;border:0;padding:0;color:inherit;height:auto;width:auto;margin:0}
#selection-assist-panel header{font-size:16px;margin:0 0 12px;min-height:0}
#selection-assist-panel button,#selection-assist-panel select {background:white;color:#154666;border:1px solid #adccde;border-radius:6px;height:auto;min-height:30px;padding:5px 10px;font:inherit}
#selection-assist-panel select {width:125px}
#selection-assist-panel button:hover:not(:disabled),#selection-assist-panel button[aria-pressed=true] {background:#d8f1fa;border-color:#13809f}
#selection-assist-panel button:disabled {opacity:.52}
#selection-assist-panel button.pick-action {margin-top:7px;justify-content:space-between;width:100%;min-height:34px}
#selection-assist-panel p {font-size:12px;color:#496878;white-space:normal;margin:6px 0 11px}
#selection-assist-panel kbd {font:600 12px system-ui;padding:1px 6px;border:1px solid #bdd4df;border-radius:4px;background:#eef6fa;color:#215367}
#selection-assist-panel .pick-legend {display:flex;justify-content:space-between;padding-top:10px;margin-top:12px;border-top:1px solid #caddE7;font-size:13px}
#selection-assist-panel .pick-legend b:before {content:'';display:inline-block;margin-right:5px;width:9px;height:9px;border-radius:50%;background:var(--mark)}
#selection-assist-panel .pick-legend b {font-weight:500}
#selection-assist-state {position:absolute;z-index:24;left:50%;transform:translateX(-50%);top:62px;max-width:90%;box-sizing:border-box;border-radius:7px;box-shadow:0 2px 12px #062b4226;padding:6px 11px;font-size:13px;font-weight:600;line-height:1.45;color:white;background:#13415bed;pointer-events:none;white-space:normal;text-align:center;width:max-content}
#selection-assist-state[hidden]{display:none}
#selection-lens {position:absolute;z-index:78;pointer-events:none;transform:translate(-50%,-50%);overflow:hidden;border-radius:50%;box-shadow:0 0 0 2px white,0 0 0 4px #127492,0 6px 24px #14334552;background:#fff}
#selection-lens canvas {width:100%;height:100%;position:static;transform:scaleY(-1)}
#selection-lens i {position:absolute;display:block;width:11px;height:11px;border-radius:50%;border:1.5px solid #08364d;box-shadow:0 0 0 1.5px white;transform:translate(-50%,-50%)}
#selection-lens i:before,#selection-lens i:after {content:'';position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:1px;height:5px;background:#123950}
#selection-lens i:after {width:5px;height:1px}
#canvas-host[data-selection-lens] > canvas {cursor:crosshair!important}
#canvas-host:is([data-selection-lens],[data-pick-through],[data-pick-temporary],[data-pick-path]) ~ #center-markers {display:none!important}
#canvas-host:not([data-sketching]) ~ #center-markers .center-marker:is(:hover,:focus-visible) {background:#00a96b;border-color:#00693f;color:white}
#canvas-host:is([data-selection-lens],[data-pick-through],[data-pick-path]) ~ #measurement {visibility:hidden;pointer-events:none}
[data-modes] button[data-hold] {outline:2px solid #ffd070;outline-offset:-2px;color:white!important;background:#087e98!important}
`;

const key='forma.selection.sensitivity.v1';
const sensitivityHelp={
 precise:'辺から1 px以内を優先。細い縁や小さな面を選びたいときに。',
 standard:'辺から2 px以内を優先。細い面の中央は面を選べます。',
 wide:'辺から4 px以内を優先。辺が狙いにくいときに。'
};
export function selectionControls({host,onChange,onThrough,onUndo}){
 const style=document.createElement('style');style.textContent=css+selectionToolStyle;document.head.append(style);
 const doc=document,modes=doc.querySelector('#workspace-support [data-modes]')||doc.querySelector('.top-menu-selection [data-modes]');
 const launch=doc.createElement('button');launch.id='selection-assist-open';launch.type='button';
 launch.textContent='選択補助 ▾';launch.setAttribute('aria-expanded','false');launch.setAttribute('aria-controls','selection-assist-panel');
 (modes||doc.getElementById('selection-summary')).after(launch);
 const panel=doc.createElement('section');panel.id='selection-assist-panel';panel.popover='auto';panel.setAttribute('aria-label','選択補助');
 panel.innerHTML=`<header><strong>選択補助</strong><button type="button" data-close aria-label="選択補助を閉じる">×</button></header>
 <label>選択感度<select id="selection-sensitivity"><option value="precise">精密</option><option value="standard">標準</option><option value="wide">広め</option></select></label>
 <p data-help></p>
 <button type="button" class="pick-action" id="selection-through" aria-pressed="false">奥を選択 <kbd>H</kbd></button>
 <button type="button" class="pick-action" id="undo-selection" disabled>選択を1つ戻す <kbd>Backspace</kbd></button>
 <div class="pick-legend"><b style="--mark:#13bce5">面 <kbd>F</kbd></b><b style="--mark:#ff8515">辺 <kbd>G</kbd></b><b style="--mark:#00a96b">点</b></div>
 <p>F・G・H は押している間だけ有効です。奥の候補は Tab で切り替えられます。</p>
 <p><b>5倍ルーペ</b>　立体の上で左ボタンを長押し。狙って離すと選択、Esc で中止します。</p>`;
 doc.body.append(panel);
 const state=doc.createElement('div');state.id='selection-assist-state';state.hidden=true;state.setAttribute('role','status');host.append(state);
 const q=s=>panel.querySelector(s);
 let saved;
 try{saved=localStorage.getItem(key);}catch{}
 const sensitivity=q('select'),help=q('[data-help]'),undo=q('#undo-selection'),through=q('#selection-through');
 sensitivity.value=Object.hasOwn(sensitivityHelp,saved)?saved:'standard';
 help.textContent=sensitivityHelp[sensitivity.value];
 sensitivity.onchange=()=>{
  help.textContent=sensitivityHelp[sensitivity.value];
  try{localStorage.setItem(key,sensitivity.value);}catch{}
  onChange();
 };
 function position(){
  const anchor=launch.getClientRects().length?launch:doc.querySelector('[data-top-menu="selection"]');
  const box=(anchor||launch).getBoundingClientRect();
  const right=innerWidth-panel.offsetWidth-8;
  panel.style.left=Math.max(8,panel.hasAttribute('data-inspecting')?right:Math.min(right,box.left))+'px';
  panel.style.top=Math.max(8,Math.min(innerHeight-panel.offsetHeight-8,box.bottom+6))+'px';
 }
 launch.popoverTargetElement=panel;
 panel.addEventListener('beforetoggle',event=>{if(event.newState==='open')queueMicrotask(position);});
 panel.addEventListener('toggle',()=>{
  const open=panel.matches(':popover-open');
  launch.setAttribute('aria-expanded',String(open));if(open)position();
 });
 window.addEventListener('resize',()=>{if(panel.matches(':popover-open'))position();});
 q('[data-close]').onclick=()=>panel.hidePopover();
 through.onclick=()=>{panel.hidePopover();onThrough();};
 undo.onclick=()=>{panel.hidePopover();onUndo();};
 return {
  panel,launch,position,
  setUndo:enabled=>{undo.disabled=!enabled;},
  get sensitivity(){return sensitivity.value;},
  status(message,temporary,depth){
   state.hidden=!message;state.textContent=message;
   through.setAttribute('aria-pressed',String(depth));through.firstChild.textContent=depth?'奥の選択を終了 ':'奥を選択 ';
   for(const el of modes?.querySelectorAll('[data-mode]')||[])el.toggleAttribute('data-hold',el.dataset.mode===temporary);
   if(temporary)host.dataset.pickTemporary=temporary;else delete host.dataset.pickTemporary;
  }
 };
}
