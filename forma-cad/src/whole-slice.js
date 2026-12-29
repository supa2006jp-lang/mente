import {readSupportSliceLayers} from './print-support-slice-paths.js';
import {supportSliceBounds} from './print-support-slice-geometry.js';
import {plateModel} from './plate-model.js';

const key=(x,y)=>x*262144+y;
const firstAt=(list,z)=>{
 let a=0,b=list.length;
 while(a<b){const m=(a+b)>>1;if(list[m].mid<z)a=m+1;else b=m;}
 return a;
};
const tooMuch=()=>{throw Error('照合点が多いため、プレートか部品を分けてスライスしてください。');};
function layerSpans(part,layers){
 const v=part.vertices,t=part.triangles;
 const events=layers.map(()=>[]),active=new Set();
 for(let i=0;i<t.length;i+=3){
  const a=v[t[i]*3+2],b=v[t[i+1]*3+2],c=v[t[i+2]*3+2];
  const low=firstAt(layers,Math.min(a,b,c)),high=firstAt(layers,Math.max(a,b,c));
  if(low===high)continue;
  events[low].push(i+1);if(high<layers.length)events[high].push(-i-1);
 }
 const points=[0,0,0,0];
 return (index,emit)=>{
  const z=layers[index].mid;
  for(const event of events[index]){if(event>0)active.add(event-1);else active.delete(-event-1);}
  for(const i of active){
   let n=0;
   for(let j=0;j<3;j++){
    const u=t[i+j]*3,w=t[i+(j+1)%3]*3;
    if((v[u+2]<=z)===(v[w+2]<=z))continue;
    const f=(z-v[u+2])/(v[w+2]-v[u+2]);
    points[n++]=v[u]+f*(v[w]-v[u]);points[n++]=v[u+1]+f*(v[w+1]-v[u+1]);
   }
   if(n===4)emit(...points);
  }
 };
}
function covered(path,x,y,tolerance){
 const dx=path.bx-path.ax,dy=path.by-path.ay;
 const t=Math.min(1,Math.max(0,((x-path.ax)*dx+(y-path.ay)*dy)/(dx*dx+dy*dy)));
 return (path.ax+t*dx-x)**2+(path.ay+t*dy-y)**2<=(path.width/2+tolerance)**2;
}
// Brims, support and travel moves must not count as part material.
// Build a small per-layer index of deposited strips. Reuse the most recent
// matching strip while walking along a contour.
function strips(paths,tolerance){
 const cells=new Map(),draw=[];let last,entries=0;
 for(const p of paths){
  if(!p.normal)continue;
  const {ax,ay,bx,by,width}=p;
  draw.push(ax,ay,bx,by,width);
  const r=width/2+tolerance,n=Math.max(1,Math.ceil(Math.max(Math.abs(ax-bx),Math.abs(ay-by))/2));
  if(!Number.isFinite(n)||n>10000)tooMuch();
  for(let i=0;i<n;i++){
   const x=ax+(bx-ax)*i/n,y=ay+(by-ay)*i/n,u=x+(bx-ax)/n,v=y+(by-ay)/n;
   for(let a=Math.floor((Math.min(x,u)-r)/2);a<=Math.floor((Math.max(x,u)+r)/2);a++){
    for(let b=Math.floor((Math.min(y,v)-r)/2);b<=Math.floor((Math.max(y,v)+r)/2);b++){
     const id=key(a,b);let group=cells.get(id);if(!group){group=[];cells.set(id,group);}
     if(group.at(-1)!==p)group.push(p);
     if(++entries>5e6)tooMuch();
    }
   }
  }
 }
 return {draw:Float32Array.from(draw),has(x,y){
  if(last&&covered(last,x,y,tolerance))return true;
  const group=cells.get(key(Math.floor(x/2),Math.floor(y/2)));
  if(group)for(const p of group)if(covered(p,x,y,tolerance)){last=p;return true;}
  return false;
 }};
}

export function checkPlateContours(parts,gcode,{width=.42,tolerance=.1,plateBounds}={},progress){
 if(!parts.length||!Number.isFinite(width)||!Number.isFinite(tolerance)||width<.08||width>3||tolerance<0||tolerance>1)throw Error('線幅と許容距離を確認してください。');
 const {layers,printSettings,pathBounds}=readSupportSliceLayers(gcode,null,width,{index:false});
 if(layers.length>10000||layers.length*parts.length>500000)tooMuch();
 const bounds=parts.map(p=>supportSliceBounds(p.vertices)),low=[0,1,2].map(k=>Math.min(...bounds.map(b=>b[0][k]))),high=[0,1,2].map(k=>Math.max(...bounds.map(b=>b[1][k])));
 // Multi-plate projects may store build items in a global layout while
 // each G-code plate uses its own origin. Only correct a verified translation.
 if(plateBounds?.length===4&&[0,1].every(k=>Math.abs((high[k]-low[k])-(plateBounds[k+2]-plateBounds[k]))<.05)){
  for(let k=0;k<2;k++){
   const delta=plateBounds[k]-low[k];
   if(Math.abs(delta)<.025)continue;
   for(const p of parts)for(let i=k;i<p.vertices.length;i+=3)p.vertices[i]+=delta;
   high[k]+=delta;low[k]+=delta;
  }
 }
 if(![0,1].every(k=>low[k]<pathBounds[1][k]+width&&high[k]>pathBounds[0][k]-width&&pathBounds[0][k]>=low[k]-width*3&&pathBounds[1][k]<=high[k]+width*3))
  throw Error('形状と印刷経路の位置が一致しません。同じプレートの配置で照合してください。');
 const pitch=printSettings.layerHeight||layers.at(-1).height;
 if(!(pitch>0&&pitch<=2))throw Error('積層ピッチを読み取れません。');
 const actual=layers.length;
 for(let z=layers.at(-1).z+pitch;z-pitch/2<high[2]-.0001;z+=pitch){
  if(layers.length-actual>=2000)throw Error('モデルと積層高さの差が大きすぎます。配置を確認してください。');
  layers.push({z,mid:z-pitch/2,height:pitch,paths:[],absent:true});
 }
 const sources=parts.map(p=>layerSpans(p,layers)),rows=[];
 const stride=Math.min(.22,Math.max(.05,(printSettings.lineWidth||width)*.35));
 let checked=0,total=0,missing=0,count=0,display=0;
 for(const [index,layer] of layers.entries()){
  if(index%12===0)progress?.({stage:'輪郭を照合　'+(index+1)+' / '+layers.length+' 層'});
  const stripsHere=strips(layer.paths,tolerance),outline=[],red=[],owners=[];let owner=0;
  const row={z:layer.z,mid:layer.mid,height:layer.height,number:index+1,absent:!!layer.absent,checked:0,missing:0,paths:stripsHere.draw};
  function emit(x,y,u,v){
   const dx=u-x,dy=v-y,len=Math.hypot(dx,dy);
   if(len<1e-7)return;
   outline.push(x,y,u,v);row.checked+=len;
   const n=Math.max(1,Math.ceil(len/stride));
   if((count+=n)>40000000)tooMuch();
   let start=-1;
   for(let i=0;i<=n;i++){
    const t=(i+.5)/n;
    if(i===n||stripsHere.has(x+t*dx,y+t*dy)){
     if(start!==-1){
      owners.push(owner);red.push(x+dx*start/n,y+dy*start/n,x+dx*i/n,y+dy*i/n);
      row.missing+=len*(i-start)/n;start=-1;
     }
    }else if(start===-1)start=i;
   }
  }
  for(const add of sources){add(index,emit);owner++;}
  if((display+=outline.length+red.length+row.paths.length)>23000000)tooMuch();
  row.outline=Float32Array.from(outline);row.red=Float32Array.from(red);row.owners=Uint32Array.from(owners);
  if(row.checked)checked++;
  if(row.missing>.0001)missing++;
  total+=row.checked;rows.push(row);layer.paths=[];
 }
 if(!checked||!total)throw Error('形状と積層高さの対応が取れません。モデルと印刷方向を確認してください。');
 return {rows,checked,missing,actual,low,high,stride,printSettings};
}

export function wholeSlice({bytes,plate=1,companion,width,tolerance},progress){
 progress?.({stage:'3MFから形状と印刷経路を読み込んでいます…'});
 const {gcode,...project}=plateModel(bytes,plate,companion);
 if(!gcode)return project;
 return {...project,...checkPlateContours(project.parts,gcode,{width,tolerance,plateBounds:project.plateBounds},progress)};
}
