import * as R from 'replicad';
import {Vector3} from 'three';
import {cellsOf,divisionGrid} from './plate-divisions.js';
import {makeDovetail,planarContact} from './part-workshop.js';
import {planPrintPlates,printLayoutBounds} from './print-layout.js';
import {solidBounds} from './trial-geometry.js';

const volume=s=>Math.abs(R.measureVolume(s));
const axis=k=>[0,1,2].map(i=>+(k===i));
function intersection(a,b){const s=a.intersect(b);try{return volume(s);}finally{s.delete();}}
function single(s){
 const solids=s.solids;
 try{return solids.length===1&&volume(s)>1e-6;}finally{solids.forEach(x=>x.delete());}
}
function dovetail(a,b,p,info,k){
 const n=new Vector3(...info.normal),u=new Vector3(...info.u);
 // All upright cuts slide along Z, including an intersection of four cells.
 const desired=new Vector3(...axis(k===2?1:2)).cross(n);
 const twist=Math.atan2(n.dot(u.clone().cross(desired)),u.dot(desired))*180/Math.PI;
 const joint=makeDovetail(new Map([[a.id,a.shape],[b.id,b.shape]]),
  {target:a.id,other:b.id,faceNormal:axis(k),twist,depth:p.depth,width:p.width,angle:14,clearance:p.clearance});
 a.shape.delete();b.shape.delete();a.shape=joint.items[0].shape;b.shape=joint.items[1].shape;
 return {kind:'dovetail',direction:joint.info.insertionAxis};
}
function pins(a,b,p,k,at){
 const {depth,clearance}=p,r=p.diameter/2,wall=Math.max(.45,r*.33),d=axis(k);
 const [l,h]=solidBounds(a.shape),[s,t]=solidBounds(b.shape);
 const lo=l.map((x,i)=>Math.max(x,s[i])),hi=h.map((x,i)=>Math.min(x,t[i]));
 const [u,v]=[0,1,2].filter(i=>i!==k).sort((i,j)=>(hi[j]-lo[j])-(hi[i]-lo[i]));
 const pad=r+clearance+wall;
 if(hi[v]-lo[v]<pad*2-1e-5)throw Error('ピンを囲む壁が不足します。');
 const places=[];
 const cx=(lo[u]+hi[u])/2,cy=(lo[v]+hi[v])/2;
 const dx=(hi[u]-lo[u]-2*pad)/2,dy=Math.max(0,(hi[v]-lo[v]-2*pad)/2);
 for(const [x,y] of [[-.5,0],[.5,0],[0,0],[-.95,0],[.95,0],[-.5,.9],[.5,.9],[-.5,-.9],[.5,-.9],[0,-.9],[0,.9]]){
  const c=[];c[u]=cx+x*dx;c[v]=cy+y*dy;c[k]=at;
  if(places.some(o=>Math.hypot(c[u]-o[u],c[v]-o[v])<2*pad))continue;
  const tool=(radius,from,to)=>R.makeCylinder(radius,to-from,c.map((x,i)=>x+from*d[i]),d);
  let root,check,pin,bore,joined,cut;
  try{
   root=tool(pad,-wall,0);check=tool(pad,0,depth+clearance+wall);
   if(intersection(root,a.shape)<volume(root)-1e-5||intersection(check,b.shape)<volume(check)-1e-5)continue;
   pin=tool(r,-wall*.7,depth);bore=tool(r+clearance,-.2,depth+clearance);
   joined=a.shape.fuse(pin);cut=b.shape.cut(bore);
   if(!single(joined)||!single(cut)||Math.abs(volume(joined)-volume(a.shape)-Math.PI*r*r*depth)>.0001||
      Math.abs(volume(b.shape)-volume(cut)-Math.PI*(r+clearance)**2*(depth+clearance))>.0001)continue;
   a.shape.delete();b.shape.delete();a.shape=joined;b.shape=cut;joined=cut=null;
   places.push(c);if(places.length===2)break;
  }finally{for(const shape of [root,check,pin,bore,joined,cut])shape?.delete();}
 }
 if(!places.length)throw Error('ピンと穴の周囲に壁を確保できません。');
 return {kind:'pin',places,direction:d};
}
// A failed second pin or boolean must not leave a half-applied joint when
// the user permits plain seams. Publish both new solids together.
function joinPair(a,b,p,info,k,at){
 const first={id:a.id,shape:a.shape.clone()},second={id:b.id,shape:b.shape.clone()};
 try{
  const detail=p.joint==='pin'?pins(first,second,p,k,at):dovetail(first,second,p,info,k);
  if(!single(first.shape)||!single(second.shape))throw Error('接合で部品が分かれてしまいます。');
  if(intersection(first.shape,second.shape)>1e-5)throw Error('接合後の部品同士が干渉しています。');
  a.shape.delete();b.shape.delete();
  a.shape=first.shape;b.shape=second.shape;first.shape=second.shape=null;
  return detail;
 }finally{first.shape?.delete();second.shape?.delete();}
}
function joinedGroups(parts,seams){
 const groups=new Map(parts.map(p=>[p.id,p.id]));
 for(const {a,b,kind} of seams){
  if(kind==='none')continue;
  const x=groups.get(a),y=groups.get(b);
  if(x!==y)for(const [id,g] of groups)if(g===y)groups.set(id,x);
 }
 return new Set(groups.values()).size;
}
function joinCells(parts,grid,p,progress){
 const seams=[];
 for(const a of parts)for(let k=0;k<3;k++){
  const at=grid.cuts[k][a.index[k]];
  if(at==null)continue;
  const neighbours=parts.filter(b=>b.index.every((n,i)=>n===a.index[i]+(k===i?1:0)));
  for(const b of neighbours){
   const info=planarContact(a.shape,b.shape,{faceNormal:axis(k),facePoint:axis(k).map(x=>x*at)});
   if(!info)continue;
   progress?.({stage:'分割面の接合を作成　'+(seams.length+1)});
   let detail={kind:'none',direction:axis(k)};
   if(p.joint!=='none'){
    try{detail=joinPair(a,b,p,info,k,at);}
    catch(e){
     if(!p.allowPlain)throw Error('分割 '+a.number+' と '+b.number+' の接合　'+(e.message||'加工できません。')+' 幅や深さを小さくするか、接合なしを選んでください。');
     detail.reason=e.message||'接合できません。';
    }
   }
   seams.push({a:a.id,b:b.id,k,at,...detail});
  }
 }
 if(!seams.length&&p.joint!=='none'&&!p.allowPlain)throw Error('接合できる分割面が見つかりません。');
 return seams;
}

export function divideForBed(bodies,p,emit,progress){
 const base=bodies.get(p.target),parts=[];
 if(!base||!p.id||!p.bed)throw Error('対象の立体とプレートを指定してください。');
 const bounds=solidBounds(base),grid=divisionGrid(bounds,p),expected=volume(base);
 if(grid.count<=1)throw Error('このまま1枚に収まります。印刷配置で向きを確認してください。');
 let total=0;
 try{
  for(const [index,cell] of cellsOf(grid,bounds).entries()){
   progress?.({stage:'分割して体積を確認しています',current:index+1,total:grid.count});
   const box=R.makeBox(cell.lo,cell.hi);
   let piece;
   try{
    piece=base.intersect(box);
    const solids=piece.solids;
    try{
     for(const shape of solids){
      const size=volume(shape);
      if(size<1e-8)continue;
      const number=parts.length+1,id=number===1?p.target:p.id+'-s'+number;
      if(number>100||number>1&&bodies.has(id))throw Error('切断で細かい部品が多くできました。向きを変更してください。');
      total+=size;parts.push({id,number,index:cell.index,shape:shape.clone()});
     }
    }finally{solids.forEach(x=>x.delete());}
   }finally{piece?.delete();box.delete();}
  }
  if(parts.length<2||Math.abs(total-expected)>Math.max(.0001,expected*1e-6))
   throw Error('切断前後の体積を確認できません。分割を中止しました。');
  const seams=joinCells(parts,grid,p,progress),groups=joinedGroups(parts,seams);
  if(groups>1&&p.joint!=='none'&&!p.allowPlain&&single(base))
   throw Error('接合できる面が小さく、全点をつなげられません。接合なしを許可するか分割条件を変更してください。');
  const targets=parts.map(x=>x.id);
  const printSpec={targets,orientations:Object.fromEntries(targets.map(id=>[id,grid.orientation])),
   bed:p.bed,gap:3,margin:p.margin,allowRotation:true};
  const entries=printLayoutBounds(new Map(parts.map(c=>[c.id,c.shape])),targets);
  const {plates}=planPrintPlates(entries,printSpec);
  if(plates.flatMap(t=>t.placements).length!==parts.length)throw Error('全点を印刷配置に収められません。');
  for(const cell of parts){
   progress?.({stage:'接合後の形状を確認しています',current:cell.number,total:parts.length});
   emit(cell.id,cell.shape,p.target,{ids:[p.target],copyColor:true});
  }
  return {grid,seams,groups,originalVolume:expected,cells:parts.map(({id,number,index})=>({id,number,index})),printSpec,plates};
 }finally{parts.forEach(c=>c.shape.delete());}
}
