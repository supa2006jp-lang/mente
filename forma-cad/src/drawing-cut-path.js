// Cutting lines use the parent view's drawing coordinates (positive y down).
// A change of depth is stored relative to the first station, so the entire
// polyline can move without changing the distances between its planes.
const near=1e-6;
export const dot2=(p,v)=>p[0]*v[0]+p[1]*v[1];
export function cutAxes(section){
 if(section.orientation==='angled'){
  const r=section.angle*Math.PI/180,x=Math.cos(r),y=Math.sin(r);
  return {along:[x,-y],across:[y,x]};
 }
 return section.orientation==='vertical'?{along:[0,1],across:[1,0]}:{along:[1,0],across:[0,1]};
}

export function validCutPath(s){
 const finite=n=>Number.isFinite(n)&&Math.abs(n)<=1e6;
 if(!s||!['vertical','horizontal','angled'].includes(s.orientation)||!finite(s.coordinate))return false;
 if(s.orientation==='angled')return Number.isFinite(s.angle)&&s.angle>=0&&s.angle<180&&s.steps===undefined;
 if(s.steps===undefined)return true;
 return Array.isArray(s.steps)&&s.steps.length>0&&s.steps.length<=15&&s.steps.every((t,i,all)=>{
  const prev=all[i-1];
  return t&&finite(t.at)&&finite(t.offset)&&finite(s.coordinate+t.offset)&&
   (!prev||t.at-prev.at>near)&&Math.abs(t.offset-(prev?.offset??0))>near;
 });
}

export function cutOffset(s,station){
 let depth=0;
 for(const step of s.steps??[]){
  if(step.at>station)break;
  depth=step.offset;
 }
 return depth;
}
export function cutPosition(s,p){
 const {along,across}=cutAxes(s);
 return dot2(across,p)-cutOffset(s,dot2(along,p));
}
export function cutFromPoints(view,mode,points,reverse=false){
 if(!points?.length||points.some(p=>!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)))
  throw Error('切断線の位置を選んでください。');
 if(mode==='angled'){
  if(points.length!==2)throw Error('同じ図の2点目を選んでください。');
  const [a,b]=points,dx=b[0]-a[0],dy=b[1]-a[1];
  if(Math.hypot(dx,dy)<.001)throw Error('少し離れた2点を選んでください。');
  const angle=(Math.atan2(-dy,dx)*180/Math.PI+180)%180;
  const s={view,orientation:'angled',angle,reverse};
  return {...s,coordinate:dot2(cutAxes(s).across,a)};
 }
 const orientation=mode.replace('step-','');
 const s={view,orientation,reverse}, {along,across}=cutAxes(s);
 if(!mode.startsWith('step-'))return {...s,coordinate:dot2(points[0],across)};
 if(points.length<2||points.length>16)throw Error('通したい穴の中心を2〜16点選んでください。');
 const spots=points.map(p=>({at:dot2(p,along),depth:dot2(p,across)})).sort((a,b)=>a.at-b.at);
 const steps=[],coordinate=spots[0].depth;
 for(let i=1;i<spots.length;i++){
  const a=spots[i-1],b=spots[i];
  if(b.at-a.at<.001)throw Error('同じ位置で折り返せません。「段付き」の縦・横を切り替えてください。');
  if(Math.abs(a.depth-b.depth)>.0001)steps.push({at:(a.at+b.at)/2,offset:b.depth-coordinate});
 }
 return {...s,coordinate,...(steps.length?{steps}:{})};
}

// Intersect the infinite trace with the view rectangle in model units.
// For stepped cuts each transition lies midway between adjacent picks.
export function cutTrace(section,box,extend=0){
 const {along,across}=cutAxes(section),c=section.coordinate;
 const point=(u,delta=0)=>[0,1].map(i=>along[i]*u+across[i]*(c+delta));
 let lo=-Infinity,hi=Infinity;
 for(let d=0;d<2;d++){
  if(Math.abs(along[d])<1e-9)continue;
  const a=(box[d]-across[d]*c)/along[d],b=a+box[d+2]/along[d];
  lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));
 }
 if(hi-lo<=near)return [];
 let delta=cutOffset(section,lo);
 const path=[point(lo-extend,delta)];
 for(const {at,offset} of section.steps??[]){
  if(at<=lo||at>=hi)continue;
  path.push(point(at,delta),point(at,offset));delta=offset;
 }
 path.push(point(hi+extend,delta));
 return path;
}

export function cutLineSVG(section,index,view,box,map){
 const path=cutTrace(section,box,2/view.scale).map(map);
 if(!path.length)return '';
 const {across,along}=cutAxes(section),dir=section.reverse?-1:1;
 const ends=[path[0],path.at(-1)],letter=String.fromCharCode(65+index);
 const arrow=(p,i)=>{
  const at=(d,t=0)=>[p[0]+dir*across[0]*d-across[1]*t,p[1]+dir*across[1]*d+across[0]*t].join(' ');
  return '<path d="M '+at(0)+' L '+at(6)+'"/><path d="M '+at(6)+' L '+at(4,-.8)+' L '+at(4,.8)+' Z" fill="#24455b"/>'+
   '<text x="'+(p[0]+(i?1:-1)*along[0]*2.8+dir*across[0]*4.8)+'" y="'+(p[1]+(i?1:-1)*along[1]*2.8+dir*across[1]*4.8+1.2)+'" fill="#24455b" text-anchor="middle" stroke="none" font-size="3.5">'+letter+'</text>';
 };
 const d='M '+path.map(p=>p.join(' ')).join(' L ');
 return '<g data-section="'+section.id+'" stroke="#24455b" stroke-width=".35" fill="none">'+
  '<path stroke-dasharray="7 1 1 1" d="'+d+'"/>'+ends.map(arrow).join('')+'</g>';
}
