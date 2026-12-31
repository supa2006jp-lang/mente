import {BufferGeometry,Float32BufferAttribute,Group,Mesh,MeshBasicMaterial,DoubleSide} from 'three';
import {printReview} from './organic-analysis.js';

// This is a display-only overlay. Never bake warning colours into paint,
// saved regions, the original geometry or the eventual print output.
export function wallPreview(view,api){
 const badge=document.createElement('output'),group=new Group();
 badge.hidden=true;badge.className='og-wall-warning';badge.setAttribute('aria-live','polite');
 view.canvas.parentElement.append(badge);view.attachGuide(group);
 const material=new MeshBasicMaterial({color:0xe43c42,side:DoubleSide,polygonOffset:true,
  polygonOffsetFactor:-3,polygonOffsetUnits:-3,transparent:true,opacity:.82,depthWrite:false});
 let timer=null,shown=null,queued=null,last=0;
 function clear(){
  const visible=group.visible&&group.children.length;
  group.children.forEach(m=>m.geometry.dispose());group.clear();badge.hidden=true;shown=null;
  return visible;
 }
 function off(){
  clearTimeout(timer);queued=null;timer=null;
  if(clear())view.draw();
 }
 function show(){
  timer=null;last=performance.now();
  const {mesh,wall,live}=queued;queued=null;
  const refresh=clear();
  try{
   const {faces,min}=printReview(mesh,'wall',{wall});
   shown={mesh,wall,faces:new Set(faces)};
   if(faces.length){
    const g=new BufferGeometry(),v=mesh.vertices,t=mesh.triangles;
    g.setAttribute('position',new Float32BufferAttribute(v,3));
    g.setIndex(faces.flatMap(i=>[t[i],t[i+1],t[i+2]]));
    const red=new Mesh(g,material);red.renderOrder=20;group.add(red);
    badge.hidden=false;badge.dataset.thin=String(faces.length);
    badge.textContent='薄い部分　推定 '+(+min.toFixed(2))+' mm ／ 目安 '+wall+' mm';
    badge.title='面の内向きに測った最小距離の目安です。赤い面を確認してください。';
   }
   if(refresh||faces.length)view.draw();
  }catch{
   if(refresh)view.draw();
   if(!live){badge.hidden=false;badge.textContent='厚みを推定できませんでした';}
  }
 }
 function sync(vertices){
  const {tool:t,s,base,ready,busy}=api.state();
  if(!s||!base||!ready||busy||!t.warnThin||(!t.brush&&!api.editing()&&!api.adjusting?.())||
   ['bridge','mask','guard','repin','jointPick','gapPick','faceSeed','region'].includes(t.brush))return off();
  const mesh=vertices&&vertices!==base.vertices&&vertices.length===base.vertices.length?
    {triangles:base.triangles,vertices}:base;
  if(!vertices&&shown?.mesh===mesh&&shown.wall===t.warnMm&&!queued)return;
  const live=!!vertices&&mesh!==base;
  queued={mesh,wall:t.warnMm,live};
  // Coalesce mouse moves and always run a final check on the worker mesh.
  if(!timer)timer=setTimeout(show,live?Math.max(0,140-(performance.now()-last)):15);
 }
 return {off,sync,thin:i=>shown?.faces.has(3*i),dispose(){off();material.dispose();group.removeFromParent();badge.remove();}};
}
