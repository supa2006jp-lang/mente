import * as T from 'three';
import {bufferOf,diagramColor,destroyTree} from './trial-view.js';
import {diagramLayout,guidePage,stepNo} from './trial-guide-plan.js';

const INK='#112e40',TEAL='#006d78',MUTED='#446578',RULE='#d5e3e8',PALE='#eff5f7';
const font='"Yu Gothic UI","Meiryo","Noto Sans JP",sans-serif';
const color=i=>'#'+diagramColor(i).toString(16).padStart(6,'0');
function type(ctx,text,x,y,size,width,weight=500,fill=INK,align='left'){
 ctx.font=weight+' '+size+'px '+font;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=fill;
 let label=String(text);
 if(ctx.measureText(label).width>width){
  const chars=Array.from(label);while(chars.length&&ctx.measureText(chars.join('')+'…').width>width)chars.pop();
  label=chars.join('')+'…';
 }
 ctx.fillText(label,x,y);
}
function textPair(c,text,x,y,size,width,tone=INK,weight=500){
 c.font=weight+' '+size+'px '+font;
 const chars=Array.from(text);
 let cut=0;
 while(cut<chars.length&&c.measureText(chars.slice(0,cut+1).join('')).width<=width)cut++;
 if(cut<chars.length&&text.includes(' ')){
  const split=chars.slice(0,cut).lastIndexOf(' ');if(split>cut*.55)cut=split;
 }
 type(c,chars.slice(0,cut).join(''),x,y,size,width,weight,tone);
 if(cut<chars.length)type(c,chars.slice(cut).join('').trim(),x,y+size*1.35,size,width,weight,tone);
}
function panel(c,x,y,w,h,fill,r=18){
 c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
}
function path(c,points,width,stroke,dash=[]){
 c.save();c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.strokeStyle=stroke;c.setLineDash(dash);
 c.beginPath();for(const [x,y] of points)c.lineTo(x,y);c.stroke();c.restore();
}
function marker(c,x,y,index,r=34){
 c.fillStyle=INK;c.strokeStyle='white';c.lineWidth=5;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.stroke();
 type(c,stepNo(index),x,y+1,r*.83,r*1.8,700,'#fff','center');
}
function arrow(c,from,to){
 const dx=to[0]-from[0],dy=to[1]-from[1],len=Math.hypot(dx,dy);if(len<4)return;
 const v=[dx/len,dy/len],pos=(t,k=0)=>[from[0]+t*dx-v[1]*k,from[1]+t*dy+v[0]*k];
 const a=pos(.23),b=pos(.84),head=Math.min(20,len*.19);
 for(const [width,stroke] of [[17,'#ffffff'],[9,'#c6541f']]){
  path(c,[a,b],width,stroke);
  path(c,[pos(.84-head/len,head*.57),b,pos(.84-head/len,-head*.57)],width,stroke);
 }
}
const middle=p=>p.low.map((v,k)=>(v+p.high[k])/2);

export function guideRenderer(parts){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
 const scene=new T.Scene(),model=new T.Group(),camera=new T.OrthographicCamera();
 camera.up.set(0,0,1);const view=new T.Vector3(1.15,-1.8,1.06).normalize();
 const right=camera.up.clone().crossVectors(camera.up,view).normalize();
 const up=view.clone().cross(right).normalize();
 const sun=new T.DirectionalLight(0xffffff,2.15);sun.position.set(-2,3.8,4);
 camera.add(sun);scene.add(model,camera,new T.HemisphereLight(0xffffff,0xc3d6e3,1.55));
 const meshes=new Map();
 try{
  for(const part of parts){
   const g=bufferOf(part),m=new T.Mesh(g,new T.MeshStandardMaterial({flatShading:true,roughness:.78,side:T.DoubleSide}));
   if(part.triangles.length<150000){
    const edges=new T.EdgesGeometry(g,26);
    m.add(new T.LineSegments(edges,new T.LineBasicMaterial({transparent:true,opacity:.5,color:0x163b4c})));
   }
   model.add(m);meshes.set(part.id,m);
  }
 }catch(e){dispose();throw e;}
 function dispose(){destroyTree(scene);renderer.dispose();renderer.forceContextLoss();}
 function render(c,steps,offsets,active,x,y,w,h){
  for(const m of meshes.values())m.visible=false;
  const range=new T.Box3(),p=new T.Vector3(),bounds=new T.Box3();
  for(const s of steps){
   const mesh=meshes.get(s.id);mesh.visible=true;
   mesh.material.color.setHex(active.has(s.id)?diagramColor(s.index):0xb1c3cb);
   mesh.position.fromArray(offsets.get(s.id)||[0,0,0]);
   for(const i of [0,1])for(const j of [0,1])for(const k of [0,1]){
    p.set((i?s.high:s.low)[0],(j?s.high:s.low)[1],(k?s.high:s.low)[2]).add(mesh.position);
    bounds.expandByPoint(p);
    range.expandByPoint(new T.Vector3(p.dot(right),p.dot(up),p.dot(view)));
   }
  }
  const span=range.getSize(new T.Vector3()),mid=range.getCenter(new T.Vector3());
  const center=right.clone().multiplyScalar(mid.x).addScaledVector(up,mid.y).addScaledVector(view,mid.z);
  const reach=Math.max(.1,bounds.getSize(new T.Vector3()).length()),scale=Math.max(span.x/w,span.y/h,.000001)*1.04;
  camera.position.copy(center).addScaledVector(view,reach*2);camera.lookAt(center);
  camera.near=reach*.01;camera.far=reach*4;camera.top=h*.5*scale;camera.bottom=-camera.top;camera.right=w*.5*scale;camera.left=-camera.right;
  camera.updateProjectionMatrix();renderer.setSize(Math.round(w),Math.round(h),false);
  renderer.render(scene,camera);c.drawImage(renderer.domElement,x,y,w,h);
  const project=xyz=>{
   const v=new T.Vector3(...xyz).project(camera);
   return [x+(v.x+1)*.5*w,y+(1-v.y)*.5*h];
  };
  return step=>{
   const position=middle(step),delta=offsets.get(step.id)||[0,0,0];
   return {from:project(position.map((n,i)=>n+delta[i])),to:project(position)};
  };
 }
 function page(steps,n,name){
  const {first,end,batch,pages}=guidePage(steps,n);
  const canvas=document.createElement('canvas');canvas.width=1680;canvas.height=2376;
  const c=canvas.getContext('2d',{alpha:false});
  c.fillStyle='#fff';c.fillRect(0,0,1680,2376);
  panel(c,0,0,1680,15,TEAL,0);
  type(c,'FORMA CAD    /    ASSEMBLY GUIDE',74,78,25,1050,750,TEAL);
  type(c,'組み立て説明書',74,158,66,930,730);
  type(c,name,77,234,32,1230,560,MUTED);
  type(c,String(n+1).padStart(2,'0')+' / '+String(pages).padStart(2,'0'),1600,143,45,350,700,INK,'right');
  type(c,'ページ  /  PAGE',1600,204,24,320,620,MUTED,'right');
  panel(c,72,293,1040,719,PALE,24);
  type(c,'分解図   /   EXPLODED VIEW',108,345,27,875,720,TEAL);
  const active=new Set(batch.map(s=>s.id)),offsets=diagramLayout(steps,first,end);
  const project=render(c,steps.slice(0,end),offsets,active,190,397,796,564);
  const leaders=new Map();
  for(const side of [-1,1]){
   const group=batch.map(step=>({step,...project(step)})).filter(item=>(item.from[0]<585?-1:1)===side).sort((a,b)=>a.from[1]-b.from[1]);
   let last=372;
   group.forEach(({step,from},index)=>{
    const yy=Math.min(946-(group.length-index-1)*89,Math.max(last+89,from[1]));
    const xx=side<0?135:1048;last=yy;
    leaders.set(step.id,{from,xx,yy});
   });
  }
  for(const step of batch){
   const {from,xx,yy}=leaders.get(step.id),target=project(step).to;
   path(c,[from,target],3,'#718a97',[9,9]);
   const pts=[from,[xx+(xx<585?60:-60),yy],[xx,yy]];
   path(c,pts,8,'white');path(c,pts,3,INK);
   c.fillStyle=INK;c.beginPath();c.arc(...from,6,0,Math.PI*2);c.fill();
   marker(c,xx,yy,step.index);
  }
  panel(c,1136,293,472,719,'#f5f8f9',24);
  type(c,'完成形   /   ASSEMBLED',1166,345,25,415,720,TEAL);
  render(c,steps,new Map(),new Set(steps.map(s=>s.id)),1171,405,405,324);
  path(c,[[1170,778],[1572,778]],2,RULE);
  type(c,steps.length+' 部品   /   '+steps.length+(steps.length===1?' PART':' PARTS'),1170,824,31,405,700);
  type(c,'番号順に取り付けます。',1170,893,25,407,560);
  type(c,'Follow the numbered steps.',1170,941,24,410,520,MUTED);
  type(c,'組み立て手順   /   STEPS',74,1083,32,990,740);
  type(c,'組み込み済みの部品はグレー  /  Fitted parts in grey',1603,1084,23,860,520,MUTED,'right');
  path(c,[[72,1131],[1608,1131]],3,INK);
  const rowH=batch.length===3?353:batch.length===2?478:630;
  for(const [j,step] of batch.entries()){
   const top=1136+j*rowH,cy=top+rowH/2;
   marker(c,121,cy,step.index,41);
   const dy=Math.min(rowH-70,416);
   const stage=steps.slice(0,step.index+1);
   const locations=diagramLayout(steps,step.index,step.index+1);
   const shot=render(c,stage,locations,new Set([step.id]),190,cy-dy/2,467,dy);
   if(step.index){const {from,to}=shot(step);arrow(c,from,to);}
   const left=712,y=cy-119;
   panel(c,left,y-14,14,79,color(step.index),6);
   type(c,(step.code?step.code+'　':'')+step.ja,left+34,y+4,39,792,740);
   type(c,(step.code?step.code+'   ':'')+step.en,left+34,y+53,29,794,650,TEAL);
   textPair(c,step.instructions[0],left,y+117,30,874,INK,620);
   textPair(c,step.instructions[1],left,y+199,26,874,MUTED);
   path(c,[[72,top+rowH],[1608,top+rowH]],2,RULE);
  }
  const warn=batch.some(s=>s.blockers.length);
  if(warn){
   type(c,'干渉の可能性あり。取り付け方向を確認してください。',76,2234,24,1490,620,'#944d20');
   type(c,'Check the insertion path for possible interference.',76,2273,23,1490,540,'#944d20');
  }
  type(c,'位置・方向の目安　／　縮尺は任意',76,2326,22,646,600,MUTED);
  type(c,'Illustrative assembly sequence. Not to scale.',1603,2326,22,875,540,MUTED,'right');
  return canvas;
 }
 return {page,dispose};
}
