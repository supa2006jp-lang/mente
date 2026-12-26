const ns='http://www.w3.org/2000/svg';
const symbol={align:'┼',normal:'⊥',parallel:'∥',quadrant:'⊕',circleEdge:'○',tangent:'◉',tangentLine:'◉',margin:'↔',spacing:'↔'};
export const inferenceSymbol=kind=>symbol[kind];
const rounded=v=>Math.round(v*10)/10;

export function createInferenceView(host,project){
 const layer=document.createElementNS(ns,'svg'),label=document.createElement('span');
 layer.id='sketch-smart-guides';label.id='sketch-smart-note';
 layer.setAttribute('aria-hidden','true');label.setAttribute('aria-hidden','true');
 const paths=['halo','guides','marks'].map(name=>{
  const p=document.createElementNS(ns,'path');p.setAttribute('class',name);layer.append(p);return p;
 });
 host.append(layer,label);
 const viewport=host.parentElement;
 const obstacles='#reference-plane-control,#sketch-banner,#circle-dimensions,#polygon-dimensions,.sketch-dim-field,.navigation,#snap-controls,.view-cube';
 let content=null,lastLayout='';
 function clear(){
  content=null;lastLayout='';layer.style.display='none';label.hidden=true;
  delete host.dataset.smartSnap;
 }
 function paint(){
  if(!content)return;
  const {lines,tip}=content;
  let d='',marks='';
  const seen=new Set();
  for(const segment of lines){
   const [a,b]=segment.map(project);
   if(Math.hypot(a.x-b.x,a.y-b.y)<1)continue;
   d+='M'+rounded(a.x)+' '+rounded(a.y)+'L'+rounded(b.x)+' '+rounded(b.y);
   for(const p of [a,b]){
    const k=rounded(p.x)+' '+rounded(p.y);
    if(!seen.has(k))marks+='M'+k+'m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0';
    seen.add(k);
   }
  }
  if(paths[0].getAttribute('d')!==d){
   paths[0].setAttribute('d',d);paths[1].setAttribute('d',d);paths[2].setAttribute('d',marks);
  }
  const p=project(tip),w=label.offsetWidth,h=label.offsetHeight,frame=host.getBoundingClientRect();
  const signature=[p.x,p.y,w,h,frame.width,frame.height].join(',');
  if(signature===lastLayout)return;
  lastLayout=signature;
  const occupied=[...viewport.querySelectorAll(obstacles)].filter(n=>n.getClientRects().length).map(n=>n.getBoundingClientRect());
  const top=p.y-h-25,bottom=p.y+25,left=p.x-w-22,right=p.x+22;
  const positions=[[p.x-w/2,top],[left,top],[right,top],[p.x-w/2,bottom],[left,bottom],[right,bottom],[left,p.y-h/2],[right,p.y-h/2]];
  const [x,y]=positions.find(([x,y])=>x>4&&y>4&&x+w<frame.width-4&&y+h<frame.height-4&&
   occupied.every(r=>x+w+5<=r.left-frame.left||x-5>=r.right-frame.left||y+h+5<=r.top-frame.top||y-5>=r.bottom-frame.top))||
   [Math.max(5,Math.min(frame.width-w-5,p.x-w/2)),top>=4?top:bottom];
  label.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px)';
 }
 clear();
 return {clear,paint,show(inference,matches,point,world){
  const lines=[],notes=[];
  if(inference?.label){
   notes.push(inference.label);
   for(const [a,b] of inference.guides){
    // A single-axis match can also take an independent width/height snap.
    const end=inference.kind==='align'?point:world(b);
    lines.push([world(a),end]);
   }
  }
  for(const ref of matches){
   lines.push(ref.edge.map(world));
   notes.push(ref.label+' '+Number(ref.size.toFixed(5))+' mm');
  }
  if(!notes.length){if(content)clear();return;}
  content={lines,tip:point};lastLayout='';layer.style.display='';label.hidden=false;
  const text=notes.join(' ／ ');
  if(label.textContent!==text)label.textContent=text;
  host.dataset.smartSnap=inference?.kind??'equal';
  paint();
 }};
}
