// Full-width numbered rails leave room to cut the necks from either side.
export const rail=6.4,side=2.4;
export function packFrames(parts,bed,space,margin){
 const w=bed[0]-2*(margin+side),h=bed[1]-2*margin-side;
 const sorted=parts.map(p=>{
  const width=Math.max(p.width,Math.max(2,String(p.number).length)*4)+space,depth=p.depth+2*space+rail;
  if(!(width<=w&&depth<=h&&p.height<=bed[2]))throw Error('部品 '+p.number+' は枠に収まりません。向きや余白を調整してください。');
  return {...p,slot:width,rowDepth:depth};
 }).sort((a,b)=>b.rowDepth-a.rowDepth||b.slot-a.slot);
 const frames=[];
 for(const p of sorted){
  let frame,row;
  for(const f of frames){
   const r=f.rows.find(t=>t.used+p.slot<=w+.000001);
   if(r){frame=f;row=r;break;}
  }
  if(!row){
   frame=frames.find(f=>f.used+p.rowDepth<=h+.000001);
   if(!frame){frame={rows:[],used:0};frames.push(frame);}
   row={y:frame.used,depth:p.rowDepth,parts:[],used:0};frame.rows.push(row);frame.used+=p.rowDepth;
  }
  row.parts.push({...p,x:side+row.used+p.slot/2,y:row.y+rail+(row.depth-rail)/2});
  row.used+=p.slot;
 }
 for(const f of frames){
  f.width=Math.max(...f.rows.map(r=>r.used))+2*side;f.depth=f.used+side;
  for(const row of f.rows)for(const p of row.parts)p.x+=(f.width-2*side-row.used)/2;
 }
 return frames;
}

// Slice the actual part rather than running a bridge to the bounding box.
// Keep a small overlap with the two outermost walls, leaving cavities open.
export function gateSites({vertices:v,triangles:t},height,width){
 const z=height*.48,lines=[];
 let lo=Infinity,hi=-Infinity;
 for(let i=0;i<t.length;i+=3){
  const points=[];
  for(let j=0;j<3;j++){
   const a=3*t[i+j],b=3*t[i+(j+1)%3];
   if((v[a+2]>z)===(v[b+2]>z))continue;
   const k=(z-v[a+2])/(v[b+2]-v[a+2]);
   const x=v[a]+(v[b]-v[a])*k;lo=Math.min(lo,x);hi=Math.max(hi,x);
   points.push([x,v[a+1]+(v[b+1]-v[a+1])*k]);
  }
  if(points.length===2)lines.push(points);
 }
 if(!lines.length)throw Error('低い位置に接続できる断面がありません。');
 let best;
 for(const offset of [0,.15,-.15,.3,-.3,.41,-.41,.465,-.465]){
  const x=(hi+lo)/2+(hi-lo)*offset,values=[];
  for(const [[a,b],[c,d]] of lines)if((x<a)!==(x<c))values.push(b+(d-b)*(x-a)/(c-a));
  values.sort((a,b)=>a-b);
  if(values.length<2||values.length%2)continue;
  const n=values.length,front=values[0],back=values[n-1],wall=Math.min(values[1]-front,back-values[n-2]);
  const overlap=Math.min(.32,width*.45,wall*.36);
  if(overlap<.035)continue;
  const score=back-front+Math.min(wall,2)-Math.abs(offset)*.15;
  if(!best||score>best.score)best={x,front,back,overlap,score};
 }
 if(!best)throw Error('取り付ける壁が薄すぎます。下向きにする面を変えてください。');
 return best;
}
