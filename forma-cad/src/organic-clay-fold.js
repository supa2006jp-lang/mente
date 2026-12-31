import {clayHit} from './organic-clay-view.js';
export const foldKinds={crease:'折り目',wrinkle:'しわ',ridge:'盛り上げ'};
export function foldLine(mesh,p,line,radius,strength,mirror,kind){
 if(!Object.hasOwn(foldKinds,kind))throw Error('しわの形を選んでください。');
 // Resample in arc length, not pointer events. Never join across a gap,
 // the back of a hand or a distant surface behind the intended stroke.
 let length=0;
 const rows=line.map(([x,y],i)=>{
  if(i)length+=Math.hypot(x-line[i-1][0],y-line[i-1][1]);
  return {x,y,s:length};
 });
 if(length<5)throw Error('表面に沿ってもう少し長く線を引いてください。');
 const count=Math.min(191,Math.max(3,Math.ceil(length/Math.max(1,Math.min(4,radius*.25/p.mm)))));
 const path=[];let j=1;
 for(let i=0;i<=count;i++){
  const s=i/count*length;
  while(j<rows.length-1&&rows[j].s<s)j++;
  const a=rows[j-1],b=rows[j],k=(s-a.s)/(b.s-a.s||1);
  const hit=clayHit(mesh,p.camera,a.x+(b.x-a.x)*k,a.y+(b.y-a.y)*k,p.width,p.height,0);
  const prev=path.at(-1);
  if(!hit||prev&&Math.hypot(hit.point.x-prev[0],hit.point.y-prev[1],hit.point.z-prev[2])>radius*2)
   throw Error('線が表面から離れています。短く区切るか、半径を広げてください。');
  path.push([...hit.point.toArray(),...hit.normal.toArray()]);
 }
 return {brush:'crease',fold:kind,name:'輪郭 ・ '+foldKinds[kind],path,radius,strength,mirror,reproject:true};
}
