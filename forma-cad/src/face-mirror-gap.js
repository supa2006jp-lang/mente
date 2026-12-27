import {Vector3} from 'three';
import {basisFor} from './frames.js';

// Dimension the selected point and the point opposite it on the copy.
// The label uses the real gap, even for an end-on view or a subpixel gap.
function gapDimension(ctx,{host,project},make){
 if(!ctx.point||!ctx.face)return;
 const n=basisFor(ctx.face).n;
 const a=new Vector3().fromArray(ctx.point.toArray?.()||ctx.point);
 a.addScaledVector(n,ctx.face.offset-a.dot(n));
 if(!Number.isFinite(a.lengthSq()))return;
 const layer=make('div',null,'solid-dim-layer face-mirror-dimension');
 const el=tag=>host.ownerDocument.createElementNS('http://www.w3.org/2000/svg',tag);
 const svg=el('svg'),line=el('path'),label=make('span',null,'solid-dim-value');
 layer.setAttribute('aria-hidden','true');svg.append(line);layer.append(svg,label);host.append(layer);
 let previous='';
 function draw(gap){
  if(!gap){layer.hidden=true;return;}
  const p=project(a),q=project(a.clone().addScaledVector(n,gap));
  const dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);
  const x=(p.x+q.x)/2,y=(p.y+q.y)/2,w=host.clientWidth,h=host.clientHeight;
  if(!Number.isFinite(d)||x<0||y<0||x>w||y>h){layer.hidden=true;return;}
  const key=[gap,p.x,p.y,q.x,q.y,w,h].join('/');
  if(!layer.hidden&&key===previous)return;
  previous=key;
  const tx=d<1?0:-dy/d,ty=d<1?1:dx/d,side=ty>0?-1:1;
  const across=(point,t)=>[point.x+tx*t,point.y+ty*t].join(' ');
  const lx=Math.min(w-48,Math.max(48,x+side*tx*55)),ly=Math.min(h-18,Math.max(18,y+side*ty*55));
  let path='M'+across(p,0)+'L'+across(q,0);
  for(const end of [p,q])path+='M'+across(end,-6)+'L'+across(end,6);
  path+='M'+x+' '+y+'L'+lx+' '+ly;
  line.setAttribute('d',path);
  label.textContent=gap+' mm';label.style.left=lx+'px';label.style.top=ly+'px';
  layer.hidden=false;
 }
 return {draw,dispose:()=>layer.remove()};
}

// Use the selection menu's regular inline editor. Editing the gap only moves a
// display mesh. The exact CAD operation runs once, on explicit confirmation.
export function mountFaceMirrorGap({root,make,button,inputRow,errorBox,back,mirror,describeError,valid,ctx,placement}){
 const input=inputRow({type:'number',key:'faceGap',label:'面と面の間隔',value:0,min:0,max:10000});
 input.id='face-mirror-gap';input.inputMode='decimal';
 const presets=make('div',null,'face-mirror-presets');
 presets.setAttribute('role','group');presets.setAttribute('aria-label','間隔の候補');
 for(const mm of [0,1,2,5,10]){
  const b=button(mm+' mm','gap',()=>{
   input.value=mm;refresh();input.focus({preventScroll:true});input.select();
  });
  b.dataset.gap=mm;presets.append(b);
 }
 const hint=make('p','選んだ面を基準に、ボディ全体を反転してコピーします。');
 hint.id='face-mirror-gap-hint';
 input.setAttribute('aria-describedby',hint.id);
 const fit=button('元とコピーを全体表示','fit-mirror',()=>{if(valid())mirror.fit();});
 root.append(presets,hint,fit);
 const status=errorBox(),bar=make('div',null,'solid-inline-buttons');
 const submit=button('ミラーを作成','apply',commit);
 submit.id='face-mirror-apply';
 bar.append(button('キャンセル','cancel',back),submit);
 root.append(bar);
 const dimension=gapDimension(ctx,placement,make);
 let busy=false;
 function update(){dimension?.draw(submit.disabled?0:input.valueAsNumber);}
 function refresh(){
  if(!valid()||busy)return;
  const gap=input.valueAsNumber;
  for(const b of presets.children)b.setAttribute('aria-pressed',String(gap===Number(b.dataset.gap)));
  try{
   if(!input.validity.valid||!Number.isFinite(gap))throw Error('間隔は0〜10000 mmで入力してください。');
   mirror.preview(gap);
   status(gap===0?'面どうしを合わせ、別のボディとして作成します。':'選んだ面とコピーの面の間を '+gap+' mm 空けます。');
   fit.disabled=submit.disabled=false;input.removeAttribute('aria-invalid');
  }catch(error){
   mirror.preview(null);status(describeError(error),true);
   fit.disabled=submit.disabled=true;input.setAttribute('aria-invalid','true');
  }
  update();
 }
 function setBusy(value){
  busy=value;
  input.disabled=fit.disabled=submit.disabled=value;
  for(const b of presets.children)b.disabled=value;
  submit.textContent=value?'作成中…':'ミラーを作成';update();
 }
 async function commit(){
  if(busy||!valid()||submit.disabled)return;
  if(!input.validity.valid){refresh();return;}
  const gap=input.valueAsNumber;
  setBusy(true);
  try{
   await mirror.apply(gap,valid);
  }catch(error){
   if(!valid())return;
   setBusy(false);refresh();status(describeError(error),true);
  }
 }
 input.oninput=refresh;
 root.onkeydown=event=>{
  if(event.key==='Enter'&&event.target===input&&!event.isComposing){
   event.preventDefault();event.stopPropagation();
   if(!event.repeat)submit.click();
  }
 };
 refresh();
 return {update,dispose(){dimension?.dispose();mirror.clear();}};
}
