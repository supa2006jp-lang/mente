import {heading,field,row,button,card,el,note,select,stack,input,table} from './design-controls.js';
import {designId} from './design-revisions.js';
import {trialSession} from './trial-session.js';
import {rounded,partBounds} from './trial-core.js';
import {orbitStage} from './trial-view.js';
import {readings,measure,targetSelect,numbers,details} from './workshop-ui.js';
import {divisionGrid} from './plate-divisions.js';
import {previewPlates} from './workshop-output.js';

export async function render(scope){
 const {view,api,run,status}=scope,s=trialSession(scope);
 view.append(heading('大型モデルの自動分割','プレートの余白と接合部を含め、直交する分割面と直角回転の候補から区画の少ない案を選びます。'));
 s.explain();
 const items=await s.load();s.check();
 const bed=api.profile().bed||[180,180,180],options=items.map(x=>({...x,span:partBounds(x)}));
 const get=id=>options.find(x=>x.id===id);
 const target=targetSelect(items,api),joint=select([['dovetail','蟻継ぎ'],['pin','位置決めピン'],['none','接合なし']]);
 if(!api.ids().length){
  const oversized=options.find(o=>o.span.max.some((v,i)=>v-o.span.min[i]>bed[i]-(i<2?6:0)));
  if(oversized)target.value=oversized.id;
 }
 const margin=measure('端の余白 mm',3,0,20),gap=measure('片側のすき間 mm',.2,.02,2);
 const depth=measure('差し込み深さ mm',4,.5,50),width=measure('蟻の根元の幅 mm',9,1,100),diameter=measure('ピンの直径 mm',3,1,30);
 const orient=input('checkbox','',{checked:true}),allow=input('checkbox','',{checked:false});
 const slot=field('蟻の根元の幅 mm',width),hole=field('ピンの直径 mm',diameter),params=row(field('差し込み深さ mm',depth),field('片側のすき間 mm',gap),slot,hole);
 const result=stack(),estimate=el('p','','dd-readout'),stage=orbitStage(scope,{height:256,fitProjection:true});
 let ticket=0;
 function spec(){
  const [m]=numbers([margin]);
  const [d,g,w]=joint.value==='none'?[4,.2,9]:numbers([depth,gap,joint.value==='pin'?diameter:width]);
  return {type:'plateSplit',target:target.value,id:designId(),bed,margin:m,depth:d,clearance:g,
   joint:joint.value,width:joint.value==='dovetail'?w:9,diameter:joint.value==='pin'?w:3,orient:orient.checked,allowPlain:allow.checked};
 }
 function refresh(){
  ticket++;result.replaceChildren();status('');
  slot.hidden=joint.value!=='dovetail';hole.hidden=joint.value!=='pin';params.hidden=joint.value==='none';
  const p=get(target.value),{min,max}=p.span;
  stage.show([{...p,outline:true}]);
  const dims=max.map((v,i)=>rounded(v-min[i],2)).join(' × ');
  try{
   const grid=divisionGrid([min,max],spec());
   estimate.textContent=dims+' mm　→　'+(grid.count>1?grid.counts.join(' × ')+' 区画の候補':'分割なしで収まります。上向き '+grid.orientation.toUpperCase());
  }catch{estimate.textContent='分割の設定を確認してください。';}
 }
 const stop=button('中止',()=>{s.cancel();refresh();});stop.hidden=true;
 const make=button('分割して配置を確認',()=>run(make,async()=>{
  const operation=spec(),at=++ticket;
  stop.hidden=false;result.replaceChildren();
  const valid=()=>s.current()&&ticket===at;
  try{
   const data=await s.calculate(operation);if(!valid())return;
   const plan=data.analysis.plateSplit,{grid,plates,cells,seams}=plan;
   const parts=data.outputs.map((p,i)=>({...p,name:s.name(target.value)+' 分割 '+String(i+1).padStart(2,'0'),color:s.style.color(target.value)}));
   const bodyNames=Object.fromEntries(parts.map(o=>[o.id,o.name.slice(0,100)]));
   const plateControls=previewPlates(scope,s,stage,{title:'大型モデルの自動分割',parts,layout:{plates},meta:{grid,cells,seams},valid,operation,data,guide:true,bodyNames});
   const name=id=>cells.find(c=>c.id===id).number;
   const rows=seams.map(t=>[name(t.a)+' ＋ '+name(t.b),'XYZ'[t.k]+' '+rounded(t.at,2)+' mm',
    t.kind==='pin'?'ピン '+t.places.length+'本':t.kind==='dovetail'?'蟻継ぎ':t.reason?'接合なし　'+t.reason:'接合なし']);
   const bare=seams.filter(o=>o.reason);
   result.append(plateControls,readings([['分割後',cells.length+' 点'],['プレート',plates.length+' 枚'],['接合',seams.filter(t=>t.kind!=='none').length+' か所']]),
    details('分割位置と接合の一覧',table(['部品','分割面','方式'],rows)));
   if(operation.joint!=='none'&&plan.groups>1)result.prepend(note('接合だけでは '+plan.groups+' 組に分かれます。別途固定が必要な位置を確認してください。',true));
   if(operation.joint==='pin'&&grid.counts.filter(n=>n>1).length>1)
    result.prepend(note('先に X 方向の列を組み、列ごと Y 方向に差し込みます。高さも分割した場合は最後に層を重ねます。'));
   if(bare.length)result.prepend(note('接合なしの面が '+bare.length+' か所あります。接着などの方法を確認してください。',true));
   status('分割と印刷配置を確認しました。組立状態とプレートを切り替えられます。');
   stage.pane.scrollIntoView({block:'center'});
  }finally{stop.hidden=true;}
 }),'primary');
 for(const c of [target,joint,margin,gap,depth,width,diameter,orient,allow])c.oninput=refresh;
 view.append(row(field('対象',target),field('接合',joint),el('small','造形範囲 '+bed.join(' × ')+' mm')),stage.pane,estimate,result,
  card(params,row(field('端の余白 mm',margin),field('向きも自動選択',orient)),field('接合が難しい面は接合なしで残す',allow),row(make,stop)),
  el('small','ピンは片側の部品から伸びます。差し込みやサポートの要否を確認してください。プレビューから直接出力する場合、各部品は元のボディの基本色になります。'));
 refresh();
}
