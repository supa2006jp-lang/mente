import {finishingDefaults} from './print-support-finishing-settings.js';

// Coordinates are in the rib's local frame. Refer all ribs of a ceiling to
// the same interval, even if cutouts or a slope shorten the individual runs.
export function foldGrid(boxes,along,p){
 if(!p.perforate||!p.linkedPerforations||!boxes.length)return [];
 const pitch=p.perforationPitch??finishingDefaults.perforationPitch;
 const width=p.perforationWidth??finishingDefaults.perforationWidth;
 const lo=Math.min(...boxes.map(b=>b[0][along])),hi=Math.max(...boxes.map(b=>b[1][along]));
 const n=Math.ceil((hi-lo)/pitch-1e-6);
 return Array.from({length:Math.min(128,n-1)},(_,i)=>{
  const at=lo+(hi-lo)*(i+1)/n;
  return {at,l:at-width/2,r:at+width/2};
 });
}

// Where a tie would span a break, put complete anchored bridges either
// side of it. A slit in the centre of the old tie could sever both necks.
// Each resulting bridge still goes through the normal containment tests.
export function foldTieRows(rows,cuts,width,lo,hi){
 if(!cuts.length)return rows;
 const result=[],half=width/2;
 function add(x){
  if(x-half<lo+.05||x+half>hi-.05||result.some(y=>Math.abs(x-y)<width+.05))return;
  if(!cuts.some(({l,r})=>x+half>l+1e-5&&x-half<r-1e-5))result.push(x);
 }
 for(const x of rows){
  const cut=cuts.find(({l,r})=>x+half>l&&x-half<r);
  if(!cut)add(x);
  else{add(cut.l-half);add(cut.r+half);}
 }
 return result;
}
