export function installDrawingDrive({dialog,host,hit,enabled,selection,resolve,commit}){
 const panel=document.createElement('dialog');
 panel.id='drawing-drive';
 panel.setAttribute('aria-labelledby','drawing-drive-title');
 panel.style.cssText='width:min(400px,94vw);max-height:85dvh;border:1px solid #91b8c8;border-radius:14px;padding:21px;color:#15374c;background:#fff;box-shadow:0 12px 64px #071c3455';
 panel.innerHTML='<form style="display:grid;gap:14px;line-height:1.55;font-size:14px">'+
  '<strong id="drawing-drive-title" style="font-size:18px">3Dモデルの寸法を変更</strong>'+
  '<span data-source style="overflow-wrap:anywhere"></span>'+
  '<label style="display:grid;gap:3px;color:#15374c;font-weight:600">変更後の実測値（mm）<input style="width:100%;padding:9px;font-size:18px;background:#f3fbff;color:#0b354f;border:1px solid #4987a7;border-radius:5px;margin-top:5px" type="number" step="any" min="0.001" max="20000" required></label>'+
  '<small style="color:#36596c;font-size:13px">元の工程から後の加工も再計算します。確定後は三面図を閉じて「元に戻す」で取り消せます。</small>'+
  '<span role="status" style="color:#95401e"></span>'+
  '<div style="display:flex;justify-content:flex-end;gap:10px"><button style="background:#f4f9fb;border:1px solid #8baec1;color:#15374c" type="button">キャンセル</button>'+
  '<button style="background:#006c81;color:white" type="submit">モデルに反映</button></div></form>';
 const form=panel.firstChild,input=form.querySelector('input'),submit=form.querySelector('[type=submit]'),close=form.querySelector('[type=button]'),status=form.querySelector('[role=status]');
 document.body.append(panel);
 const button=document.createElement('button');
 button.type='button';button.id='drawing-drive-button';button.textContent='3D寸法を変更';
 button.title='図面の寸法をダブルクリックしても開けます。';
 dialog.querySelector('#drawing-precision-label').before(button);
 let drive,token=0;
 function open(index){
  if(panel.open||!enabled()||!Number.isInteger(index))return;
  drive=resolve(index);
  const locked=!!drive.reason;
  form.querySelector('[data-source]').textContent=drive.reason||
   drive.name+' ／ '+drive.field+'　実測 '+Number(drive.value.toFixed(6))+' mm'+(Math.abs(drive.scale)!==1?'（元の値 '+Number(drive.old.toFixed(6))+' mm）':'');
  form.querySelector('label').style.display=locked?'none':'grid';
  form.querySelector('small').hidden=submit.hidden=locked;
  close.textContent=locked?'閉じる':'キャンセル';
  status.textContent='';input.disabled=locked;submit.disabled=locked;
  input.value=locked?'':Number(drive.value.toFixed(6));
  token++;panel.showModal();
  if(!locked){input.focus();input.select();}
 }
 button.onclick=()=>open(selection());
 host.addEventListener('dblclick',event=>{
  if(!enabled()||event.button!==0)return;
  const el=hit(event,'[data-dimension],[data-detail-dimension-index]');
  if(!el)return;
  event.preventDefault();event.stopPropagation();
  open(Number(el.dataset.detailDimensionIndex??el.dataset.dimension));
 },true);
 close.onclick=()=>panel.close();
 panel.addEventListener('keydown',e=>e.stopPropagation());
 panel.addEventListener('close',()=>{token++;});
 dialog.addEventListener('close',()=>panel.close());
 form.onsubmit=async event=>{
  event.preventDefault();if(submit.disabled)return;
  const ticket=++token,current=()=>ticket===token&&panel.open&&dialog.open;
  input.disabled=submit.disabled=true;
  status.textContent='元の工程から再計算しています…';
  try{
   await commit(drive,input.valueAsNumber,current,text=>{if(current())status.textContent=text;});
   if(current())panel.close();
  }catch(error){
   if(current()){status.textContent=error.message;input.disabled=submit.disabled=false;input.focus();}
  }
 };
 return {sync(d){button.hidden=!d;button.disabled=!enabled();},cancel(){if(!panel.open)return false;panel.close();return true;}};
}
