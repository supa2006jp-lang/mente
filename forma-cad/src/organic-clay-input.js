import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {ConeGeometry,LatheGeometry,Vector2,BoxGeometry,CylinderGeometry,Group,Matrix4,Mesh,MeshBasicMaterial,SphereGeometry,Vector3} from 'three';
import {hasShape} from './organic-start-shapes.js';
import {strokePoints} from './organic-edit.js';
import {mirrorRow} from './organic-shapes.js';
import {simplifyLoop} from './organic-regions.js';
import {snapClay,steadyLine} from './organic-clay-adjust.js';
import {canPierce,formFrame,makeForm,mirroredForm} from './organic-clay-forms.js';
import {activeMold,forming} from './organic-clay-palette.js';

const round=x=>+x.toFixed(5);
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const ns='http://www.w3.org/2000/svg';

// Place the cursor in its actual local frame. The preview group is never
// part of the raycast target or the design. Only the final feature is saved.
export function formCursor(view){
 const group=new Group(),geometries={
  cone:new ConeGeometry(1,2,48).rotateX(Math.PI/2),ellipsoid:new SphereGeometry(1,32,20),
  hemisphere:new LatheGeometry([new Vector2(0,0),...Array.from({length:21},(_,i)=>new Vector2(Math.cos(i*Math.PI/40),Math.sin(i*Math.PI/40)))],48).rotateX(Math.PI/2),
  sphere:new SphereGeometry(1,32,20),box:new BoxGeometry(2,2,2),cylinder:new CylinderGeometry(1,1,2,48).rotateX(Math.PI/2)
 };
 let previous;
 function prepare(f){
  const key=f.form==='roundBox'?f.corner/f.radius:f.form==='capsule'?f.depth/(2*f.radius):null;
  if(key==null||previous===f.form+key)return;
  previous=f.form+key;geometries[f.form]?.dispose();
  if(f.form==='roundBox')geometries.roundBox=new RoundedBoxGeometry(2,2,2,4,key);
  else{
   const d=Math.min(1,1/key),p=[];
   for(const sign of [-1,1])for(let j=0;j<=16;j++){
    const a=(sign<0?16-j:j)*Math.PI/32;
    p.push(new Vector2(Math.cos(a),sign*(1-d+d*Math.sin(a))));
   }
   geometries.capsule=new LatheGeometry(p,32).rotateX(Math.PI/2);
  }
 }
 const objects=[0,1].map(()=>{
  const m=new Mesh(geometries.sphere,new MeshBasicMaterial({transparent:true,opacity:.45,depthWrite:false}));
  group.add(m);return m;
 });
 group.visible=false;view.attachGuide(group);
 const layer=document.createElementNS(ns,'svg');
 layer.classList.add('og-form-cursor');layer.setAttribute('aria-hidden','true');view.canvas.after(layer);
 function hide(){
  layer.replaceChildren();layer.removeAttribute('data-form');
  if(group.visible){group.visible=false;view.draw();}
 }
 function show(s,f,extent,align=null){
  prepare(f);layer.replaceChildren();
  if(align?.label)alignment(layer,align,view.canvas);
  layer.dataset.form=f.form;group.visible=true;
  for(const [i,m] of objects.entries()){
   m.visible=!i||f.mirror;if(!m.visible)continue;
   const q=i?mirroredForm(s,f):f,p=q.path[0];
   const axes=formFrame(p.slice(3),q.right);
   m.geometry=geometries[q.form];
   m.position.fromArray(p);m.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(...axes.map(a=>new Vector3(...a))));
   m.scale.set(q.radius,q.radiusY??q.radius,q.through?extent:['cone','capsule','cylinder','ellipsoid'].includes(q.form)?q.depth/2:q.radius);
   m.material.color.set(f.subtract?0xf07036:f.ink||(i?0x9062db:0x04b695));
   m.material.opacity=f.through?.28:.49;
  }
  view.draw();
 }
 function ink(s,line,pixels,base,world,screen,mirror,width){
  layer.dataset.form=line?'line':'pillow';
  const routes=[pixels];
  if(mirror)routes.push(pixels.map(p=>screen(mirrorRow(s,world(p,base)))));
  layer.innerHTML=routes.map((points,i)=>{
   const ink=i?'#8051bd':'#037c72',pts=points.map(p=>p.map(round).join(',')).join(' ');
   return (line?'<polyline stroke-width="'+width+'" stroke="'+ink+'" opacity=".21" fill="none" points="'+pts+'"/>':
     '<polygon points="'+pts+'" fill="'+ink+'" fill-opacity=".13" stroke="'+ink+'" stroke-width="1" stroke-dasharray="4 4"/>')+
    '<polyline points="'+pts+'" fill="none" stroke="'+ink+'" stroke-width="2.5"/>';
  }).join('');
 }
 function dispose(){
  layer.remove();group.removeFromParent();
  for(const g of Object.values(geometries))g.dispose();
  objects.forEach(m=>m.material.dispose());
 }
 return {show,ink,hide,dispose};
}

export function alignment(layer,{p,other,label},canvas){
 const [x,y]=p,[a,b]=other||[x,0];
 const tx=Math.max(60,Math.min(canvas.clientWidth-60,x)),ty=y>60?y-32:y+34;
 const group=document.createElementNS(ns,'g');
 group.setAttribute('pointer-events','none');group.setAttribute('data-aim','true');
 group.innerHTML='<path d="M'+x+' '+y+' L'+a+' '+b+'" stroke="#007f77" stroke-width="1.5" stroke-dasharray="5 4"/>'+
  '<circle cx="'+x+'" cy="'+y+'" r="6" fill="none" stroke="#067464" stroke-width="2"/>'+
  '<rect x="'+(tx-57)+'" y="'+(ty-15)+'" width="114" height="23" rx="8" fill="#0f6057"/>'+
  '<text x="'+tx+'" y="'+(ty+1)+'" font-size="12" fill="white" text-anchor="middle"></text>';
 group.querySelector('text').textContent=label;layer.append(group);
}

export function clayInput(view,api){
 const {canvas,camera,controls}=view,ghost=formCursor(view),controller=new AbortController();
 const on=(key,cb)=>canvas.addEventListener(key,cb,{signal:controller.signal,capture:true,passive:false});
 const px=()=>canvas.clientWidth*camera.zoom/(camera.right-camera.left);
 const pos=e=>{const b=canvas.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top];};
 const vec=(x,y,z)=>new Vector3(x,y,z).applyQuaternion(camera.quaternion);
 const screen=p=>{
  const q=new Vector3().fromArray(p).project(camera);return [(q.x+1)*canvas.clientWidth/2,(1-q.y)*canvas.clientHeight/2];
 };
 const world=(xy,anchor)=>{
  const p=screen(anchor);
  return vec((xy[0]-p[0])/px(),(p[1]-xy[1])/px(),0).add(new Vector3(...anchor)).toArray().map(round);
 };
 const consume=e=>{e.preventDefault();e.stopImmediatePropagation();};
 let drag,raf;
 function hover(p,free=false){
  const {s,tool:t,ready,busy}=api.state();
  if(!s||!forming(t.brush)||busy||!ready)return ghost.hide();
  const hit=view.hit(p);
  if(!hit){ghost.hide();return;}
  const form=activeMold(t),cut=t.brush==='clayRemove',r=t.formSize/2;
  if(form==='line'||form==='pillow'){
   const size=form==='line'?t.rootWidth:t.puffDepth;
   ghost.ink(s,true,[p,[p[0]+.03,p[1]]],hit.point,world,screen,t.brushMirror,size*px());return;
  }
  const align=snapClay(s,hit.point,free||!t.alignClay?0:Math.min(3,8/px()));
  const through=cut&&canPierce(form)&&t.pierce;
  const normal=t.moldAxis==='view'?vec(0,0,1).toArray():hit.normal;
  const half=['ellipsoid','cylinder','cone','capsule'].includes(form)?t.formHeight/2:r;
  const shift=through?0:(t.moldShift/100-(form==='hemisphere'?.25:0))*half;
  const stamp=makeForm({...hit,point:align.point,normal,right:vec(1,0,0).toArray()},{form,radius:r,depth:t.formHeight,mirror:t.brushMirror,
   subtract:cut,through,blend:t.softJoin,shift,radiusY:t.formSpan/2,corner:r*t.roundnessPct/100,ink:t.useInk?t.formInk:undefined});
  ghost.show(s,stamp,Math.max(camera.right-camera.left,canvas.clientWidth/px()),
   {...align,p:screen(align.point),other:align.anchor&&screen(align.anchor)});
  return stamp;
 }
 function update(p,free=false){
  if(!drag.ink){drag.stamp=hover(p,free);return;}
  const {pixels,line,hit,base}=drag,{s,tool:t}=api.state();
  if(dist(p,pixels.at(-1))<1.5)return;
  pixels.push(p);
  if(pixels.length>512)drag.pixels=pixels.filter((_,i)=>i%2===0);
  ghost.ink(s,line,drag.pixels,hit?.point||base,world,screen,t.brushMirror&&hasShape(s),t.rootWidth*px());
 }
 function trace(d){
  const {tool:t,s}=api.state(),empty=!hasShape(s),z=vec(0,0,1).toArray(),right=vec(1,0,0).toArray();
  const plane={normal:z,right};
  d={...d,pixels:steadyLine(d.pixels,t.steady,!d.line)};
  const options={ink:!empty&&t.useInk?t.formInk:undefined,mirror:!empty&&t.brushMirror,blend:empty?0:t.softJoin};
  if(d.line){
   const point=snapClay(s,d.hit.point,d.free||!t.alignClay?0:Math.min(3,8/px())).point;
   const rows=strokePoints(d.pixels.map(p=>world(p,point)),t.rootWidth,Math.max(.03,2.5/px()),false,s);
   rows[0].splice(0,3,...point);
   return makeForm({...plane,point,points:rows},{...options,form:'line',radius:t.rootWidth/2,depth:t.tipWidth});
  }
  const lo=[0,1].map(i=>Math.min(...d.pixels.map(p=>p[i]))),hi=[0,1].map(i=>Math.max(...d.pixels.map(p=>p[i])));
  if(lo.some((v,i)=>hi[i]-v<6))throw Error('もう少し大きく輪郭を囲んでください。');
  const mid=lo.map((v,i)=>(v+hi[i])/2);
  // The drawing plane passes through the contacted skin. On a blank
  // canvas its centre is placed on the front plane and its bottom at Z=0.
  const hit=empty?null:view.hit(mid)||d.hit||d.pixels.filter((_,i)=>i%8===0).map(p=>view.hit(p)).find(Boolean);
  if(!empty&&!hit)throw Error('輪郭の一部が今の立体に重なるように描いてください。');
  const xy=d.pixels.map(p=>[(p[0]-mid[0])/px(),(mid[1]-p[1])/px()].map(round));
  const tolerance=Math.max(.015,.95/px());
  if(dist(xy[0],xy.at(-1))<tolerance*3)xy.pop();
  const loop=simplifyLoop(xy,tolerance);
  const point=empty?[0,0,(hi[1]-lo[1])/(2*px())]:snapClay(s,world(mid,hit.point),d.free||!t.alignClay?0:Math.min(3,8/px())).point;
  return makeForm({...plane,point,loop},{...options,form:'pillow',radius:t.puffDepth/2,depth:t.puffDepth});
 }
 function hide(){cancelAnimationFrame(raf);ghost.hide();}
 function finish(e,abort=false){
  if(!drag||e&&e.pointerId!==drag.id)return;
  const d=drag;
  if(e){consume(e);if(!abort)update(pos(e),e.altKey);}
  drag=null;controls.enabled=true;hide();
  if(canvas.hasPointerCapture(d.id))canvas.releasePointerCapture(d.id);
  if(abort)return;
  try{
   const stamp=d.ink?trace(d):d.stamp;
   if(!stamp)throw Error('粘土を置く場所で離してください。');
   if(!api.pillow(stamp))api.commit(stamp);
  }catch(e){api.note(e.message,true);}
 }
 on('pointerdown',e=>{
  if(drag){consume(e);return;}
  const {s,tool:t,busy,ready}=api.state();
  if(!s||!forming(t.brush)||e.button||!e.isPrimary||busy)return;
  const p=pos(e),puff=t.brush==='clayPuff',line=t.brush==='clayTube';
  if(!ready&&!(puff&&!hasShape(s))){consume(e);api.note('プレビューの完了を待ってください。');return;}
  const hit=view.hit(p);
  if(!puff&&!hit)return;
  consume(e);
  if(!api.valid())return;
  hide();canvas.setPointerCapture(e.pointerId);controls.enabled=false;
  drag={id:e.pointerId,free:e.altKey,pixels:[p],line,ink:puff||line,hit,base:controls.target.toArray()};
  if(!drag.ink)update(p,e.altKey);
 });
 on('pointermove',e=>{
  if(drag){if(drag.id===e.pointerId){consume(e);update(pos(e),e.altKey);}return;}
  if(!forming(api.state().tool.brush))return;
  if(e.buttons)return hide();
  const p=pos(e);cancelAnimationFrame(raf);
  raf=requestAnimationFrame(()=>hover(p,e.altKey));
 });
 on('pointerleave',()=>{if(!drag)hide();});
 on('pointerup',e=>finish(e));
 for(const event of ['pointercancel','lostpointercapture'])on(event,e=>finish(e,true));
 on('wheel',e=>{if(drag)consume(e);else hide();});
 return {dragging:()=>!!drag,hide,cancel(){finish(null,true);hide();},dispose(){controller.abort();finish(null,true);ghost.dispose();}};
}
