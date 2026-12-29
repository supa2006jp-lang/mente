import {sketchFreedom} from './sketch-freedom.js';

const blue='#135d91',orange='#b94606',green='#087760';
const pt=(x,y)=>x.toFixed(1)+' '+y.toFixed(1);

export function installSketchFreedom({camera,canvas,switchLabel,getFeatures,canUse,notify,suggest}){
 const button=document.createElement('button'),overlay=document.createElement('div');
 button.type='button';button.id='sketch-freedom';button.textContent='拘束不足';
 button.title='固定された点と、まだ動ける点の方向を表示します。';
 button.style.cssText='font:inherit;white-space:nowrap;padding:3px 7px;border:1px solid #82a9bd;border-radius:6px';
 switchLabel.after(button);
 overlay.id='sketch-freedom-overlay';overlay.hidden=true;
 overlay.style.cssText='position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:6';
 overlay.innerHTML='<svg width="100%" height="100%" aria-hidden="true" style="position:absolute;inset:0;pointer-events:none"></svg>'+
 '<div role="status" style="position:absolute;left:10px;top:72px;max-width:calc(100% - 24px);padding:6px 10px;line-height:1.6;font-size:12px;background:#fffffff2;color:#163e54;border:1px solid #aac5d1;border-radius:7px;box-shadow:0 1px 5px #071e3314"><b></b><br><span style="color:'+orange+'">橙 ↔ 動く</span>　<span style="color:'+blue+'">青 ◇ 一方向</span>　<span style="color:'+green+'">緑 ■ 固定</span></div>';
 canvas.parentElement.append(overlay);
 const suggestButton=document.createElement('button');suggestButton.id='sketch-auto-constraints';suggestButton.type='button';
 suggestButton.style.cssText='pointer-events:auto;display:block;margin-top:4px;padding:3px 8px;border-radius:6px;background:#006a79;color:#fff;border:0;font:inherit';
 suggestButton.textContent='自動拘束を提案';suggestButton.onclick=suggest;overlay.lastChild.append(suggestButton);
 const svg=overlay.firstChild,summary=overlay.querySelector('b');
 let active=false,source,result,signature='',lastVisible;
 function mark(){
  button.setAttribute('aria-pressed',String(active));
  button.style.background=active?'#006c81':'#fff';button.style.color=active?'#fff':'#20425a';
 }
 mark();
 function clear(){
  overlay.hidden=true;source=result=null;signature='';svg.replaceChildren();
 }
 function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!(w&&h))return;
  const sig=[w,h,...camera.projectionMatrix.elements,...camera.matrixWorldInverse.elements].join();
  if(sig===signature&&!overlay.hidden)return;
  signature=sig;overlay.hidden=false;
  const project=p=>{const q=p.clone().project(camera);return [(1+q.x)*w/2,(1-q.y)*h/2,q.z];};
  const paths=[[],[],[]],pins=[],seen=new Set(),arrows=[];
  let count=0,limited=false;
  for(const {points,edges,radius} of result.shapes){
   const screen=points.map(node=>project(node.p));
   for(const [a,b] of edges){
    const type=Math.max(points[a].dirs.length,points[b].dirs.length);
    paths[type].push('M'+pt(...screen[a])+'L'+pt(...screen[b]));
   }
   if(radius){
    const {p,basis,dirs}=points[0];
    for(let i=0;i<64;i++){
     const a=i*Math.PI/32;
     paths[dirs.length].push((i?'L':'M')+pt(...project(p.clone().addScaledVector(basis.u,Math.cos(a)*radius).addScaledVector(basis.v,Math.sin(a)*radius))));
    }
    paths[dirs.length].push('Z');
   }
   for(const [i,node] of points.entries()){
    const [x,y,z]=screen[i],m=node.dirs.length,color=[green,blue,orange][m];
    if(x<0||x>w||y<0||y>h||z< -1||z>1)continue;
    const key=[Math.round(x),Math.round(y),m].join();
    if(seen.has(key))continue;
    seen.add(key);count++;
    if(count>1300){limited=true;continue;}
    if(!m)pins.push('<rect x="'+(x-4)+'" y="'+(y-4)+'" width="8" height="8" fill="'+color+'"/>');
    else if(m===1)pins.push('<path d="M'+pt(x,y-5)+'l5 5 -5 5 -5 -5Z" fill="'+color+'"/>');
    else pins.push('<circle cx="'+x+'" cy="'+y+'" r="4" fill="'+color+'"/>');
    if(count>180&&m){limited=true;continue;}
    for(const [u,v] of node.dirs){
     const end=project(node.p.clone().addScaledVector(node.basis.u,u).addScaledVector(node.basis.v,v));
     const dx=end[0]-x,dy=end[1]-y;
     if(Math.hypot(dx,dy)<.00001)continue;
     arrows.push('<path transform="translate('+pt(x,y)+') rotate('+Math.atan2(dy,dx)*180/Math.PI+')" stroke="'+color+'" d="M-16 0H16M-11 -4l-5 4 5 4M11 -4l5 4 -5 4"/>');
    }
   }
  }
  const outlines=paths.map((p,i)=>p.length?'<path stroke="'+[green,blue,orange][i]+'" d="'+p.join('')+'"/>':'').join('');
  const lines=outlines+arrows.join('');
  svg.setAttribute('viewBox','0 0 '+w+' '+h);
  svg.innerHTML='<g fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'+
   '<g stroke-width="4.9" opacity=".92">'+lines.replaceAll(/stroke="#[a-f0-9]+"/g,'stroke="#ffffff"')+'</g>'+lines+'</g><g stroke="#fff" stroke-width="1.4">'+pins.join('')+'</g>';
  summary.textContent='動ける点 '+result.free+' / '+result.total+'（端点・中心）'+(result.omitted?'　対象外 '+result.omitted+' 図形':'')+(limited?'　密集時は一部を省略':'');
  overlay.dataset.free=String(result.free);overlay.dataset.total=String(result.total);
 }
 function sync(){
  const data=getFeatures();
  if(lastVisible!==data){lastVisible=data;button.hidden=!data.some(f=>f.kind==='sketch'&&!f.groupHidden);}
  if(!active)return;
  if(button.hidden){active=false;mark();clear();return;}
  if(!canUse()){overlay.hidden=true;return;}
  if(source!==data){
   try{result=sketchFreedom(data);source=data;signature='';}
   catch(e){active=false;mark();clear();notify(e.message);return;}
  }
  draw();
 }
 button.onclick=()=>{active=!active;mark();if(!active)clear();else sync();};
 return {sync,get active(){return active;}};
}
