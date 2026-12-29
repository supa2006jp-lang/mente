import {KernelClient} from './kernel-client.js';
import {field,card,button,input,el,table,row,stack,note,select,heading} from './design-controls.js';
import {measure,numbers,readings,details} from './workshop-ui.js';
import {rounded} from './trial-core.js';
import {estimateCosts,costKey} from './slice-cost.js';

const gram=n=>rounded(n,2)+' g',cost=n=>n.toLocaleString('ja-JP',{maximumFractionDigits:2})+' 円';
const slot=r=>'色'+(r.index+1)+' '+r.material;
const reel=r=>{
 const swatch=el('span');
 swatch.style.cssText='display:inline-block;width:17px;height:17px;border-radius:5px;border:1px solid #839ba8';
 if(r.color)swatch.style.backgroundColor=r.color;
 return row(swatch,el('small',slot(r)+' '+r.color));
};
export function render(scope){
 const {view,status,run,detail}=scope,client=new KernelClient();
 const file=input('file','',{accept:'.3mf,.gcode'}),price=measure('共通の材料単価 円/kg',2600,0,1e8);
 const body=stack(),summary=stack(),rates=stack(),specific=new Map(),source=el('small');
 let inputFile=detail?.file||null,results=[],version=0;
 function clear(){
  version++;client.reset();specific.clear();results=[];
  rates.replaceChildren();body.replaceChildren();summary.replaceChildren();status('');
 }
 const stop=button('集計を中止',()=>{clear();stop.hidden=true;});
 stop.hidden=true;
 function total(){
  if(!results.length)return;
  try{
   const [base]=numbers([price]),prices=new Map([...specific].filter(([,v])=>v.value!==''||v.validity.badInput).map(([k,v])=>[k,numbers([v])[0]]));
   const x=estimateCosts(results,base,prices);
   summary.replaceChildren(readings([['全プレートの材料費',cost(x.cost)],['総重量',gram(x.grams)],['色替え',x.changes+' 回'],
    ['廃棄分の目安',x.complete?gram(x.discard):'内訳不明あり'],['うち廃棄分の費用',x.complete?cost(x.discardCost):'—'],
    ['予想印刷時間',x.timeKnown?Math.floor(x.seconds/3600)+' 時間 '+Math.floor(x.seconds%3600/60)+' 分 '+Math.round(x.seconds%60)+' 秒':'—']]));
   body.replaceChildren();
   for(const p of results){
    const item=estimateCosts([p],base,prices);
    const display=n=>p.complete?gram(n):'—';
    const grid=table(['フィラメント','総量','材料費','排出','タワー','サポート','ブリム等'],
     p.items.filter(e=>e.grams>0).map(e=>[reel(e),gram(e.grams),cost(e.grams*(prices.get(costKey(e))??base)/1000),
     ...[e.purge,e.tower,e.support,e.other].map(display)]));
    const wrap=el('div');wrap.style.overflowX='auto';wrap.append(grid);
    const advice=stack();
    if(!p.complete)advice.append(note('一部の材料、排出指示、または経路区分を特定できないため、内訳の推定を省いています。',true));
    if(p.changes){
     const recommendations=p.options.filter(o=>o.compatible).slice(0,3);
     for(const opt of recommendations){
      const firstColor=p.items.find(e=>e.index===opt.a).color;
      const annotation=firstColor&&firstColor===p.items.find(e=>e.index===opt.b).color?'同じ色と材質です。設定も同じなら1本にまとめられます。':'色分けが不要な場合の候補です。';
      advice.append(note('色'+(opt.a+1)+' と色'+(opt.b+1)+' を同じフィラメントにすると、この印刷順では切替が '+p.changes+' 回 → '+(p.changes-opt.count)+' 回。'+annotation));
     }
     if(p.complete&&p.purge+p.tower>0)advice.append(note('色替えの排出とタワーで約 '+gram(p.purge+p.tower)+'。単色の部品が複数ある場合は色別にプレートを分け、スライス結果を比べてください。'));
    }
    if(p.support>0&&p.complete)advice.append(note('サポートが約 '+gram(p.support)+' です。「印刷配置」で向きを比較してみてください。'));
    if(!advice.children.length)advice.append(note('色替えによる節約候補はありません。'));
    body.append(card(el('strong','プレート '+p.plate+'　'+gram(p.grams)+' ／ '+cost(item.cost)+' ／ 色替え '+p.changes+' 回'),wrap,advice));
   }
  }catch(e){summary.replaceChildren(note(e.message,true));body.replaceChildren();}
 }
 const scan=button('印刷コストを集計',()=>run(scan,async()=>{
  clear();const t=version;
  if(!inputFile)throw Error('Bambu Studio のスライス済みファイルを選んでください。');
  if(inputFile.size>128*1024*1024)throw Error('128 MB以内に分けてください。');
  stop.hidden=false;
  try{
   const bytes=new Uint8Array(await inputFile.arrayBuffer());
   if(t!==version||!scope.alive())return;
   const all=await client.request({features:[],spec:{type:'sliceCosts',bytes}},180000,p=>{if(t===version&&p.stage)status(p.stage);});
   if(t!==version||!scope.alive())return;
   results=all;status(all.length+' 枚を集計しました。単価を変えるとすぐ再計算します。');
   const amounts=[];
   for(const p of results)for(const r of p.items){
    if(!r.grams||specific.has(costKey(r)))continue;
    const change=measure(slot(r)+' の単価 円/kg','',0,1e8);change.placeholder='共通単価';change.oninput=total;
    amounts.push(row(reel(r),field('円/kg',change)));specific.set(costKey(r),change);
   }
   rates.append(details('色・材料ごとの単価を変える',...amounts,el('small','空欄の材料には共通単価が適用されます。')));total();
  }finally{if(t===version){stop.hidden=true;client.reset();}}
 }),'primary');
 file.onchange=()=>{clear();inputFile=file.files[0];source.textContent='';};price.oninput=total;
 scope.onLeave(clear);
 view.append(heading('印刷コストと多色印刷の節約','全プレートの重量・色替え回数と材料費を確認します。購入額を材料の重さ 1 kg あたりに換算して入力してください。'),
  card(field('Bambu Studio の .gcode.3mf または .gcode',file),source,row(field('共通の材料単価 円/kg',price),scan,stop),
   el('small','初期単価は入力例です。総重量はスライサーが記録した値で、電気代や手間賃は含みません。'),rates),
   summary,body,note('廃棄分は色替え時の排出、タワー、サポート、ブリム等を経路と材料設定から見積もった内訳です。総額には重ねて加えません。実際の節約量は変更後のスライスで確認してください。'));
 if(inputFile){source.textContent='照合中のファイル　'+inputFile.name;scan.click();}
}
