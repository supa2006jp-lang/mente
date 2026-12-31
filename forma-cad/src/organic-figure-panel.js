import {costFields,costPanel} from './organic-figure-cost-panel.js';
import {figurePalette,figureGroups} from './organic-figure-groups.js';
import {canExportA1Mini} from './bambu-preview.js';

export function figurePanel(node,parts,profile,viewer,save,read){
 const el=q=>node.querySelector(q);
 const original=figurePalette(parts),slots=[...original.swatches],assignment=original.colors.map(c=>slots.indexOf(c));
 for(const c of ['#f4efe1','#262930','#ec8e42','#177b78'])if(slots.length<4&&!slots.includes(c))slots.push(c);
 const current=canExportA1Mini(profile)&&profile;
 node.innerHTML='<strong>部分可動・色付き出力</strong><p>動かす関節だけにチェックを入れます。チェックを外した関節は今の角度で一体化します。</p>'+
  '<div class="om-options"><button type="button" data-retain="none">全固定</button><button type="button" data-retain="neck">首だけ</button><button type="button" data-retain="arms">首と腕</button><button type="button" data-retain="all">全可動</button></div>'+
  '<details><summary data-group-summary></summary><div data-keep-rows></div></details>'+
  '<label class="om-option"><input type="checkbox" data-support checked>サポートを付ける（3MF）</label>'+
  '<div data-stock></div><small>原寸で別々に配置。1枚を超えるとプレート別のファイルを ZIP にまとめます。</small>'+
  '<details><summary data-ink-summary></summary><small>各部品の色を選び、必要に応じて上の4色を変更できます。組み立て表示に反映します。</small>'+
  '<div data-swatches></div><div data-ink-rows></div><button type="button" data-default-colors>自動配色に戻す</button></details>'+
  costFields+'<div class="om-options om-save"><button type="button" data-output="stl">単色 STL</button><button type="button" data-output="3mf">色付き3MF</button></div>'+
  '<small>元の可動モデルは残ります。組み立て時の向きとスライサーのサポートを確認してください。</small>';
 el('[data-stock]').textContent='A1 mini ・ '+(current?current.material+' ・ '+current.nozzleDiameter+' mm ・ 積層 '+current.layerHeight+' mm':'PETG ・ 0.6 mm ・ 積層 0.24 mm（専用設定）');
 const list=[],presets=[];
 let costs;
 const row=(text,key)=>{
  const label=document.createElement('label');label.className='om-option';
  label.textContent=text;el(key).append(label);return label;
 };
 const selected=()=>list.filter(e=>e.checked).map(e=>e.value);
 function update(){
  costs?.update();
  const keys=selected(),n=keys.length;
  for(const [button,pattern] of presets)button.setAttribute('aria-pressed',String(n===pattern.length&&keys.every(k=>pattern.includes(k))));
  el('[data-group-summary]').textContent='動かす関節を選ぶ　'+n+' / '+list.length+'　・　'+(n+1)+' 部品';
 }
 for(const p of parts)if(p.joint){
  const b=document.createElement('input');b.type='checkbox';b.value=p.key;b.dataset.keepJoint=p.key;
  row(p.name,'[data-keep-rows]').prepend(b);b.onchange=update;list.push(b);
 }
 for(const b of node.querySelectorAll('[data-retain]')){
  const pick=b.dataset.retain;
  const keys=parts.filter(p=>{
   if(!p.joint)return false;
   const k=p.joint.spec.kind;
   return pick==='all'||((pick==='neck'||pick==='arms')&&k==='neck'&&p.key!=='tailJoint')||
    pick==='arms'&&['shoulder','elbow','wrist'].includes(k);
  }).map(p=>p.key);
  if(pick!=='none'&&(!keys.length||presets.some(([,p])=>p.length===keys.length&&keys.every(k=>p.includes(k)))))b.hidden=true;
  presets.push([b,keys]);
  b.onclick=()=>{for(const c of list)c.checked=keys.includes(c.value);update();};
 }
 const colors=()=>assignment.map(i=>slots[i]);
 const selectors=[],inputs=[];
 function preview(){
  costs?.update();
  const shades=colors();
  viewer.shade(shades);
  el('[data-ink-summary]').textContent='印刷色　'+original.count+'色 → '+new Set(shades).size+'色を確認・変更';
  selectors.forEach((e,i)=>{e.value=assignment[i];e.style.borderLeft='12px solid '+shades[i];});
  inputs.forEach((b,i)=>{b.value=slots[i];});
 }
 slots.forEach((c,i)=>{
  const input=document.createElement('input');
  input.type='color';input.value=c;input.setAttribute('aria-label','印刷色 '+(i+1));inputs.push(input);
  input.oninput=()=>{slots[i]=input.value;preview();};
  const label=document.createElement('label');label.textContent=(i+1)+'色目';label.append(input);
  el('[data-swatches]').append(label);
 });
 for(const [i,p]of parts.entries()){
  const b=document.createElement('select');b.dataset.unitColor=p.key;
  for(const j of slots.keys())b.add(new Option((j+1)+'色目',j));
  b.onchange=()=>{assignment[i]=+b.value;preview();};
  row(p.name,'[data-ink-rows]').append(b);selectors.push(b);
 }
 const defaults=slots.slice();
 el('[data-default-colors]').onclick=()=>{
  defaults.forEach((c,i)=>{slots[i]=c;});
  original.colors.forEach((c,i)=>{assignment[i]=slots.indexOf(c);});
  preview();
 };
 const options=()=>({separate:selected(),colors:colors(),filamentOrder:slots.slice(),profile:current||undefined});
 costs=costPanel(node,parts,read,options,({from,to})=>{
  const old=assignment.slice(),i=slots.indexOf(to);
  for(const [k,c] of colors().entries())if(c===from)assignment[k]=i;
  preview();
  return ()=>{old.forEach((v,k)=>{assignment[k]=v;});preview();};
 });
 for(const b of node.querySelectorAll('[data-output]'))b.onclick=()=>{
  const separate=selected();figureGroups(parts,separate);
  save({...options(),side:costs.side(),format:b.dataset.output,support:el('[data-support]').checked});
 };
 update();
 return {open:preview,update:costs.update,dispose:costs.dispose,close:()=>{costs.close();viewer.shade(original.source);}};
}
