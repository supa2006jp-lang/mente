import {colorChoiceRgb} from './color-choice.js';
import {createLayerComparison} from './four-color-layer-compare.js';
import {printLayerBoards,layerColorRanges,printLayerSection} from './four-color-layers.js';

function drawSection(canvas,section,bounds,filaments){
 const width=canvas.clientWidth,height=canvas.clientHeight;if(!width||!height)return;
 const dpr=Math.min(window.devicePixelRatio||1,2);
 canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
 const ctx=canvas.getContext('2d');ctx.scale(dpr,dpr);
 ctx.fillStyle='#ecf1f4';ctx.fillRect(0,0,width,height);
 const [xmin,ymin,xmax,ymax]=bounds,scale=Math.min((width-24)/Math.max(.001,xmax-xmin),(height-24)/Math.max(.001,ymax-ymin));
 const x=v=>width/2+(v-(xmin+xmax)/2)*scale,y=v=>height/2-(v-(ymin+ymax)/2)*scale;
 const color=s=>colorChoiceRgb(filaments[s]);
 function path(points){ctx.moveTo(x(points[0][0]),y(points[0][1]));for(let i=1;i<points.length;i++)ctx.lineTo(x(points[i][0]),y(points[i][1]));ctx.closePath();}
 for(const {loops,slot} of section.fills){
  ctx.beginPath();for(const loop of loops)path(loop);
  ctx.fillStyle=slot===null?'#c0cbd1':color(slot);ctx.globalAlpha=.55;ctx.fill('evenodd');
 }
 ctx.globalAlpha=1;
 for(const face of section.surfaces){ctx.beginPath();path(face.points);ctx.fillStyle=color(face.slot);ctx.fill();}
 ctx.lineJoin=ctx.lineCap='round';
 for(const {a,b,slot} of section.outlines){
  ctx.beginPath();ctx.moveTo(x(a[0]),y(a[1]));ctx.lineTo(x(b[0]),y(b[1]));
  ctx.strokeStyle='#536875';ctx.lineWidth=3;ctx.stroke();ctx.strokeStyle=color(slot);ctx.lineWidth=1.8;ctx.stroke();
 }
}

export function createFourColorLayerView(host,painter,options,previous){
 const panel=document.createElement('details');panel.id='four-color-layers';panel.setAttribute('aria-busy','false');
 panel.innerHTML='<summary>高さごとの色</summary><div class="four-color-layer-tools">'+
  '<label hidden>プレート <select id="four-color-layer-plate"></select></label>'+
  '<label><input type="checkbox" id="four-color-layer-selection"> 選択部品のみ</label>'+
  '<button type="button" data-layer-step="-1" aria-label="前の層">−</button>'+
  '<label>第 <input type="number" min="1" step="1" id="four-color-layer-number"> 層</label>'+
  '<button type="button" data-layer-step="1" aria-label="次の層">＋</button>'+
  '<input type="range" min="1" step="1" id="four-color-layer-range" aria-label="表示する層">'+
  '</div><p id="four-color-layer-height"></p><canvas aria-label="選んだ高さを上から見た色の断面"></canvas>'+
  '<div id="four-color-layer-inks" aria-label="この高さに現れるモデル表面の色" aria-live="polite"></div>';
 host.replaceChildren(panel);
 const plate=panel.querySelector('select'),only=panel.querySelector('[type=checkbox]'),number=panel.querySelector('[type=number]'),range=panel.querySelector('[type=range]');
 const height=panel.querySelector('p'),canvas=panel.querySelector('canvas'),inks=panel.querySelector('#four-color-layer-inks'),steps=panel.querySelectorAll('[data-layer-step]');
 let paint,boards,board,scope,entries,bounds,intervals,revision,section,shown,frame=0,disposed=false;
 let layer=previous?.layer??1,key=previous?.key;only.checked=!!previous?.only;
 let spatialSource,lastTrial;
 const comparison=createLayerComparison(host,painter,n=>{only.checked=false;panel.open=true;go(n);},open=>{if(open)panel.open=true;lastTrial=null;invalidate();});
 function schedule(){if((panel.open||comparison.open)&&!frame&&!disposed)frame=requestAnimationFrame(render);}
 function invalidate(){
  section=null;if((!panel.open&&!comparison.open)||disposed)return;
  panel.setAttribute('aria-busy','true');inks.replaceChildren();height.textContent='断面を更新中…';schedule();
 }
 function go(n){if(!Number.isFinite(n))return;layer=Math.max(1,Math.min(board?.count??1,Math.round(n)));invalidate();}
 for(const button of steps)button.onclick=()=>go(layer+Number(button.dataset.layerStep));
 range.oninput=()=>go(range.valueAsNumber);number.onchange=()=>{go(number.valueAsNumber||layer);};
 plate.onchange=()=>{key=plate.value;layer=1;comparison.invalidate();invalidate();};only.onchange=invalidate;
 const mm=n=>Number(n.toFixed(3));
 function render(){
  frame=0;if((!panel.open&&!comparison.open)||!paint||disposed)return;
  const spatial=painter.geometry;
  if(!boards||spatialSource!==spatial){
   spatialSource=spatial;plate.replaceChildren();
   boards=printLayerBoards(spatial,options);
   for(const b of boards)plate.add(new Option(b.label,b.key));
   plate.parentElement.hidden=boards.length<2;
  }
  const current=boards.find(b=>b.key===key)??boards[0];if(!current)return;
  const display=comparison.update(paint,current),trialChanged=display!==lastTrial;lastTrial=display;
  const available=current.entries.some(e=>e.part.id===paint.selected);
  only.disabled=!available;if(!available)only.checked=false;
  const selected=only.checked&&available?paint.selected:null,scopeChanged=current!==board||scope!==selected;
  if(scopeChanged){
   board=current;scope=selected;key=board.key;plate.value=key;
   entries=board.entries.filter(e=>selected===null||e.part.id===selected);
   bounds=[Infinity,Infinity,-Infinity,-Infinity];
   for(const e of entries)for(let k=0;k<2;k++){
    bounds[k]=Math.min(bounds[k],e.lo[k]*board.scale+board.offset[k]);bounds[k+2]=Math.max(bounds[k+2],e.hi[k]*board.scale+board.offset[k]);
   }
   layer=Math.min(layer,board.count);
  }
  if(scopeChanged||revision!==paint.revision||trialChanged){
   intervals=layerColorRanges(board,entries,display);revision=paint.revision;section=null;
   if(scopeChanged&&selected!==null&&!intervals.some(rs=>rs.some(([a,b])=>a<=layer&&layer<=b))){
    const first=Math.min(...intervals.filter(rs=>rs.length).map(rs=>rs[0][0]));if(Number.isFinite(first))layer=first;
   }
  }
  if(shown!==layer||!section){
   shown=layer;section=printLayerSection(spatial,board,entries,layer,display);
   range.max=number.max=String(board.count);range.value=number.value=String(layer);
   steps[0].disabled=layer<=1;steps[1].disabled=layer>=board.count;
   const name=selected===null?'':(painter.names.get(selected)??selected)+'　';
   height.textContent=name+'第'+layer+' / '+board.count+'層　高さ '+mm(section.low)+'〜'+mm(section.high)+' mm　初層 '+mm(board.first)+' mm ／ 積層ピッチ '+mm(board.pitch)+' mm ／ 出力 '+mm(board.scale*100)+'%';
   inks.replaceChildren();let active=0;
   for(const [slot,ranges] of intervals.entries())if(ranges.length){
    const current=ranges.find(([a,b])=>a<=layer&&layer<=b),next=ranges.find(([a])=>a>layer)??ranges[0];
    const tag=document.createElement(current?'span':'button'),chip=document.createElement('span');
    chip.className='four-color-swatch';chip.style.backgroundColor=colorChoiceRgb(paint.filaments[slot]);
    tag.dataset.layerSlot=String(slot);tag.dataset.current=String(!!current);
    if(current){active++;tag.append(chip,'色 '+(slot+1)+' · '+current[0]+'〜'+current[1]+'層（'+(current[1]-current[0]+1)+'層）');}
    else{tag.type='button';tag.append(chip,'色 '+(slot+1)+' · 第'+next[0]+'層へ');tag.onclick=()=>go(next[0]);}
    inks.append(tag);
   }
   if(!active)inks.prepend('この層にモデルの色はありません。');
  }
  drawSection(canvas,section,bounds,paint.filaments);panel.setAttribute('aria-busy','false');
 }
 panel.ontoggle=()=>{if(panel.open)invalidate();};const observer=new ResizeObserver(schedule);observer.observe(canvas);panel.open=!!previous?.open;
 return {update(state){const changed=!paint||state.revision!==paint.revision||state.selected!==paint.selected;paint=state;if(changed){comparison.invalidate();invalidate();}},
  preferences:()=>({key,layer,only:only.checked,open:panel.open}),
  dispose(){disposed=true;cancelAnimationFrame(frame);observer.disconnect();panel.ontoggle=null;comparison.dispose();panel.remove();}};
}
