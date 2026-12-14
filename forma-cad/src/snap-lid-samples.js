import * as R from 'replicad';
import {makeSnapLid} from './snap-lid.js';
import {sampleSettings} from './snap-lid-replacement.js';

function verify(shape){
 const solids=shape.solids,check=new (R.getOC().BRepCheck_Analyzer)(shape.wrapped,true,false);
 try{
  if(solids.length!==1||!check.IsValid()||!(R.measureVolume(shape)>1))
   throw Error('接合部を一体のテスト片にできません。固定山の位置と本体の形状を確認してください。');
 }finally{check.delete();solids.forEach(s=>s.delete());}
}

// Keep a short length of the actual rim, including its curvature and bevels.
// Duplicate the cut opposite itself and add a grip behind both strips so the
// pair can be snapped together without holding two loose wall fragments.
function cutPair(model,p,count){
 const q=model.analysis,site=q.entry.layout?.stations[0];
 if(!site)throw Error('この輪郭では固定山を切り出せません。多角形か円柱で試してください。');
 let {normal,center}=site;
 const width=Math.min(18,site.length*.87);
 const pads=q.entry.pad?.sites??[];
 if(pads.length&&q.entry.layout.mode!=='corners'){
  // When a contact pad exists on the chosen run, include it instead of
  // sampling only the empty middle of a long wall.
  const similar=pads.filter(t=>t.nx*normal[0]+t.ny*normal[1]>(q.entry.layout.round ? .92 : .9999));
  if(similar.length){
   const pad=similar[0];
   if(q.entry.layout.round){
    normal=[pad.nx,pad.ny];center=[pad.x,pad.y].map((x,i)=>x+normal[i]*(p.lidWall+p.clearance));
   }else{
    const tangent=[normal[1],-normal[0]],space=Math.max(0,(site.length-width)/2-.6);
    const shift=Math.max(-space,Math.min(space,(pad.x-center[0])*tangent[0]+(pad.y-center[1])*tangent[1]));
    center=center.map((v,i)=>v+shift*tangent[i]);
   }
  }
 }
 const angle=Math.atan2(normal[0],normal[1])*180/Math.PI;
 if(width<3.8)throw Error('切り出す固定山が短すぎます。角から伸ばす長さを5 mm以上にしてください。');
 const depth=p.bodyWall+6,base=1.8,cap=p.insertion+Math.min(.15,p.clearance);
 const objects=[],hold=o=>(objects.push(o),o);
 try{
  const pieces=[model.body,model.lid].map((source,i)=>{
   const local=hold(source.clone().translate([-center[0],-center[1],-q.seam]).rotate(angle,[0,0,0],[0,0,1]).translate([0,depth,0]));
   const box=hold(R.makeBox([-width/2,4,i?-.1:-.4],[width/2,depth+.1,i?cap+.25:p.insertion+.1]));
   const strip=hold(local.intersect(box));
   const other=hold(strip.clone().rotate(180,[0,0,0],[0,0,1]));
   const floor=i?cap:-base;
   let plate=hold(R.makeBox([-width/2,-depth,floor],[width/2,depth,floor+base]));
   for(let k=0;k<count;k++){
    const hole=hold(R.makeCylinder(.82,base+.6,[0,(k-(count-1)/2)*3.1,floor-.3]));
    plate=hold(plate.cut(hole));
   }
   const solid=hold(hold(plate.fuse(strip)).fuse(other));
   verify(solid);return solid;
  });
  if(R.measureVolume(hold(pieces[0].intersect(pieces[1])))>1e-5)
   throw Error('切り出したテスト片が干渉します。固定山の位置を変えてください。');
  const pitch=width+5,x=(count-2)*pitch;
  const body=hold(pieces[0].clone().translate([x,-depth-2.5,base]));
  const lid=hold(pieces[1].clone().rotate(180,[0,0,0],[1,0,0]).translate([x,depth+2.5,cap+base]));
  return {parts:[body.clone(),lid.clone()],info:{marks:count,clearance:p.clearance,retention:q.retention,width,depth:depth*2}};
 }finally{for(const item of objects.reverse())item.delete();}
}

export function makeSnapSamples(lower,upper,p,step){
 const settings=sampleSettings(p,step),parts=[],rows=[];
 try{
  for(const [i,settingsRow] of settings.entries()){
   const model=makeSnapLid(lower,upper,{...settingsRow,pose:'assembled'});
   try{
    const pair=cutPair(model,settingsRow,i+1);
    parts.push(...pair.parts);rows.push(pair.info);
   }finally{model.body.delete();model.lid.delete();}
  }
  return {parts,rows};
 }catch(e){parts.forEach(s=>s.delete());throw e;}
}
