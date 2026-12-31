import {formLabel,lineWidths,formDepth} from './organic-clay-forms.js';
import {centerOf} from './organic-clay-adjust.js';

export const preciseTools='<div class="og-detail-tools" hidden role="group" aria-label="粘土の調整">'+
 '<button type="button" data-detail-tool="position" aria-pressed="false" title="付けた粘土の移動・回転・拡大縮小、手足の曲がりと太さ"><span aria-hidden="true">✥</span> 配置を直す</button>'+
 '<button type="button" data-detail-tool="precision" aria-pressed="false" title="なぞった所だけ面の密度を上げます"><span aria-hidden="true">▦</span> 細かくする</button>'+
 '<button type="button" data-detail-tool="thicken" aria-pressed="false" title="赤く表示した薄い所を選んで補強します"><span aria-hidden="true">⊕</span> 薄い所を補強</button></div>';
export const adjustStyle=`
#organic-dialog .og-stage{grid-template-rows:minmax(0,1fr) auto auto}
#organic-dialog .og-detail-tools{display:flex;gap:5px;align-items:stretch;justify-content:center;flex-wrap:wrap;background:#f8fbfc;border-top:1px solid #d9e6ea;padding:6px 5px 2px}
#organic-dialog .og-detail-tools button{min-width:0;font-size:12px;color:#1d5463;font-weight:650;padding:5px 12px;border:1px solid #c4dade;border-radius:16px;background:white;line-height:1.35}
#organic-dialog .og-detail-tools button span{font-weight:700;color:#08766d}
#organic-dialog .og-detail-tools button[aria-pressed=true]{background:#175d68;color:white;border-color:#175d68}
#organic-dialog .og-detail-tools button[aria-pressed=true] span{color:white}
#organic-dialog .og-detail-tools button:disabled{opacity:.5}
#organic-dialog .og-detail-tools button:enabled:hover{box-shadow:0 0 0 1px #117968}
#organic-dialog.og-easy:not([data-step="2"]) .og-detail-tools,#organic-dialog .og-stage:has(.od-inspect) .og-detail-tools,
#organic-dialog .og-detail-tools[hidden],#organic-dialog .og-adjust[hidden],#organic-dialog .og-adjust-svg[hidden]{display:none}
#organic-dialog[data-adjust] .og-edit>:not(.og-adjust){display:none!important}
#organic-dialog .og-adjust{padding:14px;min-height:0;min-width:0;color:#194357;line-height:1.5;font-size:13px}
#organic-dialog .og-adjust h2{margin:0;font-size:17px;font-weight:720}
#organic-dialog .og-adjust .og-atop{display:flex;align-items:center;justify-content:space-between;gap:9px}
#organic-dialog .og-adjust [data-place=done]{background:#086b62;color:white;border-radius:7px;padding:7px 13px;font-weight:650}
#organic-dialog .og-adjust p{font-size:13px;line-height:1.6;margin:8px 0 12px;color:#416376}
#organic-dialog .og-adjust :is(input[type=number],select){display:block;min-width:0;width:100%;font:inherit;font-weight:500;color:#143a51;padding:7px;border-radius:7px;border:1px solid #aec8d2;background:white;margin:3px 0}
#organic-dialog .og-adjust label{font-weight:640;min-width:0;font-size:12.5px}
#organic-dialog .og-adjust .og-agrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0}
#organic-dialog .og-adjust .og-axyz{grid-template-columns:repeat(3,minmax(0,1fr))}
#organic-dialog .og-adjust .og-acolor{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:space-between;padding-bottom:7px}
#organic-dialog .og-adjust input[type=color]{width:50px;height:31px;cursor:pointer;border:1px solid #b3cbd4;border-radius:6px;padding:2px;background:#fff}
#organic-dialog .og-adjust .og-ahelp{border:1px solid #bcdfda;background:#eef9f6;border-radius:10px;padding:11px;margin:10px 0}
#organic-dialog .og-adjust .og-ahelp p{margin:5px 0}
#organic-dialog .og-adjust .og-ahelp button{width:100%;padding:6px 9px;font-size:12px}
#organic-dialog .og-adjust .og-ahelp input[type=range]{width:100%;accent-color:#097e73}
#organic-dialog .og-adjust label.og-abool{display:flex;flex-direction:row;align-items:center;gap:5px;padding:5px 0}
#organic-dialog .og-adjust input[type=checkbox],#organic-dialog .og-detail-choice input[type=checkbox]{accent-color:#08786b;width:16px;height:16px;flex:none}
#organic-dialog .og-adjust .og-atip{font-size:12px;color:#4b6c76}
#organic-dialog .og-adjust-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3;overflow:hidden;touch-action:none;user-select:none}
#organic-dialog .og-adjust-svg [data-grab]{pointer-events:visiblePainted;cursor:grab;touch-action:none}
#organic-dialog .og-adjust-svg [data-grab]:hover{filter:brightness(1.18)}
#organic-dialog .og-adjust-svg [data-grab]:active{cursor:grabbing}
#organic-dialog .og-adjust-svg text{font:700 12px system-ui;paint-order:stroke;stroke:#fff;stroke-width:3px;stroke-linejoin:round;pointer-events:none}
@media(max-width:755px) and (min-height:551px){
 #organic-dialog[data-adjust] .og-body{grid-template-rows:53% minmax(0,1fr)}
 #organic-dialog[data-adjust=position] .og-body{grid-template-rows:56% minmax(0,1fr)}
 #organic-dialog[data-adjust] .og-adjust{padding:3px 5px}
 #organic-dialog[data-adjust] .og-adjust .og-atop{background:white;position:sticky;top:-12px;padding:8px 0;z-index:1}
 #organic-dialog[data-adjust] .og-direct{top:5px;bottom:auto;right:6px;left:auto;transform:none}
 #organic-dialog[data-adjust] .og-views{left:6px;transform:none}
}
@media(pointer:coarse),(max-width:755px){
 #organic-dialog .og-adjust-svg [data-grab]{pointer-events:bounding-box}
 #organic-dialog .og-adjust-svg [data-grab=rotate]{pointer-events:visiblePainted}
 #organic-dialog .og-adjust-svg :is([data-grab^=point],[data-grab=width],[data-grab^=insert]){r:9px}
 #organic-dialog .og-adjust-svg rect[data-grab=scale]{stroke-width:4}
 #organic-dialog .og-detail-tools button{min-height:32px}
}
@container(max-width:485px){
 #organic-dialog .og-detail-tools{gap:3px}
 #organic-dialog .og-detail-tools button{font-size:11px;flex:1 1 auto;padding:5px 2px}
 #organic-dialog .og-detail-tools button span{display:none}
}
`;
const num=(k,label,v,min,max,step='any')=>'<label>'+label+'<input aria-label="'+label+'" data-arr="'+k+'" type="number" step="'+step+'" min="'+min+'" max="'+max+'" value="'+(+v.toFixed(3))+'"></label>';
const toggle=(k,label,on)=>'<label class="og-abool"><input data-arr="'+k+'" type="checkbox" '+(on?'checked':'')+'>'+label+'</label>';
const block=(a,more='')=>'<div class="og-agrid '+more+'">'+a+'</div>';
export const availableForms=s=>(s?.surface||[]).map((f,i)=>({f,i})).filter(({f})=>f.brush==='form'&&!f.hidden);
export const sectionHead=title=>'<div class="og-atop"><h2>'+title+'</h2><button type="button" data-place="done">完了</button></div>';
export function positionPanel(s,t,index,point){
 const list=availableForms(s),f=s.surface[index],line=f.form==='line',p=point>=0?f.path[point]:centerOf(f);
 const options=list.map(({f,i})=>'<option value="'+i+'" '+(i===index?'selected':'')+'>'+(i+1)+'　'+formLabel(f)+(f.mirror?' ・ 左右':'')+'</option>').join('');
 return sectionHead('配置を直す')+'<p>直したい粘土を立体か一覧で選びます。'+(f.mirror?'左右は一緒に動きます。':'')+'</p>'+
 '<label>選んだ粘土<select data-arr="index">'+options+'</select></label>'+
 (line?'<div class="og-ahelp"><b>線の曲がり・太さ</b><p>緑の点を動かして曲げ、横のオレンジの点を引いて太さを変えます。＋ で点を追加できます。</p>'+
 block('<label>編集する場所<select data-arr="point"><option value="-1">線全体</option>'+f.path.map((_,i)=>'<option value="'+i+'" '+(i===point?'selected':'')+'>'+(i===0?'根元':i===f.path.length-1?'先端':'点 '+(i+1))+'</option>').join('')+'</select></label>'+
 (point>=0?num('width','太さ mm',lineWidths(f)[point],.2,2000):''))+
 '<button type="button" data-place="insert" '+(f.path.length>=48?'disabled':'')+'>＋ 途中に点を追加</button></div>':'')+
 '<p class="og-atip">十字で移動、紫の輪で回転、四隅で拡大縮小。'+(f.through?'':'オレンジの矢印で食い込みを調整します。')+'</p>'+
 block(['X','Y','Z'].map((k,i)=>num('xyz'+i,k+' mm',p[i],-50000,50000)).join(''),'og-axyz')+
 block(num('size','全体の倍率 %',100,1,1000)+(f.through?'':num('sink','食い込み量 ＋mm',0,-2000,2000)))+
 block('<label>回転軸<select data-arr="axis">'+['画面に対して','X','Y','Z','粘土の軸'].map((a,i)=>'<option value="'+i+'" '+(t.editAxis===i?'selected':'')+'>'+a+'</option>').join('')+'</select></label>'+num('turn','回転角度 °',0,-360,360))+
 (line||f.form==='pillow'?'':block(num('diameter',['box','roundBox'].includes(f.form)?'一辺 mm':f.form==='ellipsoid'?'横幅 mm':'直径 mm',2*f.radius,.2,2000)+
 (f.radiusY?num('span','縦幅 mm',f.radiusY*2,.2,2000):'')+
 (['capsule','cone','cylinder','ellipsoid'].includes(f.form)&&!f.through?num('depth','奥行き mm',formDepth(f),.2,2000):'')+(f.corner!=null?num('corner','角の半径 mm',f.corner,0,f.radius):'')))+
 (f.subtract?'':'<div class="og-acolor">'+toggle('useInk','粘土の色を指定',!!f.ink)+'<input type="color" data-arr="ink" aria-label="選んだ粘土の色" value="'+(f.ink||t.formInk)+'"></div>')+
 toggle('snap','中心線・同じ高さ・部位の中心に吸着',t.alignClay)+toggle('mirror','左右を連動する',f.mirror)+
 '<p class="og-atip">Alt で吸着を一時解除。倍率・角度・食い込みは今の形からの変化量です。正の食い込みで内側へ動きます。操作ごとに元に戻せます。</p>';
}
