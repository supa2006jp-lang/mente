import {poseService} from './organic-pose-service.js';
import {hinge,bendCaption} from './organic-pose-bend.js';

const color={limited:'#c2cdd2',hit:'#d3443e',free:'#118568'};
const label={limited:'制限中',hit:'接触候補',free:'接触なし'};
const xy=(angle,r)=>[130+Math.sin(angle*Math.PI/180)*r,128-Math.cos(angle*Math.PI/180)*r];
function sector(a,b){
 const at=(x,r)=>xy(x,r).map(t=>t.toFixed(3)).join(' ');
 return 'M'+at(a,101)+' A101 101 0 0 1 '+at(b,101)+' L'+at(b,47)+' A47 47 0 0 0 '+at(a,47)+'Z';
}
const fmt=a=>Number(a.toFixed(1))+'°';
export function rangePanel(node,parts,{read,axis,select,value,isLocked,limits,setLimit}){
 const rows=parts.filter(p=>p.joint);
 node.innerHTML='<strong>可動域と曲げる向き</strong>'+
  '<div class="om-range-grid"><div class="om-range-inputs"><label>関節<select data-range-part></select></label><label>方向<select data-range-axis></select></label>'+
  '<div data-limit-box><label>曲げる向き<select data-pole></select></label></div></div>'+
  '<div data-arc hidden><svg data-range-fan viewBox="0 0 260 149" role="img" aria-label="選択中の関節の可動域">'+
  '<g data-bands></g><path d="M130 16V26 M16 128H27 M233 128H244" stroke="#335166" stroke-width="1.8"/>'+
  '<path data-needle d="M130 128V22" stroke="#113b51" stroke-width="2.8"/><circle cx="130" cy="128" r="4" fill="#113b51"/>'+
  '<g fill="#204964" text-anchor="middle" font-size="12"><text x="130" y="12">0°</text><text x="18" y="144">−90°</text><text x="241" y="144">90°</text></g>'+
  '<text data-read-angle x="130" y="146" font-size="13" font-weight="bold" text-anchor="middle" fill="#174156"></text></svg>'+
  '<small data-range-free></small><p data-range-at></p></div>'+
  '<small data-range-note role="status"></small></div><button type="button" data-range-retry hidden>再検査</button>'+
  '<p>緑は接触なし、赤は接触候補、灰は逆曲げなどの制限です。緑の角度を押して試せます。</p>'+
  '<small data-pole-note>曲げる向きは基準姿勢での手先・足先の方向です。手足をつかむときや固定中の逆曲げを防ぎます。</small>'+
  '<small>他の角度を保ち、動く部品と周囲を1°刻みで検査します。移動中の接触には「接触前に停止」を使ってください。</small>';
 const el=s=>node.querySelector(s),partsMenu=el('[data-range-part]'),axes=el('[data-range-axis]'),pole=el('[data-pole]');
 const fan=el('[data-range-fan]'),arc=el('[data-arc]'),note=el('[data-range-note]'),point=el('[data-range-at]'),retry=el('[data-range-retry]');
 partsMenu.replaceChildren(...rows.map(p=>new Option(p.name,p.key)));
 axes.replaceChildren(...Array.from(axis.options,o=>new Option(o.text,o.value)));
 let active=false,result,service,signature,timer;
 const relay=(menu,field)=>{menu.onchange=()=>{field.value=menu.value;field.dispatchEvent(new Event('change'));};};
 relay(partsMenu,select);relay(axes,axis);
 pole.onchange=()=>{
  try{setLimit(select.value,+pole.value);}
  catch(e){note.textContent=e.message;pole.value=String(limits[select.value]||0);}
 };
 function at(angle){
  const sample=result?.samples[90+Math.max(-90,Math.min(90,Math.round(angle)))];
  if(!sample)return;
  point.textContent=fmt(sample.angle)+' ・ '+label[sample.state]+(sample.reason?'　'+sample.reason:'');
 }
 function mark(){
  const pose=read(),a=pose.angles[pose.joint]?.[+pose.axis]||0;
  el('[data-needle]').setAttribute('transform','rotate('+a+' 130 128)');
  el('[data-read-angle]').textContent=fmt(a);
  at(a);
 }
 function angleAt(e){
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(fan.getScreenCTM().inverse());
  const r=Math.hypot(p.y-128,p.x-130);
  if(p.y>131||r<39||r>109)return;
  return Math.max(-90,Math.min(90,Math.round(Math.atan2(p.x-130,128-p.y)*180/Math.PI)));
 }
 fan.onpointermove=e=>{const angle=angleAt(e);if(angle!=null)at(angle);};
 fan.onpointerleave=mark;
 fan.onclick=e=>{
  const angle=angleAt(e);
  if(angle==null||value.disabled)return;
  const sample=result?.samples[angle+90];at(angle);
  if(sample?.state==='free'){value.value=String(angle);value.dispatchEvent(new Event('input'));}
 };
 function draw(r){
  result=r;arc.hidden=false;note.textContent='';
  el('[data-bands]').innerHTML=r.bands.map(({start,end,state})=>
   '<path d="'+sector(Math.max(-90,start-.5),Math.min(90,end+.5))+'" fill="'+color[state]+'" data-zone="'+state+'"/>').join('');
  const free=r.bands.filter(b=>b.state==='free').map(({start,end})=>fmt(start)+(start===end?'':'〜'+fmt(end)));
  el('[data-range-free]').textContent='接触なし　'+(free.join('、')||'該当なし');mark();
 }
 function update(dragging=false){
  if(!active)return;
  const pose=read(),p=rows.find(p=>p.key===pose.joint),locked=isLocked(p.key);
  if(partsMenu.value!==p.key||!pole.options.length){
   partsMenu.value=p.key;
   if(hinge(p))pole.replaceChildren(new Option('両方向（制限なし）','0'),...[1,-1].map(k=>new Option(bendCaption(p,k),String(k))));
  }
  el('[data-pole-note]').hidden=el('[data-limit-box]').hidden=!hinge(p);pole.disabled=locked;pole.value=String(limits[p.key]||0);
  axes.value=String(pose.axis);
  const angles=structuredClone(pose.angles);
  if(angles[p.key])angles[p.key][+pose.axis]=0;
  const key=JSON.stringify({...pose,angles,locked});
  if(signature===key){if(result)mark();return;}
  clearTimeout(timer);service?.cancel();result=null;arc.hidden=retry.hidden=true;signature='';
  if(locked){note.textContent='この関節は固定中です。固定を解除してから調べてください。';return;}
  if(dragging){note.textContent='指を離すと調べ直します。';return;}
  signature=key;note.textContent='可動域を検査中…';
  timer=setTimeout(()=>{
   service??=poseService(parts);
   service.range(pose,{progress:n=>note.textContent='可動域を検査中　'+n+'%',apply:draw,
    error:msg=>{retry.hidden=false;note.textContent=msg;}});
  },130);
 }
 retry.onclick=()=>{signature='';update();};
 function close(){active=false;clearTimeout(timer);service?.dispose();service=null;signature='';result=null;}
 return {open(){active=true;update();},update,close,dispose:close};
}
