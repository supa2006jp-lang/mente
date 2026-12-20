export function surfaceReliefDialog({initial,bodies,editing,compute,preview,clear,apply,onCancel,formatError}){
 const dialog=document.createElement('dialog');
 dialog.id='surface-relief-dialog';
 dialog.style.cssText='position:fixed;inset:auto 16px 66px auto;margin:0;width:min(316px,92vw);max-height:82vh;overflow:auto;box-sizing:border-box;background:#172635;color:#edf6ff;padding:17px;border:1px solid #486078;border-radius:12px;font:14px/1.55 system-ui';
 dialog.innerHTML=`<style>
 #surface-relief-dialog::backdrop{background:transparent}
 #surface-relief-dialog h2{margin:0;font-size:17px}
 #surface-relief-dialog label{display:block;color:#bdd3e4;margin:10px 0 3px}
 #surface-relief-dialog :is(input,button,select){background:#263c51;border:1px solid #557693;color:inherit;border-radius:6px;padding:8px;font:inherit}
 #surface-relief-dialog :is(select,input){width:100%;box-sizing:border-box}
 #surface-relief-dialog button:disabled{opacity:.5}
 #surface-relief-dialog [type=submit]{background:#49cfe2;color:#0f2535;font-weight:700}
 #surface-relief-dialog [role=status]{margin:10px 0;color:#a8ebfc;font-size:13px}
 #surface-relief-dialog [role=status][data-error]{color:#ffbc96}
 </style>
 <form>
 <h2>曲面投影を加工</h2>
 <label for="relief-operation">操作</label>
 <select id="relief-operation"><option value="join">押し出し（結合）</option><option value="cut">切り取り</option><option value="new">押し出し（新規ボディ）</option></select>
 <label for="relief-target">対象ボディ</label><select id="relief-target" required></select>
 <label for="relief-distance">距離 mm</label>
 <input id="relief-distance" type="number" required step="any" min="0.001" max="1000">
 <p style="color:#bdd3e4;font-size:12px;margin:8px 0">曲面に沿って一定の厚みで加工します。側面は投影方向に平行です。</p>
 <div role="status"></div>
 <div style="display:flex;gap:6px;flex-wrap:wrap">
 <button type="button" id="relief-preview">プレビュー</button>
 <button type="button" id="relief-cancel">キャンセル</button>
 <button type="submit" id="relief-apply">確定</button></div>
 </form>`;
 const get=id=>dialog.querySelector('#relief-'+id);
 const form=dialog.querySelector('form'),status=dialog.querySelector('[role=status]');
 const op=get('operation'),target=get('target'),distance=get('distance');
 for(const item of bodies)target.add(new Option(item.name,item.id));
 if(!bodies.some(b=>b.id===initial.target)&&bodies.length>1)target.add(new Option('対象を選択してください',''),0);
 target.value=bodies.some(b=>b.id===initial.target)?initial.target:bodies.length===1?bodies[0].id:'';
 op.value=initial.operation;distance.value=String(initial.distance);
 let cache=null,busy=false,closed=false;
 const message=(text,error=false)=>{status.textContent=text;status.toggleAttribute('data-error',error);};
 function update(){
  if(cache){cache=null;clear();}
  const holes=initial.contour.holes.length;
  message((op.value==='cut'?'曲面の内側へ削ります。':'曲面の外側に盛り上げます。')+(holes?'内側の輪郭 '+holes+' 件を穴として残します。':''));
 }
 function setBusy(value){
  busy=value;
  for(const el of [distance,op,target,get('preview'),get('apply')])el.disabled=value;
  if(editing){
   target.disabled=true;
   if(initial.operation==='new')op.disabled=true;
   else op.querySelector('[value=new]').disabled=true;
  }
 }
 function close(cancel=true){
  if(closed)return;
  closed=true;dialog.close();dialog.remove();clear();
  if(cancel&&busy)onCancel();
 }
 async function run(commit){
  if(busy||closed||!form.reportValidity())return;
  const spec={...initial,target:target.value,operation:op.value,distance:distance.valueAsNumber};
  setBusy(true);message('曲面を計算しています…');
  try{
   const result=cache||await compute(spec);
   if(closed)return;
   if(!commit){
    clear();cache=result;preview(result,spec);message('加工後の形状を表示しています。「確定」で適用します。');
    return;
   }
   clear();cache=null;await apply(result,spec,()=>!closed);
   if(!closed)close(false);
  }catch(error){if(!closed){cache=null;clear();message(formatError(error),true);}}
  finally{if(!closed)setBusy(false);}
 }
 form.oninput=update;form.onchange=update;
 form.onsubmit=e=>{e.preventDefault();run(true);};
 get('preview').onclick=()=>run(false);
 get('cancel').onclick=()=>close();
 dialog.oncancel=e=>{e.preventDefault();close();};
 dialog.onclose=()=>close();
 document.body.append(dialog);update();setBusy(false);dialog.showModal();distance.focus();distance.select();
}
