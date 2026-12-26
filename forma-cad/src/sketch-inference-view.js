const ns='http://www.w3.org/2000/svg';
const symbol={align:'┼',normal:'⊥',parallel:'∥',quadrant:'⊕',circleEdge:'○',tangent:'◉',tangentLine:'◉',margin:'↔',spacing:'↔',symmetry:'◇',edgeSymmetry:'◇'};
export const inferenceSymbol=kind=>symbol[kind];
const rounded=v=>Math.round(v*10)/10;

// On a narrow strip the two targets may be less than a label apart.
// Stagger only the captions; the diamonds stay on the actual CAD points.
function captionOffset(x,y,startX,width,height,tagWidth,placed){
 const left=-tagWidth-14,right=14,room=tagWidth+23;
 const sides=x>width-room||x>room&&x<startX?[left,right]:[right,left];
 const dy=Math.max(14-y,Math.min(0,height-14-y));
 for(const dx of sides)for(const offset of [dy,dy-26,dy+26,dy-52,dy+52]){
  const a=x+dx,b=y+offset;
  if(a<3||a+tagWidth>width-3||b<13||b>height-13)continue;
  if(placed.some(r=>Math.abs(b-r.y)<25&&a<r.x+r.width+4&&a+tagWidth+4>r.x))continue;
  placed.push({x:a,y:b,width:tagWidth});
  return [dx,offset];
 }
 return [sides[0],dy];
}

// A destination visible from the first click, independent of hover feedback.
// Share the dimension layer, so the marker also follows pans and zooms.
export function createRectangleSymmetryGuide(svg,edgeIndex=null){
 const edge=edgeIndex!==null,tagWidth=edge?76:52;
 const group=document.createElementNS(ns,'g');
 group.id=edge?'rectangle-edge-symmetry-'+edgeIndex:'rectangle-symmetry-guide';
 group.classList.add('rectangle-symmetry-guide');group.classList.toggle('edge',edge);group.setAttribute('hidden','');
 group.innerHTML=`<g class="edge-normal" hidden><path class="under"/><path class="normal"/><circle r="3.4"/></g>
  <path class="halo"/><path class="diagonal"/>
  <g class="pivot"><circle r="5"/><path d="M-3 0H3M0 -3V3"/></g>
  <g class="opposite"><path d="M0 -8L8 0L0 8L-8 0Z"/><circle r="2.5"/>
   <g class="tag"><rect width="${tagWidth}" height="21" rx="5" y="-10.5"/><text x="${tagWidth/2}" y="4" text-anchor="middle">${edge?'辺の点対称':'点対称'}</text></g>
  </g>`;
 svg.append(group);
 const [guide,halo,line,pivot,target]=group.children,tag=target.querySelector('.tag');
 const [under,normal,foot]=guide.children;
 let last='';
 return (start,tip,active,width,height,placed=[],side=null)=>{
  if(!tip||tip.x<0||tip.x>width||tip.y<0||tip.y>height){
   if(last){group.setAttribute('hidden','');last='';}
   return;
  }
  const x=rounded(tip.x),y=rounded(tip.y);
  const d='M'+rounded(start.x)+' '+rounded(start.y)+'L'+x+' '+y;
  const [dx,dy]=active?[0,0]:captionOffset(x,y,start.x,width,height,tagWidth,placed);
  // The normal, rim diagonal and pivot are projected from the original
  // geometry on every view change. None of them depends on cursor height.
  const span=side?.end?Math.hypot(side.end.x-side.foot.x,side.end.y-side.foot.y):0;
  const perpendicular=span>8?'M'+rounded(side.foot.x)+' '+rounded(side.foot.y)+'L'+rounded(side.end.x)+' '+rounded(side.end.y):'';
  const key=[d,dx,dy,active,perpendicular,side?.rim].join('/');
  if(last===key)return;
  last=key;
  group.removeAttribute('hidden');group.classList.toggle('snapped',active);
  group.classList.toggle('rim',!!side?.rim);
  guide.toggleAttribute('hidden',!perpendicular);
  if(perpendicular){
   for(const path of [under,normal])path.setAttribute('d',perpendicular);
   foot.toggleAttribute('hidden',!side.rim||span<14);
   foot.setAttribute('cx',rounded(side.foot.x));foot.setAttribute('cy',rounded(side.foot.y));
  }
  for(const p of [halo,line])p.setAttribute('d',d);
  pivot.setAttribute('transform','translate('+rounded((start.x+tip.x)/2)+' '+rounded((start.y+tip.y)/2)+')');
  target.setAttribute('transform','translate('+x+' '+y+')');
  tag.setAttribute('transform','translate('+dx+' '+dy+')');
 };
}

export function createInferenceView(host,project){
 const layer=document.createElementNS(ns,'svg'),label=document.createElement('span');
 layer.id='sketch-smart-guides';label.id='sketch-smart-note';
 layer.setAttribute('aria-hidden','true');label.setAttribute('aria-hidden','true');
 const paths=['halo','guides','marks'].map(name=>{
  const p=document.createElementNS(ns,'path');p.setAttribute('class',name);layer.append(p);return p;
 });
 host.append(layer,label);
 const viewport=host.parentElement;
 const obstacles='#reference-plane-control,#sketch-banner,#circle-dimensions,#polygon-dimensions,.sketch-dim-field,.navigation,#snap-controls,.view-cube,.rectangle-symmetry-guide:not([hidden]) .opposite';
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
    const end=inference.kind==='align'||inference.kind==='edgeSymmetry'&&b===inference.uv?point:world(b);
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
