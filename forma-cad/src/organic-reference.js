import {safe} from './organic-fields.js';

const fresh={opacity:48,zoom:100,x:0,y:0};
const limits={opacity:[0,100,'濃さ'],zoom:[20,400,'倍率'],x:[-200,200,'左右'],y:[-232,232,'上下']};
const valid=p=>p&&typeof p.src==='string'&&p.src.length<=1350000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(p.src)&&
 Object.entries(limits).every(([k,[min,max]])=>Number.isFinite(p[k])&&p[k]>=min&&p[k]<=max);

export function restorePhotos(t,s){
 t.pictures={};
 for(const k of ['front','side']){
  const p=s.referencePictures?.[k];
  if(valid(p))t.pictures[k]=structuredClone(p);
 }
 t.keepPhotos=!!Object.keys(t.pictures).length;t.widePad='';
}
export function savePhotos(t,s){
 delete s.referencePictures;
 if(!t.keepPhotos)return;
 for(const k of ['front','side'])if(valid(t.pictures?.[k]))
  (s.referencePictures??={})[k]=structuredClone(t.pictures[k]);
}
const transform=p=>'translate('+(100+p.x)+' '+(116+p.y)+') scale('+p.zoom/100+') translate(-100 -116)';
export function photoImage(t,key){
 const p=t.pictures?.[key];
 return valid(p)?'<image x="0" y="0" width="200" height="232" preserveAspectRatio="xMidYMid meet" opacity="'+p.opacity/100+'" transform="'+transform(p)+'" pointer-events="none" href="'+p.src+'"/>':'';
}
export function photoTools(t,key,label){
 const p=t.pictures?.[key],wide=t.widePad===key;
 const button=(cmd,caption)=>'<button type="button" data-photo-button="'+cmd+'" data-for="'+key+'">'+caption+'</button>';
 const source='<input type="file" hidden data-photo-file="'+key+'" accept="image/jpeg,image/png,image/webp" aria-label="'+label+'の下絵">';
 return source+button('load',p?'写真を変更':'下絵を選ぶ')+button('wide',wide?'2画面に戻す':'枠を広げる')+
  (p?'<div class="og-photo">'+Object.entries(limits).map(([k,[min,max,title]])=>
   '<label class="og-slider"><span>'+title+'<output>'+safe(p[k])+(k==='zoom'||k==='opacity'?'%':'')+'</output></span>'+
   '<input type="range" data-photo="'+k+'" data-for="'+key+'" aria-label="'+label+'の'+title+'" min="'+min+'" max="'+max+'" value="'+safe(p[k])+'"></label>').join('')+
   button('reset','位置をリセット')+button('remove','下絵を外す')+'</div>':'');
}
// Decode only raster files. Re-encoding also drops private camera metadata.
async function readPhoto(file){
 if(!/^image\/(png|jpeg|webp)$/.test(file.type)||file.size>32*1024*1024)
  throw Error('下絵には32 MB以内の JPEG・PNG・WebP を選んでください。');
 const bitmap=await createImageBitmap(file);
 try{
  const ratio=Math.min(1,1024/Math.max(bitmap.width,bitmap.height));
  const canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(bitmap.width*ratio));
  canvas.height=Math.max(1,Math.round(bitmap.height*ratio));
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
  const photo={...fresh,src:canvas.toDataURL('image/jpeg',.82)};
  if(!valid(photo))throw Error('画像を小さくして開き直してください。');
  return photo;
 }finally{bitmap.close();}
}
export function bindPhotos(d,t,refresh,note){
 const tickets={};
 d.addEventListener('change',async e=>{
  const input=e.target,k=input.dataset.photoFile,file=k&&input.files?.[0];
  if(!file)return;
  const map=t.pictures??={},ticket=tickets[k]=Symbol();
  try{
   const p=await readPhoto(file);
   if(!d.open||map!==t.pictures||tickets[k]!==ticket)return;
   map[k]=p;refresh();note('下絵を読み込みました。枠内で輪郭をひと筆でなぞってください。');
  }catch(err){if(d.open)note(err.message||'下絵を開けませんでした。',true);}
 });
 d.addEventListener('input',e=>{
  const a=e.target,key=a.dataset.for,k=a.dataset.photo;
  if(!k||!Object.hasOwn(limits,k))return;
  const p=t.pictures?.[key],image=d.querySelector('[data-outline="'+key+'"] image');
  if(!p||!image)return;
  p[k]=a.valueAsNumber;
  a.parentElement.querySelector('output').textContent=a.value+(k==='zoom'||k==='opacity'?'%':'');
  image.setAttribute('opacity',p.opacity/100);image.setAttribute('transform',transform(p));
 });
 d.addEventListener('click',e=>{
  const k=e.target.dataset.photoButton,key=e.target.dataset.for;
  if(!k)return;
  if(k==='load')return d.querySelector('[data-photo-file="'+key+'"]').click();
  if(k==='wide')t.widePad=t.widePad===key?'':key;
  if(k==='reset')Object.assign(t.pictures[key],fresh);
  if(k==='remove'){delete t.pictures[key];delete tickets[key];}
  refresh();
  if(k==='wide'&&t.widePad===key){
   const pad=d.querySelector('[data-outline="'+key+'"]'),scroller=d.querySelector('.og-edit');
   const top=scroller.getBoundingClientRect().top+(d.querySelector('.og-nav')?.offsetHeight||0)+18;
   scroller.scrollTop+=pad.getBoundingClientRect().top-top;
  }
 });
}
