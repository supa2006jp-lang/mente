import * as T from 'three';
import {reachTargets} from './organic-kit-reach.js';
import {planeGap,snapLimb} from './organic-pose-snap.js';
import {pickedPlane} from './organic-pose-face.js';
import {pinChain} from './organic-pose-pins.js';

const number=v=>Number(v.toFixed(3));
export function snapPanel(node,parts,viewer,{references,read,request,restore,pin,busy}){
 const targets=reachTargets(parts),host=viewer.canvas.parentElement;
 node.innerHTML='<strong>手足を面に合わせる</strong>'+
  '<label>手足<select data-snap-limb></select></label><label>合わせる面<select data-snap-source><option value="">水平面を作る</option></select></label>'+
  '<label data-snap-height>高さ Z（mm）<input type="number" min="-100000" max="100000" step="any" data-snap-z></label>'+
  '<div data-snap-pick hidden><button type="button" data-pick-plane>面を選び直す</button>'+
  '<label class="om-option"><input type="checkbox" data-exact-plane>クリックした点に合わせる</label>'+
  '<label class="om-option"><input type="checkbox" data-flip-plane>面の向きを反転</label></div>'+
  '<p data-snap-prompt></p><div class="om-options"><button type="button" data-place-limb>この面に吸着</button>'+
  '<button type="button" data-revert-limb disabled>吸着を戻す</button></div>'+
  '<small data-plane-gap></small><p role="status" data-plane-status></p>'+
  '<button type="button" data-pin-limb disabled>この位置に固定</button>'+
  '<small>机や段差の高さを指定できます。別のソリッドがある場合は、その面も選べます。ポーズ保存で姿勢を残せます。基準面とソリッドは位置合わせ用です。外部からの支えや周囲との衝突は計算に含みません。</small>';
 const q=s=>node.querySelector(s),limb=q('[data-snap-limb]'),source=q('[data-snap-source]'),z=q('[data-snap-z]');
 const flip=q('[data-flip-plane]'),exact=q('[data-exact-plane]'),prompt=q('[data-snap-prompt]'),note=q('[data-plane-status]');
 const place=q('[data-place-limb]'),hold=q('[data-pin-limb]'),undo=q('[data-revert-limb]');
 const layer=new T.Group(),ref=new T.Group(),overlay=new T.Group();layer.add(ref,overlay);
 const size=parts.reduce((max,p)=>Math.max(max,p.box.getSize(new T.Vector3()).length()),1);
 const clear=g=>{for(const c of g.children){c.geometry.dispose();c.material.dispose();}g.clear();};
 let active=false,choosing=false,fixedNote=false,body,plane,matrices,previous,handle,pressed,marker;
 const target=()=>targets.find(t=>t.part.key===limb.value);
 const floor={normal:[0,0,1],point:[0,0,0]};
 const current=()=>{
  if(!plane)return;
  const invert=body&&flip.checked;
  return {...plane,exact:!!(body&&exact.checked),normal:invert?plane.normal.map(x=>-x):plane.normal};
 };
 function update(m){
  matrices=m;
  if(!active||!target())return;
  const p=current(),t=target();
  const pose=read(),pinned=pose.pinned.includes(t.part.key);
  const fixed=pose.lock&&t.part.joint.spec.kind==='ankle'||pose.pinned.some(k=>pinChain(parts,k).some(p=>t.chain.includes(p)));
  place.disabled=!p||fixed;hold.disabled=true;
  if(fixedNote&&!fixed)note.textContent='';
  fixedNote=fixed;
  q('[data-plane-gap]').textContent='';
  if(p){
   const {gap,point}=planeGap(parts,t,m,p);
   const inside=!p.contains||p.contains(point);
   const delta=p.exact?point.distanceTo(new T.Vector3(...p.point)):Math.abs(gap);
   const ok=inside&&delta<.02;
   q('[data-plane-gap]').textContent=(pinned?'固定中 ・ ':'')+(ok?'接触位置を確認　':!inside?'面の範囲外　':'')+
    '面まで '+number(gap)+' mm'+(p.exact?' ・ 指定点まで '+number(delta)+' mm':'');
   hold.disabled=!ok||fixed;
   if(marker)marker.position.copy(p.exact?new T.Vector3(...p.point):point.addScaledVector(new T.Vector3(...p.normal),-gap));
  }
  if(fixed)note.textContent=pinned?'この位置で固定しています。':'「足裏固定」または「部位を固定」を解除してから合わせてください。';
  viewer.draw();
 }
 function showPlane(){
  clear(overlay);marker=null;
  let geo;
  const t=target();
  if(!body){
   if(!z.value||!z.validity.valid){plane=null;prompt.textContent='高さを数値で入力してください。';update(matrices);return;}
   const center=t.tip.clone().applyMatrix4(matrices[t.index]);center.z=z.valueAsNumber;
   plane={normal:[0,0,1],point:center.toArray()};
   geo=new T.PlaneGeometry(size*.85,size*.65);geo.translate(...plane.point);
  }else if(plane){
   geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(plane.vertices,3));
  }
  if(geo){
   const face=new T.Mesh(geo,new T.MeshBasicMaterial({color:0x06a5af,opacity:.3,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}));
   overlay.add(face);
   marker=new T.Mesh(new T.SphereGeometry(size*.012),new T.MeshBasicMaterial({color:0xff9c24,depthTest:false,transparent:true}));
   marker.renderOrder=11;overlay.add(marker);
   prompt.textContent=body?'水色の面を選択しました。橙の点が目標です。':'水色の面に手足の表面を合わせます。';
  }else prompt.textContent='灰色のソリッドの平らな面をクリックします。ドラッグで視点を回転できます。';
  update(matrices);
 }
 function selectBody(){
  clear(ref);plane=null;body=null;note.textContent='';choosing=false;
  flip.checked=false;exact.checked=false;
  q('[data-snap-height]').hidden=!!source.value;q('[data-snap-pick]').hidden=!source.value;
  if(source.value){
   body=references().find(b=>b.id===source.value);
   if(!body){source.value='';selectBody();return;}
   const copy=body.geometry.clone();
   const mesh=new T.Mesh(copy,new T.MeshBasicMaterial({color:0x617585,transparent:true,opacity:.36,depthWrite:false,side:T.DoubleSide}));
   ref.add(mesh);choosing=true;
  }
  showPlane();
 }
 function selectLimb(){
  const t=target();if(!t)return;
  note.textContent='';
  z.value=number(planeGap(parts,t,matrices,floor).gap+(t.part.joint.spec.kind==='ankle'?2:-4));
  showPlane();
 }
 function down(e){
  if(choosing&&e.isPrimary&&e.button===0&&e.target===viewer.canvas)pressed=[e.clientX,e.clientY];
 }
 function pick(e){
  if(!choosing||!body||!pressed||!e.isPrimary)return;
  const [x,y]=pressed;pressed=null;
  if(Math.hypot(x-e.clientX,y-e.clientY)>4)return;
  const rect=viewer.canvas.getBoundingClientRect(),ray=new T.Raycaster();
  ray.setFromCamera({x:2*(x-rect.left)/rect.width-1,y:1-2*(y-rect.top)/rect.height},viewer.camera);
  const hit=ray.intersectObject(ref.children[0],false)[0];
  if(!hit){note.textContent='灰色のソリッドの内側をクリックしてください。';return;}
  try{
   plane=pickedPlane(body.geometry,hit.faceIndex,hit.point);choosing=false;
   note.textContent='';showPlane();
  }catch(err){note.textContent=err.message;}
 }
 place.onclick=()=>{
  if(busy()||!plane)return;
  try{
   const a=read(),r=snapLimb(parts,target(),a,current());
   previous=a;undo.disabled=false;
   note.textContent='面までの距離と干渉を確認してください。接触前に止まる場合があります。';
   request(r.pose);
  }catch(e){note.textContent=e.message;}
 };
 undo.onclick=()=>{
  if(!previous||busy())return;
  try{restore(previous);previous=null;undo.disabled=true;note.textContent='吸着前の姿勢に戻しました。';}
  catch(e){note.textContent=e.message;}
 };
 hold.onclick=()=>{if(!busy())pin(target().part.key);};
 limb.onchange=selectLimb;source.onchange=selectBody;z.oninput=()=>{note.textContent='';showPlane();};
 flip.onchange=exact.onchange=()=>{note.textContent='';update(matrices);};
 q('[data-pick-plane]').onclick=()=>{plane=null;choosing=true;note.textContent='';showPlane();};
 function open(){
  if(!targets.length){note.textContent='手足の関節がありません。';place.disabled=true;return;}
  active=true;handle=new AbortController();
  host.addEventListener('pointerdown',down,{capture:true,signal:handle.signal});
  host.addEventListener('pointerup',pick,{capture:true,signal:handle.signal});
  limb.replaceChildren(...targets.map(t=>new Option(t.part.name,t.part.key)));
  const selected=targets.find(t=>t.chain.some(p=>p.key===read().joint));
  if(selected)limb.value=selected.part.key;
  source.replaceChildren(new Option('水平面を作る',''),...references().map(b=>new Option(b.name,b.id)));
  viewer.attachGuide(layer);selectLimb();selectBody();
 }
 function close(){
  if(!active)return;
  active=fixedNote=false;handle.abort();previous=pressed=null;undo.disabled=true;body=plane=marker=null;
  choosing=false;clear(ref);clear(overlay);layer.removeFromParent();viewer.draw();
 }
 return {open,close,update,dispose:close,get picking(){return choosing;}};
}
