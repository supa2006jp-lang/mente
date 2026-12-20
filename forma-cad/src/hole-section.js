import {Vector3} from 'three';
import {basisFor} from './frames.js';
import {holeSections,holeProfileRotation} from './hole-profiles.js';
import {entryDiameter,mm} from './hole-layout.js';

const fixed=x=>Math.round(x*100)/100;
const segment=(x,y,w,h)=>'<rect x="'+fixed(x)+'" y="'+fixed(y)+'" width="'+fixed(w)+'" height="'+fixed(h)+'"/>';
const polygon=pts=>'<polygon points="'+pts.map(p=>p.map(fixed).join(',')).join(' ')+'"/>';
const cache=new WeakMap();
// Intersect triangles with the axial section, then fill below each segment
// with even-odd parity. Voids and disjoint volumes remain empty.
function slice(geometry,center,axis,n){
 if(!geometry?.attributes?.position)return [];
 const key=[...center,...axis,...n].join('/');
 const prior=cache.get(geometry);
 if(prior?.key===key)return prior.lines;
 const cross=axis.clone().cross(n),pos=geometry.attributes.position,index=geometry.index;
 const vertex=new Vector3(),lines=[],tri=Array.from({length:3},()=>[0,0,0]);
 for(let i=0;i<(index?.count??pos.count);i+=3){
  for(let j=0;j<3;j++){
   vertex.fromBufferAttribute(pos,index?index.getX(i+j):i+j).sub(center);
   tri[j][0]=vertex.dot(axis);tri[j][1]=-vertex.dot(n);tri[j][2]=vertex.dot(cross)-.000001;
  }
  if(tri.every(a=>a[2]>0)||tri.every(a=>a[2]<=0))continue;
  const edge=[];
  for(let j=0;j<3;j++){
   const a=tri[j],b=tri[(j+1)%3];
   if((a[2]>0)===(b[2]>0))continue;
   const r=a[2]/(a[2]-b[2]);
   edge.push([a[0]+(b[0]-a[0])*r,a[1]+(b[1]-a[1])*r]);
  }
  if(edge.length===2&&Math.abs(edge[0][0]-edge[1][0])>1e-8)lines.push(edge.flat());
 }
 cache.set(geometry,{key,lines});return lines;
}
function platePath(lines,left,right,bottom){
 return lines.filter(([x,,u])=>!(x<left&&u<left||x>right&&u>right)).map(([x,y,u,v])=>
  'M'+fixed(x)+' '+fixed(y)+'L'+fixed(u)+' '+fixed(v)+'V'+fixed(bottom)+'H'+fixed(x)+'Z').join('');
}
export function sectionImage(plan,meshes){
 const {feature:f,point,face,bodyId,mate,fit,bolt,report}=plan;
 const {u,v,n}=basisFor(face),a=holeProfileRotation(f)+(f.holePrint?.type==='tear'?Math.PI/2:0);
 const axis=u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a));
 const depth=report.thickness||Math.abs(f.depth),cut=Math.abs(f.depth);
 const top=Math.min(-1,(bolt?.recess||0)-1);
 const height=Math.max(mate?.end??0,depth,cut,fit?.end??0)+1;
 const range=Math.max((entryDiameter(f)+(f.holeSlot?.travel||0))*.85+1,(height-top)*.74,(mate?.radius||0)+2,(bolt?.head||0)*.7);
 const sw=(height-top)/156,plane=(id,fill,holes)=>{
  const sides=slice(meshes.get(id)?.geometry,point,axis,n);
  return '<g fill="'+fill+'" stroke="none"><path fill-rule="evenodd" d="'+platePath(sides,-range,range,height+2)+'"/></g><g fill="#f9fcff">'+holes+'</g>';
 };
 let cuts='';
 for(const p of holeSections(f)){
  const r=p.r+(p.half||0),s=(p.endR??p.r)+(p.half||0),ratio=p.shape==='tear'?Math.SQRT2:1;
  cuts+=polygon([[-r,p.start],[ratio*r,p.start],[ratio*s,p.end],[-s,p.end]]);
 }
 let body=plane(bodyId,'#6b9eaf',cuts);
 if(mate){
  const m=mate,w=(m.diameter??bolt.d)/2;
  let second=segment(-w,m.start,2*w,m.length);
  if(m.pocket){
   const r=m.pocket.across/(2*Math.cos((m.pocket.angle*Math.PI/180% (Math.PI/3)+Math.PI/3)%(Math.PI/3)-Math.PI/6));
   second+=segment(-r,m.end-m.pocket.depth,2*r,m.pocket.depth);
  }
  body+=plane(mate.id,'#85bda1',second);
  if(m.nut||m.insert){
   const r=(m.nut?.across||m.insert.outer)/2,h=m.nut?.height??m.insert.length,z=m.nut?m.end-m.pocket.depth:m.start;
   body+='<g fill="#ba8734">'+segment(-r,z,r-bolt.d/2,h)+segment(bolt.d/2,z,r-bolt.d/2,h)+'</g>';
  }
  if(m.kind==='thread'){
   const teeth=[];
   for(let z=m.start;z+bolt.pitch<=m.start+m.length+.0001;z+=bolt.pitch)
    for(const sign of [-1,1])teeth.push(polygon([[sign*w,z],[sign*(w-bolt.pitch*.45),z+bolt.pitch/2],[sign*w,z+bolt.pitch]]));
   body+='<g fill="#266d59">'+teeth.join('')+'</g>';
  }
 }
 if(bolt&&plan.previewBolt){
  const h=bolt.head/2,d=bolt.d/2,t=bolt.flat?d:h;
  body+='<g fill="'+(fit.warnings.length?'#cf5018':'#156391')+'" opacity=".74">'+
   polygon([[-h,bolt.recess],[h,bolt.recess],[t,bolt.base],[d,bolt.base],[d,fit.end],[-d,fit.end],[-d,bolt.base],[-t,bolt.base]])+'</g>';
 }
 const line=(x,y,u,v,color,dash='')=>'<line x1="'+x+'" x2="'+u+'" y1="'+y+'" y2="'+v+'" stroke="'+color+'" stroke-width="'+sw+'" stroke-dasharray="'+dash+'"/>';
 body+=line(0,top,0,height,'#204c67',sw*4+' '+sw*3);
 if(!plan.through&&depth>cut){
  const x=f.diameter/3;
  body+=line(0,cut,0,depth,'#d95013')+line(-x,cut,x,cut,'#d95013')+line(-x,depth,x,depth,'#d95013');
 }
 const label='穴径 '+mm(f.diameter)+' mm ・ '+(plan.through?'貫通':'深さ '+mm(cut)+' mm');
 const floor=!plan.through&&Number.isFinite(report.bottom)?'残り底厚 約 '+mm(Math.max(0,report.bottom))+' mm':'';
 return '<svg role="img" aria-label="穴の中心断面" viewBox="'+[-range,top,range*2,height-top].join(' ')+'">'+body+'</svg>'+
  '<strong>'+label+'</strong><small>'+[floor,mate?'緑は相手部品':'',bolt&&plan.previewBolt?'ボルトは仮表示':''].filter(Boolean).join(' ・ ')+'</small>';
}

export function installHoleSection(host,el,refresh){
 const panel=document.createElement('aside');
 panel.id='hole-section';panel.hidden=true;panel.setAttribute('aria-label','穴の中心断面');
 panel.innerHTML='<header><b>中心断面（目安）</b><button type="button" aria-label="断面を閉じる">×</button></header><div></div>';
 host.parentElement.append(panel);
 const button=el('section-toggle'),content=panel.querySelector('div');
 let open=false;
 function close(){
  open=false;panel.hidden=true;button.setAttribute('aria-pressed','false');content.replaceChildren();
 }
 button.onclick=()=>{
  if(open)return close();
  open=true;button.setAttribute('aria-pressed','true');refresh();
 };
 panel.querySelector('button').onclick=close;
 return {close,clear(){panel.hidden=true;},draw(plan,meshes){
  if(!open||!plan)return;
  content.innerHTML=sectionImage(plan,meshes);
  panel.hidden=false;
 }};
}
