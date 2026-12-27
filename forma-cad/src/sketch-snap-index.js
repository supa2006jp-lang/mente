// The existing snap rules still decide the result in world coordinates.
// Only trim finite primitives whose projected bounding box is out of reach.
// Never prune an infinite guide, alignment axis or a virtual extension here.
const cell=x=>Math.floor(x/48);
function build(items,kind,project,uvToWorld){
 const bins=new Map(),wide=[];
 for(let i=0;i<items.length;i++){
  const item=items[i];
  const a=project(kind==='segment'?item[0]:kind==='line'?uvToWorld(item.a):item.point??item);
  const b=kind==='segment'?project(item[1]):kind==='line'?project(uvToWorld(item.b)):a;
  const left=Math.min(a.x,b.x),right=Math.max(a.x,b.x),top=Math.min(a.y,b.y),bottom=Math.max(a.y,b.y);
  const x0=cell(left),x1=cell(right),y0=cell(top),y1=cell(bottom);
  if(![x0,x1,y0,y1].every(Number.isSafeInteger))return null;
  // Do not allocate one bin per pixel on huge or highly magnified drawings.
  if((x1-x0+1)*(y1-y0+1)>48){wide.push({i,left,right,top,bottom});continue;}
  for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){
   const key=x+','+y;
   let list=bins.get(key);
   if(!list){list=[];bins.set(key,list);}
   list.push(i);
  }
 }
 return {bins,wide};
}

export function createSketchSnapIndex(){
 let tables=new WeakMap(),last;
 return function query({stamp,cursor,project,uvToWorld,tolerance}){
  if(stamp!==last){last=stamp;tables=new WeakMap();}
  return (items,kind='point')=>{
   if(items.length<24||stamp==null||!Number.isFinite(tolerance)||tolerance>128||
      !Number.isFinite(cursor.x+cursor.y)||Math.abs(cursor.x)+Math.abs(cursor.y)>1e12)return items;
   let entry=tables.get(items);
   if(!entry||entry.kind!==kind||entry.count!==items.length){
    entry={kind,count:items.length,data:build(items,kind,project,uvToWorld)};tables.set(items,entry);
   }
   if(!entry.data)return items;
   // Include points on a cell boundary and keep original tie/cycle order.
   const {bins,wide}=entry.data,r=tolerance+1e-5;
   const l=cursor.x-r,t=cursor.y-r,u=cursor.x+r,b=cursor.y+r,found=new Set();
   for(let x=cell(l);x<=cell(u);x++)for(let y=cell(t);y<=cell(b);y++){
    const list=bins.get(x+','+y);
    if(list)for(const i of list)found.add(i);
   }
   for(const box of wide)if(l<=box.right&&u>=box.left&&t<=box.bottom&&b>=box.top)found.add(box.i);
   return [...found].sort((a,b)=>a-b).map(i=>items[i]);
  };
 };
}
