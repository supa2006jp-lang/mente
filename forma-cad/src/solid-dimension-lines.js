import {worldPoint} from './frames.js';
import {edgeDistance,localPoint,mm} from './hole-layout.js';
import {samePlaneHoles} from './solid-hole-tools.js';

const svgNS='http://www.w3.org/2000/svg';
export function edgeFoot(ref,uv){
 const distance=edgeDistance(ref,uv);
 return uv.map((v,i)=>v-distance*ref.n[i]);
}
export function centerDistance(uv,anchor,length){
 const delta=uv.map((v,i)=>v-anchor[i]),old=Math.hypot(...delta);
 if(!Number.isFinite(length)||length<.001||length>100000||old<1e-6)throw Error('穴の中心間距離を 0.001 ～ 100000 mm で指定してください。');
 return delta.map((v,i)=>anchor[i]+length*v/old);
}

// Screen-space drafting. Geometry follows the part and camera, while the
// dimensions stay readable at any zoom. Never use projected lengths as mm.
export function dimensionLines({ctx,f,edit,placement,inputs,root,hint,readUV,set,fail,inspect}){
 const {host,project}=placement,doc=host.ownerDocument;
 const layer=doc.createElement('div'),svg=doc.createElementNS(svgNS,'svg');
 layer.className='solid-dim-layer';svg.setAttribute('aria-hidden','true');layer.append(svg);
 const point=uv=>project(edit.world(worldPoint(edit.face,uv)));
 const row=doc.createElement('label'),select=doc.createElement('select');
 const rows=samePlaneHoles(ctx,f),candidates=rows.filter(r=>r.id!==f.id);
 const pose=rows.find(r=>r.id===f.id)?.pose.clone().invert();
 const inv=c=>localPoint({face:edit.face,point:c.point.clone().applyMatrix4(pose)});
 if(candidates.length){
  const origin=edit.world(edit.point);
  candidates.sort((a,b)=>a.point.distanceTo(origin)-b.point.distanceTo(origin));
  for(const item of candidates)select.add(new doc.defaultView.Option(item.label,item.id));
  select.add(new doc.defaultView.Option('表示しない',''));
  select.setAttribute('aria-label','中心間距離の基準穴');select.dataset.distanceFrom='';
  row.className='solid-field solid-centres';row.append('基準穴',select);root.insertBefore(row,hint);
  select.onchange=()=>{signature='';sync();};
 }
 function reference(){
  const item=candidates.find(r=>r.id===select.value);
  return item?inv(item):null;
 }
 const lines=[];
 let signature='',paused=false;
 for(const [i,name] of ['U','V','center'].entries()){
  if(i===2&&!candidates.length)break;
  const path=doc.createElementNS(svgNS,'path'),box=doc.createElement('label'),input=doc.createElement('input');
  path.dataset.line=name;svg.append(path);
  input.type='number';input.min=i===2?.001:0;input.max=100000;input.step='any';input.required=true;
  input.setAttribute('aria-label',i===2?'図上で中心間距離を変更 (mm)':'図上で'+name+'の端からの距離を変更 (mm)');
  input.dataset.dimensionLine=name;
  box.className='solid-dim-value';box.append(i===2?'芯々':name,input,'mm');layer.append(box);
  box.onpointerdown=e=>e.stopPropagation();
  box.onclick=e=>e.stopPropagation();
  input.onfocus=()=>input.select();
  input.onkeydown=e=>{
   if(e.key==='Escape'){e.stopPropagation();input.blur();sync();}
   else if(e.key==='Enter'&&!e.isComposing){e.preventDefault();e.stopPropagation();inspect();}
  };
  input.oninput=()=>{
   if(paused)return;
   if(i<2){
    const peer=inputs[i].input;peer.value=input.value;
    peer.dispatchEvent(new doc.defaultView.Event('input'));return;
   }
   const anchor=reference();if(!anchor)return;
   try{set(centerDistance(readUV(),anchor,input.valueAsNumber));}
   catch(e){fail(e);}
  };
  input.onblur=()=>{if(!input.checkValidity())set(readUV());};
  lines.push({path,box,input});
 }
 host.append(layer);
 function sync(){
  const uv=readUV(),anchor=reference();
  for(const [i,{input}] of lines.entries()){
   if(input===doc.activeElement)continue;
   if(i===2&&anchor)input.value=String(mm(Math.hypot(uv[0]-anchor[0],uv[1]-anchor[1])));
   else if(i<2)input.value=String(mm(edgeDistance(edit.refs[inputs[i].ref.value],uv)));
  }
  signature='';update();
 }
 function update(){
  if(layer.hidden||!layer.isConnected)return;
  const uv=readUV(),p=point(uv),anchor=reference();
  const ends=inputs.map(({ref})=>point(edgeFoot(edit.refs[ref.value],uv)));
  if(anchor)ends.push(point(anchor));
  const menu=root.closest('#measurement')?.getBoundingClientRect();
  const key=[host.clientWidth,host.clientHeight,p.x,p.y,p.z,...ends.flatMap(p=>[p.x,p.y]),
   menu?.x,menu?.y,menu?.width,menu?.height].map(n=>Math.round(n*20)).join('/');
  if(key===signature)return;
  signature=key;
  const taken=[],bounds=host.getBoundingClientRect();
  const blocked=menu?[menu]:[];
  for(const element of host.parentElement.querySelectorAll('#snap-controls,.view-cube,#reference-plane-control,.navigation,.solid-hole-handles button')){
   if(!element.hidden&&element.getClientRects().length)blocked.push(element.getBoundingClientRect());
  }
  const behind=(x,y)=>blocked.some(r=>x+bounds.x+56>=r.left&&x+bounds.x-56<=r.right&&y+bounds.y+19>=r.top&&y+bounds.y-19<=r.bottom);
  for(const [i,{path,box}] of lines.entries()){
   const a=ends[i],d=a?Math.hypot(p.x-a.x,p.y-a.y):0;
   if(!a||Math.abs(p.z)>1||d<.1){box.hidden=true;path.removeAttribute('d');continue;}
   const dx=(p.x-a.x)/d,dy=(p.y-a.y)/d;
   const nx=-dy,ny=dx;
   // Leave room for the U/V drag arrows, even on very short dimensions.
   const offset=i===0?-35:i===1?35:-52;
   const xyz=(along,across)=>[a.x+dx*along+nx*across,a.y+dy*along+ny*across];
   const pt=(along,cross)=>xyz(along,cross).map(n=>n.toFixed(1)).join(' ');
   let commands='M'+pt(0,0)+'L'+pt(0,offset)+'L'+pt(d,offset)+'L'+pt(d,0);
   for(const u of [0,d])commands+='M'+pt(u-3,offset-4)+'L'+pt(u+3,offset+4);
   let x,y,found=false;
   const w=host.clientWidth,h=host.clientHeight;
   for(const [t,l] of [[.5,offset],[.5,-offset],[.7,offset],[.3,offset],[.3,offset*2],[.7,-offset*2],[.5,offset*2.5],[1,offset*3],[1,-offset*3]]){
    [x,y]=xyz(t*d,l);
    if(x<53||y<17||x>w-53||y>h-17||behind(x,y)||Math.hypot((p.x-x)*.65,p.y-y)<45||
     taken.some(b=>Math.abs(b.x-x)<106&&Math.abs(b.y-y)<32))continue;
    found=true;break;
   }
   if(!found){x=Math.min(w-52,Math.max(52,x));y=Math.min(h-16,Math.max(16,y));}
   const half=xyz(d/2,offset);
   if(Math.hypot(half[0]-x,half[1]-y)>2)commands+='M'+half.join(' ')+'L'+x+' '+y;
   path.setAttribute('d',commands);box.hidden=false;
   box.style.left=x+'px';box.style.top=y+'px';taken.push({x,y});
  }
 }
 return {sync,update,dispose:()=>layer.remove(),hide:v=>{layer.hidden=v;if(!v)update();},
  pause:v=>{paused=v;for(const {input} of lines)input.disabled=v;}};
}
