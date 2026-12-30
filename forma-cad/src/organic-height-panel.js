import {canScale,previewSize} from './organic-beginner.js';
import {finishedHeight} from './organic-balance.js';
import {lineFrame} from './organic-contour-line.js';

export function totalPanel(s,mesh,info){
 if(!mesh||!canScale(s))return '';
 const size=previewSize([mesh]),height=finishedHeight(size,info),locked=s.sizeLock?.complete;
 const value=locked?s.sizeLock.mm:+height.toFixed(2);
 return '<div class="od-product"><h4>完成品の高さ</h4><p>本体 '+size[2].toFixed(2)+' mm　組立後 <b>'+height.toFixed(2)+' mm</b></p>'+
 '<div class="od-choices"><label class="od-inline">全高 (mm)<input type="number" data-val="total" value="'+Number(value)+'" step="any" min=".1"></label>'+
 '<button type="button" class="od-apply" data-design="fixTotal">'+(locked?'高さを変更':'全高を固定')+'</button>'+
 (locked?'<button type="button" data-design="unfix">解除</button>':'')+'</div>'+
 '<small>帽子・リング・台座を含む高さを固定します。リングの穴と肉厚、磁石穴、台座の厚さは変わりません。'+(s.sizeLock&&!locked?'現在の本体寸法の固定を置き換えます。':'')+'</small></div>';
}
export function hangPanel(s,p){
 if(!p?.hang)return '';
 const {active:a,best,possible}=p.hang;
 const on=s.fittings.loop.balanced;
 const text=n=>Math.abs(n).toFixed(1)+'°';
 return '<div class="od-hang"><canvas width="364" height="210" data-hang aria-label="吊り下げた正面と側面の予測"></canvas>'+
 '<p>左右 '+text(a.roll)+'　前後 '+text(a.pitch)+'　傾き '+text(a.tilt)+'</p>'+
 (on||possible?'<button type="button" data-design="balance">'+(on?'最高点に戻す':'重心に合わせる　約 '+text(best.tilt)+' へ')+'</button>':'<small>この位置が候補の中で最も安定しています。</small>')+
 '<small>● は重心です。材質と密度が均一と仮定した目安です。ひものねじれや金具の重さは含みません。</small></div>';
}
export function hangDrawing(canvas,mesh,info){
 const c=canvas.getContext('2d'),p=info.fittings.loop,a=info.fittings.hang.active;
 const {vertices:v,triangles:t}=mesh;
 for(let i=0;i<2;i++){
  const f=lineFrame(mesh,i?'side':'front');
  const top=p.z+p.r,span=top-(info.pedestal?.z??f.cz-216/f.scale),k=Math.min(f.scale*.3,132/span);
  const base=i?p.y:p.x,angle=Math.atan2(a.center[i]-base,top-a.center[2]),x=i?273:91;
  c.save();c.translate(x,24);c.beginPath();c.moveTo(0,-20);c.lineTo(0,150);
  c.strokeStyle='#b4c8c7';c.setLineDash([3,4]);c.stroke();c.setLineDash([]);c.rotate(angle);c.scale(k,k);
  const path=new Path2D();
  const point=j=>[v[j*3+i]-base,top-v[j*3+2]];
  for(let j=0;j<t.length;j+=3){
   const [u,w]=point(t[j]);let [m,n]=point(t[j+1]),[g,h]=point(t[j+2]);
   path.moveTo(u,w);
   if((m-u)*(h-w)>(g-u)*(n-w)){path.lineTo(m,n);path.lineTo(g,h);}else{path.lineTo(g,h);path.lineTo(m,n);}
   path.closePath();
  }
  c.fillStyle='#6eaaa6';c.fill(path);
  const b=info.pedestal;
  if(b){const r=i?b.ry:b.rx;c.fillRect((i?b.y:b.x)-base-r,top-b.z-b.thickness,2*r,b.thickness);}
  c.strokeStyle='#9f6517';c.lineWidth=p.outer-p.r;
  if(!i){c.beginPath();c.arc(0,p.r,(p.outer+p.r)/2,0,Math.PI*2);c.stroke();}
  else{c.fillStyle='#9f6517';c.fillRect(-p.thick/2,p.r-p.outer,p.thick,2*p.outer);}
  if(p.stem)c.fillRect(-p.stem.radius,top-p.stem.bottom-p.stem.height,2*p.stem.radius,p.stem.height);
  c.fillStyle='#a43b15';c.beginPath();c.arc(a.center[i]-base,top-a.center[2],4/k,0,Math.PI*2);c.fill();
  c.restore();c.fillStyle='#174956';c.textAlign='center';c.font='bold 15px sans-serif';c.fillText(i?'右面':'正面',x,197);
 }
}
