const rounded=n=>Number(n.toFixed(4));
const labels={balanced:'剥がれ防止＋取り外し',adhesion:'剥がれ防止優先',release:'取り外し優先',strength:'強度優先',material:'材料節約'};

// Apply just the controls concerned with strength, grip and break-away.
// Targets, angle, reserved zones, layer height and face overrides stay intact.
export function supportGoal(name,p){
 const w=p.lineWidth;
 if(!Number.isFinite(w)||w<.2||w>1)throw Error('印刷の線幅を確認してください');
 const base={fitLineWidth:false,wallRoof:true,roofLayers:2,edgeRibs:true,wallTies:true,
  wallWindows:false,autoReinforce:false,firstLayerLink:false,firstLayerNeck:false,linkedPerforations:false,brimEars:false,
  wallBottomSkin:true,bottomSkinLayers:1,connectFeet:true,nipperAccess:false,snapEnd:'off',perforate:false};
 const normal=Math.max(.8,2*w);
 const grip={firstLayerLink:true,firstLayerWidth:4,firstLayerPitch:24,firstLayerReach:24,
  brimEars:true,earDiameter:10,earLayers:1};
 const release={nipperAccess:true,nipperHeight:4,nipperDepth:4,snapEnd:'both',snapLayers:2,
  snapWidth:rounded(Math.max(w,.45)),perforate:true,linkedPerforations:true,perforationPitch:22,
  perforationWidth:Math.max(w,.8),perforationLength:4,perforationLayers:3};
 const common={...base,wallPitch:10,wallThickness:rounded(normal),tieInterval:18};
 switch(name){
  case 'balanced':return {...common,...grip,...release,firstLayerNeck:true,
   firstLayerNeckWidth:rounded(Math.max(1.2,2*w))};
  case 'adhesion':return {...common,...grip};
  case 'release':return {...common,...release,tieInterval:24};
  case 'strength':return {...base,wallPitch:7,wallThickness:rounded(Math.min(2,Math.max(1.2,w*3))),tieInterval:12,
   autoReinforce:true,roofLayers:3,bottomSkinLayers:2,brimEars:true,earDiameter:10,earLayers:2};
  case 'material':return {...base,wallPitch:14,wallThickness:rounded(Math.max(w,.6)),tieInterval:30,
   wallWindows:true,wallBottomSkin:false,connectFeet:false};
  default:throw Error('目的を選択してください');
 }
}

export function installSupportGoals({$,anchor,apply}){
 const panel=document.createElement('section');
 panel.dataset.id='support-goals';panel.style.cssText='padding:8px 0;border-bottom:1px solid #b1d2db;margin-bottom:6px';
 panel.innerHTML='<strong>目的別の一括設定</strong>'+
  '<div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin:6px 0">'+
  Object.entries(labels).map(([name,label])=>'<button type="button" data-goal="'+name+'">'+label+'</button>').join('')+'</div>'+
  '<small data-id="goal-note" role="status" style="display:block;line-height:1.5"></small>'+
  '<button type="button" data-id="goal-undo" hidden>一括設定前に戻す</button>';
 anchor.prepend(panel);
 const note=$('goal-note'),undo=$('goal-undo');
 const buttons=Array.from(panel.querySelectorAll('[data-goal]'));
 const descriptions={balanced:'連結帯と耳で足元を広げ、本体側は細くします。くびれと連動ミシン目で折り取れます',
  adhesion:'第1層の連結帯と直径10 mmの耳で接地を補強',release:'ニッパー口・上下のくびれを追加し、薄皮と横つなぎもミシン目に合わせます',
  strength:'リブ間隔7 mm、横つなぎ12 mm、自動補強と厚い薄皮',material:'リブ間隔14 mm、窓抜き、底の薄皮と足の連結を省略'};
 let original=null;
 function reset(){
  original=null;undo.hidden=true;
  note.textContent='目的を押すと設定とプレビューが変わります。面ごとの指定は優先されます。';
  for(const b of buttons){b.removeAttribute('aria-pressed');b.style.background='';b.style.color='';}
 }
 for(const b of buttons)b.onclick=()=>{
  const key=b.dataset.goal;
  try{
   const next=supportGoal(key,{lineWidth:$('lineWidth').valueAsNumber});
   original??={};
   for(const k of Object.keys(next))if(!(k in original)){
    const el=$(k);
    original[k]=el.type==='checkbox'?el.checked:el.value;
   }
   apply({...original,...next});
   undo.hidden=false;note.textContent=descriptions[key]+'。下の設定で微調整できます。';
   for(const button of buttons){
    const selected=button===b;
    button.setAttribute('aria-pressed',String(selected));button.style.background=selected?'#036782':'';
    button.style.color=selected?'white':'';
   }
  }catch(error){note.textContent=error.message;const field=$('lineWidth');field.focus();}
 };
 undo.onclick=()=>{if(original)apply(original);reset();};
 reset();
 return {reset,sync(walls,locked){
  panel.hidden=!walls;
  for(const control of [...buttons,undo])control.disabled=locked;
 }};
}
