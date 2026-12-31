import {overlayPhoto} from './organic-photo-overlay.js';
import {editPicture} from './organic-photo-editor.js';
import {scanPhoto,photoViews} from './organic-photo-scan.js';
import {reconstructPhotos} from './organic-photo-model.js';
import {canDress,canRemodel} from './organic-wardrobe.js';

const canFit=s=>canDress(s)&&canRemodel(s)&&!s.kit&&!s.grasp&&!s.quickPose;
const field=(k,label)=>'<div class="od-photo-row" data-photograph="'+k+'">'+
 '<canvas width="162" height="162" aria-label="'+label+'の輪郭"></canvas><div><b>'+label+(k==='front'?' ・ 必須':'')+'</b>'+
 '<input type="file" data-camera="'+k+'" accept="image/png,image/jpeg,image/webp" aria-label="'+label+'の全身写真">'+
 '<div data-trace-settings hidden><label>背景の許容差<input type="range" min="8" max="180" step="1" value="55"></label>'+
 '<div class="od-choices"><button type="button" data-edit-picture>背景・目印・部位を編集</button><button type="button" data-flip aria-pressed="false">左右反転</button><button type="button" data-clear>外す</button></div></div>'+
 '<small role="status"></small></div></div>';
export function photoBuildFields(s){
 const recipe=s.photoRecipe;
 return '<div class="od-trace-model"><h4>全身写真から立体を作る</h4>'+
  (recipe&&Array.isArray(recipe.views)?'<p data-read-trace>前回は'+recipe.views.length+'方向から作成しました。写真を替えるには選び直してください。'+(recipe.marked?'部位だけの再調整は「通常編集」の輪郭設定からできます。':'')+'</p>':'')+
  '<p>同じ姿勢で、全身の周りに余白を入れます。単色の背景か透過PNGがおすすめです。右側面は顔を左向きにします。</p>'+
  Object.entries(photoViews).map(([id,name])=>field(id,name)).join('')+
  '<small>水色が読み取った外周です。正面だけの場合、奥行きは幅の約76%を目安にします。写真は端末内だけで処理します。</small>'+
  '<label class="od-inline">作成方法<select data-trace-mode>'+
  (canFit(s)?'<option value="animal">動物の体型に反映</option>':'')+
  '<option value="loft">輪郭から新しく作る</option></select></label>'+
  '<p data-trace-note></p><label class="od-slide">体型の強さ<input type="range" min="0" step="5" max="100" value="85" data-trace-power><output>85%</output></label>'+
  '<div class="od-numbers"><label>高さ (mm)<input type="number" data-trace-height value="80" step="1" min="18" max="400"></label>'+
  '<label>写真の色と模様<select data-trace-color><option value="4">最大4色</option><option value="3">最大3色</option><option value="2">2色</option><option value="0">輪郭のみ</option></select></label></div>'+
  '<div class="od-choices"><button type="button" data-trace-go disabled>立体をプレビュー</button></div>'+
  '<p data-trace-status role="status"></p><div data-trace-preview hidden><div class="od-photo-pair">'+
  '<figure><canvas width="320" height="320"></canvas><figcaption>正面</figcaption></figure>'+
  '<figure><canvas width="320" height="320"></canvas><figcaption>右側面</figcaption></figure></div>'+
  '<div class="od-choices"><button type="button" data-overlay-photo>写真を重ねて厚みを調整</button></div>'+
  '<div class="od-choices"><button type="button" data-trace-use class="od-apply">この立体を採用</button></div></div></div>';
}
async function raster(file){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>32*1024*1024)
  throw Error('32 MBまでのJPEG・PNG・WebPを選びます。');
 const img=await createImageBitmap(file);
 try{
  const r=Math.min(1,256/Math.max(img.width,img.height));
  const c=document.createElement('canvas');c.width=Math.round(img.width*r);c.height=Math.round(img.height*r);
  const g=c.getContext('2d');
  if(Math.min(c.width,c.height)<16)throw Error('写真が細すぎます。全身の周りを切り抜いてください。');
  g.drawImage(img,0,0,c.width,c.height);
  return {canvas:c,image:g.getImageData(0,0,c.width,c.height)};
 }finally{img.close();}
}
function thumbnail(dst,record){
 const g=dst.getContext('2d');g.fillStyle='#e8f2f3';g.fillRect(0,0,162,162);
 if(!record){g.font='34px sans-serif';g.textAlign='center';g.fillStyle='#338179';g.fillText('＋',81,92);return;}
 const {canvas:c,flip,scan}=record,k=154/Math.max(c.width,c.height);
 g.save();g.translate(81,81);g.scale(k*(flip?-1:1),k);g.translate(-c.width/2,-c.height/2);
 g.drawImage(c,0,0);
 if(scan&&record.edit){
  g.fillStyle='rgba(232,242,243,.85)';
  for(let i=0;i<scan.chosen.length;i++)if(!scan.chosen[i])g.fillRect(i%c.width,Math.floor(i/c.width),1,1);
 }
 if(scan){
  const {box}=scan;g.beginPath();
  for(const [x,z] of scan.loop)g.lineTo(box.x+(.5+x*(flip?-1:1))*box.w,box.y+(.5-z)*box.h);
  g.closePath();g.lineWidth=4.7/k;g.strokeStyle='#023c4e';g.stroke();
  g.lineWidth=2.6/k;g.strokeStyle='#58f7ff';g.stroke();
 }
 g.restore();
}
export function photoBuildPanel(root,prefs,ui){
 const q=k=>root.querySelector('[data-trace-'+k+']');
 const mode=q('mode'),power=q('power'),height=q('height'),colors=q('color'),status=q('status'),go=q('go'),show=q('preview');
 const source=ui.read().s,bank=prefs.views??={},pending=new Set();
 let task,proposal,editor;
 const current=()=>root.isConnected&&go.isConnected&&source===ui.read().s&&!ui.unavailable();
 function stop(){task?.abort();task=null;proposal=null;}
 function reset(){
  stop();show.hidden=true;ui.showCandidate?.(null);
  go.disabled=!!pending.size||!bank.front?.scan||Object.values(bank).some(b=>!b.scan)||(!ui.read().ready&&!ui.fromBlank);
  ui.updateNext?.();
  power.closest('label').hidden=mode.value==='loft';
  power.nextElementSibling.textContent=power.value+'%';
  q('note').textContent=mode.value==='loft'?'採用時に編集中の形を、輪郭に沿った丸い断面の立体に置き換えます。ひとつ戻すで復元できます。':'今の顔や衣装を保ち、写真に合わせて頭と胴の幅・奥行きを調整します。';
  status.textContent=pending.size?'写真を読み込み中…':!bank.front?.scan?'まず正面の全身写真を選びます。':'';
 }
 if(prefs.photoOpts){
  const saved=prefs.photoOpts;
  if(saved.mode==='loft'||canFit(source))mode.value=saved.mode;
  power.value=saved.strength;height.value=saved.height;colors.value=saved.colors;
 }
 for(const row of root.querySelectorAll('[data-photograph]')){
  const el=k=>row.querySelector(k),id=row.dataset.photograph;
  const input=el('[data-camera]'),label=el('small'),pad=el('canvas'),threshold=el('input[type=range]'),flip=el('[data-flip]');
  let ticket=0;
  const draw=()=>{
   const b=bank[id];label.textContent='';el('[data-trace-settings]').hidden=!b;
   if(b){
    threshold.value=b.limit;flip.setAttribute('aria-pressed',String(b.flip));
    try{b.scan=scanPhoto(b.image,b.limit,b.flip,b.edit);label.textContent=b.scan.clipped?'端に触れています。余白を確認してください。':'輪郭を抽出しました'+(b.edit?' ・ 目印 '+Object.keys(b.edit.anchors).length+'点 ・ 部位 '+b.edit.parts.length+'本':'');}
    catch(e){delete b.scan;label.textContent=e.message;}
   }
   thumbnail(pad,b);reset();
  };
  el('[data-edit-picture]').onclick=()=>{
   const b=bank[id];if(!b||pending.size)return;
   editor=editPicture(ui.host,bank,id,edit=>{
    if(!current()||b!==bank[id])return;
    b.edit=edit;if(edit.parts.length)mode.value='loft';draw();
   });
  };
  threshold.oninput=()=>{if(bank[id]){bank[id].limit=+threshold.value;draw();}};
  flip.onclick=()=>{if(bank[id]){bank[id].flip=!bank[id].flip;draw();}};
  el('[data-clear]').onclick=()=>{ticket++;delete bank[id];pending.delete(id);input.value='';draw();};
  input.onchange=async()=>{
   const f=input.files[0];if(!f)return;
   const stamp=++ticket;pending.add(id);reset();
   try{
    const pixels=await raster(f);
    if(stamp!==ticket||!input.isConnected)return;
    bank[id]={...pixels,limit:55,flip:false};draw();
   }catch(e){if(stamp===ticket){delete bank[id];draw();label.textContent=e.message;}}
   finally{if(stamp===ticket){pending.delete(id);reset();}}
  };
  draw();
 }
 for(const c of [mode,power,height,colors])c.oninput=reset;
 function display(result){
   const {span,paint,model,mesh,simplified}=result;
   ui.showCandidate?.(result);
   for(const [i,c] of [...show.querySelectorAll('canvas')].entries())ui.picture(c,mesh,model,i?'side':'front');
   proposal=result;show.hidden=false;
   status.textContent='幅・奥行き・高さ　'+span.map(v=>v.toFixed(1)).join(' × ')+' mm'+
    (model.photoRecipe.aligned?.length?'　位置合わせ '+model.photoRecipe.aligned.length+'方向':'')+
    (model.photoRecipe.marked?'　部位 '+model.photoRecipe.marked+'本':'')+
    (paint?'　模様 '+paint.count+' か所':'')+(simplified?'　細いすき間はつないでいます。':'');
   show.scrollIntoView({block:'nearest'});
 }
 root.querySelector('[data-overlay-photo]').onclick=()=>{
  if(!proposal||!current())return;
  editor=overlayPhoto(ui,bank,proposal,(views,signal)=>reconstructPhotos(source,ui.read().mesh,views,prefs.photoOpts,
   async s=>(await ui.preview(s,signal)).outputs[0],()=>current()&&!signal.aborted),(fresh,data)=>{
    if(!current())return;
    for(const [key,parts] of Object.entries(data)){
     if(bank[key].edit)bank[key].edit.parts=parts;
     bank[key].scan.parts=parts;
    }
    display(fresh);
  });
 };
 go.onclick=async()=>{
  if(!current()||go.disabled)return;
  const request=task=new AbortController(),alive=()=>current()&&task===request;
  show.hidden=true;go.disabled=true;ui.showCandidate?.(null);ui.updateNext?.();status.textContent='輪郭と色を立体に合わせています…';
  try{
   const opts=prefs.photoOpts={height:height.valueAsNumber,mode:mode.value,colors:+colors.value,strength:+power.value};
   const views=Object.fromEntries(Object.entries(bank).map(([k,v])=>[k,v.scan]));
   const result=await reconstructPhotos(source,ui.read().mesh,views,opts,
    async s=>(await ui.preview(s,request.signal)).outputs[0],alive);
   if(!alive())return;
   display(result);
  }catch(e){if(alive())status.textContent=e.message;}
  finally{if(alive()){go.disabled=false;ui.updateNext?.();}}
 };
 q('use').onclick=()=>{
  if(!proposal||!current())return;
  const model=structuredClone(proposal.model);
  ui.operation(s=>{for(const k of Object.keys(s))delete s[k];Object.assign(s,model);},true);
 };
 reset();
 return ()=>{stop();editor?.();};
}
