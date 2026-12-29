import {button,card,row,field,note,table,select,stack,input,heading,el} from './design-controls.js';
import {readings,measure,numbers} from './workshop-ui.js';
import {rounded} from './trial-core.js';
import {trialSession,cancelControl} from './trial-session.js';
import {editableFields,matePlan} from './mate-dimensions.js';
import {recalculate,confirmEdit} from './review-dimensions.js';

export function render(scope){
 const {view,run,status}=scope,s=trialSession(scope),fields=editableFields(s.source);
 const masters=fields.filter(f=>!f.follow);
 view.append(heading('関連部品の自動追従','基準の寸法と相手を選びます。両側なら外径 10 mm、片側 0.15 mm ですき間を含む穴径は 10.30 mm です。'));
 if(!masters.length){view.append(note('円・長方形・押し出し・穴などの編集できる寸法を用意してください。式や他の形状で決まる寸法は除きます。'));return;}
 s.explain();
 const source=select(masters.map(f=>[f.tag,f.description+'　'+rounded(f.value,4)+' mm']),
  masters.find(m=>fields.some(f=>f.follow?.master===m.id&&f.follow?.key===m.key))?.tag);
 const size=measure('基準の寸法 mm',1,0,10000),gap=measure('まとめて設定するすき間 mm',.15,-1000,1000);
 const choices=stack(),panel=stack(),search=input('search','',{placeholder:'部品名・工程番号で絞り込み'}),info=stack();
 const makeSides=n=>select([[2,'両側（径・幅）'],[1,'片側（厚さなど）']],n);
 const both=makeSides(2);let rows=[],a,version=0;
 function invalidate(){version++;panel.replaceChildren();status('');}
 function update(){
  invalidate();
  for(const r of rows){
   const good=size.value&&r.g.value&&r.g.checkValidity()&&size.checkValidity();
   r.target.textContent=r.check.checked&&good?rounded(+size.value+(+r.sides.value)*(+r.g.value),5)+' mm':r.old?'解除':'—';
   r.g.disabled=r.sides.disabled=!r.check.checked;
  }
  const n=rows.filter(r=>r.check.checked).length;
  info.replaceChildren(readings([['追従する相手',n+' 寸法'],['解除予定',rows.filter(r=>!r.check.checked&&r.old).length+' 寸法']]));
 }
 function filter(){
  const text=search.value.trim().toLowerCase();
  rows.forEach(r=>r.check.closest('tr').hidden=!r.f.description.toLowerCase().includes(text));
 }
 function renderPairs(){
  a=masters.find(m=>m.tag===source.value);
  size.value=a.value;size.min=a.signed?-10000:a.gap?0:.001;search.value='';
  gap.value=a.gap||a.signed?0:.15;both.value=a.gap||a.signed?'1':'2';
  const options=fields.filter(f=>f!==a&&(!f.follow||f.follow.master===a.id&&f.follow.key===a.key));
  rows=options.map(f=>{
   const old=f.follow,check=input('checkbox','',{checked:!!old});
   check.setAttribute('aria-label','追従 '+f.description);
   const g=measure(f.description+' 片側すき間 mm',old?.gap??+gap.value,-1000,1000),sides=makeSides(old?.sides??+both.value);
   sides.setAttribute('aria-label',f.description+' のすき間の数え方');
   check.onchange=g.oninput=sides.onchange=update;
   return {f,old,check,g,sides,target:el('strong')};
  }).sort((r,t)=>Number(!!t.old)-Number(!!r.old)||Number(t.f.key===a.key)-Number(r.f.key===a.key));
  const grid=table(['相手の寸法','すき間 mm','加算する側','変更後'],rows.map(r=>[row(r.check,el('span',r.f.description+'　'+rounded(r.f.value,4))),r.g,r.sides,r.target]));
  grid.style.minWidth='505px';
  const holder=el('div');holder.style.cssText='max-height:340px;overflow:auto';holder.append(grid);
  for(const x of grid.querySelectorAll('input[type=number]'))x.style.width='92px';
  same.hidden=!(a.gap||a.signed)||!rows.some(isSame);
  choices.replaceChildren(rows.length?holder:note('相手になる別の寸法がありません。基準値だけ変更できます。'));update();
 }
 const isSame=r=>r.f.key===a.key&&s.source[r.f.index].spec?.type===s.source[a.index].spec?.type;
 const same=button('同じ種類の調整値をまとめてそろえる',()=>{
  for(const r of rows.filter(isSame)){r.check.checked=true;r.g.value=0;r.sides.value='1';}
  search.value='';filter();update();
 });
 const broadcast=button('選択した相手にまとめて設定',()=>run(broadcast,()=>{
  const [g]=numbers([gap]);
  for(const r of rows)if(r.check.checked){r.g.value=g;r.sides.value=both.value;}
  update();
 }));
 const preview=button('追従結果を確認',()=>run(preview,async()=>{
  invalidate();const token=version;
  const pairs=rows.filter(r=>r.check.checked||r.old).map(r=>r.check.checked?
   {tag:r.f.tag,gap:numbers([r.g])[0],sides:+r.sides.value}:{tag:r.f.tag,remove:true});
  const plan=matePlan(s.source,a.tag,numbers([size])[0],pairs);
  status('追従する工程を再計算中…');
  const result=await recalculate(s,plan);
  if(version!==token)return;
  status('');panel.append(confirmEdit(scope,s,'関連部品の自動追従',result,()=>token===version,{detached:true}));
 }),'primary');
 search.oninput=filter;size.oninput=update;source.onchange=renderPairs;
 view.append(card(row(field('基準にする寸法',source),field('基準の寸法 mm',size)),
  note('同じ寸法にそろえる場合は差を 0 mm にします。球受けのすき間は内面を狭めた後の値です。複数の関節をまとめて調整するには、基準を「球受け片側すき間」にして「同じ種類の調整値をまとめてそろえる」を押します。')),
  card(row(field('片側のすき間 mm',gap),field('加算する側',both),broadcast,same),field('相手を選択',search),choices,info,
   note('相手は複数選べます。追従中のチェックを外して反映すると、現在の寸法を保って解除します。形の位置は自動で移動しません。')),
  row(preview,cancelControl(scope,s)),panel);
 renderPairs();
}
