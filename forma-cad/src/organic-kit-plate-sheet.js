// Plan view of the actual packed geometry, with the same identifiers as
// the assembly sheet. Number tags are independent of insertion order.
const ink='#173949',teal='#0c7165',muted='#46626d';
const num=i=>String(i).padStart(2,'0');
const size=910;
export function plateKeys(scene,outputs,plate,index,pitch){
 const ids=new Set(plate.placements.flatMap(p=>p.members)),shift=index*pitch;
 const items=scene.parts.filter(p=>ids.has(p.id)).map(p=>{
  const item=outputs[p.i];
  if(!item||item.id!==p.id)throw Error('印刷用の部品番号を照合できません。');
  const v=item.vertices;
  let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity;
  for(let i=0;i<v.length;i+=3){
   l=Math.min(l,v[i]-shift);r=Math.max(r,v[i]-shift);b=Math.min(b,v[i+1]);t=Math.max(t,v[i+1]);
  }
  return {l,r,b,t,shape:item,text:p.mark?.text||num(p.i+1),cut:!!p.mark?.cut,shift};
 });
 if(!items.length||items.length!==ids.size)throw Error('配置図の部品数が一致しません。');
 const min=Math.min(...items.map(p=>p.l)),max=Math.max(...items.map(p=>p.r));
 const bottom=Math.min(...items.map(p=>p.b)),top=Math.max(...items.map(p=>p.t));
 const scale=(size-100)/Math.max(58,top-bottom,max-min);
 const x=v=>size*.5+(v-(min+max)*.5)*scale,y=v=>size*.5-(v-(top+bottom)*.5)*scale;
 for(const p of items){p.cx=x((p.l+p.r)*.5);p.cy=y((p.b+p.t)*.5);}
 return {items,x,y,scale};
}
function drawMesh(g,{items,x,y},hex){
 const [red,green,blue]=[1,3,5].map(j=>parseInt(hex.slice(j,j+2),16));
 const buffer=g.createImageData(size,size),d=buffer.data,depth=new Float32Array(size*size).fill(-Infinity);
 for(const {shape,shift} of items){
  const {vertices:v,triangles:tri}=shape;
  for(let i=0;i<tri.length;i+=3){
   const a=3*tri[i],b=3*tri[i+1],c=3*tri[i+2];
   const ax=x(v[a]-shift),ay=y(v[a+1]),bx=x(v[b]-shift),by=y(v[b+1]),cx=x(v[c]-shift),cy=y(v[c+1]);
   const A=bx-ax,B=by-ay,C=cx-ax,D=cy-ay,det=A*D-B*C;
   if(Math.abs(det)<.0001)continue;
   const az=v[a+2],dz=v[b+2]-az,ez=v[c+2]-az;
   const low=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),end=Math.min(size-1,Math.floor(Math.max(ax,bx,cx)));
   const high=Math.min(size-1,Math.floor(Math.max(ay,by,cy)));
   const u=v[b]-v[a],w=v[c]-v[a],r=v[b+1]-v[a+1],s=v[c+1]-v[a+1];
   const nx=r*ez-s*dz,ny=w*dz-u*ez,nz=u*s-r*w;
   const light=.59+.44*Math.max(0,(-.45*nx+.46*ny+.77*nz)/Math.hypot(nx,ny,nz));
   for(let j=Math.max(0,Math.ceil(Math.min(ay,by,cy)));j<=high;j++)for(let k=low;k<=end;k++){
    const f=((k-ax)*D-(j-ay)*C)/det,t=(A*(j-ay)-B*(k-ax))/det;
    if(f<-.000001||t<-.000001||t+f>1.000001)continue;
    const v=az+dz*f+ez*t,index=j*size+k;
    if(depth[index]>=v)continue;
    depth[index]=v;const n=index*4;
    d[n]=red*light;d[n+1]=green*light;d[n+2]=blue*light;d[n+3]=255;
   }
  }
 }
 g.putImageData(buffer,0,0);
}
export async function plateSheet(scene,outputs,plates,pitch,first=0,current=()=>true){
 const page=plates.slice(first,first+4),cols=Math.min(2,page.length);
 const canvas=document.createElement('canvas'),tile=document.createElement('canvas');
 const w=cols*1000+48,h=258+Math.ceil(page.length/cols)*1060;
 canvas.width=w;canvas.height=h;tile.width=tile.height=size;
 const g=canvas.getContext('2d'),t=tile.getContext('2d');
 const box=(x,y,w,h,r,color)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=color;g.fill();};
 const label=(text,x,y,n,color=ink,align='left')=>{
  g.font='bold '+n+'px "Yu Gothic UI","Meiryo",sans-serif';g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;g.fillText(text,x,y);
 };
 box(0,0,w,h,0,'#edf3f4');box(0,0,w,135,0,ink);label('印刷プレートと部品番号',52,67,53,'white');
 label('FORMA CAD',w-53,68,32,'#a1f1de','right');
 for(const [i,plate] of page.entries()){
  if(!current())throw Error('印刷配置図の作成を中止しました。');
  const map=plateKeys(scene,outputs,plate,first+i,pitch),{items,scale,x,y}=map;
  const left=42+i%cols*1000,top=166+Math.floor(i/cols)*1060;
  box(left,top,964,1026,26,'white');box(left+32,top+27,46,46,10,'#c8d6da');box(left+34,top+29,42,42,8,plate.color);
  label('P'+num(first+i+1),left+101,top+51,42);label(plate.color.toUpperCase(),left+220,top+51,26,muted);
  label(items.length+' 部品',left+928,top+51,32,teal,'right');
  drawMesh(t,map,plate.color);
  g.save();g.translate(left+27,top+90);
  box(0,0,size,size,12,'#f5f9fa');g.clip();
  for(let j=-90;j<=90;j+=10){box(x(j),0,1.6,size,0,'#dce8ec');box(0,y(j),size,1.6,0,'#dce8ec');}
  g.shadowColor='#193f5060';g.shadowBlur=6;g.shadowOffsetY=3;g.drawImage(tile,0,0);g.shadowColor='transparent';
  for(const {cx,cy,l,r,b,t,text,cut} of items){
   const width=Math.min(92,Math.max(32,Math.max((r-l)*scale,36)*.89));
   const height=Math.min(width*.71,Math.max(26,(t-b)*scale*.83),53);
   box(cx-width/2-3,cy-height/2-3,width+6,height+6,height*.33,'#ffffff');
   box(cx-width/2,cy-height/2,width,height,height*.3,cut?teal:ink);
   label(text,cx,cy,Math.min(.66*height,1.38*width/text.length),'white','center');
  }
  g.restore();await new Promise(r=>setTimeout(r,0));
 }
 label('上から見た配置　／　下が手前　／　10 mm 方眼',50,h-54,27,ink);
 label('緑は刻印あり',w-54,h-54,27,teal,'right');
 return new Promise((resolve,reject)=>canvas.toBlob(async b=>{
  if(!b)return reject(Error('印刷配置図を生成できません。'));
  try{resolve(new Uint8Array(await b.arrayBuffer()));}catch(e){reject(e);}
 },'image/png'));
}
