import {photoViews} from './organic-photo-scan.js';
import {alignPhotos,anatomy} from './organic-photo-register.js';
import {tunePhotoPart} from './organic-photo-parts.js';

// Keep the registered original and the rendered model on separate canvases.
// Opacity and view changes never trigger a second kernel calculation.
const square=n=>{const c=document.createElement('canvas');c.width=c.height=n;return c;};
function register(image,scan,project){
 const w=Math.min(640,Math.round(384*scan.ratio)),h=384;
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d'),frame=g.createImageData(w,h),data=frame.data;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const [x,y]=project([(i+.5)/w,(j+.5)/h]);
  if(x<0||y<0||x>=image.width||y>=image.height)continue;
  const a=Math.floor(x)+Math.floor(y)*image.width;
  if(!scan.chosen[a])continue;
  for(let k=0;k<4;k++)data[4*(j*w+i)+k]=image.data[a*4+k];
 }
 g.putImageData(frame,0,0);return c;
}
export function overlayPhoto(ui,bank,initial,render,apply){
 const editor=document.createElement('dialog');
 editor.className='od-photo-editor od-photo-stack';editor.setAttribute('aria-label','写真と立体の重ね合わせ');
 const q=k=>editor.querySelector(k);
 const defs=Object.entries(photoViews);
 const projections={},frames={},data=structuredClone(Object.fromEntries(Object.entries(bank).map(([k,b])=>[k,b.scan.parts])));
 const views=Object.fromEntries(Object.entries(bank).map(([k,v])=>[k,{...v.scan,parts:data[k]}]));
 const fixed=alignPhotos(views,(id,project)=>{projections[id]=project;});
 const tracks=[];
 for(const [id,name] of defs){
  if(!views[id])continue;
  data[id].forEach((stroke,i)=>{
   if(stroke.kind==='gap')return;
   const label=name+' ・ '+anatomy[stroke.kind]+' '+(i+1);
   tracks.push({id,stroke,label,sample:fixed[id].parts[i]});
  });
 }
 editor.innerHTML='<header><strong>写真と立体の重ね合わせ</strong><button type="button" data-close>取り消す</button></header>'+
  '<section><canvas width="768" height="768" aria-label="写真と立体の比較"></canvas></section>'+
  '<div class="od-side-controls"><div class="od-edit-modes">'+defs.map(([k,v])=>'<button type="button" data-overlay-view="'+k+'">'+v+'</button>').join('')+'</div>'+
  '<label>立体の濃さ<input type="range" data-alpha min="0" max="100" value="50"><output>50%</output></label>'+
  '<div class="od-edit-modes"><button type="button" data-show-line aria-pressed="true">輪郭線</button><button type="button" data-photo-only>写真だけ</button><button type="button" data-solid-only>立体だけ</button></div>'+
  '<p data-caption></p>'+
  (tracks.length?'<b>部位の奥行き</b><select data-layer-name aria-label="調整する部位"></select>'+
   '<label>厚み<input type="range" data-thick min="45" max="175" step="5"><output></output></label>'+
   '<label>前後<input type="range" data-advance min="-12" max="12" step="0.25"><output></output></label>'+
   '<p>＋で正面へ、−で背中側へ移動します。右側面でも確認しましょう。</p>'+
   '<button type="button" data-reset-depth>この部位を元の形に</button>':
   '<p>厚みを変えるには、写真の「背景・目印・部位を編集」で耳、鼻、脚、しっぽをなぞります。</p>')+
  '<small data-notice role="status"></small><button type="button" data-save-edit>プレビューに反映</button></div>';
 ui.host.append(editor);
 const canvas=q('canvas'),ctx=canvas.getContext('2d'),alpha=q('[data-alpha]'),lines=q('[data-show-line]'),note=q('[data-notice]'),save=q('[data-save-edit]');
 const pick=q('select'),thickness=q('[data-thick]'),advance=q('[data-advance]');
 let result=initial,side='front',timer,work,dead=false,painted={},key='both';
 const selected=()=>tracks[pick?.selectedIndex];
 function draw(){
  for(const btn of editor.querySelectorAll('[data-overlay-view]'))btn.setAttribute('aria-pressed',String(side===btn.dataset.overlayView));
  const photo=fixed[side],frame=painted[side]??={image:square(768)};
  if(!frame.view)frame.view=ui.picture(frame.image,result.mesh,result.model,side);
  const f=frame.view,span=result.span,zoom=768/512;
  // Do not fit width independently. A thickened nose in side view must
  // visibly extend beyond its original photo and stay on the same datum.
  const o=result.model.outlines;
  const anchor=o&&result.model.photoRecipe.mode==='loft'?[side==='back'?-f.cx:f.cx,f.cz-(o.z??0)-o.height/2]:[0,0];
  const bh=(o&&result.model.photoRecipe.mode==='loft'?o.height:span[2])*f.scale*zoom;
  const bw=bh*(photo?.ratio||1);
  const x=384-anchor[0]*f.scale*zoom,y=384+anchor[1]*f.scale*zoom;
  const k=Math.min(1,351/(Math.abs(x-384)+bw/2),351/(Math.abs(y-384)+bh/2));
  ctx.fillStyle='#f3f7f8';ctx.fillRect(0,0,768,768);
  ctx.save();ctx.translate(384,384);ctx.scale(k,k);ctx.translate(-384,-384);
  if(photo&&key!=='model'){
   frames[side]??=register(bank[side].image,photo,projections[side]);
   ctx.drawImage(frames[side],x-bw/2,y-bh/2,bw,bh);
  }
  ctx.globalAlpha=photo?(key==='model'?1:key==='photo'?0:+alpha.value/100):1;
  ctx.drawImage(frame.image,0,0);ctx.globalAlpha=1;
  if(photo&&lines.getAttribute('aria-pressed')==='true'&&key==='both'){
   ctx.lineJoin='round';ctx.beginPath();
   for(const [u,v] of photo.loop)ctx.lineTo(x+u*bw,y-v*bh);
   ctx.closePath();ctx.strokeStyle='#064057';ctx.lineWidth=5/k;ctx.stroke();ctx.strokeStyle='#55f3f6';ctx.lineWidth=2.5/k;ctx.stroke();
   const row=selected();
   if(row?.id===side){
    ctx.beginPath();ctx.lineCap='round';
    for(const [u,v] of row.sample.line)ctx.lineTo(x+(side==='back'?-u:u)*bw,y+(.5-v)*bh);
    ctx.lineWidth=12/k;ctx.strokeStyle='#8b4115';ctx.stroke();ctx.lineWidth=7/k;ctx.strokeStyle='#ffc63a';ctx.stroke();
    const [u,v]=row.sample.line[0];
    if(row.sample.line.every(p=>Math.hypot((p[0]-u)*bw,(p[1]-v)*bh)<6/k)){
     ctx.beginPath();ctx.arc(x+(side==='back'?-u:u)*bw,y+(.5-v)*bh,10/k,0,2*Math.PI);
     ctx.strokeStyle='#643510';ctx.lineWidth=7/k;ctx.stroke();ctx.strokeStyle='#ffc63a';ctx.lineWidth=4/k;ctx.stroke();
    }
   }
  }
  ctx.restore();
  alpha.disabled=lines.disabled=q('[data-photo-only]').disabled=!photo;
  alpha.nextElementSibling.textContent=(photo&&key!=='model'?(key==='photo'?0:alpha.value):100)+'%';
  q('[data-caption]').textContent=!photo?photoViews[side]+'写真は未選択です。立体を表示しています。':key==='both'?'水色は写真の輪郭です。'+(selected()?.id===side?'黄色は選択中の部位です。':''):key==='photo'?'位置合わせ後の写真です。':'立体だけを表示しています。';
  for(const [sel,value] of [['photo','photo'],['solid','model']]){
   const btn=q('[data-'+sel+'-only]');btn.setAttribute('aria-pressed',String(key===value));
  }
 }
 for(const btn of editor.querySelectorAll('[data-overlay-view]'))btn.onclick=()=>{side=btn.dataset.overlayView;draw();};
 alpha.oninput=()=>{key='both';draw();};
 lines.onclick=()=>{lines.setAttribute('aria-pressed',String(lines.getAttribute('aria-pressed')!=='true'));key='both';draw();};
 q('[data-photo-only]').onclick=()=>{key=key==='photo'?'both':'photo';draw();};
 q('[data-solid-only]').onclick=()=>{key=key==='model'?'both':'model';draw();};
 function values(){
  thickness.nextElementSibling.textContent=thickness.value+'%';
  const mm=(+advance.value*(result.model.outlines?.height||result.span[2])/100);
  advance.nextElementSibling.textContent=(mm>0?'+':'')+Number(mm.toFixed(2))+' mm';
 }
 function update(){
  values();tunePhotoPart(selected().stroke,+thickness.value,+advance.value);
  clearTimeout(timer);work?.abort();const controller=work=new AbortController();
  save.disabled=true;note.textContent='変更した部位を計算しています…';key='both';
  timer=setTimeout(async()=>{
   try{
    const fresh=await render(views,controller.signal);
    if(controller.signal.aborted||dead)return;
    result=fresh;painted={};draw();values();save.disabled=false;note.textContent='立体を更新しました。';
   }catch(e){
    if(!controller.signal.aborted&&!dead)note.textContent=e.message+' 数値を少し戻してください。';
   }
  },240);
 }
 if(tracks.length){
  tracks.forEach(({label},idx)=>pick.add(new Option(label,String(idx))));
  pick.onchange=()=>{
   const {stroke,id}=selected();side=id;key='both';
   thickness.value=stroke.thickness??100;advance.value=stroke.advance??0;
   values();draw();
  };
  thickness.oninput=advance.oninput=update;
  q('[data-reset-depth]').onclick=()=>{thickness.value=100;advance.value=0;update();};
  pick.onchange();
 }
 function close(){dead=true;clearTimeout(timer);work?.abort();if(editor.open)editor.close();editor.remove();}
 q('[data-close]').onclick=close;
 editor.oncancel=e=>{e.preventDefault();close();};
 editor.onkeydown=editor.oninput=editor.onchange=editor.onclick=e=>e.stopPropagation();
 save.onclick=()=>{if(save.disabled)return;close();apply(result,data);};
 editor.showModal();draw();return close;
}
