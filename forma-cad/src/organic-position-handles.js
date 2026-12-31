import {Vector3} from 'three';
import {formFrame,lineWidths} from './organic-clay-forms.js';
import {alignment} from './organic-clay-input.js';
import {centerOf} from './organic-clay-adjust.js';
const seg=(a,b,style)=>'<path d="M'+a.join(' ')+'L'+b.join(' ')+'" '+style+'/>';
const circle=([x,y],r,c,extra='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="white" stroke-width="2" '+extra+'/>';
const txt=([x,y],s,c='#17415e')=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="middle">'+s+'</text>';
const plus=(p,a,t)=>[p[0]+a[0]*t,p[1]+a[1]*t];
// Prefer a clear side of a bent stroke to avoid covering its editable
// nodes. The handle on the left still gets wider when dragged outward.
function clearSpot(points,options,canvas){
 const space=([x,y])=>Math.min(x,y,canvas.clientWidth-x,canvas.clientHeight-y,
  ...points.map(([a,b])=>Math.hypot(x-a,y-b)));
 return options.reduce((best,option)=>space(option)>space(best)?option:best);
}
export function positionHandles(view,space,svg,f,node,drag){
 const {screen,scale}=space,o=centerOf(f),p=screen(o),px=scale();
 const normal=f.path[0].slice(3),ahead=screen(o.map((x,i)=>x+normal[i]));
 const length=Math.hypot(ahead[0]-p[0],ahead[1]-p[1]);
 const direction=length<px*.24?[0,-1]:[(ahead[0]-p[0])/length,(ahead[1]-p[1])/length];
 const line=f.form==='line',points=f.path.map(screen),widths=line?lineWidths(f):[];
 const radius=line?Math.max(...points.map(([x,y])=>Math.hypot(x-p[0],y-p[1]))):f.form==='pillow'?Math.max(...f.loop.map(a=>Math.hypot(...a)))*px:Math.max(f.radiusY||0,f.radius)*px;
 const R=Math.max(46,Math.min(radius+20,Math.min(view.canvas.clientWidth,view.canvas.clientHeight)*.31));
 const [x,y]=p;
 let html='',widthDirection=1,knob;
 if(f.form==='pillow'){
  const [u,v]=formFrame(normal,f.right);
  const loop=f.loop.map(([a,b])=>screen(o.map((x,i)=>x+a*u[i]+b*v[i])));
  html+='<polygon points="'+loop.join(' ')+'" fill="#13b5a733" stroke="#047c78" stroke-width="2"/>';
 }
 html+='<circle cx="'+x+'" cy="'+y+'" r="'+R+'" fill="none" stroke="white" stroke-width="4"/>'+
  '<circle cx="'+x+'" cy="'+y+'" r="'+R+'" fill="none" stroke="#6843bc" stroke-width="2.5" stroke-dasharray="7 3"/>'+
  '<circle cx="'+x+'" cy="'+y+'" r="'+R+'" fill="none" stroke="transparent" stroke-width="15" data-grab="rotate"/>';
 for(const a of [-1,1])for(const b of [-1,1]){
  const u=x+a*R*.7071,v=y+b*R*.7071;
  html+='<rect x="'+(u-6)+'" y="'+(v-6)+'" width="12" height="12" rx="2.5" fill="#6545b5" stroke="white" stroke-width="2" data-grab="scale"/>';
 }
 if(line){
  const ns=points.length;
  for(let i=0;i<ns-1;i++){
   const a=points[i],b=points[i+1],c=[(a[0]+b[0])/2,(a[1]+b[1])/2];
   if(drag)html+=seg(a,b,'stroke="#0f8b8050" stroke-width="'+Math.max(2,(widths[i]+widths[i+1])*.5*px)+'" stroke-linecap="round"');
   html+=seg(a,b,'stroke="white" stroke-width="4"')+seg(a,b,'stroke="#007c69" stroke-width="2"');
   if(ns<48&&Math.hypot(a[0]-b[0],a[1]-b[1])>34){
    html+=circle(c,8,'#fff','style="stroke:#14766e" data-grab="insert'+i+'"')+txt([c[0],c[1]+4],'+','#087365');
   }
  }
  for(let i=0;i<ns;i++)html+=circle(points[i],i===node?8:6,i===node?'#d77317':'#087e70','data-grab="point'+i+'"');
  if(node>=0){
   const a=points[node],reach=Math.max(33,widths[node]*px/2);
   const b=knob=clearSpot(points,[[a[0]+reach,a[1]],[a[0]-reach,a[1]]],view.canvas);
   widthDirection=Math.sign(b[0]-a[0]);
   html+=seg(a,b,'stroke="#8d4017" stroke-width="2"')+circle(b,7,'#c66712','data-grab="width"')+txt([b[0],b[1]-12],(+widths[node].toFixed(2))+' mm','#a24c00');
  }
 }
 // Keep the centre grip off a straight line and its editable midpoints.
 const center=line?clearSpot(knob?[...points,knob]:points,
  [[x,y+R*.58],[x-R*.58,y],[x+R*.58,y],[x,y-R*.58]],view.canvas):p;
 html+=circle(center,13,'#086979','data-grab="move"')+
  '<path d="M-8 0H8M0-8V8M-5-3L-8 0 -5 3 M5-3L8 0 5 3M-3-5L0-8 3-5M-3 5L0 8 3 5" transform="translate('+center.join(' ')+')" stroke="white" stroke-width="1.5" fill="none"/>';
 html+=circle([x+R,y],10,'#6843bc','data-grab="rotate"')+txt([x+R,y+4],'↻','#56379a');
 if(!f.through){
  const dir=direction.slice(),room=(a)=>Math.min(...a.map((u,i)=>Math.abs(u)<.001?Infinity:((u>0?[view.canvas.clientWidth,view.canvas.clientHeight][i]:0)-p[i])/u));
  if(room(dir)<R+50&&room(dir.map(x=>-x))>room(dir)){dir[0]*=-1;dir[1]*=-1;}
  const a=plus(p,dir,R+7),b=plus(p,dir,R+38),ortho=[-dir[1],dir[0]];
  html+=seg(a,b,'stroke="white" stroke-width="7"')+seg(a,b,'stroke="#ce6406" stroke-width="4"')+circle(b,12,'#b4530c','data-grab="sink"');
  html+='<path d="M-7 0H7M-3-4L-7 0 -3 4M3-4L7 0 3 4" fill="none" stroke="white" stroke-width="2" transform="translate('+b.join(' ')+') rotate('+(Math.atan2(dir[1],dir[0])*180/Math.PI)+')"/>';
  html+=txt(plus(plus(b,ortho,dir[1]>.5?-39:39),[0,1],4),'深さ','#994409');
 }
 if(drag?.value)html+=txt([x,y-R-12],drag.value);
 svg.innerHTML=html;
 if(drag?.align?.label)alignment(svg,drag.align,view.canvas);
 return {p,direction,normal,points,widthDirection};
}
export function axisVector(f,space,key){
 return key===4?f.path[0].slice(3):key>0?[1,2,3].map(i=>+(key===i)):space.vec(0,0,1).toArray();
}
export function sinkBy(f,amount){
 return new Vector3().fromArray(f.path[0],3).multiplyScalar(-amount).toArray();
}
