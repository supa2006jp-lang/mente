// Optional part-level masses. Keep measurements independent of print
// placement. Names can change or repeat, so use generated part identifiers.
const range=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export function massInputs(input){
 const {density=1.27,shell=1.2,fill=100,rows=[]}=input||{};
 if(!range(density,.1,25)||!range(shell,.1,10)||!range(fill,0,100)||!Array.isArray(rows)||rows.length>256||
  rows.some(p=>!p||typeof p.part!=='string'||p.part.length>250||
   p.grams!=null&&!range(p.grams,.001,1e6)||p.fill!=null&&!range(p.fill,0,100)))
  throw Error('密度 0.1〜25、外壁 0.1〜10 mm、充填率 0〜100%、実測 0.001 g 以上で入力してください。');
 return {density,shell,fill,rows};
}
export function surfaceArea({vertices:v,triangles:t}){
 let sum=0;
 for(let i=0;i<t.length;i+=3){
  const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3;
  const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2],u=v[c]-v[a],w=v[c+1]-v[a+1],h=v[c+2]-v[a+2];
  sum+=Math.hypot(y*h-z*w,z*u-x*h,x*w-y*u)/2;
 }
 return sum;
}
export function masses(parts,settings){
 const {density,shell,fill,rows}=massInputs(settings),overrides=new Map(rows.map(p=>[p.part,p]));
 const weights=new Map();let measured=0,total=0;
 for(const p of parts){
  const tune=overrides.get(p.id);
  // A sphere with the same surface-to-volume ratio approximates shell
  // loss. This approaches area * thickness for a thin shell and never
  // produces a negative core for tips or small joint parts.
  const radius=3*p.volume/p.area,core=clamp(1-shell/radius,0,1)**3;
  const solid=1-core*(1-(tune?.fill??fill)/100);
  const grams=tune?.grams??p.volume*solid*density/1000;
  if(!(grams>0)||!Number.isFinite(grams))throw Error('部品の体積と重さを確認してください。');
  total+=grams;
  if(tune?.grams)measured++;
  weights.set(p.id,grams);
 }
 return {weights,total,measured};
}
export function weightControls(host,parts,settings,commit,changed){
 let input=massInputs(settings);
 const field=(k,label,min,max,step)=>'<label>'+label+'<input data-mass="'+k+'" type="number" step="'+step+'" min="'+min+'" max="'+max+'"></label>';
 host.classList.add('og-weights');
 host.innerHTML='<div class="ow-grid">'+field('density','密度 g/cm³',.1,25,.01)+field('shell','外壁 mm',.1,10,.1)+field('fill','共通 %',0,100,1)+'</div>'+
  '<label>部品<select data-mass-part></select></label><div class="ow-grid">'+field('partFill','充填率 %',0,100,1)+field('grams','実測 g',.001,1000000,.001)+'<output data-part-g></output></div>'+
  '<p data-mass-note role="status"></p><div class="ow-grid"><button type="button" data-mass-save>重さを反映</button><button type="button" data-mass-reset>標準に戻す</button></div>'+
  '<small>空欄は共通値を使用。実測を優先します。未計測の重さは表面積と体積から外壁と内部を概算します。各部品の重心は均一と仮定します。</small>';
 const el=q=>host.querySelector(q),f=k=>el('[data-mass="'+k+'"]'),part=el('[data-mass-part]'),note=el('[data-mass-note]');
 const lines=new Map(input.rows.map(p=>[p.part,{...p}]));
 const display=()=>parts.forEach((p,i)=>{
  const item=lines.get(p.id);
  const text=String(i+1).padStart(2,'0')+'　'+p.name+(item?.grams?' ・ '+item.grams+' g':item?.fill!=null?' ・ '+item.fill+'%':'');
  if(part.options[i])part.options[i].text=text;else part.add(new Option(text,String(i)));
 });
 const one=()=>{
  const q=lines.get(parts[+part.value].id);
  f('grams').value=q?.grams??'';f('partFill').value=q?.fill??'';
  f('partFill').disabled=!!q?.grams;
 };
 function compute(preview=true){
  const next=massInputs({density:f('density').valueAsNumber,fill:f('fill').valueAsNumber,shell:f('shell').valueAsNumber,
   rows:[...lines.values()].filter(p=>parts.some(v=>v.id===p.part))});
  const {weights,total,measured}=masses(parts,next);
  el('[data-part-g]').textContent=weights.get(parts[+part.value].id).toFixed(2)+' g';
  f('partFill').placeholder=String(next.fill);
  note.textContent='合計 '+total.toFixed(2)+' g ・ 実測 '+measured+' 部品';
  if(preview)changed(next);
  return next;
 }
 function safe(fn){try{fn();}catch(e){note.textContent=e.message;}}
 function refresh(){
  for(const k of ['density','shell','fill'])f(k).value=input[k];
  display();one();compute(false);
 }
 part.onchange=()=>safe(()=>{one();compute(false);});
 host.oninput=e=>{
  e.stopPropagation();
  if(!e.target.dataset.mass)return;
  safe(()=>{
   const key=parts[+part.value].id;
   const read=k=>f(k).value===''&&!f(k).validity.badInput?undefined:f(k).valueAsNumber;
   const grams=read('grams'),fill=read('partFill');
   f('partFill').disabled=grams!=null;
   if(grams==null&&fill==null)lines.delete(key);else lines.set(key,{part:key,grams,fill});
   display();compute();note.textContent+=' ・ 確認中';
  });
 };
 host.onchange=e=>e.stopPropagation();
 el('[data-mass-save]').onclick=()=>safe(()=>{
  input=compute();commit(input);note.textContent+=' ・ 反映済み';
 });
 el('[data-mass-reset]').onclick=()=>safe(()=>{
  input=massInputs();lines.clear();refresh();commit(null);changed(null);note.textContent+=' ・ 標準に戻しました';
 });
 refresh();
}
