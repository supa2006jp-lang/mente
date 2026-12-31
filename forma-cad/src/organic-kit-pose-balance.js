import {payloadAnchors,placedPayload} from './organic-pose-payload.js';
import {masses,surfaceArea} from './organic-part-mass.js';
import {Vector3} from 'three';
import {massProperties} from './organic-analysis.js';
import {balanceReport} from './balance.js';

// Reusing the solid mass and transforming its centroid is exact for
// joint rotations. Only transform bottom samples again for floor contact.
export function poseScale(parts,readWeights=()=>null,readPayload=()=>null){
 const bodies=parts.map(p=>{
  const m=massProperties(p);
  return {id:p.id,name:p.name,area:surfaceArea(p),volume:m.volume,origin:new Vector3(...m.center),center:[],vertices:[]};
 });
 const v=new Vector3();
 let prior,custom,lastItems,anchors;
 const measure=matrices=>{
  let floor=Infinity;
  for(const [i,b] of bodies.entries()){
   const {vertices:a}=parts[i],m=matrices[i],e=m.elements;
   v.copy(b.origin).applyMatrix4(m).toArray(b.center);
   b.vertices.length=0;let z=Infinity;
   for(let j=0;j<a.length;j+=3){
    const t=e[2]*a[j]+e[6]*a[j+1]+e[10]*a[j+2]+e[14];
    if(t<z)z=t;
   }
   b.floor=z;floor=Math.min(floor,z);
  }
  for(const [i,b] of bodies.entries()){
   if(b.floor>floor+.0001)continue;
   const a=parts[i].vertices,m=matrices[i],e=m.elements;
   for(let j=0;j<a.length;j+=3)if(e[2]*a[j]+e[6]*a[j+1]+e[10]*a[j+2]+e[14]<=floor+.0001){
    v.fromArray(a,j).applyMatrix4(m);b.vertices.push(v.x,v.y,v.z);
   }
  }
  const settings=readWeights();
  if(prior!==settings){prior=settings;custom=settings?masses(bodies,settings):null;}
  const items=readPayload();
  if(items!==lastItems){anchors=items?.length?payloadAnchors(parts,items):[];lastItems=items;}
  const extra=anchors?.length?placedPayload(anchors,matrices):null;
  const base=balanceReport(bodies,custom||undefined);
  const r=extra?balanceReport(bodies,{...custom,...extra}):base;
  return {...r,...(extra?{...extra,unloaded:base}:{}),custom:!!custom,measured:custom?.measured,floor,names:parts.filter(p=>r.contacts.includes(p.id)).map(p=>p.name)};
 };
 measure.bodies=bodies;return measure;
}
// Direction is relative to the model, independent of the camera.
export function leanVector(r){
 if(r.outward)return r.outward.slice(0,2);
 const [x,y]=r.center,a=r.polygon[0];if(!a)return;
 const b=r.polygon.at(-1),u=b[0]-a[0],v=b[1]-a[1];
 const t=Math.min(1,Math.max(0,((x-a[0])*u+(y-a[1])*v)/(u*u+v*v||1)));
 const dx=x-a[0]-t*u,dy=y-a[1]-t*v,d=Math.hypot(dx,dy);
 if(d>1e-6)return [dx/d,dy/d];
}
export function poseIndicator(layer,parts,calc=poseScale(parts)){
 const node=layer.querySelector('[data-current-balance]'),caption=layer.querySelector('[data-current-summary]');
 const path=v=>['右','右奥','奥','左奥','左','左手前','手前','右手前'][(8+Math.round(Math.atan2(v[1],v[0])*4/Math.PI))%8];
 return matrices=>{
  const r=calc(matrices),v=leanVector(r);
  const aim=v?path(v):'方向未定';
  const state=!r.stable?'転倒の恐れ':r.angle<6?'余裕小':'接地範囲内';
  const measure=r.margin==null?'点・線で接地':(r.margin>0?'+':'')+r.margin.toFixed(2)+' mm';
  caption.textContent=state+'　'+measure+' ・ '+aim+(r.load?' ・ 持ち物 '+Number(r.load.toFixed(2))+' g':'');
  caption.dataset.risk=!r.stable?'fall':r.angle<6?'warn':'ok';
  const plot=[...r.polygon,r.center,...r.payload?.map(q=>q.point)||[]];
  const spans=[0,1].map(j=>[Math.min(...plot.map(p=>p[j])),Math.max(...plot.map(p=>p[j]))]);
  const s=Math.min(...spans.map(([l,h])=>94/Math.max(2,h-l)));
  const px=(a,j)=>68+(a[j]-(spans[j][0]+spans[j][1])/2)*s*(j?-1:1);
  const x=px(r.center,0),y=px(r.center,1),coords=r.polygon.map(p=>px(p,0)+','+px(p,1)).join(' ');
  node.innerHTML='<svg viewBox="0 0 136 143" aria-label="接地範囲と重心。下が正面" role="img">'+
   '<polygon points="'+coords+'" fill="#b4e4d7" stroke="#13625d" stroke-width="1.7"/>'+
   (r.polygon.length>2?'':r.polygon.map(p=>'<circle cx="'+px(p,0)+'" cy="'+px(p,1)+'" r="3.6" fill="#126763"/>').join(''))+
   (v?'<path d="M0 0H18 M11 -5L18 0 11 5" stroke="#a6371b" stroke-width="2.3" fill="none" transform="translate('+x+' '+y+')rotate('+(-Math.atan2(v[1],v[0])*180/Math.PI)+')"/>':'')+
   (r.payload||[]).map(q=>'<circle cx="'+px(q.point,0)+'" cy="'+px(q.point,1)+'" r="3.5" fill="#8346a5" stroke="#fff"/>').join('')+
   '<circle cx="'+x+'" cy="'+y+'" r="4.5" fill="#ce431f" stroke="#fff" stroke-width="1.3"/>'+
   '<text x="68" y="138" text-anchor="middle" font-size="11" fill="#134653">正面</text></svg><div><b>現在の姿勢</b><span></span><small></small></div>';
  node.querySelector('span').textContent='接地　'+r.names.join('、');
  node.querySelector('small').textContent='赤い点は重心、矢印は倒れやすい向き。'+(r.load?'紫は持ち物。合計 '+r.total.toFixed(2)+' g。':r.custom?'合計 '+r.total.toFixed(2)+' g ・ 実測 '+r.measured+' 部品':'全パーツを同じ密度で計算した目安です。');
  return r;
 };
}
