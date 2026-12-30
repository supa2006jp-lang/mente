import {frontSurface} from './organic-face.js';
import {organicProfile} from './organic-profile.js';
import {inks,colorRegions} from './organic-regions.js';
import {polygon} from './organic-loop.js';
import {attachLayer} from './organic-follow.js';
import {coatScan} from './organic-coat-scan.js';

export function traceCoat(s,mesh,scan,selected,colors){
 const {cast}=frontSurface(mesh),info=organicProfile(s);
 const {torso,patches}=scan,key=torso?'body':'head',b=info.ellipsoids[torso?0:1];
 const old=(s.regions||[]).filter(r=>r.coat!==key);
 const marks=[],taken=new Set(old.map(r=>r.id));
 const center=[b[0],b[2]],size=[b[3]*.97,b[5]*.93];
 const list=patches.filter((_,i)=>selected.includes(i));
 if(old.length+list.length>12)throw Error('色の範囲はあと'+(12-old.length)+'か所です。取り込む模様を減らしてください。');
 for(const p of list){
  const pts=p.loop.map(q=>q.map((v,j)=>v*size[j]));
  const avg=[0,1].map(k=>pts.reduce((n,a)=>n+a[k],0)/pts.length);
  const x=center[0]+avg[0],z=center[1]+avg[1];
  const loop=pts.map(q=>q.map((v,k)=>v-avg[k]));
  const samples=pts.map(([dx,dz])=>cast(center[0]+dx,center[1]+dz)?.[1]).filter(Number.isFinite);
  const at=cast(x,z)?.[1];
  if(samples.length<3||at==null)throw Error('模様が表面から外れています。位置を合わせ直してください。');
  let id=1;while(taken.has(id))id++;taken.add(id);
  const row={id,kind:'lasso',coat:key,name:(torso?'胴の模様 ':'顔の模様 ')+(marks.length+1),ink:p.ink,
   center:[x,at,z],right:[1,0,0],normal:[0,-1,0],loop,
   depth:Math.max(...samples,at)-at+Math.max(1.45,Math.min(b[4]*.065,3))};
  polygon(row);attachLayer(info,row);marks.push(row);
 }
 // Existing eyes, nose, blush, and highlights take precedence over face ink.
 const i=torso?Math.max(0,old.findIndex(p=>/なか|胸|腹/.test(p.name))+1):0;
 old.splice(i,0,...marks);
 s.regions=old;
 s.inks=colors.slice();delete s.monochrome;
 colorRegions(s);
}
const label=['本体','色 2','色 3','色 4'];
export function coatFields(){
 return '<div class="od-coat"><h4>毛色とブチ模様</h4>'+
  '<p>写真の左右の端で範囲を決めます。顔の印はそのまま使えます。</p>'+
  '<div class="od-choices"><label>範囲<select data-scan-zone><option value="head">顔</option><option value="body">胴体</option></select></label>'+
  '<label>毛色<select data-scan-count><option value="4">最大4色</option><option value="3">最大3色</option><option value="2">2色</option></select></label>'+
  '<label>細かさ<select data-scan-level><option value="86">大柄</option><option selected value="55">標準</option><option value="32">細かい</option></select></label></div>'+
  '<button type="button" data-scan-start>写真から色と模様を拾う</button><div data-coat-result></div></div>';
}
export function coatPanel(el,prefs,ui,feedback,draw){
 const target=el('[data-coat-result]'),scanBtn=el('[data-scan-start]'),zone=el('[data-scan-zone]');
 let result,colors,selected;
 const torso=()=>zone.value==='body';
 zone.value=prefs.zone||'head';
 const points=()=>torso()?(prefs.chest||=[]):(prefs.marks||=[]);
 function clear(){
  result=null;target.replaceChildren();feedback('');
 }
 function sync(){
  scanBtn.disabled=points().length<2||!ui.read().ready;
  if(!result)return;
  const c=el('[data-portrait-pad]').getContext('2d');
  for(const i of selected){
   const p=result.patches[i];
   c.save();c.beginPath();
   for(const a of p.loop)c.lineTo(...result.project(a));
   c.closePath();c.fillStyle=colors[p.ink];c.globalAlpha=.56;c.fill();
   c.globalAlpha=1;c.lineWidth=2.4;c.strokeStyle='white';c.stroke();c.restore();
  }
 }
 function scan(){
  try{
   clear();const img=prefs.photo,s=ui.read().s;
   const data=img.getContext('2d',{willReadFrequently:true}).getImageData(0,0,img.width,img.height);
   result=coatScan(data,points(),{torso:torso(),count:+el('[data-scan-count]').value,contrast:+el('[data-scan-level]').value});
   colors=result.inks.map((x,i)=>x||(s.inks||inks)[i]);
   const free=12-(s.regions||[]).filter(r=>r.coat!==zone.value).length;
   selected=result.patches.map((_,i)=>i).slice(0,Math.max(0,free));
   const t=' type="button" ';
   target.innerHTML='<p>'+result.tones+'色を検出。色見本で変更できます。目や鼻と合わせて4色までです。</p>'+
    '<div class="od-swatch-row">'+colors.map((v,i)=>'<label>'+label[i]+'<input type="color" data-coat-color="'+i+'"></label>').join('')+'</div>'+
    (result.patches.length?'<div class="od-kit-grid">'+result.patches.map((p,i)=>'<label class="od-tick"><input type="checkbox" data-spot="'+i+'" '+(i<free?'checked':'')+'><i></i> 模様 '+(i+1)+'</label>').join('')+'</div>':'<small>まとまった模様が見つかりません。毛色だけ反映するか「細かい」を試してください。</small>')+
    '<small>目が見えにくいときは「白目」「瞳の光」をオンにして「正面」を押してください。この範囲の前回の取込分を置き換えます。単色用の凹凸は解除します。'+(s.kit?'着せ替えのSTLでは写真の模様は本体色になります。模様を残すには「組み立て」で分割を解除し、色付き出力を使ってください。':'')+'</small>'+
    '<button'+t+'class="od-apply" data-coat-apply>毛色と選んだ模様を反映</button>';
   const spots=[...target.querySelectorAll('[data-spot]')];
   function refresh(){
    selected=spots.filter(b=>b.checked).map(b=>+b.dataset.spot);
    spots.forEach((b,i)=>b.nextElementSibling.style.background=colors[result.patches[i].ink]);
    draw();
   }
   target.querySelectorAll('[data-coat-color]').forEach((c,i)=>{c.value=colors[i];c.oninput=()=>{colors[i]=c.value;refresh();};});
   for(const b of spots)b.onchange=refresh;
   el('[data-coat-apply]').onclick=e=>{
    e.stopPropagation();const {mesh,ready}=ui.read();
    if(!ready||ui.unavailable())return;
    if(ui.operation(s=>traceCoat(s,mesh,result,selected,colors),true))ui.message('毛色と模様を反映しました。「色分け」で各模様を調整できます。');
   };
   refresh();
  }catch(e){clear();draw();feedback(e.message);}
 }
 scanBtn.onclick=e=>{e.stopPropagation();scan();};
 zone.onchange=()=>{prefs.zone=zone.value;clear();draw();};
 for(const k of ['count','level'])el('[data-scan-'+k+']').onchange=()=>{clear();draw();};
 return {clear,points,sync,torso};
}
