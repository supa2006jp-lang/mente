import * as R from 'replicad';
import {solidBounds} from './trial-geometry.js';

function bedEdges(solid,orientation,mode){
 if(!/^[xyz][-+]$/.test(orientation))throw Error('印刷する向きを確認してください。');
 const i='xyz'.indexOf(orientation[0]),side=orientation[1]==='+'?0:1;
 const floor=solidBounds(solid)[side][i],edges=[],faces=solid.faces;
 try{
  for(const f of faces){
   if(f.geomType!=='PLANE')continue;
   const b=solidBounds(f);
   if(b.some(c=>Math.abs(c[i]-floor)>.0005))continue;
   const outer=f.clone().outerWire(),wires=f.wires;
   try{
    for(const w of wires){
     const isOuter=w.isSame(outer);
     if(mode==='outside'&&!isOuter||mode==='inside'&&isOuter)continue;
     for(const edge of w.edges){
      if(edges.some(e=>e.isSame(edge)))edge.delete();else edges.push(edge);
     }
    }
   }finally{outer.delete();wires.forEach(w=>w.delete());}
  }
  if(!edges.length)throw Error(mode==='inside'?'接地面に内周がありません。':'印刷時に接地する平面が見つかりません。向きを変えてください。');
  return edges;
 }catch(e){edges.forEach(edge=>edge.delete());throw e;}
 finally{faces.forEach(f=>f.delete());}
}
function count(s){const list=s.solids;try{return list.length;}finally{list.forEach(v=>v.delete());}}
export function compensateBed(bodies,p,emit,progress){
 const {targets,mode,distance}=p;
 if(!Array.isArray(targets)||!targets.length||targets.length>100||new Set(targets).size!==targets.length||
   !['outside','inside','both'].includes(mode)||!Number.isFinite(distance)||distance<.01||distance>2)
  throw Error('対象、輪郭と補正幅（0.01〜2 mm）を確認してください。');
 const rows=[];
 for(const [i,id] of targets.entries()){
  progress?.({stage:'接地する輪郭を補正しています',current:i+1,total:targets.length});
  const shape=bodies.get(id);
  if(!shape)throw Error('補正対象の部品がありません。');
  const orientation=p.orientations?.[id]||'z+';
  const edges=bedEdges(shape,orientation,mode);
  let result;
  try{
   try{result=shape.chamfer(distance,f=>f.when(({element})=>edges.some(e=>e.isSame(element))));}
   catch{throw Error('底面の補正幅を小さくするか、外周・内周を個別に指定してください。');}
   const removed=Math.abs(R.measureVolume(shape))-Math.abs(R.measureVolume(result));
   if(!(removed>1e-8)||count(result)!==count(shape))throw Error('補正で形が崩れます。幅を小さくしてください。');
   emit(id,result);
   rows.push({id,orientation,removed,edges:edges.length});
  }finally{edges.forEach(e=>e.delete());result?.delete();}
 }
 return rows;
}
