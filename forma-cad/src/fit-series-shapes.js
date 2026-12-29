import * as R from 'replicad';
import {selectedCadFaces,pullFaces} from './face-pull.js';
import {fitSeries} from './fit-series-plan.js';

export function checkFitSurface(shape,face,mode){
 const choices=selectedCadFaces(shape,[face]),f=choices[0];
 try{
  if(!['inside','outside'].includes(mode))return;
  if(!['CYLINDRE','SPHERE'].includes(f.geomType))throw Error('内径・外径は穴や軸の円筒面、または球面を選びます。平面は「面の移動量」を使ってください。');
  const s=f.surface,obj=f.geomType==='SPHERE'?s.wrapped.Sphere():s.wrapped.Cylinder();
  const c=obj.Location(),n=f.normalAt(face.point);
  try{
   const origin=[c.X(),c.Y(),c.Z()];
   const inside=n.toTuple().reduce((sum,x,k)=>sum+x*(face.point[k]-origin[k]),0)<0;
   if(inside!==(mode==='inside'))throw Error(inside?'内向きの面です。「内径の補正」を選んでください。':'外向きの面です。「外径の補正」を選んでください。');
  }finally{n.delete();c.delete();obj.delete();s.delete();}
 }finally{choices.forEach(x=>x.delete());}
}

// Single-stroke widths of at least 0.7 mm. Engrave only into newly exposed
// cut faces. Do not put an identifier on the fit surface or bridge a gap.
const letters={
 A:[[[0,0],[0,6],[5,6],[5,0],[4,0],[4,2.5],[1,2.5],[1,0]],[1,3.5,4,5]],
 B:[[[0,0],[0,6],[4,6],[5,5],[5,3.6],[4.4,3],[5,2.4],[5,1],[4,0]],[1,1,3.8,2.45],[1,3.55,3.8,5]],
 C:[[[5,0],[0,0],[0,6],[5,6],[5,5],[1,5],[1,1],[5,1]]],
 D:[[[0,0],[0,6],[3.6,6],[5,4.6],[5,1.4],[3.6,0]],[1,1,3.6,5]],
 E:[[[5,0],[0,0],[0,6],[5,6],[5,5],[1,5],[1,3.5],[4,3.5],[4,2.5],[1,2.5],[1,1],[5,1]]]
};
function letterTool(code,x,y,z,u){
 const [outline,...holes]=letters[code],xy=([a,b])=>[x+a*u,y+b*u];
 const drawing=R.draw(xy(outline[0]));
 for(const pt of outline.slice(1))drawing.lineTo(xy(pt));
 let shape=drawing.close().sketchOnPlane('XY',z-.5).extrude(.6);
 try{
  for(const [a,b,c,d] of holes){
   const box=R.makeBox([...xy([a,b]),z-.7],[...xy([c,d]),z+.3]);
   try{const next=shape.cut(box);shape.delete();shape=next;}finally{box.delete();}
  }
  return shape.clone();
 }finally{shape.delete();}
}
const bounds=shape=>{const b=shape.boundingBox;try{return b.bounds;}finally{b.delete();}};
function holeFree(shape,low,high){
 const box=R.makeBox(low,high);
 try{
  const check=box.cut(shape);
  try{return Math.abs(R.measureVolume(check))<1e-6;}finally{check.delete();}
 }finally{box.delete();}
}
export function engraveTrial(shape,code,limits,uncut,original){
 const [low,high]=bounds(shape);
 // Present each new flat (including a vertical cut) as +Z. A full solid
 // pad around and below the glyph must fit before cutting the recess.
 for(const [axis,angle,coord,side] of [[[1,0,0],0,2,1],[[1,0,0],180,2,0],[[0,1,0],-90,0,1],[[0,1,0],90,0,0],[[1,0,0],90,1,1],[[1,0,0],-90,1,0]]){
  if(Math.abs((side?high:low)[coord]-limits[side][coord])>.001)continue;
  if((uncut[side][coord]-limits[side][coord])*(side?1:-1)<.001)continue;
  const flat=angle?shape.clone().rotate(angle,[0,0,0],axis):shape.clone();
  try{
   const [[x0,y0,z0],[x1,y1,z]]=bounds(flat),u=.72,w=5*u,h=6*u,pad=.4;
   const dx=x1-x0-w-2*pad,dy=y1-y0-h-2*pad;
   if(dx<0||dy<0||z-z0<1.3)continue;
   for(const [a,b] of [[0,0],[1,0],[0,1],[1,1],[.5,0],[.5,1],[0,.5],[1,.5],[.5,.5]]){
    const x=x0+pad+dx*a,y=y0+pad+dy*b;
    if(!holeFree(flat,[x-pad,y-pad,z-1.25],[x+w+pad,y+h+pad,z-.00001]))continue;
    // On stepped solids a real face can coincide with the cutting plane.
    // The original must also have material immediately above the cut.
    const full=angle?original.clone().rotate(angle,[0,0,0],axis):original.clone();
    try{if(!holeFree(full,[x-pad,y-pad,z-.01],[x+w+pad,y+h+pad,z+.001]))continue;}
    finally{full.delete();}
    const stamp=letterTool(code,x,y,z,u);
    try{
     const result=flat.cut(stamp);
     try{
      const removed=R.measureVolume(flat)-R.measureVolume(result);
      if(Math.abs(removed-R.measureVolume(stamp)*.5/.6)>.0001)continue;
      return angle?result.clone().rotate(-angle,[0,0,0],axis):result.clone();
     }finally{result.delete();}
    }finally{stamp.delete();}
   }
  }finally{flat.delete();}
 }
 return null;
}

export function seriesSamples(bodies,spec,progress,cut){
 const {face,mode,mark}=spec.series,adjust=face.bodyId;
 if(!spec.targets.includes(adjust)||spec.retained?.includes(adjust)||!bodies.has(adjust))throw Error('現行の部品の調整面を選んでください。');
 const surface=bodies.get(adjust),options=fitSeries(spec.series);
 checkFitSurface(surface,face,mode);
 if(face.point.some((n,k)=>Math.abs(n-spec.center[k])>spec.size[k]/2+.0001))throw Error('調整面をクリックした点が切り出し範囲の外です。箱の位置を確認してください。');
 const parts=[],others=spec.targets.filter(id=>id!==adjust),skipped=[];
 if(others.length){
  const rest=cut(bodies,{...spec,targets:others},progress,true);
  parts.push(...rest.parts);skipped.push(...rest.skipped);
 }
 for(const [i,{code,distance,value}] of options.entries()){
  progress?.({stage:'試し刷り '+code+' の形を確認中',current:i+1,total:options.length});
  const adjusted=distance?pullFaces(surface,[face],distance):surface.clone();
  try{
   const out=cut(new Map([[adjust,adjusted]]),{...spec,targets:[adjust],stamp:mark?code:null});
   for(const p of out.parts)parts.push({...p,id:p.id+'-'+code,code,distance,value});
  }finally{adjusted.delete();}
 }
 return {parts,skipped,options};
}
