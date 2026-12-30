import {dimensions} from './organic-articulation-plan.js';
import {sameSamples,trialPlate,plateItem,tagHeight} from './organic-trial-plate.js';
import {plateStl,cell} from './organic-kit-bundle.js';
import {saveStl} from './save-stl.js';
import {download} from './organic-proof.js';

const fmt=v=>Number(v.toFixed(3));
const name=(n,suffix)=>'FORMA-関節試験片-'+n+'組-A1mini.'+suffix;
function drawPlate(rows){
 const rect=(at,w,r,c,label)=>{
  const x=at[0]-w/2,y=-at[1]-w/2;
  return '<g transform="translate('+x+' '+y+')"><rect width="'+w+'" height="'+(w+tagHeight)+'" rx=".8" fill="'+c+'"/>'+
   '<circle cx="'+w/2+'" cy="'+w/2+'" r="'+r+'" fill="#ffffffad"/>'+
   '<text x="'+w/2+'" y="'+(w+5.4)+'" fill="white" font-size="5" font-weight="bold" text-anchor="middle">'+label+'</text></g>';
 };
 return '<svg viewBox="-92 -92 184 184" role="img" aria-label="180 mmプレートでの配置。上から見た図"><rect x="-90" y="-90" width="180" height="180" rx="6" fill="#eef6f7" stroke="#93b3bc"/>'+
  Array.from({length:8},(_,i)=>'<path d="M-90 '+(i*20-70)+'h180 M'+(i*20-70)+' -90v180" stroke="#d4e6eb" stroke-width=".4"/>').join('')+
  rows.map(p=>rect(p.ball,p.ballWidth,p.q.diameter/2,'#116c68',p.mark)+rect(p.at,p.cupWidth,p.q.mouth/2,'#275586',p.mark)).join('')+'</svg>';
}

function saveKey(batch){
 const fields=['番号','部位','球径 mm','受け口径 mm','内径 mm','根元径 mm','受けの深さ mm','肉厚 mm','切り欠き','スリット'];
 const rows=trialPlate(batch).entries.map(({mark,label,q})=>[mark,label,...[q.diameter,q.mouth,q.seat,q.stem,q.depth,q.wall].map(x=>Number(x.toFixed(4))),q.window?'あり':'なし',q.slits?'あり':'なし']);
 download('\ufeff'+[fields,...rows].map(a=>a.map(cell).join(',')).join('\r\n'),name(batch.length,'csv'),'text/csv;charset=utf-8');
}

export function trialSheet(parent,items,profile,run){
 const options=items.map(p=>plateItem(p.spec,p.label)),defaults=sameSamples(options);
 const pane=document.createElement('dialog');pane.className='og-trial-sheet';pane.setAttribute('aria-label','関節をまとめて試し刷り');
 pane.innerHTML='<header><strong>関節をまとめて試し刷り</strong><button type="button" data-close-sheet>閉じる</button></header>'+
  '<div class="ot-layout"><div><div class="ot-actions"><button type="button" data-unique>同じ寸法をまとめる</button><button type="button" data-all-samples>全選択</button><button type="button" data-none-samples>解除</button></div>'+
  '<p>今の球径・受け口・切り欠き・スリットを使います。同じ番号の球と受けを組み合わせてください。</p>'+
  '<div class="ot-head"><span>番号・部位</span><span>球径</span><span>受け口径</span></div><div data-options></div></div>'+
  '<aside><b>A1 mini　180 × 180 mm</b><small data-profile></small><div data-bed></div><span class="ot-legend">● 球　<b>● 受け</b>　各台に番号を刻印</span>'+
  '<p data-count></p><small>寸法は mm。印刷条件はスライサーで設定します。球の下や受けの内側はサポートの要否を確認してください。</small></aside></div>'+
  '<footer><span data-sheet-note role="status"></span><button type="button" data-sheet="csv">対応表 CSV</button><button type="button" data-sheet="model">編集用 FORMA</button><button type="button" data-sheet="stl">1枚のSTLを保存</button></footer>';
 parent.append(pane);
 const el=q=>pane.querySelector(q),host=el('[data-options]'),note=el('[data-sheet-note]'),abort=new AbortController();
 const buttons=Array.from(pane.querySelectorAll('[data-sheet]'));
 let busy=false,cache=null,selected=[];
 const alive=()=>!abort.signal.aborted&&pane.open&&parent.open;
 el('[data-profile]').textContent=profile.material+' ・ ノズル '+profile.nozzle+' mm';
 const choices=options.map(({spec,label},i)=>{
  const line=document.createElement('label'),q=dimensions(spec);
  line.innerHTML='<input type="checkbox" data-sample="'+i+'"><b></b><span></span><span>'+fmt(q.diameter)+'</span><span>'+fmt(q.mouth)+'</span>';
  line.querySelector('span').textContent=label;
  const input=line.querySelector('input');input.checked=defaults[i];host.append(line);
  return input;
 });
 function update(){
  selected=options.filter((p,i)=>choices[i].checked);
  let n=0;
  for(const c of choices)c.nextElementSibling.textContent=c.checked?String(++n).padStart(2,'0'):'—';
  let valid=false;
  try{
   const p=trialPlate(selected);
   el('[data-bed]').innerHTML=drawPlate(p.entries);
   el('[data-count]').textContent=selected.length+'組 ・ '+selected.length*2+'部品　'+fmt(p.width)+' × '+fmt(p.height)+' mm';
   note.textContent='元の作品は残ります。';valid=true;
  }catch(e){el('[data-count]').textContent='';el('[data-bed]').innerHTML=drawPlate([]);note.textContent=e.message;}
  for(const b of buttons)b.disabled=busy||!valid;
 }
 const check=mode=>{choices.forEach((c,i)=>c.checked=mode??defaults[i]);update();};
 el('[data-unique]').onclick=()=>check(null);el('[data-all-samples]').onclick=()=>check(true);el('[data-none-samples]').onclick=()=>check(false);
 const close=()=>{abort.abort();parent.removeEventListener('close',close);pane.close();pane.remove();};
 parent.addEventListener('close',close,{once:true});
 el('[data-close-sheet]').onclick=close;pane.oncancel=e=>{e.preventDefault();close();};
 pane.onclick=pane.onkeydown=pane.oninput=e=>e.stopPropagation();
 pane.onchange=e=>{e.stopPropagation();update();};
 async function create(){
  const key=JSON.stringify(selected);
  if(cache?.key===key)return cache;
  const spec={type:'organic',mode:'fit',id:crypto.randomUUID(),ballTrial:{batch:selected},material:profile.material,nozzle:profile.nozzle};
  note.textContent='球と受けの試験片を作成しています…';
  const data=await run([],spec,abort.signal,p=>{if(p.stage&&alive())note.textContent=p.stage;});
  if(!alive())throw new DOMException('取消','AbortError');
  if(data.outputs?.length!==selected.length*2||!data.outputs.every(p=>p.brep&&p.shapeMetrics?.solids===1))throw Error('球と受けを個別の立体にできませんでした。');
  return cache={key,data,spec};
 }
 for(const b of buttons)b.onclick=async()=>{
  if(busy||!alive())return;
  busy=true;el('.ot-layout').inert=true;for(const item of buttons)item.disabled=true;
  try{
   const count=selected.length;
   if(b.dataset.sheet==='stl'){
    note.textContent=await saveStl(async()=>{
     const {data}=await create();note.textContent='STLの面を検査しています…';
     const bytes=await plateStl(data.outputs,(inData,spec)=>run(inData,spec,abort.signal),alive);
     return new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
    },download,{suggestedName:name(count,'stl'),isCurrent:alive})||'保存を取り消しました。';
   }else if(b.dataset.sheet==='csv'){
    saveKey(selected);note.textContent='番号と寸法の対応表を保存しました。';
   }else{
    const {data,spec}=await create();
    const feature={id:spec.id,kind:'cadop',name:'番号付き試験片 ・ '+count+'組',spec,...data};
    const raw=JSON.stringify({format:'forma-cad',version:1,units:'mm',features:[feature]},(_,p)=>ArrayBuffer.isView(p)?Array.from(p):p);
    download(raw,name(count,'forma.json'),'application/json');note.textContent='別の作品として保存しました。';
   }
  }catch(e){if(alive())note.textContent=e.message||'試験片を作れませんでした。';}
  finally{busy=false;el('.ot-layout').inert=false;for(const item of buttons)item.disabled=false;}
 };
 update();pane.showModal();
}
