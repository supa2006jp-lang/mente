import {ribBandEditor} from './rib-band-editor.js';
import profiles from './bambu-project-profiles.json' with {type:'json'};
import {firstLayerSize,releaseNeck,releaseLimits} from './reinforcement-rib-settings.js';

const initialHeight=p=>Number(profiles.variants[p.material+'-'+p.nozzleDiameter]?.project.initial_layer_print_height)||p.layerHeight;
export function firstLayerControls(dialog,getProfile,bodyName,onChange){
 const form=dialog.querySelector('form'),panel=document.createElement('fieldset');
 panel.dataset.firstLayer='';
 panel.innerHTML=`<legend>接地の補強</legend>
 <label style="display:flex;align-items:center;gap:7px;justify-content:flex-start"><input style="width:auto" type="checkbox" name="firstLayerLink">第1層から本体とつなぐ</label>
 <small>辺で立つ部品の剝がれを抑えるため、リブの足から底の辺まで薄い帯を付けます。</small>
 <div data-first-layer-options hidden>
  <label>帯の幅（mm）<input type="number" name="firstLayerWidth" min=".2" max="16" step="any"></label>
  <label>第1層の厚さ（mm）<input type="number" name="firstLayerHeight" min=".02" max="2" step="any"></label>
  <label style="display:flex;align-items:center;gap:7px;justify-content:flex-start"><input style="width:auto" type="checkbox" name="mouseEars">接地辺の両端にマウスイヤー</label>
  <label hidden>円の直径（mm）<input type="number" name="earDiameter" min="4" max="24" placeholder="10" step="any"></label>
  <label style="display:flex;align-items:center;gap:7px;justify-content:flex-start"><input style="width:auto" type="checkbox" name="diagonalBraces">帯の上に三角形の斜め補強</label>
  <label style="display:flex;align-items:center;gap:7px;justify-content:flex-start"><input style="width:auto" type="checkbox" name="oppositeFeet">リブの反対側に補助足を付ける</label>
  <label hidden>接地辺からの長さ（mm）<input type="number" name="oppositeFootLength" min="4" max="20" placeholder="10" step="any"></label>
  <label style="display:flex;align-items:center;gap:7px;justify-content:flex-start"><input style="width:auto" type="checkbox" name="releaseNotches">取り外し用の切れ込みを入れる</label>
  <div data-release-options hidden>
   <label>切れ込みの強度<select name="releaseStrength"><option value="easy">外しやすい</option><option value="standard">標準</option><option value="strong">強い</option><option value="custom">カスタム</option></select></label>
   <label hidden>つなぎ幅（mm）<input type="number" name="releaseWidth" step="any" placeholder="1.92"></label>
   <small data-release-report></small>
  </div>
  <small>補助足と円は辺で立つ部品用です。第1層の厚さはスライサーの初層高さに合わせます。</small>
 </div>`;
 form.querySelector('[data-status]').before(panel);
 const view=document.createElement('div');view.dataset.firstLayerView='';view.hidden=true;
 view.innerHTML=`<label>編集する部品<select data-band-part></select></label>
  <small style="display:block;margin-top:5px"><b>接地面（上から）</b>　<span style="color:#ffbd54">■ リブと帯</span>　<span style="color:#52cfe2">■ 本体</span></small>
  <canvas data-bed-plan width="760" height="440" aria-label="帯や補助足をクリックで断面表示、ドラッグで移動" style="display:block;width:100%;height:auto;border-radius:6px;margin:6px 0;touch-action:none;background:#101d28"></canvas>

  <div data-bed-inspector hidden style="padding:8px 0;border-bottom:1px solid #456375">
   <div style="display:flex;gap:6px;align-items:center;margin-bottom:4px">
    <b data-section-title style="flex:1;font-size:13px"></b>
    <button type="button" data-section-zoom>全体</button>
    <button type="button" data-section-close aria-label="断面を閉じる">×</button>
   </div>
   <canvas data-bed-section width="740" height="282" aria-label="本体と補強の中心を通る縦断面" style="display:block;width:100%;border-radius:6px"></canvas>
   <small data-section-measure style="display:block;margin:4px 0"></small>
   <small style="display:block"><span style="color:#fa808e">■ 重なり</span>　<span style="color:#ffc265">■ 選択中</span>　<span style="color:#58bed7">■ 本体</span></small>
   <small data-section-note></small>
   <div data-foot-values hidden>
    <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px">
     <label style="display:block">位置 mm<input data-edit-foot-u type="number" step="any" style="width:100%"></label>
     <label style="display:block">長さ mm<input data-edit-foot-length type="number" min="4" max="20" step="any" style="width:100%"></label>
     <label style="display:block">幅 mm<input data-edit-foot-width type="number" min="2" max="24" step="any" style="width:100%"></label>
    </div>
    <small>位置は接地辺の始点から補助足の中心までの距離です。</small>
    <div style="display:flex;gap:6px;margin-top:4px"><button type="button" data-apply-foot>寸法を適用</button><button type="button" data-delete-foot>この足を削除</button></div>
    <small data-foot-error role="alert" style="color:#ffc0a3"></small>
   </div>
  </div>
  <small data-band-count style="display:block"></small><small data-band-cut hidden></small>
  <div style="display:flex;gap:5px;margin:5px 0;flex-wrap:wrap">
   <button type="button" data-add-foot hidden>＋補助足</button><button type="button" data-reset-feet hidden>足を自動に戻す</button>
   <button type="button" data-band-delete>帯を削除</button><button type="button" data-band-auto>帯を自動に戻す</button>
  </div>
  <small data-band-hint aria-live="polite"></small>
  <div data-bed-advice hidden style="margin-top:8px;border-top:1px solid #456375;padding:7px 0">
   <small data-bed-reason></small><div style="display:flex;gap:6px;align-items:center;justify-content:space-between;margin-top:3px">
    <b style="font-size:12px" data-bed-values></b><button type="button" data-use-advice>提案を適用</button>
   </div>
   <small data-bed-note></small>
  </div>`;
 panel.append(view);
 const preview=ribBandEditor(view,drawContact,bodyName,onChange);
 let firstLayerBands=null,oppositeFootEdits=null;
 const f=form.elements,options=panel.querySelector('[data-first-layer-options]');
 const sync=()=>{options.hidden=!f.firstLayerLink.checked;f.earDiameter.closest('label').hidden=!f.mouseEars.checked;f.oppositeFootLength.closest('label').hidden=!f.oppositeFeet.checked;
  panel.querySelector('[data-release-options]').hidden=!f.releaseNotches.checked;
  f.releaseWidth.closest('label').hidden=f.releaseStrength.value!=='custom';
 };
 // A partial decimal such as "1." may be below the printable minimum.
 // Don't roll back the preview while the user is still entering it.
 const partial=()=>!f.releaseWidth.value||!f.releaseWidth.validity.valid;
 f.releaseWidth.addEventListener('input',e=>{if(e.isTrusted&&partial())e.stopPropagation();});
 f.releaseWidth.addEventListener('change',()=>{if(partial())f.releaseWidth.dispatchEvent(new Event('input',{bubbles:true}));});
 f.releaseNotches.addEventListener('input',sync);
 f.releaseStrength.addEventListener('input',sync);
 f.oppositeFeet.addEventListener('input',sync);
 f.mouseEars.addEventListener('input',sync);
 f.firstLayerLink.addEventListener('input',sync);
 const keys=['firstLayerWidth','firstLayerHeight','earDiameter','oppositeFootLength','releaseWidth'];
 function read(){
  const firstLayerLink=f.firstLayerLink.checked;
  const values=Object.fromEntries(keys.map(k=>[k,f[k].value===''?null:f[k].valueAsNumber]));
  if(firstLayerLink)values.firstLayerHeight??=initialHeight(getProfile());
  if(firstLayerLink&&f.releaseNotches.checked&&f.releaseStrength.value==='custom'&&values.releaseWidth==null){
   const {nozzleDiameter}=getProfile(),lineWidth=Number((nozzleDiameter*1.1).toFixed(3));
   values.releaseWidth=releaseNeck({lineWidth},values.firstLayerWidth??Math.max(4,3*lineWidth));
  }
  return {firstLayerLink,...values,firstLayerBands,oppositeFootEdits,releaseStrength:f.releaseStrength.value,mouseEars:f.mouseEars.checked,diagonalBraces:f.diagonalBraces.checked,oppositeFeet:f.oppositeFeet.checked,releaseNotches:f.releaseNotches.checked};
 }
 function write(p){
  f.firstLayerLink.checked=p.firstLayerLink===true;
  f.mouseEars.checked=p.mouseEars===true;f.diagonalBraces.checked=p.diagonalBraces===true;
  f.oppositeFeet.checked=p.oppositeFeet===true;f.releaseNotches.checked=p.releaseNotches===true;
  f.releaseStrength.value=p.releaseStrength??'standard';
  firstLayerBands=p.firstLayerBands??null;oppositeFootEdits=p.oppositeFootEdits??null;
  for(const key of keys)f[key].value=p[key]??'';
  sync();
 }
 function report(p){
  const {width}=firstLayerSize({lineWidth:p.lineWidth,layerHeight:p.layerHeight,nozzleDiameter:p.nozzleDiameter});
  const neck=releaseNeck(p,p.firstLayerWidth??width)??releaseNeck({lineWidth:p.lineWidth},p.firstLayerWidth??width);
  const {min,max}=releaseLimits(p.lineWidth,p.firstLayerWidth??width);
  f.releaseWidth.min=String(min);f.releaseWidth.max=String(max);
  f.releaseWidth.placeholder=String(releaseNeck({lineWidth:p.lineWidth},p.firstLayerWidth??width));
  panel.querySelector('[data-release-report]').textContent='帯のつなぎ幅 '+neck+' mm'+(p.releaseStrength==='custom'?'（'+min+' ～ '+max+' mm）':'')+'。円は底の帯幅を下限とし、余裕のない部分は切り欠きません。';
  f.firstLayerWidth.placeholder=Number(width.toFixed(3))+'（自動）';
  f.firstLayerHeight.placeholder=initialHeight(p)+'（自動）';
 }
 return {read,write,report,preview};
}


// Project the bottom triangles of the actual preview. A narrow strip
// behind an opaque part is otherwise almost invisible from above.
function drawContact(canvas,outputs,aids,bounds){
 const ctx=canvas.getContext('2d');
 let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
 for(const {vertices:v} of outputs){
  for(let k=0;k<v.length;k+=3){
   x0=Math.min(x0,v[k]);y0=Math.min(y0,v[k+1]);x1=Math.max(x1,v[k]);y1=Math.max(y1,v[k+1]);
  }
 }
 if(bounds)[[x0,y0],[x1,y1]]=bounds;
 const w=canvas.width,h=canvas.height,scale=Math.min((w-30)/(x1-x0),(h-30)/(y1-y0));
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);
 if(!Number.isFinite(scale)||scale<=0)return;
 ctx.setTransform(scale,0,0,-scale,(w-scale*(x0+x1))/2,(h+scale*(y0+y1))/2);
 function draw(meshes,color,foot){
  ctx.fillStyle=color;
  for(const {vertices:v,triangles:t} of meshes){
   ctx.beginPath();
   for(let i=0;i<t.length;i+=3){
    const a=3*t[i],b=3*t[i+1],c=3*t[i+2];
    if(foot){
     if(Math.max(Math.abs(v[a+2]),Math.abs(v[b+2]),Math.abs(v[c+2]))>1e-4)continue;
    }else if((v[b]-v[a])*(v[c+1]-v[a+1])<=(v[c]-v[a])*(v[b+1]-v[a+1]))continue;
    ctx.moveTo(v[a],v[a+1]);ctx.lineTo(v[b],v[b+1]);ctx.lineTo(v[c],v[c+1]);ctx.closePath();
   }
   ctx.fill();
  }
 }
 draw(outputs,'#374d5b',false);draw(outputs,'#52cfe2',true);draw(aids,'#ffbd54',true);
}
export function firstLayerSummary(analysis){
 const parts=analysis.parts?.map(row=>row.analysis)??[analysis];
 const linked=parts.filter(a=>a.firstLayer);
 if(!linked.length)return '';
 const count=linked.reduce((n,a)=>n+a.firstLayer.count,0);
 const area=parts.length===1?' ／ 本体の接地 '+analysis.footprint.source.area.toFixed(1)+' → リブ込み '+analysis.firstLayer.bedArea.toFixed(1)+' mm²':'';
 const edge=linked.some(a=>a.firstLayer.edges?.length)?' ＋ 底の辺の補強':'';
 const ears=linked.reduce((n,a)=>n+(a.firstLayer.ears?.length||0),0),braces=linked.reduce((n,a)=>n+(a.firstLayer.braces?.length||0),0);
 const feet=linked.reduce((n,a)=>n+(a.firstLayer.feet?.length||0),0),notches=linked.reduce((n,a)=>n+(a.firstLayer.notches?.length||0),0);
 return '第1層の帯 '+count+'本'+edge+(ears?' ／ マウスイヤー '+ears+'枚':'')+(braces?' ／ 斜め補強 '+braces+'本':'')+(feet?' ／ 補助足 '+feet+'本':'')+(notches?' ／ 切れ込み '+notches+'か所':'')+area+'。';
}
