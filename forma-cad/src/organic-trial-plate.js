import {dimensions,jointName} from './organic-articulation-plan.js';

const gap=3,maxSpan=172;
export const tagHeight=7.2;
const keys=['kind','diameter','adjust','window','slits','wall','reach','stem','depth'];
export function plateItem(j,label=jointName(j)){
 const spec={axis:'z+',facing:'y+',center:[0,0,0]};
 for(const k of keys)if(j?.[k]!=null)spec[k]=j[k];
 dimensions(spec);
 return {spec,label:String(label).trim().slice(0,50)};
}
export function sameSamples(items){
 const used=new Set();
 return items.map(({spec})=>{
  const q=dimensions(spec);
  const k=JSON.stringify([q.kind,q.diameter,q.wall,q.mouth,q.seat,q.stem,q.edge,q.base,q.slits,q.window]);
  if(used.has(k))return false;
  used.add(k);return true;
 });
}
export function trialPlate(batch){
 if(!Array.isArray(batch)||batch.length<1||batch.length>16)throw Error('試したい関節を1〜16個選んでください。');
 const entries=batch.map((p,i)=>{
  if(!p?.spec||!p.label||typeof p.label!=='string'||!p.label.trim()||p.label.length>50)throw Error('関節の名前と寸法を確認してください。');
  const item=plateItem(p.spec,p.label),q=dimensions(item.spec);
  const ballWidth=Math.max(11,Math.ceil(q.diameter+2)),cupWidth=Math.ceil(2*q.outer+2.6);
  const width=ballWidth+gap+cupWidth,height=Math.max(ballWidth,cupWidth)+tagHeight;
  return {number:i+1,mark:String(i+1).padStart(2,'0'),...item,q,ballWidth,cupWidth,width,height};
 });
 const shelves=[];
 // First-fit decreasing height. Each pair stays together. Try several row
 // widths to centre a compact footprint instead of filling one long strip.
 let best;
 for(let span=Math.ceil(Math.max(...entries.map(e=>e.width)));span<=maxSpan;span++){
  shelves.length=0;
  for(const e of [...entries].sort((a,b)=>b.height-a.height||a.number-b.number)){
   let row=shelves.find(r=>r.width+gap+e.width<=span);
   if(!row){row={width:0,height:e.height,items:[]};shelves.push(row);}
   row.width+=e.width+(row.items.length?gap:0);row.items.push(e);
  }
  const width=Math.max(...shelves.map(r=>r.width)),height=shelves.reduce((n,r)=>n+r.height+gap,-gap);
  if(height>maxSpan)continue;
  const cost=Math.max(width,height)+.12*(width+height);
  if(!best||cost<best.cost)best={shelves:shelves.slice(),width,height,cost};
 }
 if(!best)throw Error('A1 miniの1枚に収まりません。「同じ寸法をまとめる」か関節を減らしてください。');
 let y=best.height/2;
 for(const row of best.shelves){
  let x=-row.width/2;
  for(const e of row.items){
   e.ball=[x+e.ballWidth/2,y-e.ballWidth/2];
   e.at=[x+e.ballWidth+gap+e.cupWidth/2,y-e.cupWidth/2];
   x+=e.width+gap;
  }
  y-=row.height+gap;
 }
 return {width:best.width,height:best.height,entries};
}
