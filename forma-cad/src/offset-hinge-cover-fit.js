import * as R from 'replicad';
import {coverCut,coverCommon} from './offset-hinge-cover-tools.js';

// Positions here are in the closed hinge frame: +X is the insertion
// direction. The two tracks come from the fixed and moving frames.
export function coverBevels({shapes,neck,mouth,t,p,hold,tool,validate}){
 const {entry,fit}=t,tip=mouth+p.insertion;
 const caps=[
  Math.min(.6,t.neckWall-1.2,p.insertion/2-fit.top-.05),
  Math.min(.6,p.lidWall-1.2,p.insertion/2-fit.grooveBottom-.05,entry.pad?entry.pad.land-.25:Infinity)
 ].map(x=>Math.max(0,Math.floor((x+1e-7)*20)));
 const cache=[new Map(),new Map()],extra=.02;
 function trim(i,track,ticks){
  const c=Math.min(ticks,caps[i])/20;
  if(c<=(i?entry.lid:entry.body)+1e-7)return null;
  const {min,max}=track;
  if(i?min.x>=mouth+c:max.x<=tip-c)return null;
  if(cache[i].has(c))return cache[i].get(c);
  const x0=i?mouth-extra:tip-c-extra,x1=i?mouth+c+extra:tip+extra;
  const margin=.35;
  const window=hold(R.makeBox([x0,min.y-margin,min.z-margin],[x1,max.y+margin,max.z+margin]));
  const cutter=tool(t.bevel(i,c));
  const clipped=hold(coverCommon(cutter,window));
  // Even on inset hinges the cutter may only touch the fixed collar.
  const stock=i?clipped:hold(coverCommon(clipped,neck));
  const cut=hold(coverCut(shapes[i],stock));
  const removed=R.measureVolume(shapes[i])-R.measureVolume(cut);
  if(!(removed>1e-6))return null;
  validate(cut);
  const row={cut,c,removed};cache[i].set(c,row);return row;
 }
 function bevel(tracks,mask,ticks){
  const a=mask&1?trim(0,tracks[0],ticks):null,b=mask&2?trim(1,tracks[1],ticks):null;
  if(!a&&!b)return null;
  const body=a?.c??0,lid=b?.c??0;
  return {shapes:[a?.cut??shapes[0],b?.cut??shapes[1]],removed:(a?.removed??0)+(b?.removed??0),
   depth:Math.max(body,lid),bevel:{body,lid},surface:a&&b?'本体先端・蓋入口':a?'本体先端':'蓋入口'};
 }
 // Every cutter is clipped to these X ranges in its own part's frame.
 // Expand the limits further so contacts near an edge still get a trial.
 const pad=extra+.05;
 return {bevel,bevelRange:{fixedFrom:tip-caps[0]/20-pad,movingTo:mouth+caps[1]/20+pad}};
}

// Bounded 0.05 mm search. Every trial starts from the untouched pair.
// Retain the smallest successful cut per method. A partly corrected pair
// is never promoted, even when the remaining contact is very short.
export function fitSwing(result,tracks,limits,probe,onProgress,tryBevel=true){
 const {cover,bevel,relieve}=result;
 const candidates=[];
 function find(last,create){
  let low=1,high=last,index=last,best=null;
  while(low<=high){
   let valid=false;
   try{
    const trial=create(index);
    if(trial){
     const after=probe(trial.shapes,limits);
     if(!after.rigid.length){best={trial,after};valid=true;}
    }
   }catch(e){if(e instanceof WebAssembly.RuntimeError)throw e;}
   if(valid)high=index-1;
   else low=index+1;
   index=Math.floor((low+high)/2);
  }
  if(best)candidates.push(best);
 }
 onProgress?.({stage:'接触した範囲の自動修正を0.05 mm刻みで調べています'});
 if(tryBevel){
  for(const mask of [2,1])find(12,k=>bevel(tracks,mask,k));
  if(!candidates.length)find(12,k=>bevel(tracks,3,k));
 }
 if(tracks[1].max.y>limits.bead.keepTo){
  const depth=cover.ridgeFit.grooveDepth;
  find(Math.ceil(depth*20),k=>relieve(tracks[1],Math.min(depth,k/20),limits.bead.keepTo));
 }
 return candidates.sort((a,b)=>a.trial.removed-b.trial.removed)[0];
}
