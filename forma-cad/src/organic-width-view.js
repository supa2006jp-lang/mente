import {isBranch,fixed,rounded} from './organic-edit.js';
import {trackStats,widthPlan} from './organic-track.js';

const label=kind=>kind==='points'?'中心線':isBranch(kind)?'枝 '+(1+Number(kind.slice(6))):'';
const input=(k,name,v,min,max,step='any')=>'<label>'+name+'<input type="number" data-opt="'+k+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'"></label>';
const action=(id,n)=>'<button type="button" data-extra="'+id+'">'+n+'</button>';
const row=(...children)=>'<div class="og-row">'+children.join('')+'</div>';
const hint=text=>'<p class="og-tip">'+text+'</p>';
const fit=v=>Number.isFinite(v)?rounded(v):'';
export function widthTools(s,h){
 const tracks=[...(s.points.length||s.equations?['points']:[]),...(s.branches||[]).map((_,i)=>'branch'+i)];
 const k=tracks.includes(h?.kind)?h.kind:tracks[0];
 if(!k&&!s.blobs?.length){
  const message=s.outlines?'「2方向」で幅と奥行きを変更します。':'「表面」で厚みを変えたいところを膨らませたり、へこませたりできます。';
  return '<section><b>この形の太さ</b>'+hint(message+'「線と枝」で枝を追加すると、ここでその太さをまとめて変えられます。')+'</section>';
 }
 if(!k)return '<section><b>楕円体の太さ</b>'+hint('オレンジの輪で大きさを調整できます。中心線や枝を追加すると、その線の太さをここでまとめて変えられます。')+'</section>';
 const menu='<label>調整する線<select data-opt="track">'+tracks.map(v=>'<option value="'+v+'" '+(v===k?'selected':'')+'>'+label(v)+'</option>').join('')+'</select></label>';
 let t;try{t=trackStats(s,k);}catch{return menu+hint('「基本」の座標や数式を確認してください。');}
 const {pts,paired,length}=t,n=pts.length,formula=k==='points'&&s.equations;
 const sample='<section><b>'+(formula?'数式を手で動かす':'点の間隔を整える')+'</b>'+
  row(input('nodes','点の数',formula?16:n,2,32,1),action('space',formula?'制御点に変換':'等間隔に並べる'))+
  hint(formula?'数式を点に置き換えます。変換した直後は ↶ で戻せます。':'両端・固定点・枝が出る点を残して、その間を等分します。曲がり具合は変わることがあります。')+'</section>';
 if(formula)return menu+sample;
 const i=k===h?.kind?h.i:0;
 const end=paired?Math.floor((n-1)/2):n-1;
 const point=pts[i];
 if(!point)return menu;
 const locks=pts.filter((p,j)=>fixed(s,{kind:k,i:j})).length;
 return menu+'<section data-width-panel="'+k+'"><b>太さの変化</b><div class="og-width-chart"></div>'+
  '<div class="og-width-key"><span>現在</span><span>変更案</span><span data-track-length>約 '+fit(length)+' mm</span></div>'+
  row(input('startWidth',paired?'両端の径 mm':'始点の径 mm',fit(pts[0][3]),.2,2000),input('endWidth',paired?'中央の径 mm':'終点の径 mm',fit(pts[end][3]),.2,2000))+
  '<label class="og-slider"><span>途中のふくらみ<output data-out="belly">0%</output></span><input type="range" data-opt="belly" min="-80" max="100" step="5" value="0"></label>'+
  row(action('slim',paired?'両端を細く':'先細り'),action('full','ふっくら'),action('even','均一'))+
  '<p data-width-note></p><button data-extra="widthApply" type="button" class="og-primary">この線に太さを反映</button>'+
  hint((paired?'両側に同じ変化を付けます。':'始点から終点へ太さが変わります。')+(locks?'固定中の '+locks+' 点は残します。':'')+
   (n<(paired?5:3)?'途中に変化を付けるには点を増やしてください。':''))+'</section>'+
   sample;
}

export function updateWidthChart(root,s,sel,preset,edited=false){
 const box=root.querySelector('[data-width-panel]');
 if(!box)return;
 if(preset||edited)box.dataset.dirty='true';
 const kind=box.dataset.widthPanel;
 const find=name=>box.querySelector('[data-opt="'+name+'"]');
 const a=find('startWidth'),b=find('endWidth'),v=find('belly'),chart=box.querySelector('.og-width-chart');
 const note=box.querySelector('[data-width-note]'),apply=box.querySelector('[data-extra="widthApply"]');
 const at=sel?.kind===kind?sel.i:0;
 try{
  const {pts,stations,paired,length}=trackStats(s,kind);
  const diameter=pts[at][3],big=Math.max(...pts.map(p=>p[3]));
  if(preset){
   a.value=fit(preset==='even'?diameter:preset==='slim'&&paired?Math.max(.2,big*.35):big);
   b.value=fit(preset==='even'?diameter:preset==='slim'&&!paired?Math.max(.2,big*.35):big);
   v.value=preset==='full'?40:0;
  }
  box.querySelector('[data-track-length]').textContent='全長 約 '+fit(length)+' mm';
  box.querySelector('[data-out="belly"]').textContent=v.value+'%';
  const next=box.dataset.dirty?widthPlan(s,kind,a.valueAsNumber,b.valueAsNumber,v.valueAsNumber):pts.map(p=>p[3]);
  const scale=38/Math.max(...next,big);
  const px=i=>fit(10+stations[i]*280);
  const line=values=>values.map((d,i)=>px(i)+','+fit(47-scale*d)).concat(values.map((d,i)=>px(i)+','+fit(47+scale*d)).reverse()).join(' ');
  const dots=stations.map((t,i)=>'<circle cx="'+px(i)+'" cy="47" r="'+(i===at?4.6:3)+'" fill="'+(i===at?'#e67c16':fixed(s,{kind,i})?'#6751af':'#155963')+'" stroke="white" stroke-width="1.25"/>').join('');
  chart.innerHTML='<svg viewBox="0 0 300 94" role="img" aria-label="左から始点、右に向かって線の太さの変化">'+
   '<polygon points="'+line(pts.map(p=>p[3]))+'" fill="#d0dfe7" stroke="#738b9c" stroke-dasharray="3 2" stroke-width="1.4"/>'+
   '<polygon points="'+line(next)+'" stroke="#087f77" stroke-width="2" fill="#12afa8" fill-opacity=".18" stroke-linejoin="round"/>'+
   '<path d="M10 47H290" stroke="#1c6268" stroke-opacity=".45"/>'+dots+'</svg>';
  const changes=next.filter((x,i)=>x!==pts[i][3]).length;
  note.textContent=changes?changes+' 点を変更　直径 '+fit(Math.min(...next))+' 〜 '+fit(Math.max(...next))+' mm。立体で見るには下のボタンを押します。':
   box.dataset.dirty?'変更はありません。':'直径か形を選ぶと、変更案を重ねて表示します。';
  note.dataset.error='false';apply.disabled=!changes;
  return {kind,diameters:next,changes};
 }catch(e){
  chart.replaceChildren();note.dataset.error='true';note.textContent=e.message;apply.disabled=true;
 }
}
