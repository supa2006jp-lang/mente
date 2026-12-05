import {groupWallSetting,setGroupWall,subsetWallEditing} from './rib-wall-editing.js';
export function wallEditingUI({dialog,name,read,current,update,invalidate}){
 const q=s=>dialog.querySelector(s),quick=document.createElement('fieldset');quick.dataset.wallQuick='';
 quick.innerHTML='<legend>共有壁に部品を並べる側</legend><div class="wall-choices"><button type="button" data-wall-choice="oneSide"><svg viewBox="0 0 100 48" aria-hidden="true"><path d="M65 4V44"/><rect x="20" y="8" width="20" height="12"/><rect x="20" y="28" width="20" height="12"/><path d="M40 14H65M40 34H65"/></svg>壁の片側</button><button type="button" data-wall-choice="bothSides"><svg viewBox="0 0 100 48" aria-hidden="true"><path d="M50 4V44"/><rect x="12" y="8" width="20" height="28"/><rect x="68" y="8" width="20" height="28"/><path d="M32 20H68"/></svg>壁の両側</button></div><p>各部品の左右と順番は、下の部品一覧で指定できます。左右は壁の向きを基準にします。</p>';
 q('[data-parts]').before(quick);const panel=document.createElement('details');panel.dataset.wallGroups='';panel.innerHTML='<summary>共有壁ごとに形・片側／両側を変更</summary><div data-wall-group-list>配置を計算すると共有壁の一覧が表示されます。</div>';q('[data-calculate]').before(panel);
 const style=document.createElement('style');style.textContent='#rib-auto-layout-dialog .wall-choices{display:flex;gap:8px}#rib-auto-layout-dialog .wall-choices button{flex:1}#rib-auto-layout-dialog .wall-choices svg{height:42px;width:100%;fill:#68bace;stroke:#ceeefa;stroke-width:3}#rib-auto-layout-dialog .wall-choices [aria-pressed=true]{outline:2px solid #42d4eb;background:#27556a}#rib-auto-layout-dialog [data-placement-fields]{grid-column:1/-1;display:flex;gap:8px;align-items:center;padding-bottom:7px}#rib-auto-layout-dialog [data-placement-fields] select{max-width:130px}#rib-auto-layout-dialog [data-part-order]{width:55px}#rib-auto-layout-dialog [data-wall-card]{padding:8px;border:1px solid #637c8d;margin:8px 0}';document.head.append(style);
 let placements={},walls=[],connected=false;
 function sync(){const v=q('[name=sharedWallPlacement]').value;for(const b of quick.querySelectorAll('[data-wall-choice]'))b.setAttribute('aria-pressed',String(b.dataset.wallChoice===v));}
 quick.querySelectorAll('[data-wall-choice]').forEach(b=>b.onclick=()=>{q('[name=sharedWallPlacement]').value=b.dataset.wallChoice;sync();invalidate();});
 q('[name=sharedWallPlacement]').addEventListener('input',sync);
 return {
  write(input){placements=structuredClone(input.partPlacement||{});walls=structuredClone(input.groupWallSettings||[]);connected=!!input.connectedLayout;sync();},
  read(targets){return {...subsetWallEditing({partPlacement:placements,groupWallSettings:walls},targets),...(connected?{connectedLayout:true}:{})};},
  decorate(){for(const row of q('[data-parts]').children){
   const id=row.dataset.part,fields=document.createElement('div');fields.dataset.placementFields='';
   const side=document.createElement('select');side.dataset.partSide=id;side.setAttribute('aria-label',name(id)+'の壁の左右');side.append(new Option('左右は自動','auto'),new Option('壁の左側','0'),new Option('壁の右側','1'));side.value=String(placements[id]?.side??'auto');
   const order=document.createElement('input');order.type='number';order.min='1';order.max='60';order.step='1';order.dataset.partOrder=id;order.setAttribute('aria-label',name(id)+'の並び順');order.value=String((placements[id]?.order??[...q('[data-parts]').children].indexOf(row))+1);
   const changed=e=>{e.stopPropagation();placements[id]={side:side.value==='auto'?'auto':Number(side.value),order:order.valueAsNumber-1};invalidate();};side.oninput=order.oninput=changed;fields.append('配置：',side,'順番',order);row.append(fields);
  }},
  report(a){const host=q('[data-wall-group-list]');host.replaceChildren();const input=read();for(const g of a.reserved.filter(g=>g.supported&&g.targets.length>1)){
   const card=document.createElement('div');card.dataset.wallCard=g.key;const text=document.createElement('p');text.textContent='プレート '+((g.plate||0)+1)+'：'+g.targets.map(name).join('、');
   const setting=groupWallSetting(input,g.targets),placement=document.createElement('select'),shape=document.createElement('select');placement.dataset.groupWallPlacement='';placement.append(new Option('片側','oneSide'),new Option('両側','bothSides'));placement.value=setting.placement;shape.dataset.groupWallStyle='';shape.append(new Option('全面壁','solid'),new Option('高さに合わせる','stepped'),new Option('高さ＋抜き窓','steppedWindows'));shape.value=setting.style;
   placement.oninput=shape.oninput=e=>e.stopPropagation();
   const button=document.createElement('button');button.type='button';button.dataset.applyWallGroup='';button.textContent='この壁の設定で再配置';button.onclick=()=>{try{const data=current();if(!data)throw Error('配置を計算してください。');update(setGroupWall(read(),data.result.analysis,g.targets,{placement:placement.value,style:shape.value}));}catch(e){q('[data-error]').textContent=e.message;}};
   card.append(text,placement,shape,button);host.append(card);
  }if(!host.children.length)host.textContent='2個以上の部品を同じ壁にすると、ここで壁ごとに設定できます。';},
  sync
 };
}
