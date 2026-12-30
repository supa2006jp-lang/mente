import {photoPicker} from './organic-photo-fit.js';
import {showDifference} from './organic-silhouette.js';
import {Vector3} from 'three';
import {photoImage} from './organic-reference.js';
import {button,group,note,toggle,block,range,select} from './organic-fields.js';

function bounds(mesh,k){
 const v=mesh.vertices;
 let a=Infinity,b=-Infinity;
 for(let i=k;i<v.length;i+=3){a=Math.min(a,v[i]);b=Math.max(b,v[i]);}
 return [a,b];
}
// Invert the same independent width/height scales used to make the body
// from tracing pads. Without an applied tracing, calibrate only once so a
// growing ear will not zoom the photograph on the next preview.
export function photoCalibration(mesh,axis,o){
 const i=axis==='front'?0:1,pts=o?.[axis];
 if(!pts?.length){
  const [x,X]=bounds(mesh,i),[z,Z]=bounds(mesh,2),step=Math.max((X-x)/174,(Z-z)/208,.0001);
  return {i,x0:(x+X)/2-step*100,z0:(z+Z)/2-step*116,sx:step,sz:step};
 }
 const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]),l=Math.min(...xs),r=Math.max(...xs),lo=Math.min(...zs),hi=Math.max(...zs);
 const sx=(i===0?o.width:o.depth)/(r-l),sz=o.height/(hi-lo);
 if(!Number.isFinite(sx+sz)||sx<=0||sz<=0)throw Error('輪郭の幅と高さを確認してください。');
 return {i,x0:-(l+r)*.5*sx,z0:(o.z||0)-lo*sz,sx,sz};
}
export function photoTools3D(t,s){
 const photos=['front','side'].filter(k=>t.pictures?.[k]);
 if(!photos.length&&!s.outlines)return '';
 const options=['front','side'].filter(k=>t.pictures?.[k]||s.outlines);
 return block('立体に重ねて比較',group(options.map(k=>button('overlay-'+k,k==='front'?'正面で比較':'右面で比較',t.overlay===k)).join('')+
  (t.overlay?button('overlay-off','比較を終了'):''))+
  (s.outlines?toggle('overlayLine','なぞった輪郭を橙で表示',t.overlayLine!==false):'')+
  toggle('photoDiff','形の差を赤と青で表示',!!t.photoDiff)+
  (t.photoDiff?select('photoSource','比較する輪郭',t.photoSource||'auto',[['auto','手描き優先・未指定は写真'],['image','写真の背景から推定'],['trace','なぞった輪郭']])+
   range('photoThreshold','背景色の許容差',t.photoThreshold??42,4,140,1,'')+
   note('正面か右面で比較します。背景が複雑な写真は輪郭をなぞってください。')+'<div class="og-tip" data-photo-result aria-live="polite"></div>'+
   (t.overlay?toggle('photoPick','赤・青を選んで輪郭を補正',t.photoPick)+(t.photoPick?
    range('photoStrength','補正の強さ',t.photoStrength,1,100,1,' %')+range('photoRadius','補正の半径',t.photoRadius,.5,100,.5,' mm')+
    '<div class="og-tip" data-photo-pick aria-live="polite">赤か青の部分をクリックしてください。</div>'+
    group(button('photoApply','選んだ部分を輪郭に合わせる',false,'disabled'))+note('1回で動く量を制限しています。差が大きい場合は再度選びます。'):''):''):'')+
  note('下絵の「濃さ」「倍率」「左右」「上下」で合わせます。斜めに回すと下絵が隠れます。正面・右面で再表示できます。'));
}
export function bindPhotoComparison(d,view,t,state){
 const host=d.querySelector('.og-view');
 const layer=document.createElementNS('http://www.w3.org/2000/svg','svg');
 layer.classList.add('og-reference');layer.setAttribute('aria-hidden','true');
 layer.setAttribute('viewBox','0 0 200 232');layer.setAttribute('preserveAspectRatio','none');
 layer.style.display='none';host.append(layer);
 const clear=document.createElement('button');clear.className='og-overlay-off';clear.type='button';clear.dataset.extra='overlay-off';
 clear.textContent='重ね表示を終了';clear.hidden=true;host.append(clear);
 const picker=photoPicker(d,view,layer,t,state);
 let saved={},stamp=null,snap=null,seen=null,seenResult=null,ticket=0;
 function refresh(force=false){
  const {s,base}=state(),k=view.orientation(),active=s&&t.overlay;
  clear.hidden=!active;
  if(!active||!['front','side'].includes(k)||!t.pictures?.[k]&&!s.outlines){
   if(stamp!=null){picker.set(null);ticket++;stamp=null;seen=null;}layer.style.display='none';if(!active){saved={};snap=stamp=null;layer.replaceChildren();}return;
  }
  const photo=t.pictures?.[k],o=s.outlines;
  const trace=(t.traced?.[k]?t.pads?.[k]:o?.[k]),result=d.querySelector('[data-photo-result]');
  const hash=[k,!!result,t.photoPick,t.photoDiff,t.photoSource,t.photoThreshold,t.traced?.[k],photo?.opacity,photo?.zoom,photo?.x,photo?.y,t.overlayLine,o?.width,o?.height,o?.depth,o?.z].join('|');
  if(!saved[k]&&!base)return;
  if(hash!==stamp||result&&result!==seenResult||snap!==photo?.src||force||t.photoDiff&&base&&seen!==base){
   const id=++ticket;seen=base;seenResult=result;picker.set(null);
   if(base&&(o||!saved[k]))saved[k]=photoCalibration(base,k,o);
   const pts=trace&&t.overlayLine!==false?trace.map(([x,y])=>Number(x)+','+(232-Number(y))).join(' '):'';
   layer.innerHTML=photoImage(t,k)+(pts?'<polygon points="'+pts+'" fill="none" vector-effect="non-scaling-stroke" stroke="#ec7218" stroke-width="2" stroke-dasharray="6 3"/>':'');
   if(t.photoDiff&&base)showDifference(layer,result,base,saved[k],t.photoSource==='trace'?null:photo,t.photoSource==='image'?null:trace,t.photoThreshold??42,()=>id===ticket&&d.open,picker.set);
   stamp=hash;snap=photo?.src;
  }
  const {i,x0,z0,sx,sz}=saved[k],w=view.canvas.clientWidth,h=view.canvas.clientHeight;
  const top=new Vector3().setComponent(i,x0);top.z=z0+232*sz;
  top.project(view.camera);
  const zoom=w*view.camera.zoom/(view.camera.right-view.camera.left);
  Object.assign(layer.style,{display:'block',left:(1+top.x)*w/2+'px',top:(1-top.y)*h/2+'px',width:sx*200*zoom+'px',height:sz*232*zoom+'px'});
  layer.dataset.orientation=k;
 }
 d.addEventListener('pointerup',e=>{if(e.target.closest?.('[data-outline]'))queueMicrotask(()=>refresh(true));});
 d.addEventListener('input',e=>{if(e.target.dataset.photo)refresh();});
 function action(key){
  if(!key.startsWith('overlay-'))return false;
  const target=key.slice(8);
  t.overlay=target==='off'||target===t.overlay&&view.orientation()===target?'':target;
  if(t.overlay)view.frame(t.overlay);
  refresh(true);return true;
 }
 return {refresh,action,picker};
}
