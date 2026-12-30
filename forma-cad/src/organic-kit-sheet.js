import {anchors} from './organic-kit-leaders.js';
import {Vector3} from 'three';
import {organicView} from './organic-view.js';
import {insertion} from './organic-kit-motion.js';

const ink='#173949',teal='#116c66',muted='#496677',line='#d6e1e2',red='#ab361d';
const num=n=>String(n).padStart(2,'0');
// All thumbnails, directions and leader anchors originate in the same real
// assembled meshes used in the motion inspector, including the far side.
export async function assemblySheet(scene,plates,current){
 const {parts,order,alerts}=scene,rows=[parts.find(p=>p.main),...order];
 const numbered=parts.some(p=>p.mark);
 const full=['shoulder','elbow','frontAnkle','hip','knee','rearAnkle'].every(k=>['L','R'].every(side=>parts.some(p=>p.key===k+side&&p.joint)));
 const w=2200,h=Math.max(1778,468+rows.length*131),c=document.createElement('canvas');
 c.width=w;c.height=h;
 const g=c.getContext('2d');
 g.imageSmoothingQuality='high';g.textBaseline='middle';
 const box=(x,y,b,a,color,r=0)=>{
  g.beginPath();g.roundRect(x,y,b,a,r);g.fillStyle=color;g.fill();
 };
 const label=(s,x,y,size,color=ink,bold=false,width=1000,align='left')=>{
  g.font=(bold?'700 ':'500 ')+size+'px "Yu Gothic UI","Meiryo",sans-serif';
  g.textAlign=align;g.fillStyle=color;g.fillText(s,x,y,width);
 };
 const circle=(x,y,r,color)=>{g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();};
 const badge=(n,x,y,size=24)=>{
  const color=alerts.some(a=>a.part===rows[n])?red:n?teal:ink;
  circle(x,y,size+3,'white');circle(x,y,size,color);label(rows[n].mark?.text||(numbered?num(rows[n].i+1):num(n)),x,y,Math.floor(size*(numbered ? .83 : .95)),'#fff',true,2*size,'center');
 };
 const onlyColor=plates.length===1?'1色':new Set(plates.map(p=>p.color)).size+'色';
 box(0,0,w,h,'#edf3f4');
 box(0,0,w,152,ink);
 label('組み立てガイド',52,75,60,'white',true);
 label('FORMA CAD    /    ASSEMBLY',540,80,28,'#97e4d5',true);
 label(parts.length+' 部品　・　'+onlyColor+'　・　'+plates.length+' プレート',w-58,75,36,'#fff',true,960,'right');
 box(40,190,1210,969,'white',25);
 label('分解図',79,248,39,ink,true);
 label(numbered?'丸の中は部品番号。右の表の上から順に組み立てます。':parts.some(p=>p.joint)?'球は受け口へ、D形は平らな側を合わせます。':'番号順に、軸と穴の平らな側を合わせます。',263,249,27,muted);
 box(40,1187,590,402,'white',22);box(659,1187,591,402,'white',22);
 label('完成',77,1234,32,ink,true);label('背面',696,1234,32,ink,true);
 box(1282,190,878,h-350,'white',25);
 label('取り付け順',1324,249,38,ink,true);
 label(numbered?'● は刻印あり　 P はプレート番号':'P はプレート番号',2117,247,26,muted,false,430,'right');
 const host=document.createElement('section');
 host.style.cssText='position:fixed;left:-5000px;top:0;width:1060px;height:960px;opacity:0;pointer-events:none;overflow:hidden';
 host.setAttribute('aria-hidden','true');document.body.append(host);
 let view;
 try{
  view=organicView(host,{inspect:true});
  function photo(list,open,side,x,y,b,a){
   const delta=list.map(p=>open?p.shift:[0,0,0]);
   view.show(list);view.moveParts(delta,-1,[],side);
   const q=new Vector3();
   let lx=1,ly=1,rx=0,ry=0;
   for(const [i,p] of list.entries()){
    const v=p.vertices,d=delta[i];
    for(let k=0;k<v.length;k+=3){
     q.set(v[k]+d[0],v[k+1]+d[1],v[k+2]+d[2]).project(view.camera);
     const u=(q.x+1)/2,t=(1-q.y)/2;
     lx=Math.min(lx,u);rx=Math.max(rx,u);ly=Math.min(ly,t);ry=Math.max(ry,t);
    }
   }
   const image=view.canvas,cw=image.width,ch=image.height;
   lx-=.004;ly-=.004;rx+=.004;ry+=.004;
   const sw=(rx-lx)*cw,sh=(ry-ly)*ch,scale=Math.min(b/sw,a/sh);
   const ox=x+(b-sw*scale)/2,oy=y+(a-sh*scale)/2;
   g.drawImage(image,lx*cw,ly*ch,sw,sh,ox,oy,sw*scale,sh*scale);
   return open?anchors(list,delta,view.camera,rows,{ox,oy,cw,ch,lx,ly,scale}):[];
  }
  const pins=photo(parts,true,full?'quadruped':'exploded',193,310,910,802);
  const sorted=[...pins].sort((a,b)=>a.x-b.x);
  const half=Math.ceil(sorted.length/2);
  for(const [i,side] of [sorted.slice(0,half),sorted.slice(half)].entries()){
   const rail=i?1181:107;
   side.sort((a,b)=>a.y-b.y);
   const gap=Math.min(78,750/Math.max(1,side.length-1));
   let cursor=335;
   for(const [j,p] of side.entries()){
    const py=Math.max(cursor,Math.min(p.y,1090-(side.length-1-j)*gap));
    cursor=py+gap;
    g.beginPath();g.moveTo(rail,py);g.lineTo(rail+(i?-42:42),py);g.lineTo(p.x,p.y);
    g.lineWidth=6;g.strokeStyle='#ffffffda';g.stroke();
    g.lineWidth=2.3;g.strokeStyle='#355e64';g.stroke();
    circle(p.x,p.y,9,'white');circle(p.x,p.y,5.5,teal);badge(p.n,rail,py,Math.min(24,gap*.4));
   }
  }
  photo(parts,false,full?'quadruped':'portrait',110,1270,450,286);
  const back=photo(parts,true,'back',729,1270,450,286);
  for(const p of back)if(!pins.some(v=>v.n===p.n))badge(p.n,p.x,p.y,17);
  for(const [i,p] of rows.entries()){
   if(!current())throw Error('図の作成を中止しました。');
   const y=367+131*i;
   box(1310,y-64,820,2,line);
   badge(i,1357,y);photo([p],false,'portrait',1410,y-49,113,98);
   const fit=p.joint?'球 ⌀'+Number(p.joint.diameter.toFixed(2))+'  ／  ':p.pin?'軸 ⌀'+p.fit.pin+' × '+p.fit.depth+'  ／  ':p.fit?'はめ込み  ／  ':'';
   const spec=p.main?'安定した場所に置く':fit+insertion(p.normal)+(p.fit?'　片側 '+p.fit.gap+' mm':'');
   label(p.name,1553,y-20,30,ink,true,390);
   if(p.mark?.cut)circle(1528,y-20,7,teal);
   label(spec,1553,y+23,23,muted,false,549);
   box(1978,y-44,36,36,line,9);box(1981,y-41,30,30,p.materialColor.color,7);
   label('P'+num(p.plate),2032,y-24,25,teal,true);
   if(i%4===3)await new Promise(resolve=>setTimeout(resolve,0));
  }
  if(full){
   // Use the same printed IDs as the insertion order, even if motion
   // inspection sorted the groups differently for this combination.
   const byKey=new Map(rows.map((p,i)=>[p.key,i]));
   const gridY=h-744,free=gridY-1640;
   if(free>=280){
    box(40,1617,1210,free,'white',22);
    label('脚の向き',80,1670,33,ink,true);
    label('顔とつま先が同じ側を向きます。',282,1672,26,muted);
    photo(parts,false,'side',170,1716,950,free-127);
   }
   box(40,gridY,1210,584,'white',22);
   label('脚の組み合わせ',79,gridY+55,37,ink,true);
   label('番号は右の「取り付け順」と同じです。',457,gridY+57,26,muted);
   for(const [i,id] of ['L','R','L','R'].entries()){
    const front=i<2,x=75+i*287;
    const title=(id==='L'?'左':'右')+(front?'前足':'後ろ足');
    const keys=front?['shoulder','elbow','frontAnkle']:['hip','knee','rearAnkle'];
    box(x,gridY+109,272,437,front?'#edf7f6':'#f0f4fa',18);
    label(title,x+136,gridY+157,33,ink,true,236,'center');
    for(const [j,key] of keys.entries()){
     const n=byKey.get(key+id),y=gridY+251+109*j;
     badge(n,x+40,y,23);
     label(['付け根',front?'肘':'膝','足首'][j],x+81,y,26,ink,true,88);
     g.drawImage(c,1410,367+131*n-49,113,98,x+166,y-41,94,82);
     if(j<2)box(x+38,y+32,4,45,'#a9c4c8',2);
    }
   }
  }
  const message=alerts.length?'赤い番号の部品に干渉の可能性があります。印刷前に差し込み方向を確認してください。':'差し込み方向の簡易検査で干渉は見つかりませんでした。印刷の誤差や保持力は試し刷りでご確認ください。';
  label(message,53,h-91,27,alerts.length?red:ink,true,1740);
  label('A1 mini    /    180 mm',w-54,h-90,25,muted,true,325,'right');
  if(h>1850&&!full)label('背面の部品は「組み立てを確認」で回転して見られます。',56,1665,28,muted);
 }finally{view?.dispose();host.remove();}
 const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));
 if(!blob)throw Error('組み立て図を保存できません。');
 return new Uint8Array(await blob.arrayBuffer());
}
