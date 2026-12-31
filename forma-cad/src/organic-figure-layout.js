// Place rigid units at 1:1. Keep the pose upright, rotate in the XY plane,
// and reserve a separate landing area for the prime tower and its brim.
const bed=180,edge=8,gap=12;
function footprint(unit,angle){
 const a=angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a),v=unit.vertices;
 let left=Infinity,right=-Infinity,bottom=Infinity,top=-Infinity,z=Infinity,high=-Infinity,diagonal=Infinity;
 for(let i=0;i<v.length;i+=3){
  const x=c*v[i]-s*v[i+1],y=s*v[i]+c*v[i+1];
  left=Math.min(x,left);right=Math.max(x,right);bottom=Math.min(y,bottom);top=Math.max(y,top);
  diagonal=Math.min(diagonal,x+y);z=Math.min(z,v[i+2]);high=Math.max(high,v[i+2]);
 }
 return {left,bottom,z,c,s,w:right-left,h:top-bottom,height:high-z,diag:diagonal-left-bottom,angle};
}
const apart=(a,b)=>a.x+a.w+gap<=b.x+.00001||b.x+b.w+gap<=a.x+.00001||a.y+a.h+gap<=b.y+.00001||b.y+b.h+gap<=a.y+.00001;
function attempt(onPlate,orientations,tower){
 let best;
 for(const f of orientations){
  if(f.w>bed-2*edge||f.h>bed-2*edge||f.height>bed-.2)continue;
  const xs=new Set([edge,bed-edge-f.w,(bed-f.w)/2]),ys=new Set([edge,bed-edge-f.h,(bed-f.h)/2]);
  if(tower){xs.add(62);ys.add(68);}
  for(const b of onPlate){xs.add(b.x+b.w+gap);xs.add(b.x-gap-f.w);ys.add(b.y+b.h+gap);ys.add(b.y-gap-f.h);}
  for(const x of xs)for(const y of ys){
   if(x<edge-.0001||x+f.w>bed-edge+.0001||y<edge-.0001||y+f.h>bed-edge+.0001)continue;
   if(tower&&x<62&&y<68&&x+y+f.diag<130)continue;
   const rect={x,y,...f};
   if(!onPlate.every(p=>apart(rect,p)))continue;
   const compact=onPlate.length||orientations[0].multiple;
   const cost=(compact?y+f.h+.35*(x+f.w):Math.hypot(x+f.w/2-bed/2,y+f.h/2-bed/2))+
    .008*(f.w+f.h)+(f.angle%90?4:f.angle?1:0);
   if(!best||cost<best.cost)best={...rect,cost};
  }
 }
 return best;
}
function place(u,b){
 const v=u.vertices,vertices=new Array(v.length),dx=b.x-b.left,dy=b.y-b.bottom;
 for(let i=0;i<v.length;i+=3){
  vertices[i]=b.c*v[i]-b.s*v[i+1]+dx;
  vertices[i+1]=b.s*v[i]+b.c*v[i+1]+dy;
  vertices[i+2]=Math.max(0,v[i+2]-b.z);
 }
 return {...u,vertices,rotation:b.angle,translation:[dx,dy,-b.z]};
}

export function figurePlates(units,multi){
 if(!units.length)throw Error('フィギュアに出力する部品がありません。');
 const todo=units.map((u,i)=>{
  const choices=[0,90,180,270,45,-45,30,-30,60,-60,135,225].map(t=>footprint(u,t));
  const {w,h}=choices[0];
  choices[0].multiple=units.length>1;
  return {choices,i,size:w*h,root:u.key==='main'};
 }).sort((a,b)=>b.root-a.root||b.size-a.size);
 const plates=[];
 for(const {choices,i}of todo){
  let placed=false;
  for(const sheet of plates){
   const rect=attempt(sheet,choices,multi);
   if(rect){sheet.push({...rect,i});placed=true;break;}
  }
  if(!placed){
   const rect=attempt([],choices,multi);
   if(!rect)throw Error(units[i].name+'がA1 miniの範囲に収まりません。姿勢を縮めるか、可動で残す関節を増やしてください。');
   plates.push([{...rect,i}]);
  }
 }
 return plates.map(sheet=>sheet.sort((a,b)=>a.i-b.i).map(b=>place(units[b.i],b)));
}
