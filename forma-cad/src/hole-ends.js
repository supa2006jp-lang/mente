import {axisHits,wallAnalysis,mm} from './hole-layout.js';
import {basisFor} from './frames.js';
import {holeSurface} from './hole-clearance.js';

// Chamfer the actual exit, which can be closer than the deepest vertex
// of a stepped part. A back face must cover the whole outer lip.
function exitLevel(placement,f,geometry,c){
 const {face,point}=placement;
 const end=axisHits(geometry,point,basisFor(face).n).at(-1);
 const at=end?.depth,r=f.diameter/2+c;
 if(!end||end.facing>-.999999||at<=c+.001||
    Number.isFinite(holeSurface(geometry,placement,f,r,{from:at-c-.001,to:at-.0001}))||
    Number.isFinite(holeSurface(geometry,placement,f,r,{from:at+.0001})))
  throw Error('出口周りに平らな面と厚みが必要です。位置か面取り幅を見直してください');
 return at;
}
export function prepareHoleEnds(placement,f,geometry,{floor,through,chamfer}){
 if(chamfer){
  const {entry=0,exit=0}=chamfer;
  if(![entry,exit].every(c=>Number.isFinite(c)&&c>=0&&c<=1000)||!entry&&!exit)
   throw Error('面取り幅を指定してください');
  if(exit&&!through)throw Error('出口を面取りするには「貫通」を選んでください');
  f.holeChamfer={entry,exit,...(exit?{at:exitLevel(placement,f,geometry,exit)}:{})};
 }
 const report=wallAnalysis(placement,f,geometry);
 if(floor!==undefined){
  if(!Number.isFinite(floor)||floor<.1||floor>10000)throw Error('残す底厚は0.1 mm以上で指定してください');
  if(!Number.isFinite(report.below)||report.wall<-.0001)throw Error('底厚を残すには穴全体を面の内側に置いてください');
  const depth=report.below-floor;
  if(depth<.1-1e-6)throw Error('この位置の厚みは約'+mm(report.below)+' mmです。底厚を小さくしてください');
  f.depth=-Number(depth.toFixed(6));f.holeFloor=floor;
  report.bottom=floor;
 }
 return report;
}
