import {sizeSteps,snapStrengths,snapGroups,normalizeSnapOptions,polygonFactor} from './sketch-snap-options.js';

const storageKey='forma-sketch-snap-options-v1';
export function createSketchSnapSettings(onChange){
 let options=normalizeSnapOptions();
 try{options=normalizeSnapOptions(JSON.parse(localStorage.getItem(storageKey)));}catch{}
 const select=(id,name,entries)=>{
  const label=document.createElement('label'),input=document.createElement('select');
  input.id=id;input.setAttribute('aria-label',name);
  for(const [value,title] of entries)input.add(new Option(title,value));
  label.append(name,input);
  return {label,input};
 };
 const step=select('sketch-size-step','寸法の刻み',sizeSteps.map(n=>[n,n+' mm']));
 const strength=select('sketch-snap-strength','吸着の強さ',Object.entries(snapStrengths).map(([k,v])=>[k,v.label]));
 const open=document.createElement('button');
 open.type='button';open.id='sketch-snap-targets';open.setAttribute('aria-haspopup','dialog');
 function sync(){
  step.input.value=String(options.step);strength.input.value=options.strength;
  const count=Object.values(options.targets).filter(Boolean).length;
  open.textContent='吸着の対象'+(count===Object.keys(options.targets).length?'':'（'+count+'）');
  step.input.disabled=!options.targets.size;
 }
 function apply(next){
  options=normalizeSnapOptions(next);sync();
  try{localStorage.setItem(storageKey,JSON.stringify(options));}catch{}
  onChange();
 }
 let show;
 open.onclick=()=>{show??=createTargetDialog();show();};
 function createTargetDialog(){
  const dialog=document.createElement('dialog');
  dialog.id='sketch-snap-options';dialog.setAttribute('aria-labelledby','sketch-snap-heading');
  dialog.innerHTML=`<form>
   <header><h2 id="sketch-snap-heading">吸着する対象</h2><button type="button" aria-label="閉じる" data-dismiss>×</button></header>
   <p>使うものだけにチェックを入れます。候補が重なったら Tab で切り替えられます。</p>
   <div class="snap-groups">${snapGroups.map(([title,group])=>`<fieldset><legend>${title}</legend>
    ${Object.entries(group).map(([key,label])=>`<label><input id="snap-target-${key}" type="checkbox" name="${key}">${label}</label>`).join('')}</fieldset>`).join('')}
   <section><label for="sketch-margin-step">外周からの間隔（mm）</label><input id="sketch-margin-step" aria-describedby="sketch-margin-example" type="number" min="0.1" max="10000" step="any" required>
   <small id="sketch-margin-example"></small></section>
   <p class="snap-note"></p></div>
   <footer><button type="button" data-defaults>初期値に戻す</button><button type="button" data-dismiss>キャンセル</button><button type="submit">適用</button></footer>
  </form>`;
  document.body.append(dialog);
  const form=dialog.querySelector('form'),margin=form.querySelector('#sketch-margin-step');
  const field=k=>form.elements.namedItem(k);
  function example(){
   margin.disabled=!field('margin').checked;
   const n=margin.valueAsNumber;
   form.querySelector('#sketch-margin-example').textContent=margin.disabled?'外周への吸着はオフです。':
    margin.validity.valid?'外周から内側に '+[1,2,3].map(i=>Number((i*n).toFixed(5))).join('、')+' mm …':'0.1〜10000 mm で入力してください。';
  }
  function fill(value){
   for(const [k,enabled] of Object.entries(value.targets))field(k).checked=enabled;
   margin.value=value.margin;example();
   form.querySelector('.snap-note').textContent='画面上部の「グリッド吸着」を切ると方眼と寸法の刻みが一緒に止まります。方眼だけを外す場合はここで「グリッド」をオフにします。';
  }
  margin.oninput=field('margin').onchange=example;
  for(const b of form.querySelectorAll('[data-dismiss]'))b.onclick=()=>dialog.close();
  form.querySelector('[data-defaults]').onclick=()=>fill(normalizeSnapOptions());
  form.onsubmit=e=>{
   e.preventDefault();
   const targets=Object.fromEntries(Object.keys(options.targets).map(k=>[k,field(k).checked]));
   dialog.close();apply({...options,margin:margin.valueAsNumber,targets});
  };
  return ()=>{fill(options);dialog.showModal();};
 }
 window.addEventListener('forma-preferences-restored',({detail})=>{
  if(detail[storageKey]){options=normalizeSnapOptions(detail[storageKey]);sync();onChange();}
 });
 step.input.onchange=()=>apply({...options,step:Number(step.input.value)});
 strength.input.onchange=()=>apply({...options,strength:strength.input.value});
 sync();
 return {get value(){return options;},open,controls:[[step.label,'寸法の刻み'],[strength.label,'吸着の強さ']]};
}

// Keep the original keyboard entry and Tab order. The same floating field
// edits either a circumradius or the distance between two opposite flats.
export function installPolygonSize(onChange){
 const field=document.getElementById('polygon-radius'),sides=document.getElementById('polygon-sides');
 const label=field.parentElement,note=label.parentElement.querySelector('small');
 const mode=document.createElement('select');
 mode.id='polygon-size-mode';mode.setAttribute('aria-label','多角形の寸法');
 mode.add(new Option('半径（mm）','radius'));mode.add(new Option('対辺寸法（mm）','flats'));
 label.firstChild.remove();label.before(mode);
 field.setAttribute('aria-label','半径（mm）');
 let factor=1;
 function update(){
  const count=sides.valueAsNumber;
  if(!Number.isInteger(count)||count<3||count>64)return;
  const available=polygonFactor('flats',count)!==1;
  mode.options[1].disabled=!available;
  if(!available)mode.value='radius';
  const next=polygonFactor(mode.value,sides.valueAsNumber);
  if(next!==factor){
   const size=field.valueAsNumber;
   if(Number.isFinite(size)&&(next===1||factor===1))field.value=String(Number((size*next/factor).toFixed(10)));
   factor=next;
  }
  field.setAttribute('aria-label',mode.selectedOptions[0].textContent);
  field.min=String(.05*factor);field.max=String(5000*factor);
  note.textContent=!available?'対辺寸法は偶数角形で選べます。':factor===1?'中心から頂点までの距離です。':'向かい合う平行な辺の間隔です。';
 }
 mode.onchange=()=>{update();onChange();};
 update();
 return {update,get factor(){return factor;},get name(){return factor===1?'半径':'対辺寸法';},radius:()=>field.valueAsNumber/factor};
}
