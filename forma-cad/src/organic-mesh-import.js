import {trianglePaintColors} from './body-face-paint.js';
import {preferenceControls,changePreference,paletteNote} from './organic-mesh-choices.js';
import {assetUrl} from './asset-url.js';
import {organicView} from './organic-view.js';

export const meshStyle=`
#organic-dialog .og-detail-choice{padding:10px;border-radius:10px;background:#edf6f7;color:#1c4657;margin:10px 0;font-size:13px;line-height:1.5}
#organic-dialog .og-detail-choice label{display:block;font-weight:650;margin:0 0 4px}
#organic-dialog .og-detail-choice label.og-keep-ink{display:flex;align-items:center;gap:7px;margin:7px 0;cursor:pointer}
#organic-dialog .og-detail-choice .og-keep-ink input[type=checkbox]{display:inline-block;flex:none;margin:0;width:16px;height:16px;accent-color:#08786b}
#organic-dialog .og-detail-choice small{display:block;margin:4px 0 8px;font-size:12px;color:#385c69}
#organic-dialog .og-detail-choice select{display:block;width:100%;max-width:100%;padding:6px;margin-top:4px;border:1px solid #8fb8c4;border-radius:7px;background:white;color:#153747}
#organic-dialog .og-swatches{display:flex;gap:5px;flex-wrap:wrap}
#organic-dialog .og-swatches i{display:block;width:20px;height:20px;border-radius:6px;box-shadow:inset 0 0 0 1px #0003}
#organic-dialog .og-file-modal{margin:auto;width:min(500px,95vw);max-height:92dvh;overflow:auto;border:none;border-radius:16px;background:white;box-shadow:0 18px 60px #1737473b;color:#173749;padding:20px}
#organic-dialog .og-file-modal::backdrop{background:#0c273857}
#organic-dialog .og-file-modal h2{font-size:18px;margin:0 0 8px}
#organic-dialog .og-file-modal p{font-size:13px;line-height:1.55;margin:8px 0;color:#456474;overflow-wrap:anywhere}
#organic-dialog .og-file-modal .og-file-view{height:clamp(135px,31dvh,300px);position:relative;border-radius:10px;background:linear-gradient(135deg,#eef5f5,#f7fafb);overflow:hidden;margin:10px 0}
#organic-dialog .og-file-view canvas{display:block;position:absolute;inset:0;width:100%;height:100%}
#organic-dialog .og-file-actions{display:flex;gap:8px;justify-content:end;flex-wrap:wrap;margin-top:15px}
#organic-dialog .og-file-modal button{border-radius:9px;padding:8px 13px}
#organic-dialog .og-file-modal :is(select,input[type=file]){width:100%;max-width:100%;padding:10px;border:1px solid #b8cfd3;border-radius:8px;min-width:0;background:#f8fbfc;color:#173749;font:inherit;font-size:13px}
#organic-dialog .og-file-modal input::file-selector-button{cursor:pointer;background:#e1f2f0;color:#12584e;border:0;border-radius:5px;padding:6px;margin-right:8px}
#organic-dialog .og-file-modal label{display:block;font-size:13px;font-weight:650;margin-top:10px}
#organic-dialog .og-file-modal [data-error=true]{color:#b03023}
#organic-dialog .og-file-modal button[data-mesh-use]:enabled{background:#087669;color:white}
#organic-dialog .og-home-other [data-start=file]{background:#fff;color:#0f6460;font-weight:650}
`;

export function fileImport(dialog,ui){
 const imported=ui.bodies.filter(b=>b.imported);
 const box=document.createElement('dialog');
 box.className='og-file-modal';box.setAttribute('aria-label','STL・3MFを開く');
 box.innerHTML='<h2>STL・3MF を開く</h2>'+
  '<p>加工する部品を1つ選びます。3MFの部品色・面の色を取り込めます。印刷設定は引き継ぎません。元のファイルは変わりません。</p>'+
  '<input type="file" data-mesh-file accept=".stl,.3mf" aria-label="STL・3MFファイル">'+
  (imported.length?'<label>または、デザイン内のメッシュ<select data-mesh-body><option value="">部品を選ぶ</option></select></label>':'')+
  '<label hidden>加工する部品<select data-mesh-parts></select></label>'+
  '<div class="og-file-view" hidden></div><p data-mesh-result role="status"></p><div data-mesh-settings></div>'+
  '<div class="og-file-actions"><button type="button" data-mesh-cancel>キャンセル</button>'+
  '<button type="button" data-mesh-use disabled>この形を使う →</button></div>';
 dialog.append(box);
 const el=q=>box.querySelector(q),input=el('input'),body=el('[data-mesh-body]'),parts=el('[data-mesh-parts]');
 const view=el('.og-file-view'),status=el('[data-mesh-result]'),use=el('[data-mesh-use]');
 for(const b of imported)body.add(new Option(b.name||b.id,b.id));
 let worker,mesh,preview,revision=0,initial,kind,choices;
 const pref=el('[data-mesh-settings]');
 function note(text,error=false){
  status.textContent=text;status.dataset.error=String(error);
 }
 function reset(){
  pref.replaceChildren();revision++;worker?.terminate();worker=null;mesh=null;use.disabled=true;
  preview?.dispose();preview=null;view.hidden=true;
  parts.replaceChildren();parts.parentElement.hidden=true;
 }
 function open(first=false){
  initial=first;
  reset();input.value='';if(body)body.value='';
  note('32 MB・30万面まで。STL は mm として読み込みます。'+(first?'':'採用すると今の形が替わります。「ひとつ戻す」で戻せます。'));
  box.showModal();input.focus();
 }
 function loadPart(){
  use.disabled=true;mesh=null;view.hidden=true;pref.replaceChildren();
  note('面の向き・つながりと交差を調べています…');
  worker.postMessage({index:parts.selectedIndex,kind});
 }
 function loaded(data){
  if(data.index!=null&&data.index!==parts.selectedIndex)return;
  if(data.progress){note(data.progress);return;}
  if(data.error){note(data.error,true);return;}
  if(data.choices){
   choices=data.choices;
   for(const [i,q] of choices.entries()){
    const dims=q.dims.map(n=>+n.toFixed(2)).join(' × ');
    parts.add(new Option((i+1)+'　'+q.name+'　'+dims+' mm',String(i)));
   }
   parts.parentElement.hidden=false;
   loadPart();return;
  }
  mesh=data.mesh;
  pref.innerHTML=preferenceControls({meshSource:mesh});
  try{
   view.hidden=false;preview??=organicView(view,{inspect:true});preview.show([mesh],true);
  }catch{view.hidden=true;}
  note(choices[parts.selectedIndex].dims.map(n=>+n.toFixed(2)).join(' × ')+' mm　'+
   (mesh.simplified?mesh.before+' 面から '+mesh.triangles.length/3+' 面に簡略化。':mesh.triangles.length/3+' 面。')+
   paletteNote(mesh)+(mesh.repaired?' 面の向きやつながりを補正しました。':'')+(view.hidden?'':' ドラッグで回転できます。'));
  use.disabled=false;
 }
 async function inspect(file,id){
  reset();
  const rev=revision;
  note('ファイルから形を読み込んでいます…');
  try{
   let payload,transfer=[];
   if(file){
    if(file.size>32000000||!file.size)throw Error('32 MB 以下で、形が入ったファイルを選んでください。');
    if(!/\.(?:3mf|stl)$/i.test(file.name))throw Error('STL または 3MF を選んでください。');
    kind=/\.3mf$/i.test(file.name)?'3MF':'STL';
    const bytes=await file.arrayBuffer();if(rev!==revision)return;
    if(kind==='STL'){payload={stl:bytes,name:file.name};transfer=[bytes];}
    else{
     const {readOrganic3mf}=await import('./organic-mesh-3mf.js');
     if(rev!==revision)return;
     note('3MF の中から部品を探しています…');
     const items=readOrganic3mf(bytes);
     payload={items};transfer=items.flatMap(p=>[p.vertices.buffer,p.triangles.buffer]);
    }
   }else{
    kind='mesh';
    const item=imported.find(b=>b.id===id),g=item&&ui.geometry(id),a=g?.attributes?.position;
    if(!a)throw Error('デザイン内の部品を選んでください。');
    if(a.count>900000||(g.index?.count??a.count)>900000)throw Error('30万面以下の部品を選んでください。');
    const colors=trianglePaintColors(g,item.materialColor?.color||item.color||'#a3a197');
    payload={items:[{name:item.name,...(colors?{colors}:{}),vertices:a.array,triangles:g.index?.array||Uint32Array.from({length:a.count},(_,i)=>i)}]};
   }
   note('つながっている面ごとに部品を分けています…');
   worker=new Worker(assetUrl('organic-mesh-worker.js'),{type:'module'});
   worker.onerror=()=>{if(rev===revision)note('読み込み処理を開始できません。もう一度開いてください。',true);};
   worker.onmessage=e=>{if(rev===revision)loaded(e.data);};
   worker.postMessage({open:payload},transfer);
  }catch(e){if(rev===revision)note(e.message,true);}
 }
 box.addEventListener('change',e=>{
  e.stopPropagation();
  if(e.target===input&&input.files.length){if(body)body.value='';inspect(input.files[0]);}
  else if(e.target===body){input.value='';inspect(null,body.value);}
  else if(e.target===parts)loadPart();
  else if(mesh&&changePreference(mesh,e.target)){
   pref.innerHTML=preferenceControls({meshSource:mesh});
   preview?.show([{...mesh,colors:mesh.keepColors===false?null:mesh.colors}]);
  }
 });
 for(const key of ['input','click','keydown'])box.addEventListener(key,e=>e.stopPropagation());
 function close(){reset();if(box.open)box.close();}
 box.addEventListener('cancel',e=>{e.preventDefault();e.stopPropagation();close();});
 el('[data-mesh-cancel]').onclick=close;
 use.onclick=()=>{if(mesh){const accepted=mesh;close();ui.accept(accepted,initial);}};
 return {open,dispose:close};
}
