import {BufferGeometry,Float32BufferAttribute,LineBasicMaterial,LineSegments,WireframeGeometry} from 'three';
import {sectionHead} from './organic-position-panel.js';
import {wallAt} from './organic-reinforce.js';

const mm=v=>Number.isFinite(v)?(+v.toFixed(2))+' mm':'未判定';
const numeric=(k,label,v,min,max)=>'<label>'+label+'<input data-arr="'+k+'" type="number" min="'+min+'" max="'+max+'" value="'+v+'" step="any"></label>';
const toggle=(k,label,on)=>'<label class="og-abool"><input type="checkbox" data-arr="'+k+'" '+(on?'checked':'')+'>'+label+'</label>';
const mmPath=hit=>[...hit.point,...hit.normal];

export function localSculpt(view,api,box,svg,space,t){
 const {canvas,controls}=view;
 let drag,active='',lastMesh,wire;
 const ctrl=new AbortController();
 const on=(k,fn)=>canvas.parentElement.addEventListener(k,fn,{capture:true,passive:false,signal:ctrl.signal});
 function panel(mode){
  const fine=mode==='precision';
  return sectionHead(fine?'細かくする':'薄い所を補強')+
   (fine?'<p>目や指など、次に細かく彫りたい場所をなぞります。線が細かく分かれたら、下の「盛る」「くぼめる」で形を整えます。</p>':
    '<p>補強したい厚みを入力し、赤い面をクリックします。押した側の面を外へ動かし、周囲となめらかにつなぎます。</p>')+
   '<div class="og-ahelp"><label>半径　<output>'+mm(t.fineRadius)+'</output><input type="range" data-arr="fineRadius" min="0.5" max="40" step=".5" value="'+t.fineRadius+'"></label>'+
   (fine?numeric('fineEdge','目標の辺の長さ mm',t.fineEdge,.08,50):numeric('warnMm','補強する厚み mm',t.warnMm,.1,30))+
   (fine?toggle('showLocalMesh','面の細かさを線で表示',t.showLocalMesh):'')+
   toggle('brushMirror','左右同時に加工する',t.brushMirror)+'</div>'+
   '<p data-refined role="status"></p><p class="og-atip">'+(fine?'辺の長さを小さくすると面が増えます。計算上限に達したら半径を小さくして試してください。':
   '厚みは面の内側に向かって測った推定値です。保護した所や折れそうな所は補強を控えます。赤い部分が残ったら範囲を広げてください。')+'</p>';
 }
 function clearWire(){
  if(!wire)return;
  wire.geometry.dispose();wire.material.dispose();wire.removeFromParent();wire=null;lastMesh=null;view.draw();
 }
 function sync(mode){
  active=mode;
  const {base,ready}=api.state();
  if(!base||!ready)return;
  const out=box.querySelector('[data-refined]'),stats=base.finish;
  if(out){
   const w=stats?.wall;
   out.textContent=mode==='precision'?'現在 '+(base.triangles.length/3).toLocaleString('ja-JP')+' 面'+
    (stats?.refined?' ・ 細分化で ＋'+stats.refined.toLocaleString('ja-JP')+' 面':'')+
    (stats?.limited?'（面数の上限に達しました）':''):w?'補強した場所　'+mm(w.before)+' → '+mm(w.after)+'（目標 '+mm(w.target)+'）'+
    (!(w.after>=w.target-.01)?'　目標未満または未判定です。赤い面を確認してください。':''):'赤く表示した場所が指定より薄い所です。';
  }
  if(mode==='precision'&&t.showLocalMesh){
   if(lastMesh!==base){
    clearWire();lastMesh=base;
    const g=new BufferGeometry().setAttribute('position',new Float32BufferAttribute(base.vertices,3)).setIndex(Array.from(base.triangles));
    wire=new LineSegments(new WireframeGeometry(g),new LineBasicMaterial({color:0x063f50,opacity:.46,transparent:true,depthWrite:false}));
    g.dispose();view.attachGuide(wire);view.draw();
   }
  }else clearWire();
 }
 function output(input){input.closest('label').querySelector('output').textContent=mm(+input.value);}
 function change(k,el,mode){
  if(!['fineEdge','warnMm','fineRadius','brushMirror','showLocalMesh'].includes(k))return;
  t[k]=el.type==='checkbox'?el.checked:+el.value;
  if(k==='warnMm')api.checkWall();
  sync(mode);
 }
 function update(p,hit){
  if(!active||drag&&drag.mode!==active)return;
  if(!hit){svg.replaceChildren();return;}
  const r=Math.max(4,t.fineRadius*space.scale()),color=active==='precision'?'#076a65':'#bd3d26';
  svg.innerHTML='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+r+'" stroke="white" stroke-width="4" fill="none"/>'+
   '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+r+'" stroke="'+color+'" stroke-width="2" fill="'+color+'" fill-opacity=".12"/>';
  if(drag&&active==='precision'){
   const current=mmPath(hit),last=drag.path.at(-1);
   if(Math.hypot(...current.slice(0,3).map((x,i)=>x-last[i]))>=t.fineRadius*.21&&drag.path.length<192)drag.path.push(current);
  }
 }
 function begin(e,mode,p,hit){
  if(mode==='thicken'){
   const thickness=wallAt(api.state().base,hit.point,hit.normal);
   if(!api.thin(hit.faceIndex)||!thickness||thickness>=t.warnMm){
    api.note('ここは '+mm(thickness)+' です。指定の厚みより薄い赤い面を選んでください。');return;
   }
   svg.replaceChildren();
   return api.commit({brush:'reinforce',path:[mmPath(hit)],radius:t.fineRadius,strength:1,wallTarget:t.warnMm,follow:false,mirror:t.brushMirror});
  }
  drag={mode,id:e.pointerId,path:[mmPath(hit)]};controls.enabled=false;canvas.setPointerCapture(e.pointerId);
  update(p,hit);
 }
 function cancel(){
  const prior=drag;drag=null;
  if(prior){controls.enabled=true;if(canvas.hasPointerCapture(prior.id))canvas.releasePointerCapture(prior.id);}
  if(active)svg.replaceChildren();
  return prior;
 }
 on('pointermove',e=>{
  if(!active||e.target!==canvas||!api.state().ready)return;
  if(!drag&&e.buttons){svg.replaceChildren();return;}
  if(drag&&drag.id!==e.pointerId)return;
  if(drag)e.stopImmediatePropagation();
  const p=space.event(e);
  update(p,view.hit(p));
 });
 on('pointerup',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  e.stopImmediatePropagation();e.preventDefault();
  const {path}=cancel();
  api.commit({brush:'refine',path,radius:t.fineRadius,edge:t.fineEdge,strength:1,follow:false,mirror:t.brushMirror});
 });
 on('pointerleave',()=>{if(active&&!drag)svg.replaceChildren();});
 for(const k of ['pointercancel','lostpointercapture'])on(k,e=>{if(drag?.id===e.pointerId)cancel();});
 function off(){cancel();active='';clearWire();}
 return {sync,change,output,panel,begin,cancel,dragging:()=>!!drag,off,dispose(){off();ctrl.abort();}};
}
