// Coordinates of mask pixels are measured from the top left. Scan through
// the selected mismatch until one side joins solid and the other joins air.
// This picks the local contour even in a concavity or between two legs.
export function deltaAt({shape,target,w,h},x,y){
 x=Math.floor(x);y=Math.floor(y);
 const inside=(a,b)=>a>=0&&a<w&&b>=0&&b<h;
 const candidates=[];
 if(inside(x,y)&&shape[x+y*w]!==target[x+y*w]){
  for(const axis of [0,1]){
   const step=axis?w:1,id=x+y*w,t=axis?y:x,limit=axis?h:w;
   let a=0,b=0;
   while(t+a>=0&&shape[id+a*step]===shape[id]&&target[id+a*step]===target[id])a--;
   while(t+b<limit&&shape[id+b*step]===shape[id]&&target[id+b*step]===target[id])b++;
   if(t+a<0||t+b>=limit||shape[id+a*step]===shape[id+b*step])continue;
   const outward=shape[id+a*step]?1:-1,low=t+a+1,high=t+b;
   const from=(shape[id]?outward:-outward)>0?high:low;
   candidates.push({axis,excess:!!shape[id],outward,from,to:from===high?low:high,cross:(axis?x:y)+.5});
  }
 }
 if(!candidates.length)throw Error('輪郭に接する赤か青の部分を、差の中央付近でクリックしてください。');
 candidates.sort((a,b)=>Math.abs(a.from-a.to)-Math.abs(b.from-b.to));
 return candidates[0];
}
function contourPoint(mesh,cal,p){
 const {axis,cross,from}=p,{vertices:v,triangles:t}=mesh,{i,sx,sz,x0,z0}=cal;
 const pos=(j,a)=>a?464-(v[j+2]-z0)*2/sz:(v[j+i]-x0)*2/sx;
 let point=null,error=Infinity;
 // Interpolate on actual projected triangle edges. Setting the depth to the
 // bounding-box centre would miss horns, raised arms or a tilted head.
 for(let j=0;j<t.length;j++){
  const a=t[j]*3,b=t[j%3===2?j-2:j+1]*3;
  const u=pos(a,1-axis),z=pos(b,1-axis);
  if((u>cross)===(z>cross))continue;
  const k=(cross-u)/(z-u),d=Math.abs(pos(a,axis)*(1-k)+pos(b,axis)*k-from);
  if(d<error){error=d;point=[0,1,2].map(n=>v[a+n]*(1-k)+v[b+n]*k);}
 }
 if(!point||error>2)throw Error('輪郭を読み取れません。表示を更新してもう一度選んでください。');
 return point;
}
export function fitPhotoStroke(mesh,cal,selection,strength,radius){
 const {axis,from,to,outward,excess}=selection;
 if(!Number.isFinite(strength)||strength<1||strength>100||!Number.isFinite(radius)||radius<.2||radius>1000)throw Error('補正の強さと範囲を確認してください。');
 const center=contourPoint(mesh,cal,selection);
 const delta=[0,0,0],n=[0,0,0],idx=axis?2:cal.i;
 const distance=Math.abs(to-from)*(axis?cal.sz:cal.sx)/2;
 n[idx]=outward*(axis?-1:1);
 delta[idx]=n[idx]*(excess?-1:1)*Math.min(distance,radius*.48);
 return {brush:'grab',path:[[...center,...n]],radius,strength:strength/100,delta,follow:true,mirror:false,detail:true,
  name:excess?'輪郭補正 ・ 赤を縮める':'輪郭補正 ・ 青へ広げる'};
}

export function photoPicker(d,view,layer,t,state){
 let diff=null,selection=null;
 const status=()=>d.querySelector('[data-photo-pick]');
 function indicate(error){
  const text=status(),button=d.querySelector('[data-extra="photoApply"]');
  if(button)button.disabled=!selection;
  const marker=layer.querySelector('[data-fit-area]');marker?.remove();
  if(!text)return;
  if(error||!selection){text.textContent=error||'赤か青の部分をクリックしてください。';return;}
  const {axis,cross,from,excess,to}=selection,{cal}=diff;
  const x=(axis?cross:from)/2,y=(axis?from:cross)/2;
  const r=t.photoRadius,move=Math.min(r*.48,Math.abs(to-from)*(axis?cal.sz:cal.sx)/2)*t.photoStrength/100;
  text.textContent=(excess?'赤を縮める':'青へ広げる')+'　移動の目安 '+move.toFixed(2)+' mm';
  const ellipse=document.createElementNS(layer.namespaceURI,'ellipse');
  for(const [k,v] of Object.entries({cx:x,cy:y,rx:r/cal.sx,ry:r/cal.sz,fill:'#fff2',stroke:'#172c43','stroke-width':'2','vector-effect':'non-scaling-stroke','data-fit-area':'1'}))ellipse.setAttribute(k,v);
  layer.append(ellipse);
 }
 function set(data){diff=data;selection=null;indicate();}
 const active=()=>!!(status()&&t.photoDiff&&t.overlay&&layer.style.display!=='none');
 const host=layer.parentElement;
 host.addEventListener('pointerdown',e=>{
  if(!active()||e.button!==0||e.altKey||e.target!==view.canvas&&!layer.contains(e.target))return;
  e.preventDefault();e.stopImmediatePropagation();
  try{
   if(!diff||state().base!==diff.mesh||!state().ready)throw Error('比較が終わってから選択してください。');
   const a=layer.getBoundingClientRect();
   selection=deltaAt(diff,(e.clientX-a.left)*diff.w/a.width,(e.clientY-a.top)*diff.h/a.height);indicate();
  }catch(err){selection=null;indicate(err.message);}
 },true);
 function stroke(){
  if(!active()||!diff||!selection||!state().ready||diff.mesh!==state().base)throw Error('差のある部分を選び直してください。');
  return fitPhotoStroke(diff.mesh,diff.cal,selection,t.photoStrength,t.photoRadius);
 }
 return {set,indicate,stroke};
}
