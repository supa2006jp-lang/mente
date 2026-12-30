import {planName} from './organic-products.js';
import {massProperties} from './organic-analysis.js';

const round=x=>Math.round(x*100)/100;
const stock={shape:'round',mode:'fused',margin:4,thickness:3,clearance:.22,separate:false};
export const canMount=s=>s.mode==='shape'&&!s.targets?.length&&!s.joint&&!s.articulations?.length&&!s.printPack&&!s.separations?.length;
export function mountOptions(s){
 const a={...stock,...s.pedestal};
 if(!canMount(s))throw Error('台座は一体の造形で使えます。関節や分割を使う場合は、先に台座を「なし」にします。');
 if(!['round','oval'].includes(a.shape)||!['fused','removable'].includes(a.mode)||typeof a.separate!=='boolean')
  throw Error('台座の形と取り付け方を選び直してください。');
 for(const [k,title,min,max] of [['margin','余白',1,30],['thickness','厚さ',2,12],['clearance','片側すき間',.1,.6]]){
  if(!Number.isFinite(a[k])||a[k]<min||a[k]>max)throw Error('台座の'+title+'は '+min+'〜'+max+' mm です。');
 }
 return a;
}
function section({vertices:v,triangles:t},z){
 const edges=[];
 for(let i=0;i<t.length;i+=3){
  const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3;
  if((v[a+2]<z)===(v[b+2]<z)&&(v[b+2]<z)===(v[c+2]<z))continue;
  const pts=[];
  function hit(j,k){
   if((v[j+2]<z)===(v[k+2]<z))return;
   const f=(z-v[j+2])/(v[k+2]-v[j+2]);
   pts.push(v[j]+(v[k]-v[j])*f,v[j+1]+(v[k+1]-v[j+1])*f);
  }
  hit(a,b);hit(b,c);hit(c,a);
  if(pts.length===4)edges.push(pts);
 }
 return edges;
}
function inside(x,y,edges){
 let odd=false,min=Infinity;
 for(const [x1,y1,x2,y2] of edges){
  const dx=x2-x1,dy=y2-y1;
  if((y1>y)!==(y2>y)&&x<x1+(y-y1)*dx/dy)odd=!odd;
  const frac=Math.max(0,Math.min(1,((x-x1)*dx+(y-y1)*dy)/(dx*dx+dy*dy||1)));
  const d=(x-x1-dx*frac)**2+(y-y1-dy*frac)**2;
  min=Math.min(min,d);
 }
 return odd?Math.sqrt(min):-1;
}
// A hull can bridge the gap between two feet. Test the actual cross-sections
// inside each sole, including the end of the blind socket and its back wall.
export function pinSites(mesh,z,h,r,clearance){
 const limit=r+clearance+.98;
 const cuts=[2.2,2.5,3,3.5,4,h,h+.4,h+1.4].map(v=>section(mesh,z+v));
 if(cuts.some(rows=>!rows.length))return [];
 const rows=cuts[0],xs=rows.map(b=>b[0]),ys=rows.map(b=>b[1]);
 const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 const step=Math.max(.65,Math.max(x1-x0,y1-y0)/85);
 const points=[];
 for(let x=x0+limit;x<=x1-limit;x+=step)for(let y=y0+limit;y<=y1-limit;y+=step){
  let min=Infinity;
  for(const cut of cuts){
   min=Math.min(min,inside(x,y,cut));
   if(min<limit)break;
  }
  if(min>=limit)points.push({x,y,min});
 }
 if(!points.length)return [];
 points.sort((a,b)=>b.min-a.min);
 const a=points[0],dist=b=>Math.hypot(b.x-a.x,b.y-a.y);
 const next=points.filter(b=>dist(b)>=2*limit+2);
 const score=b=>b.min+.24*dist(b);
 next.sort((a,b)=>score(b)-score(a));
 return [a,next[0]].filter(Boolean).map(p=>[round(p.x),round(p.y)]);
}
export function pedestalPlan(s,mesh){
 const {shape,mode,margin,thickness,clearance,separate}=mountOptions(s);
 const m=massProperties(mesh),floor=m.z,v=mesh.vertices,sole=[m.center.slice(0,2)];
 let top=floor,right=-Infinity;
 for(let i=0;i<v.length;i+=3){
  top=Math.max(top,v[i+2]);right=Math.max(right,v[i]);
  if(v[i+2]-floor<2.5)sole.push([v[i],v[i+1]]);
 }
 const removable=mode==='removable',pinR=1.6,pinH=4.5;
 const pins=removable?pinSites(mesh,floor,pinH,pinR,clearance):[];
 if(removable&&!pins.length)throw Error('ピン穴を開ける厚みが足りません。「一体式」にするか、足を太くしてからお試しください。');
 sole.push(...pins);
 const bounds=[0,1].map(i=>{
  let low=Infinity,high=-Infinity;
  for(const p of sole){low=Math.min(low,p[i]);high=Math.max(high,p[i]);}
  return [(low+high)/2,(high-low)/2];
 });
 const [x,y]=bounds.map(b=>b[0]),rise=top-floor;
 let rx=Math.max(bounds[0][1],rise*.09,6),ry=Math.max(bounds[1][1],rise*.09,6);
 if(shape==='round')rx=ry=Math.max(rx,ry);
 let cover=1;
 for(const p of sole)cover=Math.max(cover,Math.hypot((p[0]-x)/rx,(p[1]-y)/ry));
 // Scale both radii by the same factor. This guarantees at least margin
 // of perpendicular clearance, including at the diagonal of an ellipse.
 const factor=cover+Math.max(margin,removable?pinR+clearance+1:0)/Math.min(rx,ry);
 rx=Math.ceil(rx*factor*10)/10;ry=Math.ceil(ry*factor*10)/10;
 const name=planName(s.pedestal.label,shape,x,y,rx,ry,sole,thickness);
 rx=name.rx;ry=name.ry;
 const safe=(1-Math.hypot((m.center[0]-x)/rx,(m.center[1]-y)/ry))*Math.min(rx,ry);
 const overlap=removable?0:Math.min(thickness*.55,rise*.15,m.hull.length>6?.45:1.6);
 const offset=removable&&separate?[right+rx+7-x,0,thickness]:[0,0,0];
 const z=floor+overlap-thickness;
 return {x,y,z,floor,offset,shape,mode,rx,ry,pins,pinR,pinH,clearance,thickness,...(name.writing?{writing:name.writing}:{}),
  safe:Math.max(0,Math.floor(safe*10)/10),cg:m.center,assembledHeight:round(top-z),overlap};
}
export function setMount(s,key,raw){
 if(key==='shape'&&raw==='none'){delete s.pedestal;return;}
 if(!(key in stock)||!Object.hasOwn(stock,key))throw Error('設定を確認してください。');
 const val=typeof stock[key]==='number'?(raw===''?NaN:Number(raw)):raw;
 s.pedestal=mountOptions({...s,pedestal:{...s.pedestal,[key]:val}});
}
export function mountPanel(s,plan){
 if(!canMount(s)&&!s.pedestal)return '';
 const a=s.pedestal||{};
 const pick=(k,title,items)=>'<label>'+title+'<select data-stand="'+k+'" aria-label="台座の'+title+'">'+
  items.map(([v,t])=>'<option value="'+v+'" '+(a[k]===v?'selected':'')+'>'+t+'</option>').join('')+'</select></label>';
 const number=(k,title,min,max,step)=>'<label>'+title+' (mm)<input type="number" data-stand="'+k+'" min="'+min+'" max="'+max+
  '" step="'+step+'" value="'+(Number.isFinite(a[k])?a[k]:stock[k])+'"></label>';
 const loose=a.mode==='removable';
 return '<div class="og-stand">'+pick('shape','台座',[['none','なし'],['round','円形'],['oval','楕円形']])+
 (s.pedestal?pick('mode','取り付け方',[['fused','一体式'],['removable','着脱式（ピン）']])+
  '<div>'+number('thickness','厚さ',2,12,.5)+number('margin','余白',1,30,.5)+'</div>'+
  (loose?number('clearance','片側すき間',.1,.6,.01)+'<label class="og-setting"><input type="checkbox" data-stand="separate" '+(a.separate?'checked':'')+'>印刷用に横へ並べる</label>':'')+
  (plan?'<p role="status">'+(plan.shape==='oval'?round(plan.rx*2)+' × '+round(plan.ry*2):'直径 '+round(plan.rx*2))+' mm ・ 台座込み高さ '+plan.assembledHeight+
   ' mm<br>重心から縁まで約 '+plan.safe+' mm 以上'+(loose?'<br>直径 3.2 mm のピン '+plan.pins.length+' 本と足裏の受け穴。'+
   (a.separate?'組立時の寸法を表示中。':'印刷する場合は横に並べます。'):'')+'</p>':'')+
  '<p>足元と重心から自動調整します。指定寸法は本体のみです。重心は本体を均一な材質とした目安です。</p>':'')+'</div>';
}
