import {Vector3} from 'three';
import {onScreen} from './organic-clay-view.js';

const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const number=n=>Number(n.toFixed(3));
export const measureFields='<div data-measure hidden><strong>選んだ範囲の寸法</strong>'+
 '<label>方向<select data-length-axis></select></label>'+
 '<label>目標<input type="number" min=".05" max="10000" step="any" data-length-target>mm</label>'+
 '<label>基準<select data-length-origin><option value="0">中央</option><option value="-1">小さい側</option><option value="1">大きい側</option></select></label>'+
 '<div class="od-angles"><button type="button" data-length-set>この寸法に変更</button><button type="button" data-length-clear>枠を解除</button></div></div>';

export function measureControls(el,onpreview,confirm,clear){
 const parent=el('[data-measure]'),axis=el('[data-length-axis]'),target=el('[data-length-target]'),origin=el('[data-length-origin]');
 const apply=el('[data-length-set]');
 let selection;
 const update=()=>{
  if(!selection)return;
  const {stroke,range}=selection,k=+axis.value,n=target.valueAsNumber;
  const ratio=n/range.size[k];
  apply.disabled=!target.validity.valid||!(n>0)||Math.abs(n-range.size[k])<.00051||ratio<.25-1e-7||ratio>3+1e-7;
  stroke.clay.axis=k;stroke.clay.target=n;stroke.clay.anchor=+origin.value;
  onpreview(apply.disabled?null:stroke,range.size[k],ratio);
 };
 axis.onchange=()=>{
  const k=+axis.value;
  const sides=[['左端 −X','右端 ＋X'],['手前 −Y','奥 ＋Y'],['下端 −Z','上端 ＋Z']][k];
  origin.options[1].text=sides[0];origin.options[2].text=sides[1];
  target.value=number(selection.range.size[k]);update();
 };
 target.oninput=origin.onchange=update;
 target.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter'){e.preventDefault();apply.click();}};
 apply.onclick=()=>{if(!apply.disabled&&selection)confirm(selection.stroke);};
 el('[data-length-clear]').onclick=clear;
 return {
  show(row,pane){
   selection=row;parent.hidden=false;
   axis.replaceChildren(...row.range.size.map((size,i)=>{
    const op=new Option(['幅 X','奥行 Y','高さ Z'][i]+'　'+number(size)+' mm',String(i));
    op.disabled=size<.049;return op;
   }));
   axis.value=String([pane.index===1?1:0,2,0,1].find(k=>!axis.options[k].disabled)??0);
   origin.value='0';axis.onchange();
  },
  clear(){parent.hidden=true;selection=null;},update
 };
}

const svgNS='http://www.w3.org/2000/svg';
export function outlineOverlay(){
 const svg=document.createElementNS(svgNS,'svg'),line=document.createElementNS(svgNS,'polyline');
 svg.dataset.clayLine='';svg.append(line);line.setAttribute('vector-effect','non-scaling-stroke');
 return {draw(p,path,box=false){
  if(svg.parentNode!==p.box)p.box.append(svg);
  const [x,y]=path[0],[u,v]=path.at(-1);
  line.setAttribute('points',(box?[[x,y],[u,y],[u,v],[x,v],[x,y]]:path).map(q=>q.join(',')).join(' '));
  svg.dataset.window=String(box);
 },clear(){svg.remove();}};
}

export function transformGrip(view,radius,down){
 let pick;
 const group=document.createElement('div');group.className='oc-gizmo';
 const items=[['move','✥ 移動'],['turn','↻ 回転'],['resize','⤢ 拡縮']];
 for(const [k,label] of items){
  const b=document.createElement('button');b.type='button';b.dataset.grip=k;b.textContent=label;
  b.title=label.slice(2)+' ・ ドラッグで調整、Shiftで微調整';
  b.onpointerdown=e=>{if(pick&&e.isPrimary&&e.button===0){e.preventDefault();e.stopPropagation();down(e,k,pick);}};
  group.append(b);
 }
 function draw(){
  if(!pick)return;
  const {p,hit}=pick,v=hit.point.clone().project(p.camera),x=(v.x+1)*p.width/2,y=(1-v.y)*p.height/2;
  group.hidden=p.box.hidden||Math.abs(v.x)>1||Math.abs(v.y)>1;
  group.style.left=x+'px';group.style.top=y+'px';
  const gap=clamp(radius()/p.mm+14,51,81);
  group.style.setProperty('--turn-y',(y<gap+31?gap:-gap)+'px');
  group.style.setProperty('--size-x',(x>p.width-96?-1:1)*Math.max(65,gap)+'px');
  view.cursor(hit.point,radius());
 }
 return {show(p,hit){pick={p,hit};p.box.append(group);draw();},draw,
  clear(){pick=null;group.remove();},get visible(){return !!pick;}};
}

export function gripMotion(g,slow=false){
 const {p,stroke,dx,dy,hit,kind}=g,r=stroke.radius,k=slow ? .2:1,point=hit.point.clone();
 if(kind==='move'){
  const v=onScreen(p.camera,dx*k,dy*k,p.mm).clampLength(0,r*1.25);
  stroke.delta=v.toArray();point.add(v);
  return {text:'移動 '+number(v.length())+' mm',point};
 }
 if(kind==='resize'){
  const ratio=clamp(1+dx*k/110,.3,1.7);stroke.clay.ratio=ratio;
  return {text:'拡縮 '+number(ratio*100)+'%',point};
 }
 const normal=new Vector3().setFromMatrixColumn(p.camera.matrixWorld,2).normalize();
 const v=point.clone().project(p.camera),a=g.x-(v.x+1)*p.width/2,b=g.y-(1-v.y)*p.height/2;
 const rad=Math.atan2(b*(a+dx)-a*(b+dy),a*(a+dx)+b*(b+dy));
 const angle=clamp(rad*k,-Math.PI/2,Math.PI/2);
 stroke.clay.normal=normal.toArray();stroke.clay.angle=angle;
 return {text:'回転 '+number(angle*180/Math.PI)+'°',point};
}
