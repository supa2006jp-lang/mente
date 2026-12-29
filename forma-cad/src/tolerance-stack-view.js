import {el,field,button,select,card,row,stack,note,input,heading} from './design-controls.js';
import {savedProduction,setProduction} from './production-records.js';
import {partBounds,rounded} from './trial-core.js';
import {trialSession} from './trial-session.js';
import {measure,numbers,axes,readings} from './workshop-ui.js';
import {toleranceStack} from './assembly-values.js';

export async function render(scope){
 const {view,api,run,status}=scope;
 const items=[],list=stack(),report=stack();
 const base=(name,value,sign,count=1)=>({name,value,sign,count,below:.1,above:.1});
 const example=[base('内幅',20.4,1),base('スペーサー',10,-1,2)];
 const s=trialSession(scope);
 view.append(heading('累積公差','すき間を求める方向を1つ決めます。内幅は＋、そこに収まる部品は−で登録します。'));
 function current(){
  return items.map(({name,value,below,above,sign,count,ref})=>{
   const [v,b,a,c]=numbers([value,below,above,count]);
   return {name:name.value.trim(),value:v,below:b,above:a,sign:+sign.value,count:c,...ref};
  });
 }
 function update(){
  try{
   const data=toleranceStack(current());
   const largest=data.contributions.reduce((a,b)=>a.range>=b.range?a:b);
   report.replaceChildren(readings([['最小',rounded(data.min,5)+' mm'],['設計値',rounded(data.nominal,5)+' mm'],['最大',rounded(data.max,5)+' mm']]),
    note(data.max<0?'すべての組み合わせで寸法が重なります。':data.min<0?'最大 '+rounded(-data.min,5)+' mm 食い込む可能性があります。':data.min===0?'最もきつい組み合わせではすき間がありません。':'最もきつい場合も '+rounded(data.min,5)+' mm のすき間があります。',data.min<=0),
    el('small',largest.range?'ばらつきへの影響が大きい寸法　'+largest.name+'（全幅 '+rounded(largest.range,5)+' mm）':'許容差の指定はありません。'));
  }catch(e){report.replaceChildren(note(e.message,true));}
 }
 function add(r){
  if(items.length>=60){status('60行まで登録できます。');return;}
  const name=input('text',r.name,{maxLength:120}),value=measure('寸法 mm',r.value,0,1e6);
  const sign=select([[1,'＋ 受け側'],[-1,'− 入れる部品']],r.sign);
  const below=measure('下側の許容差',r.below,0,1e6),above=measure('上側の許容差',r.above,0,1e6);
  const count=measure('個数',r.count,1,1000,1);
  const item={name,value,sign,below,above,count,ref:r.source?{source:r.source,axis:r.axis}:{}};
  const hint=el('small');items.push(item);
  if(r.source){
   const part=parts.find(p=>p.id===r.source),k=axes.indexOf(r.axis);
   if(part){
    const bound=partBounds(part);const span=Number((bound.max[k]-bound.min[k]).toFixed(6));
    hint.textContent=part.name+'　'+r.axis+' 方向の外寸 '+span+' mm';
    if(Math.abs(span-r.value)>1e-6)hint.append('　保存時から変更あり ',button('今の外寸を反映',()=>{value.value=span;hint.textContent='現在の外寸に更新しました。';update();}));
   }else hint.textContent='元の部品が見つかりません。保存した寸法で計算しています。';
  }
  value.oninput=()=>{item.ref={};hint.replaceChildren();};
  const box=card(row(field('項目名',name),field('符号',sign),button('削除',()=>{box.remove();items.splice(items.indexOf(item),1);update();})),
   row(field('寸法 mm',value),field('下側 −mm',below),field('上側 ＋mm',above),field('個数',count)),hint);
  list.append(box);update();
 }
 let parts=[];
 if(api.meshes().size){
  try{parts=await s.load();s.check();}catch(e){if(!s.current())return;status('外寸を取得できないため、手入力で計算します。');}
 }
 const addRow=button('寸法を追加',()=>add(base('部品 '+(items.length+1),1,-1)));
 const save=button('計算条件を保存',()=>run(save,async()=>{
  const chain=current();toleranceStack(chain);setProduction({chain});status('条件を記録しました。設計ファイルも保存してください。');
 }),'primary');
 list.oninput=update;
 const toolbar=stack();
 if(parts.length){
  const target=select(parts.map(p=>[p.id,p.name])),axis=select(axes.map(x=>[x,x]));
  toolbar.append(row(field('部品',target),field('外寸の方向',axis),button('外寸を追加',()=>{
   const p=parts.find(x=>x.id===target.value),k=axes.indexOf(axis.value),b=partBounds(p);
   add({...base(p.name,Number((b.max[k]-b.min[k]).toFixed(6)),-1),source:p.id,axis:axis.value});
  })));
 }
 const rows=savedProduction().chain;
 view.append(report,el('small','上下の許容差は正の値で指定します。すべての寸法が同時に限界に達する場合の計算です。内幅は実際の開口寸法を入力してください。'),toolbar,
  ...(!rows?[note('入力例　内幅20.4 mmに幅10 mmの部品が2点。実際の寸法に置き換えてください。')]:[]),list,row(addRow,save));
 (rows||example).forEach(add);
}
