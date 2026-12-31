import {originalAvailable,validInk} from './organic-original.js';

export const paletteNote=m=>m.palette?.length?' ・ '+m.palette.length+'色'+(m.approx?'（一部は近似色）':''):'';
export function preferenceControls(s){
 const m=s.meshSource;
 if(!m?.master&&!m?.colors)return '';
 const ready=originalAvailable(s);
 return '<div class="og-detail-choice">'+
  (m.master?'<label>確定する形<select data-detail-mode '+(ready?'':'disabled')+'>'+
   '<option value="dense" '+(ready&&m.fidelity!==false?'selected':'')+'>精細な印刷用メッシュ</option>'+
   '<option value="cad" '+(!ready||m.fidelity===false?'selected':'')+'>軽量なCADソリッド</option></select></label>'+
   '<small>'+(!ready?'ほかの立体と組み合わせた場合などは軽量版で作成します。':m.fidelity===false?'穴あけなどのCAD加工を続けられます。細部は簡略化されます。':'編集は '+(m.triangles.length/3).toLocaleString('ja-JP')+' 面。確定時に元の '+(m.master.t/3).toLocaleString('ja-JP')+' 面に加工を反映します。再編集は有機造形から行います。')+'</small>':'')+
  (m.colors?'<label class="og-keep-ink"><input data-keep-ink type="checkbox" '+(m.keepColors===false?'':'checked')+'> 元の色を使う　'+m.palette?.length+'色</label>'+
   '<div class="og-swatches">'+(m.palette||[]).filter(validInk).slice(0,12).map(c=>'<i style="background:'+c+'" title="'+c+'"></i>').join('')+'</div>'+
   (m.approx?'<small>1つの面の中で色が分かれる部分は近い色を使います。</small>':''):'')+'</div>';
}
export function changePreference(m,el){
 if(el.hasAttribute('data-keep-ink'))m.keepColors=el.checked;
 else if(el.hasAttribute('data-detail-mode'))m.fidelity=el.value==='dense';
 else return false;
 return true;
}
