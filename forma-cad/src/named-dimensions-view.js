import {definitionsFromRows} from './dimension-rules.js';
import {dimensionUsage} from './dimension-usage.js';

export function installNamedDimensionsView({anchor,getValues,getRules=()=>({}),getFeatures=()=>[],onApply,canOpen,notify}){
 const open=document.createElement('button');
 open.id='named-dimensions-open';
 open.type='button';
 open.textContent='名前付き寸法';
 anchor.append(open);
 const dialog=document.createElement('dialog');
 dialog.id='named-dimensions-dialog';
 dialog.style.cssText='width:min(720px,94vw);max-height:80vh;overflow:auto';
 dialog.innerHTML='<form><h3>名前付き寸法</h3><p>値には数値、または「=外幅-壁厚*2」のような式を登録できます。循環する式は適用しません。登録後、寸法欄で「=」を押して「壁厚」や「壁厚 * 2」と入力します。スケッチの幅・高さ・円の直径、穴径・座ぐり径、押し出し距離、シェル壁厚、フィレット半径に連動できます。数値を直接入力すると、その欄の連動を解除します。</p><div data-rows></div><button data-add type="button">寸法を追加</button><p data-status role="status"></p><div class="editor-actions"><button data-cancel type="button">閉じる</button><button data-save type="submit" class="accent">適用</button></div></form>';
 document.body.append(dialog);
 const rows=dialog.querySelector('[data-rows]'),status=dialog.querySelector('[data-status]');
 function row(name='',value=''){
  const line=document.createElement('div');
  line.style.cssText='display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:12px 0';
  const label=document.createElement('input'),number=document.createElement('input'),remove=document.createElement('button');
  label.style.cssText='flex:1;min-width:140px;width:180px';label.setAttribute('aria-label','寸法名');label.placeholder='壁厚';label.maxLength=32;label.required=true;label.value=name;
  number.setAttribute('aria-label','寸法値 (mm)');number.type='text';number.placeholder='数値 または =式';number.required=true;number.value=value;
  number.style.width='190px';
  remove.type='button';remove.textContent='削除';remove.onclick=()=>{line.remove();refresh();};
  const output=document.createElement('output');output.dataset.result='';output.style.cssText='flex-basis:100%;font-size:13px;color:#73d9d0';const usage=document.createElement('small');usage.dataset.usage='';usage.style.cssText='flex-basis:100%;white-space:pre-line';line.append(label,number,remove,output,usage);rows.append(line);
 }
 function refresh(){
  try{const result=dimensionUsage([...rows.children].map(line=>[line.children[0].value.trim(),line.children[1].value]),getFeatures());for(const line of rows.children){const name=line.children[0].value.trim();line.querySelector('[data-result]').textContent='計算結果：'+result.values[name]+' mm';const items=result.usage[name]||[];line.querySelector('[data-usage]').textContent=items.length?'使用先 '+items.length+'件：'+items.map(u=>u.kind==='rule'?'寸法「'+u.name+'」 = '+u.expression:u.name+' / '+({width:'幅',height:'高さ',depth:'押し出し距離',diameter:'直径',radius:'半径',thickness:'壁厚',countersinkDiameter:'皿径',counterboreDiameter:'座ぐり径',counterboreDepth:'座ぐり深さ',cutClearance:'すき間'}[u.field]||u.field)).join('、'):'使用先：未使用';}status.textContent='';}
  catch(e){for(const line of rows.children){line.querySelector('[data-result]').textContent='計算結果：入力を確認してください';line.querySelector('[data-usage]').textContent='';}status.textContent=e.message;}
 }
 rows.addEventListener('input',refresh);
 open.onclick=()=>{
  if(!canOpen()){notify('編集中のコマンドを閉じてから名前付き寸法を開いてください');return;}
  rows.replaceChildren();status.textContent='';
  const values=Object.entries(getValues());
  const rules=getRules();for(const [name,value] of values)row(name,rules[name]?'='+rules[name]:value);
  if(!values.length)row();
  refresh();dialog.showModal();
 };
 dialog.querySelector('[data-add]').onclick=()=>{row();refresh();};
 dialog.querySelector('[data-cancel]').onclick=()=>dialog.close();
 dialog.querySelector('form').onsubmit=async event=>{
  event.preventDefault();
  if(dialog.dataset.busy)return;
  const inputs=[...rows.children].map(line=>[line.children[0].value.trim(),line.children[1].value]);
  try{
   if(new Set(inputs.map(([name])=>name)).size!==inputs.length)throw Error('同じ寸法名が複数あります');
   const {values,rules}=definitionsFromRows(inputs);
   dialog.dataset.busy='true';
   status.textContent='関連する工程を確認しています…';
   for(const control of dialog.querySelectorAll('input,button'))control.disabled=true;
   await onApply(values,()=>dialog.open,rules);
   dialog.close();
  }catch(error){status.textContent=error.message;}
  finally{
   delete dialog.dataset.busy;
   for(const control of dialog.querySelectorAll('input,button'))control.disabled=false;
  }
 };
}
