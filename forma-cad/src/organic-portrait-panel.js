import {coatFields,coatPanel} from './organic-coat.js';
import {applyLandmarks,landmarks} from './organic-landmarks.js';
import {eyeRegion} from './organic-gaze.js';

export function portraitFields(s){
 const check=(k,title,on)=>'<label class="od-tick"><input type="checkbox" data-light="'+k+'" '+(on?'checked':'')+'> '+title+'</label>';
 const yes=s.regions?.some(eyeRegion),g=s.gaze;
 return '<div class="od-product"><h4>視線を合わせる</h4>'+
  (s.monochrome?'<p>仕上げで「単色印刷用」をオフにすると瞳を調整できます。</p>':yes?
   '<p>枠の中で見つめる先を押します。両目が一緒に動きます。</p>'+
   '<div class="od-eyes"><canvas width="200" height="166" tabindex="0" aria-label="見つめる先。矢印キーでも移動" data-look></canvas>'+
   '<div>'+check('white','白目',g?.white??true)+check('glint','瞳の光',g?.glint??true)+
   '<button type="button" data-look-at="center">正面</button> <button type="button" data-look-at="reset">元の瞳</button></div></div>'+
   '<small>白目と光は作品の色3を使用します。閉じた目には加えません。</small>':'<p>目を開いた表情と、丸い瞳の色分けで使えます。</p>')+
  '</div><div class="od-product"><h4>写真に合わせる</h4><p>顔が正面を向いた写真を選び、印を順に付けます。</p>'+
  '<input type="file" data-portrait accept="image/png,image/jpeg,image/webp" aria-label="参考写真を選ぶ">'+
  '<div data-photo-board hidden><p role="status" data-mark-tip></p><canvas width="640" height="540" data-portrait-pad></canvas>'+
  '<div class="od-choices"><button type="button" data-mark="back">1点戻す</button><button type="button" data-mark="clear">写真を外す</button>'+
  '<button type="button" class="od-apply" data-mark="apply">特徴を反映</button></div>'+coatFields()+'</div>'+
  '<small>左右は正面から見た向きです。写真は端末内だけで使い、作品には保存しません。</small></div>';
}
const coord=(e,c)=>{const b=c.getBoundingClientRect();return [(e.clientX-b.left)*c.width/b.width,(e.clientY-b.top)*c.height/b.height];};
const clamp=n=>Math.min(1,Math.max(-1,n));
export function portraitPad(root,prefs,ui,feedback){
 const el=k=>root.querySelector(k),canvas=el('[data-look]');
 const s=ui.read().s;
 if(canvas){
  let x=s.gaze?.x||0,y=s.gaze?.y||0,pointer=null;
  const plot=()=>{
   const g=canvas.getContext('2d');g.clearRect(0,0,200,166);
   g.strokeStyle='#a4c4c4';g.lineWidth=2;g.beginPath();g.moveTo(100,0);g.lineTo(100,166);g.moveTo(0,83);g.lineTo(200,83);g.stroke();
   g.fillStyle='#0b766f';g.beginPath();g.arc(100+85*x,83-68*y,11,0,2*Math.PI);g.fill();
   g.fillStyle='white';g.beginPath();g.arc(97+85*x,80-68*y,3.6,0,2*Math.PI);g.fill();
  };
  const move=e=>{const [u,v]=coord(e,canvas);x=clamp((u-100)/85);y=clamp((83-v)/68);plot();};
  const apply=()=>{if(!ui.unavailable())ui.operation(a=>{a.gaze={x,y,white:el('[data-light=white]').checked,glint:el('[data-light=glint]').checked};});};
  canvas.onpointerdown=e=>{if(e.isPrimary&&e.button===0){pointer=e.pointerId;canvas.setPointerCapture(pointer);move(e);}};
  canvas.onpointermove=e=>{if(pointer===e.pointerId)move(e);};
  canvas.onpointerup=e=>{if(pointer===e.pointerId){pointer=null;move(e);apply();}};
  canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(pointer===e.pointerId){pointer=null;x=s.gaze?.x||0;y=s.gaze?.y||0;plot();}};
  canvas.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
   e.preventDefault();e.stopPropagation();x=clamp(x+(e.key==='ArrowRight'?.1:e.key==='ArrowLeft'?-.1:0));
   y=clamp(y+(e.key==='ArrowUp'?.1:e.key==='ArrowDown'?-.1:0));plot();apply();
   el('[data-look]')?.focus({preventScroll:true});
  };
  for(const c of root.querySelectorAll('[data-light]'))c.onchange=apply;
  el('[data-look-at=center]').onclick=()=>{x=y=0;plot();apply();};
  el('[data-look-at=reset]').onclick=()=>ui.operation(a=>{delete a.gaze;});
  plot();
 }
 const pad=el('[data-portrait-pad]'),photo=el('[data-portrait]'),labels=landmarks(s);
 const buttons=k=>el('[data-mark="'+k+'"]');
 const g=pad.getContext('2d'),coat=coatPanel(el,prefs,ui,feedback,draw);
 function draw(){
  const img=prefs.photo,pts=coat.points();
  el('[data-photo-board]').hidden=!img;if(!img)return;
  g.clearRect(0,0,pad.width,pad.height);g.drawImage(img,0,0);
  pts.forEach(([x,y],i)=>{
   g.fillStyle='#086763';g.strokeStyle='#fff';g.lineWidth=2;
   g.beginPath();g.arc(x,y,14,0,Math.PI*2);g.fill();g.stroke();
   g.fillStyle='white';g.textAlign='center';g.font='bold 18px sans-serif';g.fillText(String(i+1),x,y+6);
  });
  buttons('back').disabled=!pts.length;
  coat.sync();buttons('apply').hidden=coat.torso();
  buttons('apply').disabled=coat.torso()||pts.length!==labels.length||!ui.read().ready;
  el('[data-mark-tip]').textContent=coat.torso()?(['胴の左端を押す','同じ高さの右端を押す','下のボタンで毛色を調べます。'][pts.length]):labels[pts.length]?((pts.length+1)+' / '+labels.length+'　'+labels[pts.length]+'を押す'):'目と鼻'+(labels.length>5?'、耳':'')+'の位置を合わせます。';
 }
 photo.onchange=async()=>{
  const f=photo.files[0];if(!f)return;
  try{
   if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>32*1024*1024)throw Error('32 MBまでのJPEG・PNG・WebPを選んでください。');
   const bitmap=await createImageBitmap(f);
   try{
    if(!pad.isConnected||f!==photo.files[0])return;
    const image=document.createElement('canvas');image.width=pad.width;image.height=pad.height;
    const ctx=image.getContext('2d'),r=Math.min(pad.width/bitmap.width,pad.height/bitmap.height);
    const w=r*bitmap.width,h=r*bitmap.height;
    ctx.drawImage(bitmap,(image.width-w)/2,(image.height-h)/2,w,h);
    prefs.photo=image;prefs.marks=[];prefs.chest=[];coat.clear();draw();
   }finally{bitmap.close();}
  }catch(e){feedback(e.message);}
 };
 pad.onclick=e=>{if(coat.points().length<(coat.torso()?2:labels.length)){coat.clear();coat.points().push(coord(e,pad));draw();}};
 buttons('clear').onclick=()=>{photo.value='';prefs.photo=null;prefs.marks=[];prefs.chest=[];coat.clear();draw();};
 buttons('back').onclick=()=>{coat.points().pop();coat.clear();draw();};
 buttons('apply').onclick=()=>{
  const {mesh,ready}=ui.read();
  if(!ui.unavailable()&&ready)ui.operation(a=>applyLandmarks(a,mesh,prefs.marks));
 };
 draw();
}
