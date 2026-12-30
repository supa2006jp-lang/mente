import {organicProfile} from './organic-profile.js';
import {dimensions} from './organic-articulation-plan.js';
import {symptoms,mm,unitLabels,setJointField,describeRepair,proposeRepair,storeRepair,recallRepair,readTuning} from './organic-joint-fit.js';

const drafts=new WeakMap();
const select=(label,name,choices)=>'<label>'+label+'<select data-'+name+'>'+Object.entries(choices).map(([id,l])=>'<option value="'+id+'">'+l+'</option>').join('')+'</select></label>';
const button=(key,text)=>'<button type="button" data-tune-action="'+key+'">'+text+'</button>';
export const tuningFields='<details class="od-fits" data-joint-tune><summary>関節ごとの寸法・印刷後の補正 <span data-custom-count></span></summary>'+
 '<small>球の大きさはそのままに、選んだ関節だけ変更します。左右は正面から見た向きです。</small>'+
 '<label class="od-inline">調整する関節<select data-tune-part></select></label>'+
 '<div data-tune-inputs><small data-joint-ball></small><div class="od-tune-grid">'+
 Object.entries(unitLabels).map(([k,v])=>'<label>'+v+' (mm)<input type="number" step="0.001" inputmode="decimal" data-tune-dim="'+k+'"></label>').join('')+'</div>'+
 '<small>深さは入口から球受けの底まで。根元径は球を支える軸の直径です。</small>'+
 '<div class="od-choices">'+button('pair','反対側にもコピー')+button('reset','この関節を標準に戻す')+'</div>'+
 '<h4>印刷した結果から直す</h4>'+
 '<div class="od-tune-grid">'+select('A1 mini ・ 材料','joint-material',{PETG:'PETG',PLA:'PLA',ABS:'ABS',ASA:'ASA',TPU:'TPU',その他:'その他'})+
 select('ノズル径','joint-nozzle',{'.6':'0.6 mm','.4':'0.4 mm','.2':'0.2 mm','.8':'0.8 mm'})+'</div>'+
 '<div class="od-choices">'+button('plate','関節をまとめて試し刷り')+'</div>'+
 '<div class="od-choices" data-tune-issues>'+Object.entries(symptoms).map(([id,v])=>button(id,v)).join('')+'</div>'+
 '<div data-proposal-joint hidden><p></p>'+button('use','提案を反映')+'</div>'+
 '<div class="od-choices">'+button('save','この寸法を記憶')+button('recall','前回の寸法を使う')+'</div>'+
 '<small>印刷して合うことを確認したら記憶します。次の作品でも、この端末で同じ部位・球径・切り欠き・スリット・印刷条件を選ぶと呼び出せます。</small></div>'+
 '<p role="status" data-tune-note></p></details>';

export function collectTuning(el,k){
 if(!k.moving)return;
 const draft=drafts.get(el('[data-joint-tune]'));
 if(!draft)return;
 const data=draft.collect();
 if(Object.keys(data).length)k.tuning=readTuning(data);
}
export function tunePanel(body,ui,prefs){
 const el=sel=>body.querySelector(sel),host=el('[data-joint-tune]');
 if(!host)return;
 const mode=el('[data-kit-moving]'),common=el('[data-kit-tune]'),select=el('[data-tune-part]');
 const message=el('[data-tune-note]'),output=el('[data-proposal-joint]');
 const material=el('[data-joint-material]'),tip=el('[data-joint-nozzle]');
 const inputs=[...host.querySelectorAll('[data-tune-dim]')];
 const state=ui.read().s;
 const saved=structuredClone(state.kit?.tuning||{});
 let rows=[],suggestion,lastMode,invalid=false;
 const row=key=>rows.find(r=>r.key===key);
 const profile=()=>({material:material.value,nozzle:+tip.value});
 const current=(key=select.value)=>({...row(key).spec,...saved[key]});
 const active=()=>Object.fromEntries(rows.filter(r=>saved[r.key]).map(r=>[r.key,saved[r.key]]));
 const pair=()=>row(/[LR]$/.test(select.value)?select.value.slice(0,-1)+(select.value.endsWith('L')?'R':'L'):'');
 const say=(msg='',error=false)=>{message.textContent=msg;message.dataset.petError=String(error);};
 const clear=()=>{output.hidden=true;suggestion=null;};
 const recall=()=>recallRepair(current(),select.value,profile());
 const update=()=>{
  clear();say();invalid=false;
  const n=Object.keys(active()).length;
  el('[data-custom-count]').textContent=n?'・ '+n+'件':'';
  for(const [i,r] of rows.entries())select.options[i].textContent=r.label+(saved[r.key]?' ＊':'');
  if(!select.value)return;
  prefs.tuneKey=select.value;
  const j=current(),q=dimensions(j);
  el('[data-joint-ball]').textContent='球 Ø'+mm(q.diameter)+' ／ 内径 Ø'+mm(q.seat)+' mm';
  for(const input of inputs){
   const key=input.dataset.tuneDim;
   input.value=mm(q[key]);input.dataset.changed=String(Object.hasOwn(saved[select.value]||{},key==='mouth'?'adjust':key));
  }
  el('[data-tune-action=pair]').hidden=!pair();
  el('[data-tune-action=recall]').disabled=!recall();
 };
 const setup=()=>{
  clear();lastMode=mode.value;rows=[];select.replaceChildren();invalid=false;
  if(lastMode==='off')return;
  try{
   const kit={...state.kit,moving:lastMode,parts:[],adjust:common.valueAsNumber};
   delete kit.tuning;
   rows=organicProfile({...state,kit}).mobility;
   for(const r of rows)select.add(new Option(r.label,r.key));
   if(row(prefs.tuneKey))select.value=prefs.tuneKey;
   el('[data-tune-inputs]').hidden=false;update();
  }catch(e){invalid=true;el('[data-tune-inputs]').hidden=true;say(e.message,true);}
 };
 const change=()=>{
  update();host.dispatchEvent(new Event('input',{bubbles:true}));
  say('「分割を設定」または「分割設定を更新」で作品に反映します。');
 };
 const field=(key,v)=>{
  const j=setJointField(current(),key,v);dimensions(j);
  const prop=key==='mouth'?'adjust':key;
  (saved[select.value]??={})[prop]=j[prop];
 };
 const propose=(j,title)=>{
  suggestion=j;output.hidden=false;
  output.querySelector('p').textContent=title+'　'+describeRepair(current(),suggestion);
 };
 if(prefs.repairProfile){
  material.value=prefs.repairProfile.material;tip.value=String(prefs.repairProfile.nozzle).replace(/^0/,'');
 }
 host.open=!!prefs.openTuning;
 host.ontoggle=()=>{prefs.openTuning=host.open;};
 mode.addEventListener('change',setup);
 common.addEventListener('change',setup);
 common.addEventListener('joint-settings',e=>{
  for(const key of Object.keys(saved))delete saved[key];
  Object.assign(saved,structuredClone(e.detail||{}));setup();
 });
 host.oninput=e=>{if(e.target!==host){e.stopPropagation();clear();}};
 host.onchange=e=>{
  e.stopPropagation();if(ui.unavailable())return;
  try{
   if(e.target.dataset.tuneDim){
    field(e.target.dataset.tuneDim,e.target.valueAsNumber);change();
   }else{prefs.repairProfile=profile();update();}
  }catch(err){invalid=true;say(err.message,true);}
 };
 host.onclick=e=>{
  const op=e.target.closest('button')?.dataset.tuneAction;
  if(!op||ui.unavailable()||!select.value)return;
  e.stopPropagation();
  try{
   const key=select.value;
   if(op==='reset'){delete saved[key];change();return;}
   if(invalid)throw Error('入力した寸法を確認するか、この関節を標準に戻してください。');
   if(op==='plate'){
    ui.openSheet(rows.map(p=>({spec:current(p.key),label:p.label})),profile());return;
   }
   if(op==='pair'&&pair()){
    const other=pair().key;
    dimensions({...row(other).spec,...saved[key]});
    if(saved[key])saved[other]={...saved[key]};else delete saved[other];
    change();return;
   }
   say();
   if(Object.hasOwn(symptoms,op)){propose(proposeRepair(current(),op),symptoms[op]);return;}
   if(op==='use'&&suggestion){
    for(const k of ['adjust','wall','depth','stem'])if(suggestion[k]!=null&&suggestion[k]!==current()[k])
     (saved[key]??={})[k]=suggestion[k];
    change();return;
   }
   if(op==='save'){
    if(!storeRepair(current(),key,profile()))throw Error('この端末に記録できませんでした。');
    update();say(row(key).label+'を A1 mini ・ '+material.value+' ・ '+(+tip.value)+' mm で記録しました。');
   }
   if(op==='recall'){
    const j=recall();if(!j)throw Error('この条件に合う寸法がありません。');
    propose(j,'前回の寸法');
   }
  }catch(err){clear();say(err.message,true);}
 };
 drafts.set(host,{collect(){
  if(lastMode!==mode.value)setup();
  if(invalid)throw Error(message.textContent||'関節の寸法を確認してください。');
  return active();
 }});
 setup();
}
